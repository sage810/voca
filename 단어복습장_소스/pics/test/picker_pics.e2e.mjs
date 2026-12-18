// 예문 고르기 뜻 그림 — 브라우저 확인 (헤드리스 Edge·Chrome + DevTools 프로토콜, 의존성 없음)
// 실행: node 단어복습장_소스/build_app.js && node 단어복습장_소스/pics/test/picker_pics.e2e.mjs [사진 폴더]
//   항목마다 PASS/FAIL 을 적고, 모두 맞으면 끝에 PASS n/n(종료 코드 0). 하나라도 틀리면 틀린 항목 번호를 적고 종료 코드 1.
//   틀린 항목은 까닭(어느 조건이 틀렸는지)과 그때의 화면 상태(예문 고르기 화면·#pk-panePic·토스트·picq 문서)·콘솔 오류를 함께 적는다.
//   사진 폴더를 주면 작업 화면 뜻 그림 미리보기(PC 1280×800) 사진을 거기에 남긴다(눈으로 볼 때).
// 순서(napkin 5번): 단어복습장(가짜 claude, picker/test/mock_claude.js) → + → "예문 골라 단어장 만들기" → 대본 DB 올리기(#pk-dbInput)
//   → 직접 입력 "return - 돌아오다" → [예문 고르기 시작] → 작업 화면.
//   대본 DB 는 지어낸 짧은 문장으로 만든 fixtures/sentences.fixture.js · toeic.fixture.js 다(실제 sentences.js·toeic.js 는 저작물이라 쓰지 않는다).
//   return 그림 = fixtures/return.scene.svg (app_pics.e2e.mjs 와 같은 장면)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, openPage } from '../cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..');                                     // 단어복습장_소스
const SHOTS = process.argv[2] ? path.resolve(process.argv[2]) : '';
const MOCK = fs.readFileSync(path.join(SRC, 'picker', 'test', 'mock_claude.js'), 'utf8');
const SCENE = fs.readFileSync(path.join(HERE, 'fixtures', 'return.scene.svg'), 'utf8');
const DB_FILES = ['sentences.fixture.js', 'toeic.fixture.js'].map(f => path.join(HERE, 'fixtures', f));   // 이름에 sentences·toeic 이 있어야 예문 고르기가 알아본다

/* ---------- 시험 자료 ---------- */
const DIRECT = 'return - 돌아오다';                                           // 첫 화면 직접 입력
const TOEIC_RETURN = (() => {                                                // fixtures/toeic.fixture.js 의 return 줄 [영어, 품사, 뜻, 해석]
  const t = fs.readFileSync(DB_FILES[1], 'utf8').trim();
  return JSON.parse(t.slice('window.TOEIC_DB='.length).replace(/;$/, '')).find(e => /\breturn\b/.test(e[0]));
})();
const AT = '2026-12-17T09:00:00.000Z';
const PIC_RETURN = {word: 'return', kind: 'motion', scene: SCENE, alt: '레이가 집에서 나갔다가 돌아오는 그림', sense: '돌아오다', v: 1, at: AT};
const BASE_DOCS = {'data/users/u-test/meta': {seeded: true}};               // 예시 폴더를 심지 않게
/* 가짜 claude 보다 먼저 도는 스크립트: 가짜 db 에 문서를 넣는다(처음 열 때만) */
const seed = (docs = {}) => `(() => { try { if (!localStorage.getItem('__mockClaude')) localStorage.setItem('__mockClaude', ${JSON.stringify(JSON.stringify({docs: {...BASE_DOCS, ...docs}}))}); } catch (e) {} })();`;

/* ---------- 화면에서 읽는 식 ---------- */
const WORD = `((document.querySelector('#pk-wordPane .word-text') || {}).textContent || '')`;
const PANE_PIC = `(() => { const b = document.getElementById('pk-panePic'); return b && {hidden: b.hidden, display: getComputedStyle(b).display, imgs: b.querySelectorAll('img').length}; })()`;
const PANE_PIC_SHOWN = `(() => { const b = document.getElementById('pk-panePic'), i = b && b.querySelector('img.pic-img'); return !!b && !b.hidden && !!i && i.complete && i.naturalWidth > 0; })()`;
const PANE_SVG = `fetch(document.querySelector('#pk-panePic img.pic-img').src).then(r => r.text())`;
const TOAST = `document.getElementById('pk-toast').textContent`;
/* 작업 상태: 지금 단어 · 고른 예문 칸 · 진행 줄 · 단어복습장에 저장한 단어장 문서 수 */
const WORK_STATE = `(() => ({word: ${WORD}, chosen: !!document.querySelector('#pk-wordPane .chosen'), progress: document.getElementById('pk-progress').textContent,
  decks: Object.keys(window.__mock.docs).filter(k => k.startsWith('data/users/u-test/d')).length}))()`;
/* 직접 입력 DAY 가 단어복습장 단어장으로 저장됐다(단어장 문서 + 그 단어 묶음에 return) */
const SAVED_DECK = `(() => { const docs = window.__mock.docs;
  const k = Object.keys(docs).find(k => k.startsWith('data/users/u-test/d') && 'parts' in docs[k]);
  return !!k && (docs[k + 'p0'] || {words: []}).words.some(w => w.word === 'return'); })()`;

function ok(cond, msg) { if (!cond) throw new Error(msg); }
function eq(actual, expected, what) { if (actual !== expected) throw new Error(`${what}: ${JSON.stringify(actual)} (바라는 값 ${JSON.stringify(expected)})`); }

/* selector 에 포커스를 주고 글자를 넣는다(진짜 입력처럼 input 이벤트가 난다) */
async function typeInto(page, selector, text) {
  ok(await page.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) el.focus(); return !!el && document.activeElement === el; })()`), `${selector} 에 포커스를 줄 수 없어요`);
  await page.send('Input.insertText', {text});
}
/* 파일 고르기 칸에 디스크의 파일들을 넣는다(사람이 고른 것처럼 change 이벤트가 난다) */
async function setFiles(page, selector, files) {
  const r = await page.send('Runtime.evaluate', {expression: `document.querySelector(${JSON.stringify(selector)})`});
  ok(r.result && r.result.objectId, '파일 고르기 칸이 없어요: ' + selector);
  await page.send('DOM.setFileInputFiles', {files, objectId: r.result.objectId});
}
/* 단어복습장 첫 화면 → + → 예문 고르기 → 대본 DB 올리기 → 직접 입력으로 시작. 끝나면 작업 화면에 return */
async function openWork(page) {
  await page.waitFor(`typeof picStore !== 'undefined' && !!picStore && !document.getElementById('browseEmpty').hidden`, 15000, '단어복습장 첫 화면(서버 저장 · 폴더 없음)');
  await page.click('#fab');
  await page.waitFor(`!document.getElementById('fabMenu').hidden && !document.getElementById('menuPick').hidden`, 3000, '+ 메뉴의 "예문 골라 단어장 만들기"');
  await page.click('#menuPick');
  await page.waitFor(`(() => { const d = document.getElementById('pk-dbUp'); return !!d && !d.hidden; })()`, 10000, '예문 고르기 — 대본 DB 올리기 판');
  await setFiles(page, '#pk-dbInput', DB_FILES);
  await page.waitFor(`document.getElementById('pk-dbUp').hidden && !document.getElementById('pk-drop').hidden`, 10000, '대본 DB 를 올린 뒤 첫 화면(직접 입력 상자)');
  await typeInto(page, '#pk-directText', DIRECT);
  await page.waitFor(`!document.getElementById('pk-directStart').disabled`, 3000, '[예문 고르기 시작] 켜짐');
  await page.click('#pk-directStart');
  await page.waitFor(`!document.getElementById('pk-work').hidden && ${WORD} === 'return' && !!document.querySelector('#pk-panel .cand')`, 5000, '작업 화면(return · 후보 문장)');
}
async function shot(page, name) { if (SHOTS) console.log('       사진: ' + await page.screenshot(path.join(SHOTS, name))); }
/* 그림 저장소가 이 단어의 그림 문서 읽기를 마칠 때까지 — 같은 읽기(세션 기억)를 함께 기다리므로, 예문 고르기가 그 뒤에 할 일(그리기·숨긴 채 두기)도 끝나 있다.
   picStore 는 단어복습장의 저장소(host.getPicStore() 가 돌려주는 것과 같은 것) */
const picRead = (page, word) => page.evaluate(`picStore.get(${JSON.stringify(word)}).then(() => true)`);
/* 항목이 틀렸을 때 남길 화면 상태와 콘솔 오류 */
async function diagnose(page) {
  let st;
  try {
    st = JSON.stringify(await page.evaluate(`(() => { const $ = id => document.getElementById(id), t = id => ($(id) || {}).textContent || '', b = $('pk-panePic'), img = b && b.querySelector('img');
      return {picker: !!$('picker') && !$('picker').hidden, dbUp: $('pk-dbUp') ? !$('pk-dbUp').hidden : null, dbProg: t('pk-dbProg'), dbState: t('pk-dbState'), direct: t('pk-directStatus'),
        work: $('pk-work') ? !$('pk-work').hidden : null, word: ${WORD}, toast: t('pk-toast'), ask: $('pk-ask') && !$('pk-ask').hidden ? t('pk-askTitle') : '',
        panePic: b ? {hidden: b.hidden, display: getComputedStyle(b).display, img: img ? {src: img.src.slice(0, 32), complete: img.complete, w: img.naturalWidth} : null} : null,
        picq: window.__mock ? Object.keys(window.__mock.docs).filter(k => k.startsWith('picq/')) : null}; })()`));
  } catch (e) { st = '(화면 상태를 읽지 못함: ' + e.message + ')'; }
  return `\n       상태: ${st}\n       콘솔 오류(${page.errors.length}): ${page.errors.join(' | ') || '없음'}`;
}

/* ---------- 항목 실행 ---------- */
const results = [], T0 = Date.now();
const secs = ms => (ms / 1000).toFixed(1) + 's';
function record(n, title, err, ms) {
  results.push({n, ok: !err});
  const took = ms == null ? '' : ` (${secs(ms)})`;
  console.log(err ? `FAIL ${n}. ${title}${took}\n       → ${err}` : `PASS ${n}. ${title}${took}`);
}
/* 브라우저 하나를 띄워 setup 뒤 항목들을 차례로 돌린다. 띄우기·setup 이 실패하면 그 항목들은 모두 FAIL.
   브라우저 띄우기(앱과 무관한 바깥 일)만 한 번 다시 해 보고 그랬다고 적는다 — 앱 단계(setup·항목)는 다시 하지 않는다 */
async function session(name, opts, setup, items) {
  console.log(`— ${name}`);
  let page = null;
  const t = Date.now();
  const fail = async why => { for (const [n, title] of items) record(n, title, why); if (page) await page.close(); };
  try { page = await openPage(opts); }
  catch (e) {
    console.log(`  (브라우저를 다시 띄워요 — 첫 시도 ${secs(Date.now() - t)}: ${e.message})`);
    try { page = await openPage(opts); } catch (e2) { return fail(`${name} 브라우저를 띄우지 못함(${secs(Date.now() - t)}): ${e2.message}`); }
  }
  try { if (setup) await setup(page); }
  catch (e) { return fail(`${name} 준비 실패(${secs(Date.now() - t)}): ${e.message}` + await diagnose(page)); }
  console.log(`  (브라우저·준비 ${secs(Date.now() - t)})`);
  try {
    for (const [n, title, fn] of items) {
      const ti = Date.now();
      try { await fn(page); record(n, title, null, Date.now() - ti); } catch (e) { record(n, title, e.message + await diagnose(page), Date.now() - ti); }
    }
  } finally { const tc = Date.now(); await page.close(); if (Date.now() - tc > 5000) console.log(`  (브라우저 끄기가 ${secs(Date.now() - tc)} 걸렸어요)`); }
}

const SKELETON = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n';   // 아티팩트가 게시할 때 감싸는 뼈대(feedback-dev.mjs 와 같은 흉내) — 없으면 쿼크 모드
const appHtml = SKELETON + fs.readFileSync(path.join(SRC, '..', '단어복습장.html'), 'utf8');
const FILES = {'/app.html': {body: appHtml}, '/picker.js': path.join(SRC, 'dist', 'picker.js'), '/favicon.ico': 204};
const servers = [];
try {
  const app = await serve(FILES); servers.push(app);
  const URL_ = app.origin + '/app.html';

  await session('PC 1280×800 · return 그림 없음', {url: URL_, width: 1280, height: 800, initScripts: [seed(), MOCK]}, openWork, [
    [3, '그림이 없는 단어(return, pics 문서 없음): 작업 화면 #pk-panePic 은 hidden', async page => {
      await picRead(page, 'return');
      const st = await page.evaluate(PANE_PIC);
      ok(st, '작업 화면에 #pk-panePic 이 없어요');
      ok(st.hidden && st.display === 'none', `#pk-panePic 이 숨지 않았어요 (hidden=${st.hidden}, display=${st.display})`);
      eq(st.imgs, 0, '#pk-panePic 안 이미지 수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [1, '노랭이 예문을 고르고 DAY 저장이 끝나면 picq/return.reason=new (저장한 단어의 뜻·예문·해석이 든 요청)', async page => {
      await page.click('#pk-panel .cand.tcand');
      await page.waitFor(SAVED_DECK, 5000, 'DAY 저장(단어복습장 단어장에 return)');
      await page.waitFor(`!!window.__mock.docs['picq/return']`, 5000, 'DAY 저장 뒤 picq/return 문서가 생기기');
      const req = await page.evaluate(`window.__mock.docs['picq/return']`);
      eq(req.reason, 'new', "__mock.docs['picq/return'].reason");
      eq(req.word, 'return', 'picq/return.word');
      eq(JSON.stringify(req.senses), JSON.stringify([{pos: '동사', text: '돌아오다'}]), 'picq/return.senses');
      eq(req.example, TOEIC_RETURN[0], 'picq/return.example(고른 노랭이 예문)');
      eq(req.translation, TOEIC_RETURN[3], 'picq/return.translation');
      ok(!('memo' in req), '자동 요청에 memo 키가 들어갔어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · pics/return 있음', {url: URL_, width: 1280, height: 800, initScripts: [seed({'pics/return': PIC_RETURN}), MOCK]}, openWork, [
    [2, 'pics/return 이 있으면 작업 화면 #pk-panePic 에 그림(뜻 바로 뒤 · 96px · 멈춘 장면) · 메모 "비교로" + [다시 그리기] → picq/return {reason:redraw, memo:비교로} · 토스트 · 고르던 작업은 그대로', async page => {
      await page.waitFor(PANE_PIC_SHOWN, 5000, '작업 화면 #pk-panePic 에 return 그림이 보이기');
      const g = await page.evaluate(`(() => { const b = document.getElementById('pk-panePic'), box = b.querySelector('.pic-box'), m = document.querySelector('#pk-wordPane .meaning');
        return {h: box ? box.getBoundingClientRect().height : -1, afterMeaning: !!m && m.nextElementSibling === b, alt: b.querySelector('img.pic-img').alt,
          memo: !!document.querySelector('#pk-panePic #pk-panePicMemo'), btn: (document.querySelector('#pk-panePic #pk-panePicRedraw') || {}).textContent}; })()`);
      eq(g.h, 96, '미리보기 그림 칸 높이(px)');
      ok(g.afterMeaning, '#pk-panePic 이 뜻(.meaning) 바로 뒤에 있어야 해요');
      eq(g.alt, PIC_RETURN.alt, '미리보기 그림의 alt');
      ok(g.memo, '#pk-panePic 안에 메모 칸(#pk-panePicMemo)이 없어요');
      eq(g.btn, '다시 그리기', '#pk-panePicRedraw 글자');
      const svg = await page.evaluate(PANE_SVG);
      ok(svg.includes('animation:none') && !svg.includes('animation-iteration-count'), '미리보기는 움직이지 않는 장면(times: 0)이어야 해요');
      await typeInto(page, '#pk-panePicMemo', '비교로');
      await shot(page, 'picker_panepic_1280x800.png');
      const before = await page.evaluate(WORK_STATE);
      await page.click('#pk-panePicRedraw');
      await page.waitFor(`!!window.__mock.docs['picq/return']`, 3000, '[다시 그리기] 뒤 picq/return 문서가 생기기');
      const req = await page.evaluate(`window.__mock.docs['picq/return']`);
      eq(req.reason, 'redraw', "__mock.docs['picq/return'].reason");
      eq(req.memo, '비교로', "__mock.docs['picq/return'].memo");
      eq(req.word, 'return', 'picq/return.word');
      eq(JSON.stringify(req.senses), JSON.stringify([{pos: '동사', text: '돌아오다'}]), 'picq/return.senses');
      await page.waitFor(`${TOAST} === '그림을 다시 그려 달라고 적어 두었어요.'`, 3000, '토스트 "그림을 다시 그려 달라고 적어 두었어요."');
      eq(await page.evaluate(`document.getElementById('pk-panePicMemo').value`), '', '요청한 뒤 메모 칸(비움)');
      eq(JSON.stringify(await page.evaluate(WORK_STATE)), JSON.stringify(before), '[다시 그리기]를 누른 뒤 작업 상태(지금 단어 · 고른 예문 · 진행 · 저장한 단어장)');
      ok(await page.evaluate(PANE_PIC_SHOWN), '[다시 그리기]를 누른 뒤 미리보기 그림이 사라졌어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);
} finally {
  for (const s of servers) await s.close();
}

results.sort((a, b) => a.n - b.n);
const pass = results.filter(r => r.ok).length, bad = results.filter(r => !r.ok).map(r => r.n);
console.log(`걸린 시간 ${secs(Date.now() - T0)}`);
console.log(bad.length ? `FAIL ${pass}/${results.length} — 틀린 항목: ${bad.join(', ')}` : `PASS ${pass}/${results.length}`);
process.exit(bad.length ? 1 : 0);

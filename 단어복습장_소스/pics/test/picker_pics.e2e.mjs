// 예문 고르기 뜻 그림 — 브라우저 확인 (헤드리스 Edge·Chrome + DevTools 프로토콜, 의존성 없음)
// 실행: node 단어복습장_소스/build_app.js && node 단어복습장_소스/pics/test/picker_pics.e2e.mjs [사진 폴더]
//   항목마다 PASS/FAIL 을 적고, 모두 맞으면 끝에 PASS n/n(종료 코드 0). 하나라도 틀리면 틀린 항목 번호를 적고 종료 코드 1.
//   틀린 항목은 까닭(어느 조건이 틀렸는지)과 그때의 화면 상태(예문 고르기 화면·#pk-panePic·토스트·picq 문서)·콘솔 오류를 함께 적는다.
//   사진 폴더를 주면 작업 화면 뜻 그림 미리보기 · 그림 보기 화면(단어장을 고른 모습)(PC 1280×800 · 좁은 창 480×900) 사진을 거기에 남긴다(눈으로 볼 때).
// 순서(napkin 5번): 단어복습장(가짜 claude, picker/test/mock_claude.js) → + → "예문 골라 단어장 만들기" → 대본 DB 올리기(#pk-dbInput)
//   → 직접 입력 "return - 돌아오다" → [예문 고르기 시작] → 작업 화면(항목 1~3).
//   그림 보기(항목 4~7)는 대본 DB 를 올린 첫 화면에서 [그림 보기]로 연다. 항목 8 은 가짜 claude 없이(db 없음) 연 첫 화면.
//   대본 DB 는 지어낸 짧은 문장으로 만든 fixtures/sentences.fixture.js · toeic.fixture.js 다(실제 sentences.js·toeic.js 는 저작물이라 쓰지 않는다).
//   return 그림 = fixtures/return.scene.svg (app_pics.e2e.mjs 와 같은 장면). 항목 실행·서버는 e2e_util.mjs(app_pics.e2e.mjs 와 같이 씀)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOCK, SCENE, ok, eq, shot, picRead, appFiles, withServers, runner } from './e2e_util.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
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

/* 그림 보기(항목 4~7): 단어장 d1(return·benefit·report) · 그림 문서 return(가장 최근, req 있음)·orbit(단어장 밖) · report 에는 메모가 든 다시 그리기 요청.
   예문은 모두 지어낸 문장이다 */
const FOLDER = '그림 확인', DECK = '그림 단어';
const D1 = [
  {word: 'return', senses: [{pos: '동사', text: '돌아오다, 돌아가다'}], before: 'Rei ', blank: 'returned', after: ' to the house before it got dark.',
    translation: '레이는 어두워지기 전에 집으로 돌아왔다.', source: '시험 예문'},
  {word: 'benefit', senses: [{pos: '명사', text: '이익, 혜택'}], before: 'Sharing snacks is one ', blank: 'benefit', after: ' of living together.',
    translation: '간식을 나눠 먹는 것은 함께 사는 좋은 점이다.', source: '시험 예문'},
  {word: 'report', senses: [{pos: '동사', text: '알리다'}, {pos: '명사', text: '보고서'}], before: 'Nana will ', blank: 'report', after: ' the news to Rei.',
    translation: '나나가 레이에게 소식을 알릴 것이다.', source: '시험 예문', ex2: {before: 'Rei read the ', blank: 'report', after: ' twice.', translation: '레이는 그 보고서를 두 번 읽었다.'}},
];
/* pics/return 의 req(그 그림을 그린 요청). 뜻·예문을 단어장 것과 일부러 다르게 — 최근 목록에서 다시 요청할 때 단어장 단어가 아니라 req 를 쓰는지 가린다 */
const PIC_REQ = {word: 'return', senses: [{pos: '동사', text: '돌아오다'}], example: 'Rei returned home with a bag of snacks.', translation: '레이가 과자 봉지를 들고 집에 돌아왔다.'};
const PICS_DOCS = {
  'data/users/u-test/f1': {id: 1, name: FOLDER, parentId: null, createdAt: 1},
  'data/users/u-test/d1': {id: 1, folderId: 1, name: DECK, importedAt: 1, parts: 1, count: D1.length},
  'data/users/u-test/d1p0': {words: D1},
  'pics/return': {...PIC_RETURN, at: '2026-12-17T10:00:00.000Z', req: PIC_REQ},                        // 가장 최근
  'pics/orbit': {word: 'orbit', kind: 'motion', scene: SCENE, alt: '시험용 orbit 그림(return 장면을 빌려 씀)', sense: '궤도', v: 1, at: '2026-12-17T08:00:00.000Z'},
  'picq/report': {word: 'report', senses: D1[2].senses, example: 'Nana will report the news to Rei.', translation: D1[2].translation,
    example2: 'Rei read the report twice.', translation2: D1[2].ex2.translation, reason: 'redraw', memo: '나나가 주는 쪽', at: '2026-12-17T07:00:00.000Z'},
};
const FILL_TOAST = n => `그림 요청 ${n}개를 넣었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.`;
const NO_DB = 'claude.ai 에 로그인한 단어복습장에서 열어야 그림을 볼 수 있어요.';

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
/* 그림 보기 목록: 다 읽었는지(aria-busy) · 줄마다 {key: 단어키, word, mean: 뜻 글, status: 상태 글자, ask: 메모 칸·[다시 그리기]가 있는지,
   pic: 그림이 다 떠서 보이는지, h: 보이는 그림 칸 높이(숨었으면 0)} */
const PICS = `(() => { const l = document.getElementById('pk-picsList'), txt = (r, s) => (r.querySelector(s) || {}).textContent;
  return {busy: l.getAttribute('aria-busy'), rows: [...l.querySelectorAll('.pic-row')].map(r => { const box = r.querySelector('.pic-at'), img = box && box.querySelector('img.pic-img');
    return {key: r.dataset.key, word: txt(r, '.pic-word'), mean: txt(r, '.pic-mean'), status: txt(r, '.pic-status'), ask: !!r.querySelector('input.pic-memo') && txt(r, '.pic-redo') === '다시 그리기',
      pic: !!img && !box.hidden && img.complete && img.naturalWidth > 0, h: box && !box.hidden ? box.getBoundingClientRect().height : 0}; })}; })()`;
const STATUSES = `JSON.stringify((${PICS}).rows.map(r => r.status))`;
/* 그림 보기 화면이 열려 있고, 목록을 다 읽어 줄이 keys(단어키) 순서로 있다 */
const listReady = keys => `(() => { const l = document.getElementById('pk-picsList'); return !document.getElementById('pk-picsView').hidden && l.getAttribute('aria-busy') === 'false'
  && JSON.stringify([...l.querySelectorAll('.pic-row')].map(r => r.dataset.key)) === ${JSON.stringify(JSON.stringify(keys))}; })()`;
/* 그림 보기의 고르는 칸(#pk-picsWhich)에서 value 를 고른다(사람이 고른 것처럼 change 이벤트). 고른 뒤의 값을 돌려준다(없는 값이면 달라진다) */
const selectWhich = (page, value) => page.evaluate(`(() => { const s = document.getElementById('pk-picsWhich'); s.value = ${JSON.stringify(value)};
  s.dispatchEvent(new Event('change', {bubbles: true})); return s.value; })()`);
/* 그림 보기 줄 배치 재기: 페이지 가로 넘침(px) · 줄마다 {key, text: 글자 열 폭, inner: 줄 안 폭(테두리·안쪽 여백 뺌), word: 단어 높이, lh: 단어 줄 높이,
   pic: 보이는 그림 칸이면 {h: 칸 높이, ratio: 그림 가로/세로, inside: 칸이 줄 안에 들어가는지}} */
const ROW_FIT = `(() => { const px = v => parseFloat(v) || 0;
  return {overflow: document.documentElement.scrollWidth - innerWidth, rows: [...document.querySelectorAll('#pk-picsList .pic-row')].map(r => {
    const cs = getComputedStyle(r), rr = r.getBoundingClientRect(), inL = rr.left + px(cs.borderLeftWidth) + px(cs.paddingLeft), inR = rr.right - px(cs.borderRightWidth) - px(cs.paddingRight);
    const wd = r.querySelector('.pic-word'), box = r.querySelector('.pic-at'), img = box && !box.hidden ? box.querySelector('img.pic-img') : null;
    const b = img && box.getBoundingClientRect(), i = img && img.getBoundingClientRect();
    return {key: r.dataset.key, text: Math.round(r.querySelector('.pic-text').getBoundingClientRect().width), inner: Math.round(inR - inL),
      word: Math.round(wd.getBoundingClientRect().height), lh: px(getComputedStyle(wd).lineHeight),
      pic: img ? {h: Math.round(b.height), ratio: +(i.width / i.height).toFixed(2), inside: b.left >= inL - 1 && b.right <= inR + 1} : null}; })}; })()`;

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
/* (단어복습장 첫 화면이 다 그려진 뒤) + → "예문 골라 단어장 만들기" → 예문 고르기의 대본 DB 올리기 판까지 */
async function openPicker(page) {
  await page.click('#fab');
  await page.waitFor(`!document.getElementById('fabMenu').hidden && !document.getElementById('menuPick').hidden`, 3000, '+ 메뉴의 "예문 골라 단어장 만들기"');
  await page.click('#menuPick');
  await page.waitFor(`(() => { const d = document.getElementById('pk-dbUp'); return !!d && !d.hidden; })()`, 10000, '예문 고르기 — 대본 DB 올리기 판');
}
/* 대본 DB(fixture)를 올린다. 끝나면 예문 고르기 첫 화면(파일 상자 · 직접 입력 상자) */
async function uploadDb(page) {
  await setFiles(page, '#pk-dbInput', DB_FILES);
  await page.waitFor(`document.getElementById('pk-dbUp').hidden && !document.getElementById('pk-drop').hidden`, 10000, '대본 DB 를 올린 뒤 첫 화면(직접 입력 상자)');
}
/* 그림 보기 확인 준비: 단어복습장(서버 저장 · 단어장 d1) → 예문 고르기 → 대본 DB 올리기. 끝나면 예문 고르기 첫 화면 */
async function openPickerFirst(page) {
  await page.waitFor(`typeof picStore !== 'undefined' && !!picStore && !!document.querySelector('#entryList .tnm')`, 15000, '단어복습장 첫 화면(서버 저장 · 폴더 트리)');
  await openPicker(page);
  await uploadDb(page);
}
/* 단어복습장 첫 화면 → + → 예문 고르기 → 대본 DB 올리기 → 직접 입력으로 시작. 끝나면 작업 화면에 return */
async function openWork(page) {
  await page.waitFor(`typeof picStore !== 'undefined' && !!picStore && !document.getElementById('browseEmpty').hidden`, 15000, '단어복습장 첫 화면(서버 저장 · 폴더 없음)');
  await openPicker(page);
  await uploadDb(page);
  await typeInto(page, '#pk-directText', DIRECT);
  await page.waitFor(`!document.getElementById('pk-directStart').disabled`, 3000, '[예문 고르기 시작] 켜짐');
  await page.click('#pk-directStart');
  await page.waitFor(`!document.getElementById('pk-work').hidden && ${WORD} === 'return' && !!document.querySelector('#pk-panel .cand')`, 5000, '작업 화면(return · 후보 문장)');
}
/* 항목이 틀렸을 때 남길 화면 상태와 콘솔 오류 */
async function diagnose(page) {
  let st;
  try {
    st = JSON.stringify(await page.evaluate(`(() => { const $ = id => document.getElementById(id), t = id => ($(id) || {}).textContent || '', b = $('pk-panePic'), img = b && b.querySelector('img');
      return {picker: !!$('picker') && !$('picker').hidden, dbUp: $('pk-dbUp') ? !$('pk-dbUp').hidden : null, dbProg: t('pk-dbProg'), dbState: t('pk-dbState'), direct: t('pk-directStatus'),
        work: $('pk-work') ? !$('pk-work').hidden : null, word: ${WORD}, toast: t('pk-toast'), ask: $('pk-ask') && !$('pk-ask').hidden ? t('pk-askTitle') : '',
        panePic: b ? {hidden: b.hidden, display: getComputedStyle(b).display, img: img ? {src: img.src.slice(0, 32), complete: img.complete, w: img.naturalWidth} : null} : null,
        pics: {entry: $('pk-picsEntry') ? getComputedStyle($('pk-picsEntry')).display : null, openDisabled: $('pk-picsOpen') ? $('pk-picsOpen').disabled : null,
          view: $('pk-picsView') ? !$('pk-picsView').hidden : null, which: ($('pk-picsWhich') || {}).value, state: t('pk-picsState'), busy: $('pk-picsList') ? $('pk-picsList').getAttribute('aria-busy') : null,
          rows: [...document.querySelectorAll('#pk-picsList .pic-row')].map(r => r.dataset.key + '=' + ((r.querySelector('.pic-status') || {}).textContent || ''))},
        picq: window.__mock ? Object.keys(window.__mock.docs).filter(k => k.startsWith('picq/')) : null}; })()`));
  } catch (e) { st = '(화면 상태를 읽지 못함: ' + e.message + ')'; }
  return `\n       상태: ${st}\n       콘솔 오류(${page.errors.length}): ${page.errors.join(' | ') || '없음'}`;
}

/* ---------- 항목 실행 ---------- */
const {session, finish} = runner(diagnose);
await withServers(async start => {
  const app = await start(appFiles());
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

  await session('PC 1280×800 · 그림 보기(단어장 d1 · 최근 그린 그림)', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS), MOCK]}, openPickerFirst, [
    [4, '첫 화면 [그림 보기](PICTURES 상자) → 그림 보기 화면 · "최근 그린 그림" 목록이 at 최신 순(return, orbit) · 그림 칸 128px · 멈춘 장면 + ↻ · [단어장 그림 채우기] 꺼짐', async page => {
      const entry = await page.evaluate(`(() => { const e = document.getElementById('pk-picsEntry'), b = document.getElementById('pk-picsOpen');
        return {shown: !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0, drop: !!e && e.classList.contains('drop'),
          title: e ? (e.querySelector('.win') || {}).textContent : null, btn: b && b.textContent, disabled: b && b.disabled}; })()`);
      ok(entry.shown, '예문 고르기 첫 화면에 그림 보기 입구(#pk-picsEntry)가 안 보여요');
      ok(entry.drop, '입구 상자는 직접 입력 상자와 같은 .drop 이어야 해요');
      eq(entry.title, 'PICTURES', '입구 상자 창 제목');
      eq(entry.btn, '그림 보기', '#pk-picsOpen 글자');
      eq(entry.disabled, false, '#pk-picsOpen disabled');
      await page.click('#pk-picsOpen');
      await page.waitFor(listReady(['return', 'orbit']), 5000, '그림 보기 — 최근 그린 그림 목록(return, orbit 순서)');
      const v = await page.evaluate(`(() => { const $ = id => document.getElementById(id), s = $('pk-picsWhich');
        return {start: !$('pk-start').hidden, work: !$('pk-work').hidden, which: s.value, opts: [...s.options].map(o => [o.value, o.textContent]),
          fill: $('pk-picsFill').disabled, fillText: $('pk-picsFill').textContent, back: $('pk-picsBack').textContent}; })()`);
      ok(!v.start && !v.work, `그림 보기 화면인데 첫 화면(${v.start})·작업 화면(${v.work})이 보여요`);
      eq(v.which, 'recent', '#pk-picsWhich 값');
      eq(JSON.stringify(v.opts), JSON.stringify([['recent', '최근 그린 그림'], ['1', `${FOLDER} › ${DECK}`]]), '#pk-picsWhich 고르는 칸 [값, 글자]');
      eq(v.fill, true, '"최근 그린 그림"일 때 #pk-picsFill disabled');
      eq(v.fillText, '단어장 그림 채우기', '#pk-picsFill 글자');
      eq(v.back, '처음 화면으로', '#pk-picsBack 글자');
      await page.waitFor(`(${PICS}).rows.every(r => r.pic)`, 5000, '최근 그린 그림 두 줄 모두 그림이 보이기');
      const rows = (await page.evaluate(PICS)).rows;
      eq(JSON.stringify(rows.map(r => [r.word, r.status, r.h, r.ask])), JSON.stringify([['return', '그림 있음', 128, true], ['orbit', '그림 있음', 128, true]]),
        '줄마다 [단어, 상태, 그림 칸 높이, 메모 칸·다시 그리기]');
      ok(rows[0].mean.includes('돌아오다') && rows[1].mean.includes('궤도'), `뜻 글(return 은 req 의 뜻, orbit 은 그림 문서의 sense): ${JSON.stringify(rows.map(r => r.mean))}`);
      const svg = await page.evaluate(`fetch(document.querySelector('#pk-picsList .pic-row[data-key="return"] img.pic-img').src).then(r => r.text())`);
      ok(svg.includes('animation:none') && !svg.includes('animation-iteration-count'), '목록 그림은 움직이지 않는 장면(times: 0)이어야 해요');
      ok(await page.evaluate(`!!document.querySelector('#pk-picsList .pic-row[data-key="return"] .pic-replay')`), '움직이는 그림(return) 줄에 ↻ 가 없어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [5, '단어장 d1 을 고르면 줄이 단어장 순서(return, benefit, report) · 상태가 정확히 return=그림 있음 · benefit=그림 없음 · report=다시 그리기 요청됨 · 그림은 있는 줄만 · [단어장 그림 채우기] 켜짐', async page => {
      eq(await selectWhich(page, '1'), '1', '#pk-picsWhich 에서 고른 값(단어장 d1)');
      await page.waitFor(listReady(['return', 'benefit', 'report']), 5000, '단어장 d1 목록(return, benefit, report)');
      eq(await page.evaluate(STATUSES), JSON.stringify(['그림 있음', '그림 없음', '다시 그리기 요청됨']), '줄마다 상태(return, benefit, report)');
      eq(await page.evaluate(`document.getElementById('pk-picsFill').disabled`), false, '단어장을 고른 뒤 #pk-picsFill disabled');
      await page.waitFor(`(${PICS}).rows[0].pic`, 5000, 'return 줄 그림이 보이기');
      const rows = (await page.evaluate(PICS)).rows;
      eq(JSON.stringify(rows.map(r => [r.word, r.pic, r.h, r.ask])), JSON.stringify([['return', true, 128, true], ['benefit', false, 0, true], ['report', false, 0, true]]),
        '줄마다 [단어, 그림이 보이는지, 그림 칸 높이, 메모 칸·다시 그리기]');
      ok(rows[0].mean.includes('돌아오다, 돌아가다') && rows[2].mean.includes('보고서'), `뜻 글(단어장 단어의 뜻): ${JSON.stringify(rows.map(r => r.mean))}`);
      await shot(page, 'picker_picsview_1280x800.png');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [6, '[단어장 그림 채우기] → picq/benefit.reason=fill · picq/report 메모(나나가 주는 쪽) 그대로 · 그림 있는 return 은 요청 없음 · 토스트 "그림 요청 1개…" · 목록을 다시 그리지 않고 benefit 상태만 그림 대기 중', async page => {
      await page.evaluate(`document.querySelectorAll('#pk-picsList .pic-row').forEach(r => { r.dataset.e2e = 'kept'; })`);   // 목록을 통째로 다시 그리면 이 표시가 사라진다
      await page.click('#pk-picsFill');
      await page.waitFor(`!!window.__mock.docs['picq/benefit']`, 5000, '[단어장 그림 채우기] 뒤 picq/benefit 문서가 생기기');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_TOAST(1))}`, 5000, `토스트 "${FILL_TOAST(1)}"`);
      const d = await page.evaluate(`(() => { const d = window.__mock.docs; return {benefit: d['picq/benefit'], report: d['picq/report'], ret: d['picq/return'] || null}; })()`);
      eq(d.benefit.reason, 'fill', 'picq/benefit.reason');
      eq(d.benefit.example, 'Sharing snacks is one benefit of living together.', 'picq/benefit.example(단어장 단어의 예문)');
      eq(d.report.reason, 'redraw', 'picq/report.reason(다시 그리기 요청 그대로)');
      eq(d.report.memo, '나나가 주는 쪽', 'picq/report.memo(덮어쓰지 않음)');
      eq(d.ret, null, '그림이 있는 return 의 picq 문서');
      await page.waitFor(`${STATUSES} === ${JSON.stringify(JSON.stringify(['그림 있음', '그림 대기 중', '다시 그리기 요청됨']))}`, 3000, '채운 뒤 상태(return=그림 있음 · benefit=그림 대기 중 · report=다시 그리기 요청됨)');
      eq(await page.evaluate(`[...document.querySelectorAll('#pk-picsList .pic-row')].map(r => r.dataset.e2e).join()`), 'kept,kept,kept', '채운 뒤 목록 줄(다시 그리지 않고 상태 글자만 바꿔야 해요)');
      eq(await page.evaluate(`document.getElementById('pk-picsFill').disabled`), false, '채운 뒤 #pk-picsFill disabled');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [7, '"최근 그린 그림" return 줄 메모 "비교로" + [다시 그리기] → picq/return {reason:redraw, memo:비교로, example: pics/return.req.example} · 토스트 · 그 줄만 다시 그리기 요청됨 · 메모 비움', async page => {
      eq(await selectWhich(page, 'recent'), 'recent', '#pk-picsWhich 에서 고른 값');
      await page.waitFor(listReady(['return', 'orbit']), 5000, '최근 그린 그림 목록(return, orbit)');
      eq(await page.evaluate(`document.getElementById('pk-picsFill').disabled`), true, '"최근 그린 그림"으로 돌아온 뒤 #pk-picsFill disabled');
      const ROW = '#pk-picsList .pic-row[data-key="return"]';
      await page.evaluate(`document.querySelectorAll('#pk-picsList .pic-row').forEach(r => { r.dataset.e2e = 'kept'; })`);
      await typeInto(page, `${ROW} .pic-memo`, '비교로');
      await page.click(`${ROW} .pic-redo`);
      await page.waitFor(`!!window.__mock.docs['picq/return']`, 3000, '[다시 그리기] 뒤 picq/return 문서가 생기기');
      const req = await page.evaluate(`window.__mock.docs['picq/return']`);
      eq(req.reason, 'redraw', 'picq/return.reason');
      eq(req.memo, '비교로', 'picq/return.memo');
      eq(req.example, PIC_REQ.example, 'picq/return.example(pics/return.req.example 그대로)');
      eq(req.translation, PIC_REQ.translation, 'picq/return.translation(req 그대로)');
      eq(JSON.stringify(req.senses), JSON.stringify(PIC_REQ.senses), 'picq/return.senses(req 그대로)');
      eq(req.word, 'return', 'picq/return.word');
      ok(!('example2' in req) && !('translation2' in req), 'req 에 없는 둘째 예문 키가 들어갔어요');
      await page.waitFor(`${TOAST} === '그림을 다시 그려 달라고 적어 두었어요.'`, 3000, '토스트 "그림을 다시 그려 달라고 적어 두었어요."');
      await page.waitFor(`${STATUSES} === ${JSON.stringify(JSON.stringify(['다시 그리기 요청됨', '그림 있음']))}`, 3000, '요청한 뒤 상태(return=다시 그리기 요청됨 · orbit=그림 있음)');
      eq(await page.evaluate(`document.querySelector('${ROW} .pic-memo').value`), '', '요청한 뒤 메모 칸(비움)');
      eq(await page.evaluate(`[...document.querySelectorAll('#pk-picsList .pic-row')].map(r => r.dataset.e2e).join()`), 'kept,kept', '요청한 뒤 목록 줄(다시 그리지 않고 상태 글자만 바꿔야 해요)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  // 휴대폰은 예문 고르기를 열지 않지만(PICK_SCREEN), 아이패드 화면 나누기·Slide Over 는 연 뒤에 창을 320px 안팎까지 좁힐 수 있다
  await session('PC 1280×800 → 좁은 창 · 그림 보기(단어장 d1)', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS), MOCK]}, openPickerFirst, [
    [9, '그림 보기(단어장 d1)를 연 채로 창을 640×900 · 480×900 · 360×800 으로 줄여도(다시 불러오지 않음) 줄마다 글자 열 200px 이상(한 열로 쌓이면 줄 안 폭 그대로) · 단어가 한 줄 · 그림 칸은 높이 128px·2:1 그대로 줄 안에 · 가로로 넘치지 않음', async page => {
      await page.click('#pk-picsOpen');
      await page.waitFor(listReady(['return', 'orbit']), 5000, '그림 보기 — 최근 그린 그림 목록');
      eq(await selectWhich(page, '1'), '1', '#pk-picsWhich 에서 고른 값(단어장 d1)');
      await page.waitFor(listReady(['return', 'benefit', 'report']), 5000, '단어장 d1 목록(return, benefit, report)');
      await page.waitFor(`(${PICS}).rows[0].pic`, 5000, 'return 줄 그림이 보이기');
      for (const [w, h] of [[640, 900], [480, 900], [360, 800]]) {
        await page.send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: false});
        await page.waitFor(`innerWidth === ${w} && innerHeight === ${h}`, 3000, `창이 ${w}×${h} 로 바뀌기`);
        const m = await page.evaluate(ROW_FIT), at = `${w}×${h}`;
        ok(m.overflow <= 0, `${at}: 페이지가 가로로 ${m.overflow}px 넘쳐요`);
        eq(m.rows.map(r => r.key).join(), 'return,benefit,report', `${at} 줄`);
        for (const r of m.rows) {
          ok(r.text >= 200 || Math.abs(r.text - r.inner) <= 1, `${at} ${r.key}: 글자 열이 ${r.text}px 예요(200px 이상이거나, 한 열로 쌓였으면 줄 안 폭 ${r.inner}px 이어야 해요)`);
          ok(r.word < 2 * r.lh, `${at} ${r.key}: 단어가 한 줄에 안 들어가요(높이 ${r.word}px · 줄 높이 ${r.lh}px)`);
        }
        const pic = m.rows[0].pic;
        ok(pic, `${at}: return 줄 그림 칸이 안 보여요`);
        eq(pic.h, 128, `${at} return 그림 칸 높이(px)`);
        eq(pic.ratio, 2, `${at} return 그림 가로/세로`);
        ok(pic.inside, `${at}: return 그림 칸이 줄 밖으로 삐져나와요`);
        if (w === 480) await shot(page, 'picker_picsview_480x900.png');
      }
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · db 없음(window.claude 없이, 이 기기 저장)', {url: URL_, width: 1280, height: 800}, async page => {
    await page.waitFor(`!!document.querySelector('#entryList .tree')`, 15000, '단어복습장 첫 화면(이 기기 저장)');
    ok(await page.evaluate(`typeof window.claude === 'undefined' && picStore === null`), 'window.claude 나 그림 저장소가 있어요(가짜 claude 없이 열어야 해요)');
    await openPicker(page);                                                // db 가 없으면 예문 고르기 첫 화면은 대본 DB 올리기 판(로그인 안내)
  }, [
    [8, `db 없음: 예문 고르기 첫 화면에 그림 보기 입구가 보이고 #pk-picsOpen 은 disabled · 안내 "${NO_DB}" · 콘솔 오류 0`, async page => {
      const e = await page.evaluate(`(() => { const $ = id => document.getElementById(id), shown = el => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
        return {entry: shown($('pk-picsEntry')), disabled: $('pk-picsOpen') ? $('pk-picsOpen').disabled : null, note: shown($('pk-picsNote')) ? $('pk-picsNote').textContent : null}; })()`);
      ok(e.entry, '그림 보기 입구(#pk-picsEntry)가 안 보여요');
      eq(e.disabled, true, '#pk-picsOpen disabled');
      eq(e.note, NO_DB, '보이는 안내(#pk-picsNote)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);
});
finish();

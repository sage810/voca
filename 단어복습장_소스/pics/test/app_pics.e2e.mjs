// 단어복습장 카드 뒷면 뜻 그림 — 브라우저 확인 (헤드리스 Edge·Chrome + DevTools 프로토콜, 의존성 없음)
// 실행: node 단어복습장_소스/build_app.js && node 단어복습장_소스/pics/test/app_pics.e2e.mjs [사진 폴더]
//   항목마다 PASS/FAIL 을 적고, 모두 맞으면 끝에 PASS n/n(종료 코드 0). 하나라도 틀리면 틀린 항목 번호를 적고 종료 코드 1.
//   틀린 항목은 까닭(어느 조건이 틀렸는지)과 그때의 화면 상태(보이는 화면·창·카드·#flashPic)·콘솔 오류를 함께 적는다.
//   사진 폴더를 주면 휴대폰(390×844)·PC(1280×800) 카드 뒷면 사진을 거기에 남긴다(눈으로 볼 때).
// 가짜 claude(picker/test/mock_claude.js)의 db 에 단어장 하나(data/users/u-test/f1·d1·d1p0)와 그림 문서(pics/*)를 넣고 앱을 연다.
//   return·report 그림 = fixtures/return.scene.svg (캐릭터_시안 card_template.html 의 return 장면을 설계도 형식으로 옮긴 것)
//   항목 실행·서버는 e2e_util.mjs(picker_pics.e2e.mjs 와 같이 씀)
import { MOCK, SCENE, SHOTS, ok, eq, shot, picRead, appFiles, withServers, runner } from './e2e_util.mjs';

/* ---------- 시험 단어장 · 그림 문서 ---------- */
const FOLDER = '그림 확인', DECK = '그림 단어', AT = '2026-12-17T09:00:00.000Z';
const WORDS = [
  {word: 'return', senses: [{pos: '동사', text: '돌아오다, 돌아가다'}], before: 'Rei ', blank: 'returned', after: ' to the house before it got dark.',
    translation: '레이는 어두워지기 전에 집으로 돌아왔다.', source: '시험 예문'},
  {word: 'report', senses: [{pos: '동사', text: '알리다'}, {pos: '명사', text: '보고서'}], before: 'Nana will ', blank: 'report', after: ' the news to Rei.',
    translation: '나나가 레이에게 소식을 알릴 것이다.', source: '시험 예문',
    ex2: {before: 'Rei read the ', blank: 'report', after: ' twice.', translation: '레이는 그 보고서를 두 번 읽었다.'}},
  {word: 'benefit', senses: [{pos: '명사', text: '이익, 혜택'}], before: 'Sharing snacks is one ', blank: 'benefit', after: ' of living together.',
    translation: '간식을 나눠 먹는 것은 함께 사는 좋은 점이다.', source: '시험 예문'},
  {word: 'orbit', senses: [{pos: '명사', text: '궤도'}], before: 'The moon stays in ', blank: 'orbit', after: ' around the earth.',
    translation: '달은 지구 둘레의 궤도에 머문다.', source: '시험 예문'},
  {word: 'stub', senses: [{pos: '명사', text: '토막, 남은 부분'}], before: 'Nana kept the ticket ', blank: 'stub', after: ' as a souvenir.',
    translation: '나나는 표의 남은 부분을 기념으로 간직했다.', source: '시험 예문'},
  {word: 'vanish', senses: [{pos: '동사', text: '사라지다'}], before: 'The cookies ', blank: 'vanished', after: ' in a minute.',
    translation: '쿠키가 1분 만에 사라졌다.', source: '시험 예문'},
];
const IDX = Object.fromEntries(WORDS.map((w, i) => [w.word, i]));
const ALT = {return: '레이가 집에서 나갔다가 돌아오는 그림', report: '시험용 report 그림(return 장면을 빌려 씀)'};
const NOBODY = SCENE.replace('data-char="rei"', 'data-char="nobody"');
if (NOBODY === SCENE) throw new Error('fixtures/return.scene.svg 에 data-char="rei" 자리가 없어요');
const DOCS = {
  'data/users/u-test/meta': {seeded: true},                                  // 예시 폴더를 심지 않게
  'data/users/u-test/f1': {id: 1, name: FOLDER, parentId: null, createdAt: 1},
  'data/users/u-test/d1': {id: 1, folderId: 1, name: DECK, importedAt: 1, parts: 1, count: WORDS.length},
  'data/users/u-test/d1p0': {words: WORDS},
  'pics/return': {word: 'return', kind: 'motion', scene: SCENE, alt: ALT.return, sense: '돌아오다', v: 1, at: AT},
  'pics/report': {word: 'report', kind: 'motion', scene: SCENE, alt: ALT.report, sense: '알리다', v: 1, at: AT},
  // benefit 은 그림 문서가 없다
  'pics/orbit': {word: 'orbit', kind: 'metaphor', asset: 'test404', alt: '시험용 없는 자산', sense: '궤도', v: 1, at: AT},
  'pics/stub': {word: 'stub', kind: 'motion', at: AT},                       // scene·asset 둘 다 없는 문서
  'pics/vanish': {word: 'vanish', kind: 'motion', scene: NOBODY, alt: '시험용 모르는 캐릭터', sense: '사라지다', v: 1, at: AT},
};
/* "고르면 바로 보내기"로 오는 그림 없는 단어 하나 (예문고르기 exportRow 의 칸 모양: 뜻은 품사 span, 예문은 <b>) */
const ADD = {f: '매일 조금씩!', d: 'DAY 1', r: ['glimpse', '<span class="pos noun">명사</span>잠깐 봄, 흘낏 봄',
  'Through the fog, Rei caught a <b>glimpse</b> of the house.', '안개 사이로 레이는 집을 잠깐 보았다.', '시험 예문']};
/* 가짜 claude 보다 먼저 도는 스크립트: 가짜 db 에 위 문서를 넣는다. extra = {docDelay …, docs: 더 넣을 문서} */
const seed = (extra = {}) => `(() => { try { if (!localStorage.getItem('__mockClaude')) localStorage.setItem('__mockClaude', ${JSON.stringify(JSON.stringify({...extra, docs: {...DOCS, ...extra.docs}}))}); } catch (e) {} })();`;
/* "고르면 바로 보내기"가 단어 하나를 싣는 주소 — 예문고르기 sendOne 과 같은 모양: ?t=시각#add=base64url(UTF-8 JSON {f: 폴더, d: 단어장, r: [단어, 뜻, 예문, 예문해석, 출처]}) (앱의 decodeAddHash 가 읽음) */
const addUrl = (base, o) => `${base}?t=1#add=${Buffer.from(JSON.stringify(o), 'utf8').toString('base64url')}`;

/* ---------- 화면에서 읽는 식 ---------- */
const PROG = `document.getElementById('cardProgText').textContent`;
const BACK_WORD = `(() => { const b = document.getElementById('flashBody'); return b.classList.contains('back') ? b.querySelector('.fw').textContent : ''; })()`;
const IMG_SRC = `((document.querySelector('#flashPic img.pic-img') || {}).src || '')`;
const SVG_TEXT = `fetch(document.querySelector('#flashPic img.pic-img').src).then(r => r.text())`;
const PIC_SHOWN = `(() => { const b = document.getElementById('flashPic'), i = b && b.querySelector('img.pic-img'); return !!b && !b.hidden && !!i && i.complete && i.naturalWidth > 0; })()`;
const FW_SHOWN = `(() => { const el = document.querySelector('#flashBody .fw'); return !!el && getComputedStyle(el).visibility !== 'hidden' && el.getBoundingClientRect().height > 0; })()`;
const BOX = `(() => { const b = document.getElementById('flashPic'); return b && {hidden: b.hidden, display: getComputedStyle(b).display, imgs: b.querySelectorAll('img').length, redraw: !!document.querySelector('#flashBody .pic-redraw')}; })()`;
const DIALOG_OPEN = `!document.getElementById('dialog').hidden`;
/* 카드 뒷면에 [다시 그리기]·그 아래 글자가 없다 — 클래스(.pic-redraw · .pic-note)로도, 글자("다시 그리기")로도, 버튼 수로도(↻ 뿐) 본다 */
const REDRAW_GONE = `(() => { const b = document.getElementById('flashBody');
  return !b.querySelector('.pic-redraw, .pic-note') && !b.textContent.includes('다시 그리기') && [...b.querySelectorAll('button')].every(e => e.classList.contains('pic-replay')); })()`;
const FW_TOP = `document.querySelector('#flashBody .fw').getBoundingClientRect().top`;

/* selector 중 글자가 text 인 요소를 진짜 마우스로 누른다 */
async function clickText(page, selector, text) {
  const found = await page.evaluate(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.textContent.trim() === ${JSON.stringify(text)});
    if (el) el.setAttribute('data-e2e-hit', ''); return !!el; })()`);
  ok(found, `"${text}" 을(를) 찾지 못했어요 (${selector})`);
  try { await page.click('[data-e2e-hit]'); }
  finally { await page.evaluate(`document.querySelectorAll('[data-e2e-hit]').forEach(e => e.removeAttribute('data-e2e-hit'))`); }
}
/* 첫 화면 → 폴더 → 단어장 → 공부 방법 고르기 화면 */
async function openMode(page) {
  await page.waitFor(`!!document.querySelector('#entryList .tnm')`, 15000, '첫 화면 폴더 트리');
  await clickText(page, '#entryList .tnm', FOLDER);
  // 폴더 화면은 트리를 먼저 그리고, 경로 줄(#crumb)·"이 폴더 전체 복습"(#btnStudyFolder)을 db 를 더 읽은 뒤에 보인다 — 그만큼 트리가 아래로 밀린다.
  // 다 그려진 뒤에 눌러야 엉뚱한 곳을 누르지 않는다(이 기기 저장 = IndexedDB 는 읽기마다 따로 돌아 그 사이가 벌어진다)
  await page.waitFor(`!!document.querySelector('#entryList .tdk .dn') && !document.getElementById('crumb').hidden && !document.getElementById('btnStudyFolder').hidden`, 5000, '폴더 화면(단어장 줄·경로 줄·전체 복습 버튼)');
  await clickText(page, '#entryList .tdk .dn', DECK);
  await page.waitFor(`!document.getElementById('view-mode').hidden`, 5000, '공부 방법 고르기 화면');
}
/* 공부 방법 고르기 → 단어 카드(순서대로). 끝나면 첫 카드(return) 앞면 */
async function openCards(page) {
  await openMode(page);
  await page.click('#view-mode [data-mode="card"]');
  await page.waitFor(DIALOG_OPEN, 5000, '카드 순서 창');
  await page.click('#dialogOk');                                             // 기본값 = 순서대로
  await page.waitFor(`!document.getElementById('view-card').hidden && document.getElementById('flashBody').classList.contains('front')`, 5000, '단어 카드 앞면');
  eq(await page.evaluate(PROG), `1 / ${WORDS.length}`, '첫 카드 번호');
}
/* 지금 뒷면의 그림이 자리를 잡을 때까지: 앱의 그림 읽기가 끝나고, 이미지가 있으면 다 불러와 칸이 보이거나(성공) 숨은 채로(실패) 정해질 때까지.
   그림은 뒷면을 그린 뒤에 늦게 떠서 [이전]·[다음]을 아래로 민다 — 그 전에 버튼 자리를 재면 엉뚱한 곳(카드)을 누르게 된다 */
async function settle(page) {
  const word = await page.evaluate(`(typeof picStore !== 'undefined' && picStore && document.getElementById('flashBody').classList.contains('back')) ? document.querySelector('#flashBody .fw').textContent : ''`);
  if (!word) return;
  await picRead(page, word);
  await page.waitFor(`(() => { const b = document.getElementById('flashPic'), i = b && b.querySelector('img.pic-img'); return !i || (i.complete && b.hidden === (i.naturalWidth === 0)); })()`, 5000, `${word} 그림 자리 잡기`);
}
/* i 번째(0부터) 카드의 뒷면을 연다: [다음]·[이전]으로 가서 앞면이면 카드를 한 번 누른다 */
async function showBack(page, i) {
  for (let n = 0; n < WORDS.length * 2; n++) {
    const cur = await page.evaluate(`parseInt(${PROG}, 10) - 1`);
    if (cur === i) break;
    await settle(page);
    await page.click(cur < i ? '#btnCardNext' : '#btnPrev');
  }
  if (await page.evaluate(`document.getElementById('flashBody').classList.contains('front')`)) await page.click('#flashBody .fw');
  await page.waitFor(`${BACK_WORD} === ${JSON.stringify(WORDS[i].word)}`, 3000, `${WORDS[i].word} 뒷면`);
}
/* 그림 칸이 있고 숨어 있으며(display:none) 카드 글은 보인다 */
async function expectNoPicture(page, word) {
  const st = await page.evaluate(BOX);
  ok(st, `${word} 뒷면에 그림 칸(#flashPic)이 없어요`);
  ok(st.hidden && st.display === 'none', `${word} 그림 칸이 숨지 않았어요 (hidden=${st.hidden}, display=${st.display})`);
  ok(await page.evaluate(FW_SHOWN), `${word} 카드 글(.fw)이 안 보여요`);
  return st;
}
/* 앱이 먼저 시작한 그림 요청(picq) 읽기가 끝난 뒤까지 — 한 번 더 읽어 그 답을 기다린다(가짜 db 는 읽은 차례대로 답한다) */
const reqRead = (page, word) => page.evaluate(`picStore.requestOf(${JSON.stringify(word)}).then(() => true)`);
/* 항목이 틀렸을 때 남길 화면 상태와 콘솔 오류 — 흔들림을 나중에 알아볼 수 있게 */
async function diagnose(page) {
  let st;
  try {
    st = JSON.stringify(await page.evaluate(`(() => { const $ = id => document.getElementById(id), b = $('flashPic'), img = b && b.querySelector('img'), note = b && b.querySelector('.pic-note');
      return {view: [...document.querySelectorAll('.content > section')].filter(s => !s.hidden).map(s => s.id).join(','), bar: $('barTitle').textContent,
        dialog: $('dialog').hidden ? '' : $('dialogTitle').textContent, actions: !$('actions').hidden, card: $('cardProgText').textContent, side: $('flashBody').className,
        word: (document.querySelector('#flashBody .fw') || {}).textContent || '', tree: [...document.querySelectorAll('#entryList .tnm, #entryList .tdk .dn')].map(e => e.textContent.trim()).join('/'),
        fpic: b ? {hidden: b.hidden, display: getComputedStyle(b).display, cls: b.className, redraw: !!b.querySelector('.pic-redraw'), note: note ? note.textContent : null,
          img: img ? {src: img.src.slice(0, 32), complete: img.complete, w: img.naturalWidth, alt: img.alt} : null} : null}; })()`));
  } catch (e) { st = '(화면 상태를 읽지 못함: ' + e.message + ')'; }
  return `\n       상태: ${st}\n       콘솔 오류(${page.errors.length}): ${page.errors.join(' | ') || '없음'}`;
}

/* ---------- 항목 실행 ---------- */
const {session, finish} = runner(diagnose);
await withServers(async start => {
  const FILES = appFiles({'/_blob/test404': 404});
  const app = await start(FILES);
  const csp = await start({...FILES, '/app.html': {...FILES['/app.html'], headers: {'Content-Security-Policy': "img-src 'self' data:"}}});
  const URL_ = app.origin + '/app.html';

  await session('휴대폰 390×844 · 가짜 claude', {url: URL_, width: 390, height: 844, initScripts: [seed(), MOCK]}, openCards, [
    [1, 'return 뒷면: 그림 칸 128px(영어 단어 위 가운데) · SVG 3번 반복 · ↻ 누르면 1번 · 카드 번호 그대로', async page => {
      await showBack(page, IDX.return);
      await page.waitFor(PIC_SHOWN, 5000, 'return 그림이 보이기');
      const g = await page.evaluate(`(() => {
        const body = document.getElementById('flashBody'), b = document.getElementById('flashPic'), r = b.getBoundingClientRect(), i = b.querySelector('img.pic-img').getBoundingClientRect();
        return {h: r.height, top: body.firstElementChild === b && b.nextElementSibling === body.querySelector('.fw'), off: Math.abs((i.left + i.width / 2) - (r.left + r.width / 2))};
      })()`);
      eq(g.h, 128, '그림 칸 높이(px)');
      ok(g.top, '그림 칸이 뒷면 맨 위, 영어 단어(.fw) 바로 위에 있어야 해요');
      ok(g.off < 1, `그림이 가운데가 아니에요(${g.off}px 어긋남)`);
      ok((await page.evaluate(SVG_TEXT)).includes('animation-iteration-count:3'), '처음 그림의 SVG 글에 animation-iteration-count:3 이 없어요');
      const prog = await page.evaluate(PROG), src = await page.evaluate(IMG_SRC);
      await page.click('#flashPic .pic-replay');
      await page.waitFor(`${IMG_SRC} !== ${JSON.stringify(src)}`, 3000, '↻ 를 누른 뒤 새 그림');
      ok((await page.evaluate(SVG_TEXT)).includes('animation-iteration-count:1'), '↻ 뒤 SVG 글에 animation-iteration-count:1 이 없어요');
      eq(await page.evaluate(PROG), prog, '↻ 를 누른 뒤 카드 번호');
      eq(await page.evaluate(BACK_WORD), 'return', '↻ 를 누른 뒤 보이는 카드');
    }],
    [10, '↻ 에 포커스를 두고 Enter·Space: 카드는 그대로, 그림만 1번 다시', async page => {
      await showBack(page, IDX.return);
      await page.waitFor(PIC_SHOWN, 5000, 'return 그림이 보이기');
      const prog = await page.evaluate(PROG);
      for (const k of ['Enter', 'Space']) {
        ok(await page.evaluate(`(() => { const b = document.querySelector('#flashPic .pic-replay'); if (b) b.focus(); return !!b && document.activeElement === b; })()`), '↻ 에 포커스를 줄 수 없어요');
        const src = await page.evaluate(IMG_SRC);
        await page.key(k);
        eq(await page.evaluate(PROG), prog, `${k} 뒤 카드 번호`);
        eq(await page.evaluate(BACK_WORD), 'return', `${k} 뒤 보이는 카드`);
        await page.waitFor(`${IMG_SRC} !== ${JSON.stringify(src)}`, 3000, `${k} 뒤 새 그림`);
        ok((await page.evaluate(SVG_TEXT)).includes('animation-iteration-count:1'), `${k} 뒤 SVG 글에 animation-iteration-count:1 이 없어요`);
      }
    }],
    [2, 'report(예문 둘) 뒷면: 그림 칸 96px', async page => {
      await showBack(page, IDX.report);
      await page.waitFor(PIC_SHOWN, 5000, 'report 그림이 보이기');
      eq(await page.evaluate(`document.getElementById('flashPic').getBoundingClientRect().height`), 96, 'report 그림 칸 높이(px)');
    }],
    [3, 'benefit(그림 문서 없음) 뒷면: 그림 칸 숨김', async page => {
      await showBack(page, IDX.benefit);
      await picRead(page, 'benefit');
      eq((await expectNoPicture(page, 'benefit')).imgs, 0, 'benefit 그림 칸의 이미지 수');
    }],
    [4, 'orbit(자산 404)·stub(scene·asset 없음) 뒷면: 그림 칸 숨김 · 카드 글은 보임', async page => {
      await showBack(page, IDX.orbit);
      // 칸은 바로 열렸다가(자리 잡기) 자산을 끝내 못 불러오면(404) 닫힌다
      await page.waitFor(`(() => { const b = document.getElementById('flashPic'), i = b && b.querySelector('img.pic-img'); return !!i && i.complete && b.hidden; })()`, 5000, 'orbit 자산을 못 불러와(404) 그림 칸이 닫히기');
      await expectNoPicture(page, 'orbit');
      await showBack(page, IDX.stub);
      await picRead(page, 'stub');
      eq((await expectNoPicture(page, 'stub')).imgs, 0, 'stub 그림 칸의 이미지 수');
    }],
    [9, 'vanish(모르는 캐릭터 data-char="nobody" 장면) 뒷면: 그림 칸 숨김 · 카드 글은 보임', async page => {
      await showBack(page, IDX.vanish);
      // 숨기는 경로에서도 pic-box 가 붙어야 .pic-box[hidden]{display:none} 이 늘 먹는다(판단 R15a)
      await page.waitFor(`!!document.querySelector('#flashPic.pic-box')`, 3000, '숨긴 그림 칸에 pic-box 클래스');
      eq((await expectNoPicture(page, 'vanish')).imgs, 0, 'vanish 그림 칸의 이미지 수');
    }],
  ]);

  // 카드에서는 다시 그리기를 하지 않는다(다시 그리기는 예문 고르기 "그림 보기"에서) — 옛 화면은 PC 카드에서만 [다시 그리기]를 붙이고, 다시 그리기 요청이 있는 단어에만 그 아래 "다시 그리기 요청됨"을 적었다.
  // 그 옛 모양이 다시 나오면 틀리도록 두 단어에 db 요청을 넣어 둔다: return = 다시 그리기(redraw · 메모 있음), report = 채우기(fill)
  const RETURN_REDRAW = {word: 'return', senses: [{pos: '동사', text: '돌아오다, 돌아가다'}], example: 'Rei returned to the house before it got dark.',
    translation: '레이는 어두워지기 전에 집으로 돌아왔다.', reason: 'redraw', memo: '비교로', at: AT};
  const REPORT_FILL = {word: 'report', senses: [{pos: '동사', text: '알리다'}, {pos: '명사', text: '보고서'}], example: 'Nana will report the news to Rei.',
    translation: '나나가 레이에게 소식을 알릴 것이다.', example2: 'Rei read the report twice.', translation2: '레이는 그 보고서를 두 번 읽었다.', reason: 'fill', at: AT};
  await session('PC 1280×800 · 가짜 claude', {url: URL_, width: 1280, height: 800, initScripts: [seed({docs: {'picq/return': RETURN_REDRAW, 'picq/report': REPORT_FILL}}), MOCK]}, openCards, [
    [5, '카드 뒷면에 [다시 그리기]·상태 글자가 없다: PC 1280×800 · 휴대폰 390×844 모두(db 에 다시 그리기·채우기 요청이 있어도) · 그림 칸(128·96px)과 ↻ 는 그대로', async page => {
      const expectGone = async (word, height, size) => {
        await showBack(page, IDX[word]);
        await page.waitFor(PIC_SHOWN, 5000, `${size} ${word} 그림이 보이기`);
        await reqRead(page, word);                                           // 앱이 요청을 읽고 칸에 글자를 적을 만큼 기다린 뒤 본다(옛 화면은 그림이 뜬 다음 요청을 읽고서야 글자를 적었다)
        ok(await page.evaluate(REDRAW_GONE), `${size} ${word} 뒷면에 [다시 그리기]·글자가 보여요`);
        const g = await page.evaluate(`(() => { const b = document.getElementById('flashPic'); return {h: b.getBoundingClientRect().height, replay: !!b.querySelector('.pic-replay')}; })()`);
        eq(g.h, height, `${size} ${word} 그림 칸 높이(px)`);
        ok(g.replay, `${size} ${word} 그림 칸에 ↻ 가 없어요`);
      };
      await expectGone('return', 128, 'PC');
      await shot(page, 'card_back_1280x800.png');
      await expectGone('report', 96, 'PC');
      await page.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: false});
      await page.waitFor(`innerWidth === 390 && innerHeight === 844 && !matchMedia(PICK_SCREEN).matches`, 3000, '화면이 390×844 로 바뀌기');
      await expectGone('return', 128, '390×844');                            // 이전 → return 뒷면을 휴대폰 크기로 다시 그린다
      await expectGone('report', 96, '390×844');
    }],
  ]);

  await session('휴대폰 390×844 · 동작 줄이기', {url: URL_, width: 390, height: 844, initScripts: [seed(), MOCK], reducedMotion: true}, openCards, [
    [6, '동작 줄이기: 뒷면을 열면 처음부터 멈춘 장면(animation:none) · ↻ 는 1번', async page => {
      await showBack(page, IDX.return);
      await page.waitFor(PIC_SHOWN, 5000, 'return 그림이 보이기');
      const svg = await page.evaluate(SVG_TEXT);
      ok(svg.includes('animation:none'), '동작 줄이기인데 SVG 글에 animation:none 이 없어요');
      ok(!svg.includes('animation-iteration-count'), '동작 줄이기인데 반복 횟수가 들어갔어요');
      await shot(page, 'card_back_390x844.png');
      const src = await page.evaluate(IMG_SRC);
      await page.click('#flashPic .pic-replay');
      await page.waitFor(`${IMG_SRC} !== ${JSON.stringify(src)}`, 3000, '↻ 를 누른 뒤 새 그림');
      ok((await page.evaluate(SVG_TEXT)).includes('animation-iteration-count:1'), '동작 줄이기에서 ↻ 를 누르면 1번 움직여야 해요');
      if (SHOTS) { await showBack(page, IDX.report); await page.waitFor(PIC_SHOWN, 5000, 'report 그림이 보이기'); await shot(page, 'card_back_390x844_ex2.png'); }
    }],
  ]);

  await session('휴대폰 390×844 · 그림 읽기 0.8초 지연', {url: URL_, width: 390, height: 844, initScripts: [seed({docDelay: {'pics/return': 800}}), MOCK]}, openCards, [
    [7, 'return 그림을 읽는 사이(0.8초) 다음 카드로 넘기면 1초 뒤에도 다음 카드에 return 그림이 없다', async page => {
      await page.click('#flashBody .fw');                                   // return 뒷면 — pics/return 읽기가 0.8초 걸린다
      const t0 = Date.now();
      await page.click('#flashBody .fw');                                   // 바로 다음 카드(report) 앞면
      await page.click('#flashBody .fw');                                   // report 뒷면 — 제 그림은 바로 온다
      eq(await page.evaluate(BACK_WORD), 'report', '넘긴 카드');
      ok(Date.now() - t0 < 600, `넘기는 데 ${Date.now() - t0}ms 걸려 return 읽기가 이미 끝났을 수 있어요(시험이 뜻이 없음)`);
      await picRead(page, 'return');                                       // 늦은 return 읽기(0.8초)가 끝나고 앱이 그 뒤 할 일을 마칠 때까지
      ok(Date.now() - t0 >= 600, `return 읽기가 ${Date.now() - t0}ms 만에 끝났어요 — 지연(0.8초)이 안 걸려 시험이 뜻이 없어요`);
      await page.waitFor(PIC_SHOWN, 3000, 'report 그림이 보이기');
      const alts = await page.evaluate(`[...document.querySelectorAll('#flashBody img')].map(i => i.alt)`);
      ok(!alts.includes(ALT.return), '다음 카드(report)에 return 그림이 떴어요');
      eq(JSON.stringify(alts), JSON.stringify([ALT.report]), 'report 카드의 그림');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · db 없음(window.claude 없이, 이 기기 저장)', {url: URL_, width: 1280, height: 800}, async page => {
    await page.waitFor(`!!document.querySelector('#entryList .tree')`, 15000, '첫 화면');
    ok(await page.evaluate(`typeof window.claude === 'undefined'`), 'window.claude 가 있어요(가짜 claude 없이 열어야 해요)');
    await page.evaluate(`(async () => { const fid = await Store.addFolder(${JSON.stringify(FOLDER)}, null);
      await Store.addDeck(fid, ${JSON.stringify(DECK)}, ${JSON.stringify(WORDS)}); await openBrowse(null); })()`);
    await openCards(page);
  }, [
    [8, 'db 없음: 뒷면 그림 칸 숨김 · [다시 그리기] 없음 · 카드는 지금처럼 넘어감 · 콘솔 오류 0', async page => {
      for (const word of ['return', 'report']) {
        await showBack(page, IDX[word]);                                   // db 가 없으면 그림을 읽지 않으므로 뒷면을 그린 순간이 끝난 상태다(기다릴 것 없음)
        const st = await expectNoPicture(page, word);
        eq(st.imgs, 0, `${word} 그림 칸의 이미지 수`);
        ok(!st.redraw, `${word} 뒷면에 [다시 그리기]가 있어요`);
      }
      await page.click('#flashBody .fw');
      await page.waitFor(`parseInt(${PROG}, 10) === ${IDX.report + 2}`, 3000, '카드를 누르면 다음 카드로');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session(`휴대폰 390×844 · img-src 'self' data: (blob: 그림이 막힌 곳)`, {url: csp.origin + '/app.html', width: 390, height: 844, initScripts: [seed(), MOCK]}, openCards, [
    [11, `CSP img-src 'self' data: 로 내준 앱: return 그림이 data:image/svg+xml 로 보인다`, async page => {
      await showBack(page, IDX.return);
      await page.waitFor(PIC_SHOWN, 5000, 'return 그림이 보이기');
      const src = await page.evaluate(IMG_SRC);
      ok(src.startsWith('data:image/svg+xml'), `그림 주소가 data:image/svg+xml 이 아니에요: ${src.slice(0, 40)}…`);
      ok((await page.evaluate(SVG_TEXT)).includes('animation-iteration-count:3'), 'data: 그림의 SVG 글에 animation-iteration-count:3 이 없어요');
    }],
  ]);

  await session('PC 1280×800 · 고르면 바로 보내기(#add=)', {url: addUrl(URL_, ADD), width: 1280, height: 800, initScripts: [seed(), MOCK]}, null, [
    [12, '#add= 로 온 그림 없는 단어(glimpse): 넣을 폴더를 고르면 단어장에 저장되고 picq/glimpse.reason=new', async page => {
      const TITLE = `document.getElementById('dialogTitle').textContent`;
      await page.waitFor(`${DIALOG_OPEN} && ${TITLE} === 'glimpse을(를) 어디에 넣을까요?'`, 15000, '넣을 폴더를 묻는 창');
      await page.click('#dialogOk');                                        // 기본값 = "매일 조금씩! (새 폴더)"
      await page.waitFor(`${DIALOG_OPEN} && ${TITLE} === '저장했어요'`, 5000, '"저장했어요" 알림');
      const saved = await page.evaluate(`(() => { const docs = window.__mock.docs;
        const k = Object.keys(docs).find(k => k.startsWith('data/users/u-test/d') && docs[k].name === 'DAY 1' && 'parts' in docs[k]);
        return !!k && (docs[k + 'p0'] || {words: []}).words.some(w => w.word === 'glimpse'); })()`);
      ok(saved, '"DAY 1" 단어장에 glimpse 가 저장되지 않았어요');
      await page.waitFor(`!!window.__mock.docs['picq/glimpse']`, 3000, 'picq/glimpse 문서가 생기기');
      const req = await page.evaluate(`window.__mock.docs['picq/glimpse']`);
      eq(req.reason, 'new', "__mock.docs['picq/glimpse'].reason");
      eq(req.example, 'Through the fog, Rei caught a glimpse of the house.', 'picq/glimpse.example');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* ---------- "저장했어요" 알림의 [그림 그리기] (작업 7) ---------- */
  // 가짜 앱 안 Claude 의 답: 요청한 단어마다 그림 하나(레이 한 명 + 땅 선). 페이지 안에서 도는 함수라 바깥 값을 쓰지 않는다
  const ANSWER = `window.__mockSampleAnswer = ${(prompt => {
    const words = [...prompt.matchAll(/### \d+\. word: ("(?:[^"\\]|\\.)*")/g)].map(m => JSON.parse(m[1]));
    return {pictures: words.map(word => ({word, kind: 'motion', alt: 'APP: ' + word, sense: '새 뜻',
      scene: '<line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/><g data-char="rei" data-x="100" data-y="185" data-h="55"></g>'}))};
  }).toString()};`;
  const DTITLE = `document.getElementById('dialogTitle').textContent`, DMSG = `document.getElementById('dialogMsg').textContent`;
  const EXTRA2 = `(() => { const b = document.getElementById('dialogExtra2'); return !!b && !b.hidden; })()`;
  const EXTRA2_OFF = `(() => { const b = document.getElementById('dialogExtra2'); return !!b && b.hidden && getComputedStyle(b).display === 'none'; })()`;
  const DRAWN = '그림을 그렸어요.', NOT_DRAWN = '그림을 그리지 못했어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.';
  const mockNow = (page, expr) => page.evaluate(`window.__mock.${expr}`);
  const openAdd = word => async page => {                                   // 폴더를 고르면(기본 = 새 폴더) "저장했어요" 알림이 뜬다
    await page.waitFor(`${DIALOG_OPEN} && ${DTITLE} === '${word}을(를) 어디에 넣을까요?'`, 15000, '넣을 폴더를 묻는 창');
    await page.click('#dialogOk');
    await page.waitFor(`${DIALOG_OPEN} && ${DTITLE} === '저장했어요'`, 5000, '"저장했어요" 알림');
  };
  const addOf = word => ({...ADD, r: [word, ...ADD.r.slice(1)]});
  const SENT_PC = {width: 1280, height: 800};

  await session('PC 1280×800 · #add= · 그림 없는 단어 · 앱 안 Claude(그리는 데 0.6초)', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({sampleDelay: 600}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [14, '"저장했어요" 알림에 [확인]·[폴더 바꾸기]·[그림 그리기] · [그림 그리기]를 두 번 눌러도 sample.json 1번(default) · 끝나면 "그림을 그렸어요." · pics/glimpse.by=app · 요청 지워짐 · 버튼 사라짐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      const labels = await page.evaluate(`['dialogOk', 'dialogExtra', 'dialogExtra2'].map(id => { const b = document.getElementById(id); return b.hidden ? '' : b.textContent; })`);
      eq(JSON.stringify(labels), JSON.stringify(['확인', '폴더 바꾸기', '그림 그리기']), '알림의 버튼 글자');
      eq(await mockNow(page, 'samples'), 0, '누르기 전 sample.json 부른 횟수');
      await page.evaluate(`(() => { const b = document.getElementById('dialogExtra2'); b.click(); b.click(); })()`);   // 두 번 눌러도 한 번만
      ok(await page.evaluate(`document.getElementById('dialogExtra2').disabled`), '그리는 동안 [그림 그리기]가 잠기지 않았어요');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(DRAWN)})`, 5000, '"그림을 그렸어요." 알림');
      eq(await mockNow(page, 'samples'), 1, 'sample.json 부른 횟수');
      eq(await mockNow(page, 'lastSampleOpts.modelTier'), 'default', 'sample.json modelTier');
      eq(await mockNow(page, 'lastSampleOpts.cache'), false, 'sample.json cache');
      eq(await mockNow(page, `docs['pics/glimpse'].by`), 'app', 'pics/glimpse.by');
      eq(await mockNow(page, `docs['picq/glimpse']`), undefined, 'picq/glimpse(그린 뒤 요청은 지워진다)');
      ok(await page.evaluate(EXTRA2_OFF), '그린 뒤에도 [그림 그리기]가 남아 있어요');
      ok(await page.evaluate(DMSG).then(m => m.includes('glimpse')), '알림이 저장했다는 안내를 잃었어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · #add= · 이미 그림이 있는 단어(return)', {url: addUrl(URL_, addOf('return')), ...SENT_PC, initScripts: [seed(), MOCK, ANSWER]}, openAdd('return'), [
    [15, '그림이 이미 있는 단어: "저장했어요" 알림에 [그림 그리기]가 없고 [폴더 바꾸기]는 있다', async page => {
      await picRead(page, 'return');                                       // 그림 읽기가 끝난 뒤에도 없어야 한다
      ok(await page.evaluate(EXTRA2_OFF), '[그림 그리기]가 보여요');
      ok(await page.evaluate(`!document.getElementById('dialogExtra').hidden`), '[폴더 바꾸기]가 없어요');
      eq(await mockNow(page, 'samples'), 0, 'sample.json 부른 횟수');
    }],
  ]);

  await session('PC 1280×800 · #add= · 앱 안 Claude 없음(noSample)', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({noSample: true}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [16, 'sample 이 없으면 [그림 그리기]를 눌러도 Claude 를 못 부르고 안내만 · 요청(picq/glimpse)이 남음 · 버튼은 사라짐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      await page.click('#dialogExtra2');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(NOT_DRAWN)})`, 3000, '세션 안내 알림');
      eq(await mockNow(page, 'samples'), 0, 'sample.json 부른 횟수');
      eq(await mockNow(page, `docs['picq/glimpse'].reason`), 'new', 'picq/glimpse.reason');
      eq(await mockNow(page, `docs['pics/glimpse']`), undefined, 'pics/glimpse');
      ok(await page.evaluate(EXTRA2_OFF), '안내 뒤에도 [그림 그리기]가 남아 있어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · #add= · 앱 안 Claude 거절(not_granted)', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({sampleError: 'not_granted'}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [17, 'sample.json 이 not_granted: 한 번만 부르고 안내만 · 요청이 남음 · 버튼은 사라짐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      await page.click('#dialogExtra2');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(NOT_DRAWN)})`, 3000, '세션 안내 알림');
      eq(await mockNow(page, 'samples'), 1, 'sample.json 부른 횟수');
      eq(await mockNow(page, `docs['picq/glimpse'].reason`), 'new', 'picq/glimpse.reason');
      eq(await mockNow(page, `docs['pics/glimpse']`), undefined, 'pics/glimpse');
      ok(await page.evaluate(EXTRA2_OFF), '거절된 뒤에도 [그림 그리기]가 남아 있어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · #add= · 사용량 제한(rate_limited) 뒤 다시 누름', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({sampleError: 'rate_limited'}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [18, 'rate_limited: 안내를 보이고 버튼은 다시 눌림 · 한 번 눌러 sample.json 한 번 · 오류가 풀린 뒤 다시 누르면 그려짐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      await page.click('#dialogExtra2');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(NOT_DRAWN)}) && ${EXTRA2} && !document.getElementById('dialogExtra2').disabled`, 3000, '안내 알림과 다시 눌리는 버튼');
      eq(await mockNow(page, 'samples'), 1, '처음 누른 뒤 sample.json 부른 횟수');
      eq(await mockNow(page, `docs['pics/glimpse']`), undefined, 'pics/glimpse');
      await page.evaluate(`window.__mock.sampleError = ''`);
      await page.click('#dialogExtra2');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(DRAWN)})`, 3000, '"그림을 그렸어요." 알림');
      eq(await mockNow(page, 'samples'), 2, '다시 누른 뒤 sample.json 부른 횟수');
      eq(await mockNow(page, `docs['pics/glimpse'].by`), 'app', 'pics/glimpse.by');
      ok(!(await page.evaluate(DMSG)).includes('그리지 못했어요'), '성공한 뒤에도 옛 안내가 남아 있어요');
    }],
  ]);

  await session('PC 1280×800 · #add= · 다른 알림 창에는 두 번째 버튼이 없다', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed(), MOCK, ANSWER]}, openAdd('glimpse'), [
    [19, '[그림 그리기]가 보이던 알림 뒤에 뜬 다른 알림 창(폴더 고르기·안내)에는 두 번째 버튼이 보이지 않는다', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      await page.click('#dialogExtra');                                      // [폴더 바꾸기] → 폴더를 고르는 창
      await page.waitFor(`${DIALOG_OPEN} && ${DTITLE} === 'glimpse을(를) 어디에 넣을까요?'`, 5000, '폴더 고르는 창');
      ok(await page.evaluate(EXTRA2_OFF), '폴더 고르는 창에 [그림 그리기]가 보여요');
      await page.evaluate(`notice('이름 수정', '안내')`);                     // extra·extra2 를 안 주는 알림
      ok(await page.evaluate(EXTRA2_OFF), '안내 창에 [그림 그리기]가 보여요');
      ok(await page.evaluate(`document.getElementById('dialogExtra').hidden`), '안내 창에 [폴더 바꾸기]가 보여요');
    }],
  ]);

  /* 멈춤(cancelled)·다른 그리기 중(busy)은 조용히: 알림 글을 바꾸지 않고 버튼만 다시 누를 수 있게 돌려놓는다 */
  const BTN_BACK = `(() => { const b = document.getElementById('dialogExtra2'); return !b.hidden && !b.disabled && b.textContent === '그림 그리기'; })()`;
  const BASE_MSG = '"매일 조금씩!" 폴더의 "DAY 1"에 glimpse을(를) 넣었어요.';

  await session('PC 1280×800 · #add= · 그리기가 멈춤(cancelled)', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({sampleError: 'cancelled', sampleDelay: 300}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [20, 'cancelled: 알림 글에 아무 글도 붙지 않고(결과·실패 안내 없음) 버튼이 다시 눌림 · sample.json 한 번 · 그림·실패 기록 없음 · 요청은 남음 · 오류가 풀린 뒤 다시 누르면 그려짐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      eq(await page.evaluate(DMSG), BASE_MSG, '누르기 전 알림 글');
      await page.click('#dialogExtra2');
      ok(await page.evaluate(`document.getElementById('dialogExtra2').disabled`), '그리는 동안 [그림 그리기]가 잠기지 않았어요');
      await page.waitFor(BTN_BACK, 3000, '다시 눌리는 [그림 그리기]');
      eq(await page.evaluate(DMSG), BASE_MSG, '멈춘 뒤 알림 글(바뀌면 안 돼요)');
      eq(await mockNow(page, 'samples'), 1, 'sample.json 부른 횟수');
      eq(await mockNow(page, `docs['pics/glimpse']`), undefined, 'pics/glimpse');
      eq(await mockNow(page, `docs['picq/glimpse'].reason`), 'new', 'picq/glimpse.reason');
      eq(await mockNow(page, `docs['picq/glimpse'].fail`), undefined, 'picq/glimpse.fail(멈춤은 기록하지 않는다)');
      await page.evaluate(`window.__mock.sampleError = ''`);
      await page.click('#dialogExtra2');
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(DRAWN)})`, 3000, '"그림을 그렸어요." 알림');
      eq(await mockNow(page, 'samples'), 2, '다시 누른 뒤 sample.json 부른 횟수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · #add= · 다른 그리기가 하는 중(busy)', {url: addUrl(URL_, ADD), ...SENT_PC, initScripts: [seed({sampleDelay: 800}), MOCK, ANSWER]}, openAdd('glimpse'), [
    [21, 'busy(엔진이 다른 그리기를 하는 중): 알림 글에 아무 글도 붙지 않고 버튼이 다시 눌림 · sample.json 은 그 다른 그리기의 한 번뿐', async page => {
      await page.waitFor(EXTRA2, 3000, '[그림 그리기] 버튼');
      await page.evaluate(`(async () => {                                    // 다른 그리기(다른 단어)를 시작해 엔진을 0.8초 붙잡아 둔다
        const sample = await window.claude.use('sample');
        window.__other = VocaPics.drawPictures({sample, store: picStore, chars: VocaPics.chars, mode: 'one',
          words: [{word: 'other', senses: [], before: '', blank: 'other', after: '', translation: ''}]});
      })()`);
      await page.waitFor(`window.__mock.samples === 1`, 3000, '다른 그리기의 sample.json');
      await page.click('#dialogExtra2');
      await page.waitFor(BTN_BACK, 3000, '다시 눌리는 [그림 그리기]');
      eq(await page.evaluate(DMSG), BASE_MSG, 'busy 뒤 알림 글(바뀌면 안 돼요)');
      eq(await mockNow(page, 'samples'), 1, '눌러도 sample.json 부른 횟수(다른 그리기의 한 번뿐)');
      const other = await page.evaluate(`window.__other.then(r => r.saved.join())`);   // 다른 그리기는 끝까지 간다
      eq(other, 'other', '다른 그리기의 결과');
      await page.click('#dialogExtra2');                                      // 풀린 뒤에는 그려짐
      await page.waitFor(`${DMSG}.includes(${JSON.stringify(DRAWN)})`, 3000, '"그림을 그렸어요." 알림');
      eq(await mockNow(page, 'samples'), 2, '다시 누른 뒤 sample.json 부른 횟수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('휴대폰 390×844 · 그림 칸 미리 열기(그림 읽기 0.3초)', {url: URL_, width: 390, height: 844, initScripts: [seed({docDelay: {'pics/return': 300}}), MOCK]}, openCards, [
    [13, '앞면에서 그림을 미리 읽어 두어 뒷면을 열 때 카드 글이 밀리지 않는다(return .fw 위치: 누른 순간 = 그림이 뜬 뒤) · 정지 그림(orbit)은 앞면에서 이미지도 미리 받는다', async page => {
      await picRead(page, 'return');                                       // 앞면이 시작한 그림 읽기(0.3초)가 끝날 때까지
      // 앱이 누름을 처리한 바로 뒤(그 뒤 마이크로태스크까지 끝난 때)의 .fw 위치를 페이지 안에서 적어 둔다 — 앱의 onclick 다음에 도는 리스너
      await page.evaluate(`document.getElementById('flashBody').addEventListener('click', () => { window.__fwTop = document.querySelector('#flashBody .fw').getBoundingClientRect().top; }, {once: true})`);
      await page.click('#flashBody .fw');                                  // 뒷면으로
      const atTap = await page.evaluate('window.__fwTop'), first = await page.evaluate(FW_TOP);
      eq(await page.evaluate(BACK_WORD), 'return', '누른 뒤 보이는 카드');
      await page.waitFor(PIC_SHOWN, 5000, 'return 그림이 보이기');
      const loaded = await page.evaluate(FW_TOP);
      eq(atTap, loaded, '누른 순간 → 그림이 뜬 뒤 영어 단어(.fw) 위치(px)');
      eq(first, loaded, '누른 뒤 첫 물음 → 그림이 뜬 뒤 영어 단어(.fw) 위치(px)');
      // 정지 그림(orbit, 자산 test404): 앞면만 보여도 renderPicture 가 쓸 이미지를 미리 받는다 — 뒷면은 열지 않는다
      for (let n = 0; n < WORDS.length; n++) {
        if (await page.evaluate(`parseInt(${PROG}, 10) - 1`) === IDX.orbit) break;
        await settle(page);
        await page.click('#btnCardNext');
      }
      ok(await page.evaluate(`document.getElementById('flashBody').classList.contains('front') && document.querySelector('#flashBody .fw').textContent === 'orbit'`), 'orbit 앞면으로 가지 못했어요');
      await page.waitFor(`performance.getEntriesByType('resource').some(e => e.name.endsWith('/_blob/test404'))`, 3000, 'orbit 앞면에서 자산 이미지(/_blob/test404)를 미리 받기');
    }],
  ]);

  await session('PC 1280×800 · 가짜 claude · MD로 내려받기', {url: URL_, width: 1280, height: 800, initScripts: [seed(), MOCK]}, openMode, [
    [22, 'MD로 내려받기: 고른 단어장이 .md 한 개로 — 제목 · 단어별 ## · 뜻 · 예문과 해석 · 둘째 예문(report) · 출처', async page => {
      await page.click('#view-mode [data-mode="md"]');
      await page.waitFor(`window.__mock.downloads.length === 1`, 3000, '내려받기 한 건');
      const d = await page.evaluate(`window.__mock.downloads[0]`), title = await page.evaluate(`state.curSetName.split('::').map(x => x.trim()).filter(Boolean).join(' › ')`);
      ok(d.filename.endsWith('.md'), '파일 이름이 .md 로 끝나야 해요: ' + d.filename);
      ok(d.head.startsWith('# ' + title + '\n'), '앞 200자가 "# ' + title + '" 로 시작하지 않아요: ' + JSON.stringify(d.head.slice(0, 40)));
      ok(d.head.includes('## ' + WORDS[0].word), '앞 200자에 "## ' + WORDS[0].word + '" 가 없어요');
      eq(d.text.split('\n').filter(l => l.startsWith('## ')).join('|'), WORDS.map(w => '## ' + w.word).join('|'), '단어 제목들(저장된 순서)');
      ok(d.text.includes('## return\n\n**뜻** [동사] 돌아오다, 돌아가다\n\n> Rei **returned** to the house before it got dark.\n>\n> 레이는 어두워지기 전에 집으로 돌아왔다.\n\n**출처** 시험 예문\n\n## report'), 'return 묶음이 달라요');
      ok(d.text.includes('## report\n\n**뜻** [동사] 알리다 · [명사] 보고서\n\n> Nana will **report** the news to Rei.\n>\n> 나나가 레이에게 소식을 알릴 것이다.\n\n> Rei read the **report** twice.\n>\n> 레이는 그 보고서를 두 번 읽었다.\n\n**출처** 시험 예문\n\n## benefit'), 'report 묶음(둘째 예문 포함)이 달라요');
      ok(!d.text.includes('<b>') && !d.text.includes('&amp;'), '표시 글자(<b> · 엔티티)가 그대로 남았어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);
});
finish();

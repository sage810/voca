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
/* extra = 가짜 claude 손잡이의 처음 값(예: {noSample: true} = 앱 안 Claude 없음 · {sampleError: 'not_granted'}) */
const seed = (docs = {}, extra = {}) => `(() => { try { if (!localStorage.getItem('__mockClaude')) localStorage.setItem('__mockClaude', ${JSON.stringify(JSON.stringify({docs: {...BASE_DOCS, ...docs}, ...extra}))}); } catch (e) {} })();`;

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
/* 채우기(작업 6): 단어장 d2 = 8개 단어 · river 는 이미 그림이 있고 window 는 지난 실패(fail)가 남아 있다 → 그릴 수 있는 단어는 6개(apple·candle·garden·bridge·pillow·ladder).
   예문은 모두 지어낸 문장이다 */
const D2 = [['apple', '사과', 'Rei shared a red apple with Nana.', '레이는 빨간 사과를 나나와 나눴다.'], ['river', '강', 'The little river runs past the park.', '작은 강이 공원 옆을 흐른다.'],
  ['candle', '양초', 'Nana lit a candle on the table.', '나나는 식탁 위에 양초를 켰다.'], ['garden', '정원', 'Rei waters the garden every morning.', '레이는 아침마다 정원에 물을 준다.'],
  ['bridge', '다리', 'They crossed the bridge before sunset.', '그들은 해가 지기 전에 다리를 건넜다.'], ['window', '창문', 'Nana opened the window to let in some air.', '나나는 바람을 들이려고 창문을 열었다.'],
  ['pillow', '베개', 'Rei hugged a soft pillow and smiled.', '레이는 푹신한 베개를 안고 웃었다.'], ['ladder', '사다리', 'Nana climbed the ladder to the roof.', '나나는 사다리를 타고 지붕에 올랐다.']]
  .map(([word, text, s, translation]) => ({word, senses: [{pos: '명사', text}], before: '', blank: s, after: '', translation, source: '시험 예문'}));
const FILL_DOCS = {...PICS_DOCS,
  'data/users/u-test/d2': {id: 2, folderId: 1, name: '채우기 단어', importedAt: 2, parts: 1, count: D2.length},
  'data/users/u-test/d2p0': {words: D2},
  'pics/river': {word: 'river', kind: 'motion', scene: SCENE, alt: '시험용 river 그림', sense: '강', v: 1, at: AT},
  'picq/window': {word: 'window', senses: D2[5].senses, example: D2[5].blank, translation: D2[5].translation, reason: 'fill', at: '2026-12-17T06:00:00.000Z',
    fail: {code: 'invalid', reason: '시험용 지난 실패', at: '2026-12-17T06:30:00.000Z'}}};
const FILL_KEYS = D2.map(w => w.word);
const FILL_LABEL = n => `단어장 그림 채우기 — 남은 ${n}개`;
const FILL_DONE = (n, k = 0) => `그림 ${n}장을 그렸어요${k ? ` · ${k}장은 못 그렸어요` : ''}`;
const FILL_RUN_TEXT = n => `그림 ${n}장 그리는 중…`;
/* 앱 안 Claude 가 없거나 거절했을 때 [다시 그리기]: 요청만 쓰고 세션 안내 */
const REQ_TOAST = '그림을 다시 그려 달라고 적어 두었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.';
const DRAWN_TOAST = '다시 그렸어요.';
const RATE_TOAST = '지금은 그림을 그릴 수 없어요(사용량 제한). 잠시 뒤 다시 눌러 주세요.';
const BATCH_TOAST = '한꺼번에 그리지 못했어요. 다음부터 한 장씩 그려요. 다시 눌러 주세요.';
const STILL_ASK ='지금 그림은 정지 그림이에요. 코드 그림으로 바꿀까요?';
const FAIL_RE = /^그리지 못했어요 — .+\. \[다시 그리기\]로 다시 해 보세요\.$/;
/* 가짜 앱 안 Claude 의 답: 요청한 단어마다 그림 하나(window.__draw.omit 에 든 단어는 빼서 "그리지 않음"). 보낸 단어는 window.__draw.sent 에 남긴다.
   window.__draw.bad 면 모르는 포즈(cat_x)가 든 장면. 페이지 안에서 도는 함수라 바깥 값을 쓰지 않는다 */
function answerFn(prompt) {
  const words = [...prompt.matchAll(/### \d+\. word: ("(?:[^"\\]|\\.)*")/g)].map(m => JSON.parse(m[1]));
  if (!words.length) return {};                        // 그림 요청이 아닌 물음(작업 화면 자동 추천 등)에는 빈 답
  window.__draw.sent = words;
  const slot = window.__draw.bad ? 'cat_x' : 'rei';
  return {pictures: words.filter(word => !window.__draw.omit.includes(word)).map(word => ({word, kind: 'motion', alt: 'APP: ' + word, sense: '새 뜻',
    scene: '<line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/><g data-char="' + slot + '" data-x="100" data-y="185" data-h="55"></g>'}))};
}
const ANSWER = `window.__draw = {bad: false, omit: [], sent: []}; window.__mockSampleAnswer = ${answerFn.toString()};`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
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

/* 그리는 중 화면(작업 5): 줄 key 의 "그리는 중…" + [멈추기] 가 보이는지 · 작업 화면 미리보기의 같은 것 · 모든 [다시 그리기] 가 잠겼는지(true,false…) · 그리는 중 표시가 하나도 없는지 */
const rowSel = key => `#pk-picsList .pic-row[data-key="${key}"]`;
const rowRun = key => `(() => { const r = document.querySelector('${rowSel(key)} .pic-run'); return !!r && !r.hidden && r.getBoundingClientRect().height > 0 && r.textContent.includes('그리는 중…') && !!r.querySelector('button.pic-stop'); })()`;
const PANE_RUN = `(() => { const r = document.querySelector('#pk-panePic .pk-panepic-run'); return !!r && !r.hidden && r.getBoundingClientRect().height > 0 && r.textContent.includes('그리는 중…') && !!r.querySelector('button'); })()`;
const REDO_LOCKS = `[...document.querySelectorAll('#pk-picsList .pic-redo, #pk-panePicRedraw')].map(b => b.disabled).join()`;
const IDLE = `!document.querySelector('.pic-run:not([hidden]), .pk-panepic-run:not([hidden])') && [...document.querySelectorAll('#pk-picsList .pic-redo, #pk-panePicRedraw')].every(b => !b.disabled)`;
const rowAlt = key => `((document.querySelector('${rowSel(key)} img.pic-img') || {}).alt || '')`;
const rowFail = key => `(() => { const f = document.querySelector('${rowSel(key)} .pic-fail'); return f && !f.hidden && f.getBoundingClientRect().height > 0 ? f.textContent : ''; })()`;
const PANE_ALT = `((document.querySelector('#pk-panePic img.pic-img') || {}).alt || '')`;
/* 채우기·DAY 그리기(작업 6): [단어장 그림 채우기] 의 글자·잠김 · 그리는 중 글(보일 때만 글자, 아니면 '') · DAY 저장 뒤 버튼 글자(보일 때만) · 그 버튼이 잠겼는지 */
const FILL_BTN = `(() => { const b = document.getElementById('pk-picsFill'); return JSON.stringify([b.textContent, b.disabled]); })()`;
const shownRun = id => `(() => { const r = document.getElementById('${id}'); return r && !r.hidden && r.getBoundingClientRect().height > 0 && r.querySelector('button.btn') ? r.querySelector('span').textContent : ''; })()`;
const FILL_RUN = shownRun('pk-picsFillRun'), DAY_RUN = shownRun('pk-dayPicsRun');
const DAY_BTN = `(() => { const b = document.getElementById('pk-dayPicsGo'); return b && b.getBoundingClientRect().height > 0 ? b.textContent : ''; })()`;
const DAY_LOCK = `document.getElementById('pk-dayPicsGo').disabled`;
const NOTHING_RUNNING = `!document.querySelector('.pic-run:not([hidden]), .pk-panepic-run:not([hidden])') && [...document.querySelectorAll('#pk-picsList .pic-redo, #pk-panePicRedraw, #pk-dayPicsGo')].every(b => !b.disabled)`;
const sentWords = page => page.evaluate(`JSON.stringify(window.__draw.sent)`);
const doc = async (page, key) => JSON.parse(await page.evaluate(`JSON.stringify(window.__mock.docs[${JSON.stringify(key)}] || null)`));
const mock = (page, set) => page.evaluate(`Object.assign(window.__mock, ${JSON.stringify(set)}), true`);
const samples = page => page.evaluate(`window.__mock.samples`);
const redoOpts = page => page.evaluate(`(() => { const o = window.__mock.lastSampleOpts; return o && JSON.stringify({modelTier: o.modelTier, cache: o.cache, signal: 'signal' in o}); })()`);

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
/* 그림 보기 확인 준비(작업 5): 예문 고르기 첫 화면 → [그림 보기] → 단어장 d1(return · benefit · report) 목록, return 그림이 뜰 때까지 */
async function openPicsD1(page) {
  await openPickerFirst(page);
  await page.click('#pk-picsOpen');
  await page.waitFor(listReady(['return', 'orbit']), 5000, '그림 보기 — 최근 그린 그림 목록');
  eq(await selectWhich(page, '1'), '1', '#pk-picsWhich 에서 고른 값(단어장 d1)');
  await page.waitFor(listReady(['return', 'benefit', 'report']), 5000, '단어장 d1 목록(return, benefit, report)');
  await page.waitFor(`(${PICS}).rows[0].pic`, 5000, 'return 줄 그림이 보이기');
}
/* 채우기 확인 준비(작업 6): 그림 보기 → 단어장 d2(채우기 단어 · 8개) 목록 */
async function openPicsD2(page) {
  await openPickerFirst(page);
  await page.click('#pk-picsOpen');
  await page.waitFor(listReady(['return', 'river', 'orbit']), 5000, '그림 보기 — 최근 그린 그림 목록');
  eq(await selectWhich(page, '2'), '2', '#pk-picsWhich 에서 고른 값(단어장 d2)');
  await page.waitFor(listReady(FILL_KEYS), 5000, '단어장 d2 목록(8개)');
  await page.waitFor(`(${PICS}).rows[1].pic`, 5000, 'river 줄 그림이 보이기');
}
/* DAY 그리기 확인 준비(작업 6): 직접 입력 7개 단어(return · report 는 노랭이 예문이 있고 나머지 다섯은 예문 후보가 없다)로 작업 화면까지 */
const DAY_WORDS = ['return', 'report', 'pencil', 'lantern', 'meadow', 'harbor', 'violin'];
async function openWork7(page) {
  await page.waitFor(`typeof picStore !== 'undefined' && !!picStore && !document.getElementById('browseEmpty').hidden`, 15000, '단어복습장 첫 화면(서버 저장 · 폴더 없음)');
  await openPicker(page);
  await uploadDb(page);
  const mean = {return: '돌아오다', report: '알리다'};                   // 노랭이 예문 줄의 뜻과 같게
  await typeInto(page, '#pk-directText', DAY_WORDS.map(w => `${w} - ${mean[w] || '뜻풀이'}`).join('\n'));
  await page.waitFor(`!document.getElementById('pk-directStart').disabled`, 3000, '[예문 고르기 시작] 켜짐');
  await page.click('#pk-directStart');
  await page.waitFor(`!document.getElementById('pk-work').hidden && ${WORD} === 'return' && !!document.querySelector('#pk-panel .cand')`, 5000, '작업 화면(return · 후보 문장)');
}
/* 7개 단어를 차례로 정해 DAY 를 저장하게 한다: 노랭이 예문이 있는 단어는 그 예문을, 없는 단어는 건너뛴다 */
async function finishDay7(page) {
  for (const w of ['return', 'report']) {
    await page.waitFor(`${WORD} === ${JSON.stringify(w)} && !!document.querySelector('#pk-panel .cand.tcand')`, 5000, `지금 단어가 ${w}(노랭이 예문 후보)`);
    await page.click('#pk-panel .cand.tcand');
  }
  await page.waitFor(SAVED_DECK, 5000, 'DAY 저장(단어복습장 단어장에 return)');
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

  // 앱 안 Claude 가 없는 곳(noSample): [다시 그리기]는 예전처럼 요청만 쓰고 세션 안내를 보인다
  await session('PC 1280×800 · pics/return 있음 · 앱 안 Claude 없음', {url: URL_, width: 1280, height: 800, initScripts: [seed({'pics/return': PIC_RETURN}, {noSample: true}), MOCK]}, openWork, [
    [2, 'pics/return 이 있으면 작업 화면 #pk-panePic 에 그림(뜻 바로 뒤 · 96px · 멈춘 장면) · 메모 "비교로" + [다시 그리기] → (앱 안 Claude 없음) picq/return {reason:redraw, memo:비교로} · 세션 안내 토스트 · Claude 를 부르지 않음 · 고르던 작업은 그대로', async page => {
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
      await page.waitFor(`${TOAST} === ${JSON.stringify(REQ_TOAST)}`, 3000, `토스트 "${REQ_TOAST}"`);
      eq(await samples(page), 0, 'sample.json 부른 횟수(앱 안 Claude 없음)');
      eq(await page.evaluate(`document.getElementById('pk-panePicMemo').value`), '', '요청한 뒤 메모 칸(비움)');
      eq(JSON.stringify(await page.evaluate(WORK_STATE)), JSON.stringify(before), '[다시 그리기]를 누른 뒤 작업 상태(지금 단어 · 고른 예문 · 진행 · 저장한 단어장)');
      ok(await page.evaluate(PANE_PIC_SHOWN), '[다시 그리기]를 누른 뒤 미리보기 그림이 사라졌어요');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · 그림 보기(단어장 d1 · 최근 그린 그림) · 앱 안 Claude 없음', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS, {noSample: true}), MOCK]}, openPickerFirst, [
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
      eq(await page.evaluate(`document.getElementById('pk-picsFill').textContent`), '단어장 그림 채우기', '앱 안 Claude 가 없으면 #pk-picsFill 글자에 남은 개수를 붙이지 않아요');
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
      await page.waitFor(`${TOAST} === ${JSON.stringify(REQ_TOAST)}`, 3000, `토스트 "${REQ_TOAST}"`);
      eq(await samples(page), 0, 'sample.json 부른 횟수(앱 안 Claude 없음)');
      await page.waitFor(`${STATUSES} === ${JSON.stringify(JSON.stringify(['다시 그리기 요청됨', '그림 있음']))}`, 3000, '요청한 뒤 상태(return=다시 그리기 요청됨 · orbit=그림 있음)');
      eq(await page.evaluate(`document.querySelector('${ROW} .pic-memo').value`), '', '요청한 뒤 메모 칸(비움)');
      eq(await page.evaluate(`[...document.querySelectorAll('#pk-picsList .pic-row')].map(r => r.dataset.e2e).join()`), 'kept,kept', '요청한 뒤 목록 줄(다시 그리지 않고 상태 글자만 바꿔야 해요)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* ---------- 작업 5: [다시 그리기] 가 앱 안 Claude 로 바로 그린다 (가짜 sample.json · 답은 ANSWER) ---------- */
  await session('PC 1280×800 · 그림 보기(단어장 d1) · 앱 안 Claude 로 다시 그리기', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS), MOCK, ANSWER]}, openPicsD1, [
    [10, '그림 보기 줄 메모 "비교로" + [다시 그리기] → 그 줄에 "그리는 중…"·[멈추기] · 끝나면 그 줄 그림이 새 장면 · pics/return.by=app · picq 없음 · sample.json {modelTier:complex, cache:false, signal} · 토스트 "다시 그렸어요."', async page => {
      await mock(page, {sampleDelay: 700, samples: 0});
      await typeInto(page, `${rowSel('return')} .pic-memo`, '비교로');
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(rowRun('return'), 3000, 'return 줄에 "그리는 중…"과 [멈추기]');
      eq(await page.evaluate(REDO_LOCKS), 'true,true,true', '그리는 중 줄마다 [다시 그리기] disabled');
      await shot(page, 'picker_redraw_running_1280x800.png');
      await page.waitFor(`${rowAlt('return')} === 'APP: return'`, 5000, 'return 줄 그림이 새 장면(alt "APP: return")으로 바뀌기');
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 3000, `토스트 "${DRAWN_TOAST}"`);
      await page.waitFor(IDLE, 3000, '끝난 뒤 그리는 중 표시가 사라지고 [다시 그리기]가 다시 눌리기');
      const d = await doc(page, 'pics/return');
      eq(d.by, 'app', 'pics/return.by');
      eq(d.alt, 'APP: return', 'pics/return.alt');
      eq(await doc(page, 'picq/return'), null, 'picq/return(그린 뒤에는 요청이 없어요)');
      eq(await samples(page), 1, 'sample.json 부른 횟수');
      eq(await redoOpts(page), JSON.stringify({modelTier: 'complex', cache: false, signal: true}), '[다시 그리기]의 sample.json 옵션');
      eq(await page.evaluate(STATUSES), JSON.stringify(['그림 있음', '그림 없음', '다시 그리기 요청됨']), '줄마다 상태');
      eq(await page.evaluate(`document.querySelector('${rowSel('return')} .pic-memo').value`), '', '그린 뒤 메모 칸(비움)');
      await shot(page, 'picker_redraw_done_1280x800.png');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [14, '그리는 중에 같은 줄·다른 줄 [다시 그리기] 는 잠겨 있고 sample.json 은 한 번만 부름 · 끝나면 다시 눌림', async page => {
      await mock(page, {sampleDelay: 1500, samples: 0});
      await page.click(`${rowSel('benefit')} .pic-redo`);
      await page.waitFor(rowRun('benefit'), 3000, 'benefit 줄에 "그리는 중…"과 [멈추기]');
      eq(await page.evaluate(rowRun('return')), false, '그리지 않는 return 줄에는 그리는 중 표시가 없어야 해요');
      eq(await page.evaluate(REDO_LOCKS), 'true,true,true', '그리는 중 줄마다 [다시 그리기] disabled');
      await page.click(`${rowSel('benefit')} .pic-redo`);        // 같은 줄
      await page.click(`${rowSel('return')} .pic-redo`);         // 다른 줄
      await sleep(300);
      eq(await samples(page), 1, '잠긴 버튼을 눌러도 sample.json 부른 횟수');
      await page.waitFor(`!!window.__mock.docs['pics/benefit']`, 5000, 'benefit 그림이 저장되기');
      await page.waitFor(IDLE, 3000, '끝난 뒤 그리는 중 표시가 사라지고 [다시 그리기]가 다시 눌리기');
      eq((await doc(page, 'pics/benefit')).by, 'app', 'pics/benefit.by');
      await page.waitFor(`(${PICS}).rows[1].pic && ${rowAlt('benefit')} === 'APP: benefit'`, 3000, 'benefit 줄에 그림이 뜨기');
      eq(await samples(page), 1, '끝난 뒤 sample.json 부른 횟수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [13, '[멈추기] → 원래 화면으로 돌아오고(그리는 중 표시 사라짐 · 다시 눌림) 그림은 저장되지 않고 알림이 없음', async page => {
      await mock(page, {sampleDelay: 5000, samples: 0});
      await page.evaluate(`document.getElementById('pk-toast').textContent = ''`);
      await page.click(`${rowSel('report')} .pic-redo`);
      await page.waitFor(rowRun('report'), 3000, 'report 줄에 "그리는 중…"과 [멈추기]');
      await page.click(`${rowSel('report')} .pic-stop`);
      await page.waitFor(IDLE, 2000, '[멈추기] 뒤 바로 원래 화면(그리는 중 표시 없음 · [다시 그리기] 눌림)');
      await sleep(300);
      eq(await samples(page), 1, 'sample.json 부른 횟수');
      eq(await page.evaluate(`window.__mock.lastSampleOpts.signal.aborted`), true, '멈춘 뒤 signal.aborted');
      eq(await doc(page, 'pics/report'), null, 'pics/report(저장되지 않아야 해요)');
      eq(await page.evaluate(TOAST), '', '알림(없어야 해요)');
      eq(await page.evaluate(rowFail('report')), '', '멈춘 뒤 줄의 실패 글');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [12, '검사에 걸리는 답(모르는 포즈) → 줄에 "그리지 못했어요 — 까닭. [다시 그리기]로 다시 해 보세요." · picq/return.fail.code=invalid · 옛 그림 그대로', async page => {
      await mock(page, {sampleDelay: 0, samples: 0});
      await page.evaluate(`window.__draw.bad = true; document.getElementById('pk-toast').textContent = ''`);
      const old = JSON.stringify(await doc(page, 'pics/return')), oldAlt = await page.evaluate(rowAlt('return'));
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`${rowFail('return')} !== ''`, 5000, 'return 줄에 실패 글이 보이기');
      const text = await page.evaluate(rowFail('return'));
      ok(FAIL_RE.test(text), `실패 글 모양: ${JSON.stringify(text)}`);
      await shot(page, 'picker_redraw_fail_1280x800.png');
      await page.waitFor(IDLE, 3000, '끝난 뒤 [다시 그리기]가 다시 눌리기');
      eq((await doc(page, 'picq/return')).fail.code, 'invalid', 'picq/return.fail.code');
      eq(JSON.stringify(await doc(page, 'pics/return')), old, 'pics/return(옛 그림 그대로)');
      eq(await page.evaluate(rowAlt('return')), oldAlt, '줄의 그림(옛 그림 그대로)');
      eq(await page.evaluate(TOAST), '', '알림(없어야 해요 — 단어 탓 실패는 줄에만 적어요)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [17, 'rate_limited → 토스트 "지금은 그림을 그릴 수 없어요(사용량 제한)…" · 줄의 실패 글 지움 · [다시 그리기] 다시 눌려 고치면 그려짐', async page => {
      await page.evaluate(`window.__draw.bad = false`);
      await mock(page, {sampleError: 'rate_limited', samples: 0});
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(RATE_TOAST)}`, 5000, `토스트 "${RATE_TOAST}"`);
      await page.waitFor(IDLE, 3000, '[다시 그리기]가 다시 눌리기');
      eq(await page.evaluate(rowFail('return')), '', '호출 전체 실패는 줄에 실패 글을 남기지 않아요');
      eq(await samples(page), 1, 'sample.json 부른 횟수');
      eq((await doc(page, 'picq/return')).fail, undefined, 'picq/return.fail(호출 전체 실패는 기록하지 않아요)');
      await mock(page, {sampleError: ''});
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 5000, `다시 눌러 그린 뒤 토스트 "${DRAWN_TOAST}"`);
      eq(await samples(page), 2, '다시 누른 뒤 sample.json 부른 횟수');
      eq(await doc(page, 'picq/return'), null, '그린 뒤 picq/return');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · 작업 화면 미리보기 · 앱 안 Claude 로 다시 그리기', {url: URL_, width: 1280, height: 800, initScripts: [seed({'pics/return': PIC_RETURN}), MOCK, ANSWER]}, openWork, [
    [11, '작업 화면 미리보기 [다시 그리기] → "그리는 중…"·[멈추기] · 끝나면 미리보기 그림이 새 장면 · pics/return.by=app · picq 없음 · 토스트 · 메모 비움 · 고르던 작업은 그대로', async page => {
      await page.waitFor(PANE_PIC_SHOWN, 5000, '작업 화면 #pk-panePic 에 return 그림이 보이기');
      await mock(page, {sampleDelay: 700, samples: 0});
      await typeInto(page, '#pk-panePicMemo', '비교로');
      const before = await page.evaluate(WORK_STATE);
      await page.click('#pk-panePicRedraw');
      await page.waitFor(PANE_RUN, 3000, '미리보기에 "그리는 중…"과 [멈추기]');
      eq(await page.evaluate(`document.getElementById('pk-panePicRedraw').disabled`), true, '그리는 중 #pk-panePicRedraw disabled');
      await shot(page, 'picker_panepic_running_1280x800.png');
      await page.waitFor(`${PANE_ALT} === 'APP: return'`, 5000, '미리보기 그림이 새 장면(alt "APP: return")으로 바뀌기');
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 3000, `토스트 "${DRAWN_TOAST}"`);
      await page.waitFor(IDLE, 3000, '끝난 뒤 그리는 중 표시가 사라지고 [다시 그리기]가 다시 눌리기');
      eq((await doc(page, 'pics/return')).by, 'app', 'pics/return.by');
      eq(await doc(page, 'picq/return'), null, 'picq/return');
      eq(await samples(page), 1, 'sample.json 부른 횟수');
      eq(await redoOpts(page), JSON.stringify({modelTier: 'complex', cache: false, signal: true}), '[다시 그리기]의 sample.json 옵션');
      eq(await page.evaluate(`document.getElementById('pk-panePicMemo').value`), '', '그린 뒤 메모 칸(비움)');
      eq(JSON.stringify(await page.evaluate(WORK_STATE)), JSON.stringify(before), '그린 뒤 작업 상태');
      ok(await page.evaluate(PANE_PIC_SHOWN), '그린 뒤 미리보기 그림이 보여요');
      await shot(page, 'picker_panepic_done_1280x800.png');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [19, '미리보기에서 검사에 걸리는 답 → 미리보기에 "그리지 못했어요 — …" · 옛 그림 그대로 · [다시 그리기] 다시 눌림', async page => {
      await page.evaluate(`window.__draw.bad = true`);
      await mock(page, {sampleDelay: 0, samples: 0});
      const old = JSON.stringify(await doc(page, 'pics/return'));
      await page.click('#pk-panePicRedraw');
      await page.waitFor(`(() => { const f = document.querySelector('#pk-panePic .pk-panepic-fail'); return !!f && !f.hidden && ${FAIL_RE}.test(f.textContent); })()`, 5000, '미리보기에 실패 글이 보이기');
      await page.waitFor(IDLE, 3000, '끝난 뒤 [다시 그리기]가 다시 눌리기');
      eq((await doc(page, 'picq/return')).fail.code, 'invalid', 'picq/return.fail.code');
      eq(JSON.stringify(await doc(page, 'pics/return')), old, 'pics/return(옛 그림 그대로)');
      eq(await page.evaluate(PANE_ALT), 'APP: return', '미리보기 그림(앞 항목에서 그린 그림 그대로)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · 정지 그림 줄 · 앱 안 Claude 로 다시 그리기', {url: URL_, width: 1280, height: 800,
    initScripts: [seed({'pics/return': {word: 'return', kind: 'still', asset: '0123456789abcdef0123456789abcdef', alt: '시험용 정지 그림', sense: '돌아오다', v: 1, at: AT}}), MOCK, ANSWER]}, async page => {
    await page.waitFor(`typeof picStore !== 'undefined' && !!picStore && !document.getElementById('browseEmpty').hidden`, 15000, '단어복습장 첫 화면(서버 저장 · 폴더 없음)');
    await openPicker(page);
    await uploadDb(page);
    await page.click('#pk-picsOpen');
    await page.waitFor(listReady(['return']), 5000, '그림 보기 — 최근 그린 그림 목록(return)');
  }, [
    [15, '정지 그림(asset 만) 줄 [다시 그리기] → "지금 그림은 정지 그림이에요. 코드 그림으로 바꿀까요?" 물음 · 취소하면 sample.json 0번·그림 그대로 · 바꾸기를 누르면 그려서 코드 그림으로 바뀜', async page => {
      const old = JSON.stringify(await doc(page, 'pics/return'));
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`!document.getElementById('pk-ask').hidden`, 3000, '정지 그림을 바꿀지 묻는 창');
      eq(await page.evaluate(`document.getElementById('pk-askTitle').textContent`), STILL_ASK, '묻는 글');
      await page.click('#pk-askBtns [data-v="no"]');
      await page.waitFor(`document.getElementById('pk-ask').hidden`, 3000, '취소 뒤 묻는 창 닫힘');
      await sleep(200);
      eq(await samples(page), 0, '취소한 뒤 sample.json 부른 횟수');
      eq(JSON.stringify(await doc(page, 'pics/return')), old, '취소한 뒤 pics/return');
      eq(await doc(page, 'picq/return'), null, '취소한 뒤 picq/return(요청도 쓰지 않아요)');
      await page.waitFor(IDLE, 2000, '취소한 뒤 [다시 그리기]가 눌리기');
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`!document.getElementById('pk-ask').hidden`, 3000, '다시 누르면 다시 묻는 창');
      await page.click('#pk-askBtns [data-v="go"]');
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 5000, `바꾸기 뒤 토스트 "${DRAWN_TOAST}"`);
      const d = await doc(page, 'pics/return');
      eq(d.by, 'app', 'pics/return.by');
      ok(typeof d.scene === 'string' && d.scene.includes('data-char'), 'pics/return.scene(코드 그림)');
      eq(await samples(page), 1, '바꾼 뒤 sample.json 부른 횟수');
      await page.waitFor(`${rowAlt('return')} === 'APP: return'`, 3000, '줄 그림이 새 코드 그림으로 바뀌기');
    }],
  ]);

  await session('PC 1280×800 · 그림 보기(단어장 d1) · 앱 안 Claude 거절(not_granted)', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS, {sampleError: 'not_granted'}), MOCK, ANSWER]}, openPicsD1, [
    [16, 'sample.json 이 not_granted → 요청만 쓰고(reason=redraw·메모) 토스트 "그림을 다시 그려 달라고 적어 두었어요. 세션에서 …" · 그 뒤 [다시 그리기] 는 Claude 를 부르지 않음', async page => {
      await typeInto(page, `${rowSel('return')} .pic-memo`, '비교로');
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(REQ_TOAST)}`, 5000, `토스트 "${REQ_TOAST}"`);
      await page.waitFor(IDLE, 3000, '[다시 그리기]가 다시 눌리기');
      eq(await samples(page), 1, '처음 누른 뒤 sample.json 부른 횟수');
      const q = await doc(page, 'picq/return');
      eq(q.reason, 'redraw', 'picq/return.reason');
      eq(q.memo, '비교로', 'picq/return.memo');
      eq(await page.evaluate(rowFail('return')), '', '거절은 줄에 실패 글을 남기지 않아요');
      await page.waitFor(`${STATUSES} === ${JSON.stringify(JSON.stringify(['다시 그리기 요청됨', '그림 없음', '다시 그리기 요청됨']))}`, 3000, '요청한 뒤 상태');
      await page.evaluate(`document.getElementById('pk-toast').textContent = ''`);
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(REQ_TOAST)}`, 5000, `다시 눌렀을 때도 토스트 "${REQ_TOAST}"`);
      await sleep(200);
      eq(await samples(page), 1, '다시 누른 뒤 sample.json 부른 횟수(그대로여야 해요)');
      eq(await doc(page, 'pics/return').then(d => d.by), undefined, 'pics/return(그대로)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · 그리는 중에 다른 목록으로 · 앱 안 Claude 로 다시 그리기', {url: URL_, width: 1280, height: 800, initScripts: [seed(PICS_DOCS), MOCK, ANSWER]}, openPicsD1, [
    [18, '그리는 중에 "최근 그린 그림"으로 바꾸면 새 목록 줄은 그대로(늦게 온 결과가 바꾸지 않음 · 버튼은 잠김) · db 에는 저장되고 끝나면 [다시 그리기] 가 다시 눌림', async page => {
      await mock(page, {sampleDelay: 1200, samples: 0});
      await page.click(`${rowSel('return')} .pic-redo`);
      await page.waitFor(rowRun('return'), 3000, 'return 줄에 "그리는 중…"과 [멈추기]');
      eq(await selectWhich(page, 'recent'), 'recent', '#pk-picsWhich 에서 고른 값');
      await page.waitFor(listReady(['return', 'orbit']), 5000, '최근 그린 그림 목록(return, orbit)');
      await page.waitFor(`(${PICS}).rows.every(r => r.pic)`, 5000, '새 목록 그림이 보이기');
      await page.evaluate(`document.querySelectorAll('#pk-picsList .pic-row').forEach(r => { r.dataset.e2e = 'kept'; })`);
      const listed = await page.evaluate(STATUSES);                // 새 목록을 읽은 때의 상태(그 뒤 늦게 온 결과가 바꾸지 않아야 한다)
      eq(await page.evaluate(REDO_LOCKS), 'true,true', '그리는 중 새 목록의 [다시 그리기] disabled');
      eq(await page.evaluate(rowRun('return')), false, '새 목록 줄에는 그리는 중 표시가 없어야 해요');
      await page.waitFor(`window.__mock.docs['pics/return'].by === 'app'`, 5000, 'db 에 새 그림이 저장되기');
      await page.waitFor(IDLE, 3000, '끝난 뒤 [다시 그리기]가 다시 눌리기');
      await sleep(300);
      eq(await page.evaluate(rowAlt('return')), PIC_RETURN.alt, '새 목록 return 줄 그림(바뀌지 않아야 해요)');
      eq(await page.evaluate(`[...document.querySelectorAll('#pk-picsList .pic-row')].map(r => r.dataset.e2e).join()`), 'kept,kept', '새 목록 줄(다시 그려지지 않아야 해요)');
      eq(await page.evaluate(STATUSES), listed, '새 목록 상태(바뀌지 않아야 해요)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* ---------- 작업 6: [단어장 그림 채우기] 가 5장씩 바로 그린다 ---------- */
  await session('PC 1280×800 · 그림 보기(단어장 d2) · 앱 안 Claude 로 5장씩 채우기', {url: URL_, width: 1280, height: 800, initScripts: [seed(FILL_DOCS), MOCK, ANSWER]}, openPicsD2, [
    [20, '단어장 d2 를 고르면 [단어장 그림 채우기 — 남은 6개](그림도 fail 도 없는 단어 수) · 켜짐 · river(그림 있음)·window(지난 실패 글)는 대상이 아님', async page => {
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(6), false]), '[단어장 그림 채우기] [글자, disabled]');
      eq(await page.evaluate(STATUSES), JSON.stringify(['그림 없음', '그림 있음', '그림 없음', '그림 없음', '그림 없음', '그림 대기 중', '그림 없음', '그림 없음']), '줄마다 상태(apple, river, candle, garden, bridge, window, pillow, ladder)');
      eq(await page.evaluate(rowFail('window')), '그리지 못했어요 — 시험용 지난 실패. [다시 그리기]로 다시 해 보세요.', 'window 줄에 지난 실패 글');
      eq(await samples(page), 0, '목록만 열었을 때 sample.json 부른 횟수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [21, '[단어장 그림 채우기] → "그림 5장 그리는 중…"+[멈추기] · 채우기·줄 [다시 그리기] 잠김(눌러도 sample.json 1번) · 끝나면 토스트 "그림 4장을 그렸어요 · 1장은 못 그렸어요" · 줄 그림이 바뀜 · 남은 1개 · sample.json default · river·window 는 보내지 않음', async page => {
      await mock(page, {sampleDelay: 800, samples: 0});
      await page.evaluate(`window.__draw.omit = ['bridge']`);
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `채우는 중 글 "${FILL_RUN_TEXT(5)}"과 [멈추기]`);
      eq(await page.evaluate(`document.getElementById('pk-picsFill').disabled`), true, '채우는 중 [단어장 그림 채우기] disabled');
      eq(await page.evaluate(REDO_LOCKS), 'true,true,true,true,true,true,true,true', '채우는 중 줄마다 [다시 그리기] disabled');
      await shot(page, 'picker_fill_running_1280x800.png');
      await page.click('#pk-picsFill');
      await page.click(`${rowSel('ladder')} .pic-redo`);
      await sleep(300);
      eq(await samples(page), 1, '잠긴 버튼을 눌러도 sample.json 부른 횟수');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(4, 1))}`, 5000, `토스트 "${FILL_DONE(4, 1)}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 그리는 중 표시가 사라지고 버튼이 다시 눌리기');
      eq(await page.evaluate(FILL_RUN), '', '끝난 뒤 채우는 중 글');
      eq(await sentWords(page), JSON.stringify(['apple', 'candle', 'garden', 'bridge', 'pillow']), '보낸 단어(그림·fail 있는 river·window 는 빼고 앞 5개)');
      eq(await redoOpts(page), JSON.stringify({modelTier: 'default', cache: false, signal: true}), '채우기의 sample.json 옵션');
      for (const w of ['apple', 'candle', 'garden', 'pillow']) {
        await page.waitFor(`${rowAlt(w)} === ${JSON.stringify('APP: ' + w)}`, 3000, `${w} 줄 그림이 새 장면으로 바뀌기`);
        eq((await doc(page, 'pics/' + w)).by, 'app', `pics/${w}.by`);
        eq(await doc(page, 'picq/' + w), null, `picq/${w}(그린 뒤 요청 없음)`);
      }
      eq(await doc(page, 'pics/bridge'), null, 'pics/bridge(그리지 않은 단어)');
      eq((await doc(page, 'picq/bridge')).fail.code, 'invalid', 'picq/bridge.fail.code(답에서 빠진 단어)');
      ok(FAIL_RE.test(await page.evaluate(rowFail('bridge'))), `bridge 줄 실패 글 모양: ${JSON.stringify(await page.evaluate(rowFail('bridge')))}`);
      eq(JSON.stringify(await doc(page, 'pics/river')), JSON.stringify(FILL_DOCS['pics/river']), 'pics/river(덮어쓰지 않아요)');
      eq(JSON.stringify(await doc(page, 'picq/window')), JSON.stringify(FILL_DOCS['picq/window']), 'picq/window(그대로)');
      eq(await page.evaluate(STATUSES), JSON.stringify(['그림 있음', '그림 있음', '그림 있음', '그림 있음', '그림 대기 중', '그림 대기 중', '그림 있음', '그림 없음']), '줄마다 상태');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(1), false]), '채운 뒤 [단어장 그림 채우기]');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [22, '다른 줄이 다시 그리는 중이면 [단어장 그림 채우기] 도 잠겨 있고(눌러도 sample.json 늘지 않음) 끝나면 다시 눌림', async page => {
      await mock(page, {sampleDelay: 1000, samples: 0});
      await page.click(`${rowSel('apple')} .pic-redo`);
      await page.waitFor(rowRun('apple'), 3000, 'apple 줄에 "그리는 중…"과 [멈추기]');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(1), true]), '다시 그리는 중 [단어장 그림 채우기] [글자, disabled]');
      eq(await page.evaluate(FILL_RUN), '', '다시 그리는 중에는 채우는 중 글이 없어야 해요');
      await page.click('#pk-picsFill');
      await sleep(300);
      eq(await samples(page), 1, '잠긴 채우기를 눌러도 sample.json 부른 횟수');
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 5000, `토스트 "${DRAWN_TOAST}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(1), false]), '끝난 뒤 [단어장 그림 채우기]');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [23, '남은 1개를 채우면 "그림 1장을 그렸어요" · 남은 0개 · 버튼 꺼짐 · [멈추기] 는 원래 화면으로(저장 없음)', async page => {
      await mock(page, {sampleDelay: 5000, samples: 0});
      await page.evaluate(`window.__draw.omit = []; window.__draw.sent = []; document.getElementById('pk-toast').textContent = ''`);
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(1))}`, 3000, `채우는 중 글 "${FILL_RUN_TEXT(1)}"(남은 게 5 보다 적으면 그 수)`);
      await page.click('#pk-picsFillStop');
      await page.waitFor(NOTHING_RUNNING, 2000, '[멈추기] 뒤 바로 원래 화면');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(1), false]), '멈춘 뒤 [단어장 그림 채우기]');
      eq(await doc(page, 'pics/ladder'), null, 'pics/ladder(멈췄으니 저장되지 않아야 해요)');
      eq(await page.evaluate(TOAST), '', '멈춘 뒤 알림(없어야 해요)');
      await mock(page, {sampleDelay: 0, samples: 0});
      await page.click('#pk-picsFill');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(1))}`, 5000, `토스트 "${FILL_DONE(1)}"`);
      await page.waitFor(`${rowAlt('ladder')} === 'APP: ladder'`, 3000, 'ladder 줄 그림이 뜨기');
      await page.waitFor(`${FILL_BTN} === ${JSON.stringify(JSON.stringify([FILL_LABEL(0), true]))}`, 3000, '남은 0개 · 버튼 꺼짐');
      eq(await samples(page), 1, '다시 채울 때 sample.json 부른 횟수');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · 그림 보기(단어장 d2) · 앱 안 Claude 거절(not_granted)로 채우기', {url: URL_, width: 1280, height: 800, initScripts: [seed(FILL_DOCS, {sampleError: 'not_granted'}), MOCK, ANSWER]}, openPicsD2, [
    [24, '채우기가 not_granted → 그릴 수 있는 6개 모두 요청만 쓰고(picq 6개 · window 는 그대로) 토스트 "그림 요청 6개를 넣었어요. 세션에서 …" · 그 뒤 버튼 글자는 예전대로이고 누르면 Claude 를 부르지 않음', async page => {
      await page.click('#pk-picsFill');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_TOAST(6))}`, 5000, `토스트 "${FILL_TOAST(6)}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await samples(page), 1, '처음 누른 뒤 sample.json 부른 횟수');
      for (const w of ['apple', 'candle', 'garden', 'bridge', 'pillow', 'ladder']) eq((await doc(page, 'picq/' + w)).word, w, `picq/${w}.word`);
      eq(JSON.stringify(await doc(page, 'picq/window')), JSON.stringify(FILL_DOCS['picq/window']), 'picq/window(그대로)');
      eq(await page.evaluate(`document.getElementById('pk-picsFill').textContent`), '단어장 그림 채우기', '거절된 뒤 [단어장 그림 채우기] 글자');
      eq(await page.evaluate(`document.getElementById('pk-picsFill').disabled`), false, '거절된 뒤 [단어장 그림 채우기] disabled');
      await page.evaluate(`document.getElementById('pk-toast').textContent = ''`);
      await page.click('#pk-picsFill');
      await page.waitFor(`${TOAST} !== ''`, 3000, '다시 눌렀을 때 알림');
      await sleep(200);
      eq(await samples(page), 1, '다시 누른 뒤 sample.json 부른 횟수(그대로여야 해요)');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* ---------- 작업 6: DAY 저장 뒤 [그림 그리기] ---------- */
  await session('PC 1280×800 · DAY 저장 뒤 [그림 그리기] · 앱 안 Claude', {url: URL_, width: 1280, height: 800, initScripts: [seed(), MOCK, ANSWER]}, openWork7, [
    [25, 'DAY 저장 뒤 작업 화면에 "그림 없는 단어 7개 — 그림 그리기" 버튼이 남아 있고 저장만으로는 sample.json 을 부르지 않음 · 요청(picq)은 7개 모두 들어 있음', async page => {
      await finishDay7(page);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 7개 — 그림 그리기')}`, 5000, 'DAY 저장 뒤 [그림 그리기] 버튼');
      eq(await sentWords(page), '[]', 'DAY 저장만 한 뒤 그림 요청으로 보낸 단어(작업 화면의 해석 요청 같은 다른 물음은 세지 않는다)');
      await page.waitFor(`${DAY_WORDS.map(w => `!!window.__mock.docs['picq/${w}']`).join(' && ')}`, 5000, '저장한 단어 7개의 picq 요청');
      await shot(page, 'picker_daypics_1280x800.png');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [26, '[그림 그리기] → "그림 5장 그리는 중…"+[멈추기] · 그리는 중 버튼 잠김 · 끝나면 "그림 5장을 그렸어요" · 버튼이 "그림 없는 단어 2개 — 그림 그리기" · 앞 5개만 그림(by=app)·요청 지워짐 · sample.json default 1번', async page => {
      await mock(page, {sampleDelay: 800, samples: 0});
      await page.click('#pk-dayPicsGo');
      await page.waitFor(`${DAY_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `그리는 중 글 "${FILL_RUN_TEXT(5)}"과 [멈추기]`);
      eq(await page.evaluate(DAY_LOCK), true, '그리는 중 [그림 그리기] disabled');
      await page.click('#pk-dayPicsGo');
      await sleep(300);
      eq(await samples(page), 1, '잠긴 버튼을 눌러도 sample.json 부른 횟수');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(5))}`, 5000, `토스트 "${FILL_DONE(5)}"`);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 2개 — 그림 그리기')}`, 3000, '남은 2개 버튼');
      eq(await page.evaluate(DAY_RUN), '', '끝난 뒤 그리는 중 글');
      eq(await sentWords(page), JSON.stringify(DAY_WORDS.slice(0, 5)), '보낸 단어(DAY 앞 5개)');
      eq(await redoOpts(page), JSON.stringify({modelTier: 'default', cache: false, signal: true}), '[그림 그리기]의 sample.json 옵션');
      for (const w of DAY_WORDS.slice(0, 5)) { eq((await doc(page, 'pics/' + w)).by, 'app', `pics/${w}.by`); eq(await doc(page, 'picq/' + w), null, `picq/${w}`); }
      for (const w of DAY_WORDS.slice(5)) { eq(await doc(page, 'pics/' + w), null, `pics/${w}(아직 그리지 않음)`); eq((await doc(page, 'picq/' + w)).word, w, `picq/${w}(요청 그대로)`); }
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [27, '작업 화면 미리보기가 다시 그리는 중이면 [그림 그리기] 도 잠겨 있고(눌러도 sample.json 늘지 않음) 끝나면 다시 눌림', async page => {
      await page.click('#pk-wordList li:nth-child(1) button');
      await page.waitFor(`${WORD} === 'return' && ${PANE_ALT} === 'APP: return'`, 5000, 'return 미리보기에 앱이 그린 그림이 뜨기');
      await mock(page, {sampleDelay: 1000, samples: 0});
      await page.click('#pk-panePicRedraw');
      await page.waitFor(PANE_RUN, 3000, '미리보기에 "그리는 중…"과 [멈추기]');
      eq(await page.evaluate(DAY_LOCK), true, '다시 그리는 중 [그림 그리기] disabled');
      eq(await page.evaluate(DAY_RUN), '', '다시 그리는 중에는 그리는 중 글이 [그림 그리기] 쪽에 없어야 해요');
      await page.click('#pk-dayPicsGo');
      await sleep(300);
      eq(await samples(page), 1, '잠긴 [그림 그리기]를 눌러도 sample.json 부른 횟수');
      await page.waitFor(`${TOAST} === ${JSON.stringify(DRAWN_TOAST)}`, 5000, `토스트 "${DRAWN_TOAST}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await page.evaluate(DAY_BTN), '그림 없는 단어 2개 — 그림 그리기', '끝난 뒤 [그림 그리기] 글자');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [28, '남은 2개를 그리면 "그림 2장을 그렸어요" · [그림 그리기] 버튼이 사라짐', async page => {
      await mock(page, {sampleDelay: 0, samples: 0});
      await page.click('#pk-dayPicsGo');
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(2))}`, 5000, `토스트 "${FILL_DONE(2)}"`);
      await page.waitFor(`${DAY_BTN} === ''`, 3000, '남은 0개면 버튼이 사라지기');
      eq(await sentWords(page), JSON.stringify(DAY_WORDS.slice(5)), '보낸 단어(남은 2개)');
      for (const w of DAY_WORDS.slice(5)) eq((await doc(page, 'pics/' + w)).by, 'app', `pics/${w}.by`);
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* 처음 화면으로 돌아가면 그 DAY 의 [그림 그리기] 는 사라진다 — 새 작업 화면에 옛 DAY 의 버튼이 남지 않게 */
  await session('PC 1280×800 · DAY 저장 뒤 처음 화면으로 돌아갔다가 다시 시작', {url: URL_, width: 1280, height: 800, initScripts: [seed(), MOCK, ANSWER]}, openWork7, [
    [30, 'DAY 저장 뒤 [그림 그리기] 가 보이는 상태에서 [처음 화면으로] → 칸(#pk-dayPics)이 숨음 · 새로 시작한 작업 화면에도 옛 DAY 의 버튼이 없음 · 저장한 단어에는 Claude 를 부르지 않음', async page => {
      await finishDay7(page);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 7개 — 그림 그리기')}`, 5000, 'DAY 저장 뒤 [그림 그리기] 버튼');
      await page.click('#pk-btnNew');
      await page.waitFor(`!document.getElementById('pk-start').hidden && document.getElementById('pk-work').hidden`, 3000, '처음 화면');
      eq(await page.evaluate(`document.getElementById('pk-dayPics').hidden`), true, '처음 화면으로 돌아간 뒤 #pk-dayPics hidden');
      await typeInto(page, '#pk-directText', 'return - 돌아오다');
      await page.waitFor(`!document.getElementById('pk-directStart').disabled`, 3000, '[예문 고르기 시작] 켜짐');
      await page.click('#pk-directStart');
      await page.waitFor(`!document.getElementById('pk-work').hidden && ${WORD} === 'return'`, 5000, '새 작업 화면(return)');
      eq(await page.evaluate(`document.getElementById('pk-dayPics').hidden`), true, '새 작업 화면의 #pk-dayPics hidden');
      eq(await page.evaluate(DAY_BTN), '', '새 작업 화면의 [그림 그리기] 버튼 글자(없어야 해요)');
      eq(await sentWords(page), '[]', '그림 요청으로 보낸 단어');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  /* 묶음이 통째로 실패하면(거절·잘린 답·빈 답) 같은 5개에 갇히지 않는다: 다음 누름부터 한 장씩 보내 막는 단어가 fail 로 빠진다 */
  await session('PC 1280×800 · 그림 보기(단어장 d2) · 5장 묶음이 통째로 실패', {url: URL_, width: 1280, height: 800, initScripts: [seed(FILL_DOCS), MOCK, ANSWER]}, openPicsD2, [
    [31, '채우기가 rate_limited 로 실패 → 사용량 제한 글 · 다음 누름도 그대로 5장(한 장씩으로 바뀌지 않음) · fail 기록 없음', async page => {
      await mock(page, {sampleError: 'rate_limited', sampleDelay: 400, samples: 0});
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `그리는 중 글 "${FILL_RUN_TEXT(5)}"`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(RATE_TOAST)}`, 5000, `토스트 "${RATE_TOAST}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `다시 눌러도 "${FILL_RUN_TEXT(5)}"(한 장씩으로 바뀌면 안 돼요)`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await samples(page), 2, 'sample.json 부른 횟수');
      for (const w of ['apple', 'candle', 'garden', 'bridge', 'pillow']) { const q = await doc(page, 'picq/' + w); ok(q && !q.fail, `picq/${w}(요청은 있고 fail 은 없어야 해요): ${JSON.stringify(q)}`); }
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
    [32, '채우기가 refused 로 통째로 실패 → 첫 누름은 5장·"한꺼번에 그리지 못했어요…" · 버튼 그대로 눌림 · 다음 누름은 1장만 보내 그 단어(apple)가 fail 로 남고 줄에 실패 글 · 오류를 풀어도 첫 묶음의 나머지는 한 장씩 그려 모두 채움(apple 은 빠짐)', async page => {
      await mock(page, {sampleError: 'refused', sampleDelay: 400, samples: 0});
      await page.evaluate(`document.getElementById('pk-toast').textContent = ''`);
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `첫 누름 "${FILL_RUN_TEXT(5)}"`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(BATCH_TOAST)}`, 5000, `토스트 "${BATCH_TOAST}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(6), false]), '실패한 뒤 [단어장 그림 채우기](남은 6개 · 눌림)');
      eq(await doc(page, 'picq/apple') && (await doc(page, 'picq/apple')).fail, undefined, 'picq/apple.fail(묶음 실패는 단어 탓으로 적지 않아요)');
      await page.click('#pk-picsFill');
      await page.waitFor(`${FILL_RUN} === ${JSON.stringify(FILL_RUN_TEXT(1))}`, 3000, `다음 누름 "${FILL_RUN_TEXT(1)}"(한 장씩)`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(0, 1))}`, 5000, `토스트 "${FILL_DONE(0, 1)}"`);
      await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      eq(await samples(page), 2, 'sample.json 부른 횟수');
      eq((await doc(page, 'picq/apple')).fail.code, 'refused', 'picq/apple.fail.code');
      ok(FAIL_RE.test(await page.evaluate(rowFail('apple'))), `apple 줄 실패 글 모양: ${JSON.stringify(await page.evaluate(rowFail('apple')))}`);
      eq(await doc(page, 'pics/apple'), null, 'pics/apple(그리지 못했어요)');
      eq(await page.evaluate(FILL_BTN), JSON.stringify([FILL_LABEL(5), false]), '한 장 실패 뒤 [단어장 그림 채우기](apple 이 빠져 남은 5개)');
      /* 오류를 풀어도 첫 묶음의 나머지 4개는 아직 의심이라 한 장씩 보낸다 — 마지막 ladder 는 의심이 아니라 남은 것을 그대로(1개) */
      await mock(page, {sampleError: null, sampleDelay: 0, samples: 0});
      for (const w of ['candle', 'garden', 'bridge', 'pillow', 'ladder']) {
        await page.evaluate(`window.__draw.sent = []; document.getElementById('pk-toast').textContent = ''`);
        await page.click('#pk-picsFill');
        await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(1))}`, 5000, `${w} 한 장 토스트 "${FILL_DONE(1)}"`);
        eq(await sentWords(page), JSON.stringify([w]), `보낸 단어(의심 단어 한 장씩, 막던 apple 은 빼고)`);
        await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      }
      await page.waitFor(`${FILL_BTN} === ${JSON.stringify(JSON.stringify([FILL_LABEL(0), true]))}`, 3000, '남은 0개 · 버튼 꺼짐');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  await session('PC 1280×800 · DAY 저장 뒤 · 5장 묶음이 통째로 실패(잘린 답)', {url: URL_, width: 1280, height: 800, initScripts: [seed(), MOCK, ANSWER]}, openWork7, [
    [33, '[그림 그리기]가 invalid_json 으로 통째로 실패 → 첫 누름은 5장·"한꺼번에 그리지 못했어요…" · 버튼 그대로 · 다음 누름은 1장(return)만 보내 fail 로 남고 버튼이 6개 · 오류를 풀어도 첫 묶음의 나머지는 한 장씩 그리고 남은 둘은 묶음으로 그려 모두 채움(return 은 빠짐)', async page => {
      await finishDay7(page);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 7개 — 그림 그리기')}`, 5000, 'DAY 저장 뒤 [그림 그리기] 버튼');
      await mock(page, {sampleError: 'invalid_json', sampleDelay: 400, samples: 0});
      await page.evaluate(`document.getElementById('pk-toast').textContent = ''`);
      await page.click('#pk-dayPicsGo');
      await page.waitFor(`${DAY_RUN} === ${JSON.stringify(FILL_RUN_TEXT(5))}`, 3000, `첫 누름 "${FILL_RUN_TEXT(5)}"`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(BATCH_TOAST)}`, 5000, `토스트 "${BATCH_TOAST}"`);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 7개 — 그림 그리기')} && !${DAY_LOCK}`, 3000, '실패한 뒤에도 7개 · 눌림');
      await page.click('#pk-dayPicsGo');
      await page.waitFor(`${DAY_RUN} === ${JSON.stringify(FILL_RUN_TEXT(1))}`, 3000, `다음 누름 "${FILL_RUN_TEXT(1)}"(한 장씩)`);
      await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(0, 1))}`, 5000, `토스트 "${FILL_DONE(0, 1)}"`);
      await page.waitFor(`${DAY_BTN} === ${JSON.stringify('그림 없는 단어 6개 — 그림 그리기')}`, 3000, 'return 이 fail 로 빠져 남은 6개');
      eq(await samples(page), 2, 'sample.json 부른 횟수');
      eq((await doc(page, 'picq/return')).fail.code, 'invalid_json', 'picq/return.fail.code');
      eq((await doc(page, 'picq/return')).fail.reason, '답이 잘리거나 비어 있었어요', 'picq/return.fail.reason');
      /* 오류를 풀어도 첫 묶음의 나머지 4개(report·pencil·lantern·meadow)는 아직 의심이라 한 장씩, 그 뒤 남은 harbor·violin 은 묶음으로 보낸다 */
      await mock(page, {sampleError: null, sampleDelay: 0, samples: 0});
      for (const sent of [['report'], ['pencil'], ['lantern'], ['meadow'], ['harbor', 'violin']]) {
        await page.evaluate(`window.__draw.sent = []; document.getElementById('pk-toast').textContent = ''`);
        await page.click('#pk-dayPicsGo');
        await page.waitFor(`${TOAST} === ${JSON.stringify(FILL_DONE(sent.length))}`, 5000, `토스트 "${FILL_DONE(sent.length)}"`);
        eq(await sentWords(page), JSON.stringify(sent), '보낸 단어(의심 단어는 한 장씩, 막던 return 은 빼고)');
        await page.waitFor(NOTHING_RUNNING, 3000, '끝난 뒤 버튼이 다시 눌리기');
      }
      await page.waitFor(`${DAY_BTN} === ''`, 3000, '남은 0개면 버튼이 사라지기');
      eq(page.errors.join(' | '), '', '콘솔 오류');
    }],
  ]);

  // 앱 안 Claude 가 없는 곳: DAY 저장 뒤에도 [그림 그리기] 버튼은 없고(요청만 조용히 넣는다)
  await session('PC 1280×800 · DAY 저장 뒤 · 앱 안 Claude 없음', {url: URL_, width: 1280, height: 800, initScripts: [seed({}, {noSample: true}), MOCK]}, openWork, [
    [29, '앱 안 Claude 가 없으면 DAY 저장 뒤 [그림 그리기] 버튼이 없고 picq/return 요청만 들어감', async page => {
      await page.click('#pk-panel .cand.tcand');
      await page.waitFor(SAVED_DECK, 5000, 'DAY 저장(단어복습장 단어장에 return)');
      await page.waitFor(`!!window.__mock.docs['picq/return']`, 5000, 'picq/return 문서가 생기기');
      await sleep(300);
      eq(await page.evaluate(DAY_BTN), '', 'DAY 저장 뒤 [그림 그리기] 버튼 글자(없어야 해요)');
      eq(await samples(page), 0, 'sample.json 부른 횟수');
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

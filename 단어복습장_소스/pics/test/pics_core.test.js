// 뜻 그림: 그리는 순수 함수 (단어키 · 요청 · 상태 · 장면 조합)
const test = require('node:test');
const assert = require('node:assert/strict');
const { picKey, toneColor, pictureHeight, exampleOf, requestEntry, statusOf, placeChar, composeScene, hasMotion, sceneProblems } = require('../pics_core.js');
const fs = require('node:fs');
const path = require('node:path');
const CHARS = require('../chars.json');

test('picKey', () => {
  assert.equal(picKey('return to'), 'return_to');
  assert.equal(picKey('  Put   OFF '), 'put_off');
  assert.equal(picKey('re-enter'), 're-enter');
  assert.equal(picKey('Mr. Smith'), 'mr._smith');
  assert.equal(picKey("o'clock"), 'o~27clock');
  assert.equal(picKey('naïve'), 'na~c3~afve');
  assert.equal(picKey('a~b'), 'a~7eb');
  assert.equal(picKey(''), '');
});
test('toneColor', () => {
  assert.equal(toneColor('#fd99bb'), '#f7a8c4'); assert.equal(toneColor('#fadec8'), '#ffe0cc');
  assert.equal(toneColor('#da4068'), '#c96a97'); assert.equal(toneColor('#a7e0fd'), '#cfeaf5');
  assert.equal(toneColor('#83d5fd'), '#a9dce4'); assert.equal(toneColor('#feffff'), '#ffffff');
});
test('pictureHeight', () => { assert.equal(pictureHeight({word:'a'}), 128); assert.equal(pictureHeight({word:'a', ex2:{before:'x'}}), 96); });
test('requestEntry — 예문 하나, 메모 없음: 키를 빼고 undefined 를 넣지 않는다', () => {
  const e = requestEntry({word:'return', senses:[{pos:'동사',text:'돌아오다'}], before:'Rei ', blank:'returned', after:' home.', translation:'레이가 돌아왔다.'}, 'new', '', new Date('2026-12-17T00:00:00Z'));
  assert.deepEqual(e, {word:'return', senses:[{pos:'동사',text:'돌아오다'}], example:'Rei returned home.', translation:'레이가 돌아왔다.', reason:'new', at:'2026-12-17T00:00:00.000Z'});
});
test('requestEntry — 예문 둘 + 메모', () => {
  const e = requestEntry({word:'return', senses:[], before:'A ', blank:'returned', after:'.', translation:'가', ex2:{before:'B ', blank:'returned', after:' it.', translation:'나'}}, 'redraw', '비교로', new Date(0));
  assert.equal(e.example2, 'B returned it.'); assert.equal(e.translation2, '나'); assert.equal(e.memo, '비교로');
});
test('statusOf', () => {
  assert.equal(statusOf(null, null), '그림 없음'); assert.equal(statusOf(null, {reason:'fill'}), '그림 대기 중');
  assert.equal(statusOf({kind:'motion'}, {reason:'redraw'}), '다시 그리기 요청됨'); assert.equal(statusOf({kind:'motion'}, null), '그림 있음');
});
test('composeScene', () => {
  const chars = {rei: {viewBox:[0,0,100,100], foot:[50,100], base:'#ffffff', body:'M0,0L1,1Z', fills:[{fill:'#fd99bb', d:'M2,2Z'}], ink:'M3,3Z', eyes:[], marks:'', lineW:20}};
  const scene = '<g data-char="rei" data-x="168" data-y="185" data-h="110" class="mover"></g><style>@keyframes hop{to{opacity:1}}.mover{animation:hop 2.8s both}</style>';
  const s3 = composeScene(chars, scene, 3);
  assert.match(s3, /viewBox="0 0 400 200"/); assert.match(s3, /<filter id="stk"[\s\S]*dx="50"/); assert.match(s3, /<filter id="stkS"[\s\S]*dx="5"/);
  assert.doesNotMatch(s3, /data-char/); assert.match(s3, /class="mover"/);
  assert.match(s3, /stroke="#4b3b6b" stroke-width="12.5"/); assert.match(s3, /fill="#f7a8c4"/);
  assert.match(s3, /animation-iteration-count:3!important/);
  assert.match(composeScene(chars, scene, 1), /animation-iteration-count:1!important/);
  assert.match(composeScene(chars, scene, 0), /animation:none!important/);
  assert.equal(composeScene(chars, '<g data-char="nobody" data-x="0" data-y="0" data-h="10"></g>', 3), '');                  // 모르는 캐릭터가 든 장면은 그릴 수 없다(작업 4 의 화면은 그림 칸을 숨긴다)
  assert.equal(composeScene(chars, scene + '<g data-char="nobody" data-x="0" data-y="0" data-h="10"></g>', 3), '');          // 아는 자리와 섞여 있어도 통째로
});
test('hasMotion', () => {
  assert.equal(hasMotion({kind:'motion', scene:'<style>@keyframes a{}</style>'}), true);
  assert.equal(hasMotion({kind:'compare', scene:'<style>@keyframes a{}</style>'}), false);
  assert.equal(hasMotion({kind:'motion', scene:'<g></g>'}), false);
});

// ── 아래는 위 8개(계획 그대로)가 확인하지 않는 것: 판단 R2, 캐릭터 그리는 순서, 망가진 그림 문서 ──
test('exampleOf — 빈칸이 비면 단어, 예문 없는 단어(앱이 빈칸에 단어를 채워 둠)는 빈 글', () => {
  const w = {word:'return', before:'Rei ', blank:'', after:' home.', ex2:{before:'B ', blank:'returned', after:'.'}};
  assert.equal(exampleOf(w, 1), 'Rei return home.'); assert.equal(exampleOf(w, 2), 'B returned.');
  assert.equal(exampleOf({word:'a', before:'', blank:'a', after:''}, 1), '');
  assert.equal(exampleOf({word:'a', before:'x'}, 2), '');
});
test('requestEntry — 값이 없어도 undefined 대신 []·빈 글을 넣고, 공백뿐인 메모는 키를 뺀다', () => {
  assert.deepEqual(requestEntry({word:'c'}, 'fill', '  ', new Date(0)),
    {word:'c', senses:[], example:'', translation:'', reason:'fill', at:'1970-01-01T00:00:00.000Z'});
  const e = requestEntry({word:'c', senses:[{text:'뜻'}], ex2:{before:'', blank:'c', after:''}}, 'new', ' 비교로 ', new Date(0));
  assert.deepEqual(e.senses, [{pos:'', text:'뜻'}]); assert.equal(e.memo, '비교로');
  assert.ok(!('example2' in e) && !('translation2' in e));
});
// 판단 R11: 그림 보기의 "최근 그린 그림" 줄은 그림 문서의 req(처음 요청 그대로의 모양)로 다시 요청한다 — 예문을 before/blank/after 로 다시 만들지 않는다
test('requestEntry — 이미 문장으로 된 요청 모양(그림 문서의 req), 예문 하나: 예문·해석을 그대로 쓰고 없는 둘째 예문 키는 뺀다', () => {
  const req = {word:'return', senses:[{pos:'동사',text:'돌아오다'}], example:'Rei returned home.', translation:'레이가 돌아왔다.'};
  assert.deepEqual(requestEntry(req, 'redraw', '비교로', new Date('2026-12-18T00:00:00Z')),
    {word:'return', senses:[{pos:'동사',text:'돌아오다'}], example:'Rei returned home.', translation:'레이가 돌아왔다.', memo:'비교로', reason:'redraw', at:'2026-12-18T00:00:00.000Z'});
});
test('requestEntry — 이미 문장으로 된 요청 모양(그림 문서의 req), 예문 둘: 둘째 예문·해석도 그대로, 빈 메모는 키를 뺀다', () => {
  const req = {word:'report', senses:[{pos:'동사',text:'알리다'},{pos:'명사',text:'보고서'}], example:'Nana will report the news.', translation:'나나가 소식을 알릴 것이다.',
    example2:'Rei read the report twice.', translation2:'레이는 그 보고서를 두 번 읽었다.'};
  assert.deepEqual(requestEntry(req, 'redraw', '  ', new Date(0)),
    {word:'report', senses:[{pos:'동사',text:'알리다'},{pos:'명사',text:'보고서'}], example:'Nana will report the news.', translation:'나나가 소식을 알릴 것이다.',
      example2:'Rei read the report twice.', translation2:'레이는 그 보고서를 두 번 읽었다.', reason:'redraw', at:'1970-01-01T00:00:00.000Z'});
});
test('placeChar — 발 가운데가 (x,y), 몸 → 선 → 눈 순서, 표시는 그림자 묶음 밖', () => {
  const chars = {rei: {viewBox:[0,0,100,100], foot:[50,100], base:'#ffffff', body:'M0,0Z', fills:[], ink:'M3,3Z',
    eyes:[{box:[0,0,1,1], ink:'M5,5Z', hl:[{fill:'#fd99bb', d:'M6,6Z'}]}], marks:'M9,9Z', lineW:20}};
  assert.equal(placeChar(chars, 'nobody', 0, 0, 10), ''); assert.equal(placeChar(chars, 'constructor', 0, 0, 10), '');
  assert.equal(placeChar(chars, 'rei', 168, 185, NaN), '');
  const s = placeChar(chars, 'rei', 168, 185, 110);
  assert.match(s, /^<svg x="113" y="75" width="110" height="110" viewBox="0 0 100 100" overflow="visible"><g filter="url\(#stk\)">/);
  assert.match(s, /d="M0,0Z" fill="#ffffff"[^>]*\/>(<path[^>]*\/>)*<path d="M3,3Z" fill="#4b3b6b" fill-rule="evenodd" stroke="#4b3b6b" stroke-width="12.5" stroke-linejoin="round"\/>/);
  assert.match(s, /<g><path d="M5,5Z" fill="#26224a" fill-rule="evenodd"\/><path d="M6,6Z" fill="#f7a8c4" fill-rule="evenodd"\/><\/g>/);
  assert.match(s, /<\/g><\/g><g><path d="M9,9Z" fill="#4b3b6b" fill-rule="evenodd" stroke="#4b3b6b" stroke-width="12.5"/);
});
test('composeScene — 자리 표시는 다른 속성을 남기고, 망가진 그림 문서에도 던지지 않는다', () => {
  const chars = {rei: {viewBox:[0,0,100,100], foot:[50,100], base:'#ffffff', body:'M0,0Z', fills:[], ink:'', eyes:[], marks:'', lineW:20}};
  assert.match(composeScene(chars, '<g data-char="rei" data-x="10" data-y="20" data-h="30" transform="scale(-1 1)"/>', 3), /<g transform="scale\(-1 1\)"><svg x=/);
  assert.match(composeScene(chars, "<g class='a' data-char='rei' data-x='10' data-y='20' data-h='30'></g>", 3), /<g class='a'><svg x=/);
  for (const bad of [undefined, null, 42, '', '<g data-char="constructor" data-x="1" data-y="1" data-h="1"></g>'])
    assert.doesNotThrow(() => composeScene(chars, bad, 3));
  assert.doesNotThrow(() => composeScene(null, '<g data-char="rei" data-x="1" data-y="1" data-h="1"></g>', 3));
  // 모르는 이름 = 그 캐릭터 데이터에 자기 것(own)으로 없는 이름. 그런 자리가 하나라도 있으면 ''
  assert.equal(composeScene(chars, '<g data-char="constructor" data-x="1" data-y="1" data-h="1"></g>', 3), '');             // 상속받은 이름도 모르는 이름
  assert.equal(composeScene(null, '<g data-char="rei" data-x="1" data-y="1" data-h="1"></g>', 3), '');                       // 캐릭터 데이터가 없으면 모든 자리가 모르는 이름
  assert.equal(composeScene(chars, '<g data-char=rei data-x="1" data-y="1" data-h="1"></g>', 3), '');                        // 따옴표 없는 이름은 읽지 못해 모르는 이름
  assert.equal(composeScene(chars, '<g data-char="nobody" data-x="1" data-y="1" data-h="1"/>', 3), '');                      // 짧게 닫은 자리도 같다
  assert.match(composeScene(chars, '<g data-char="rei" data-x="x" data-y="1" data-h="1"></g>', 3), /<g><\/g>/);              // 아는 이름은 숫자가 틀려도 전처럼 그 자리만 비운 채 그린다
  assert.match(composeScene(chars, '<line x1="0" x2="9"/>', 3), /<line x1="0" x2="9"\/>/);                                    // 캐릭터 자리가 없는 장면(소품만)은 그대로
  assert.doesNotMatch(composeScene(chars, '', 0), /iteration-count/);
  assert.equal(hasMotion(null), false); assert.equal(statusOf(undefined, undefined), '그림 없음');
});

// ── sceneProblems: 앱과 세션 도구(check_scene.mjs)가 같이 쓰는 장면 검사 ──
const SLOT_REI = '<g data-char="rei" data-x="100" data-y="185" data-h="55"></g>';
test('sceneProblems — 예시 장면은 문제 없음, 빈 장면·모르는 이름·자리 값·SMIL 은 옛 글자 그대로', () => {
  assert.deepEqual(sceneProblems(CHARS, fs.readFileSync(path.join(__dirname, '..', 'scenes', 'return.scene.svg'), 'utf8')), []);
  assert.deepEqual(sceneProblems(CHARS, ''), ['장면이 비어 있어요 — 그릴 것이 없어요']);
  assert.deepEqual(sceneProblems(CHARS, undefined), ['장면이 비어 있어요 — 그릴 것이 없어요']);
  assert.match(sceneProblems(CHARS, '<g data-char="nobody" data-x="1" data-y="1" data-h="1"></g>')[0], /^모르는 캐릭터 이름: nobody \(쓸 수 있는 포즈: rei, /);
  assert.match(sceneProblems(CHARS, '<g data-char="rei" data-y="1" data-h="1"></g>')[0], /^rei 자리\(1번째\): data-x /);
  assert.deepEqual(sceneProblems(CHARS, SLOT_REI + '<set attributeName="fill" to="red"/>'), ['움직임은 CSS @keyframes 만 써요 — SMIL(<animate>·<set>)은 앱이 반복 횟수를 정할 수 없어요']);
});
test('sceneProblems — 캐릭터 자리가 없으면 알린다', () => {
  const MSG = '캐릭터 자리가 없어요 — 레이나 나나를 <g data-char="rei" …></g> 로 넣어야 해요';
  assert.ok(sceneProblems(CHARS, '<rect/>').includes(MSG));
  assert.ok(!sceneProblems(CHARS, SLOT_REI + '<rect/>').includes(MSG));
  assert.ok(!sceneProblems(CHARS, '').includes(MSG));                       // 빈 장면은 빈 장면 한 줄만
});
test('sceneProblems — 쓸 수 없는 것(script · on… 속성 · foreignObject · 바깥 주소)', () => {
  const MSG = '장면에 쓸 수 없는 것이 있어요: <script>·on… 속성·<foreignObject>·바깥 주소';
  for (const bad of ['<script>alert(1)</script>', '<rect onload="x()"/>', '<foreignObject><p/></foreignObject>', '<image href="http://a.b/c.png"/>', '<image xlink:href="https://a.b/c.png"/>', '<SCRIPT>1</SCRIPT>']) {
    const p = sceneProblems(CHARS, SLOT_REI + bad);
    assert.equal(p.filter(x => x === MSG).length, 1, bad);
  }
  assert.ok(!sceneProblems(CHARS, SLOT_REI + '<a href="#x"/><text>once=1 one</text>').includes(MSG));
});
test('sceneProblems — 20,000자까지', () => {
  const MSG = '장면이 너무 길어요(20,000자까지)';
  const pad = n => SLOT_REI + '<!--' + 'a'.repeat(n - SLOT_REI.length - 7) + '-->';
  assert.equal(pad(20000).length, 20000); assert.ok(!sceneProblems(CHARS, pad(20000)).includes(MSG));
  assert.equal(pad(20001).length, 20001); assert.ok(sceneProblems(CHARS, pad(20001)).includes(MSG));
});
test('sceneProblems — parse 를 주면 SVG 문법도 본다(안 주면 보지 않는다)', () => {
  const MSG = 'SVG 로 읽지 못했어요 — 태그를 다 닫고 글자 속 & 는 &amp;, < 는 &lt; 로 써야 해요';
  assert.ok(sceneProblems(CHARS, SLOT_REI, {parse: () => false}).includes(MSG));
  assert.ok(!sceneProblems(CHARS, SLOT_REI, {parse: () => true}).includes(MSG));
  assert.ok(!sceneProblems(CHARS, SLOT_REI + '<g>').includes(MSG));         // parse 없이는 보지 않는다
  assert.ok(sceneProblems(CHARS, SLOT_REI, {parse: () => { throw new Error('x'); }}).includes(MSG));   // parse 가 던져도 던지지 않는다
  assert.deepEqual(sceneProblems(CHARS, '', {parse: () => false}), ['장면이 비어 있어요 — 그릴 것이 없어요']);
});

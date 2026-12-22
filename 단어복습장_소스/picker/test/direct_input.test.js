// 예문고르기 직접 입력: 글 나누기 · 날짜 제목 · 단어 합치기
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDirectInput, directTitle, directDayKey, itemsToTsv, mergeDeckWords, directStaleKeys, remapDirectProgress, directSessionKey } = require('../direct_input.js');

test('parse: " - " 와 Tab 으로 나누고 빈 줄은 건너뛴다', () => {
  const r = parseDirectInput('resilient - 회복력 있는\n\nput off - 미루다\r\nwell-known - 잘 알려진\nabate\t줄다\t발음\t예문');
  assert.deepEqual(r.items.map(i => [i.word, i.meaning, i.line]),
    [['resilient','회복력 있는',1], ['put off','미루다',3], ['well-known','잘 알려진',4], ['abate','줄다',5]]);
  assert.deepEqual(r.missing, []); assert.deepEqual(r.dups, []);
});
test('parse: 뜻 안의 " - " 는 첫 번째에서만 나눈다 · –, — 도 나눔표', () =>
  assert.deepEqual(parseDirectInput('x - a - b\ny – 뜻\nz — 뜻').items.map(i => [i.word, i.meaning]),
    [['x','a - b'], ['y','뜻'], ['z','뜻']]));
test('parse: 자리표시 -ing 의 하이픈은 나눔표가 아니다', () =>
  assert.deepEqual(parseDirectInput('make a point of -ing - 반드시 ~하다\nbe used to -ing\nkeep -미루다').items.map(i => [i.word, i.meaning]),
    [['make a point of -ing','반드시 ~하다'], ['be used to -ing',''], ['keep','미루다']]));
test('parse: 단어만 적은 줄은 뜻을 빈 채로 넣는다(AI가 채움) · 단어가 없는 줄만 missing (빈 줄 포함 번호)', () => {
  const r = parseDirectInput('a - 뜻\n\nwell-known\nb - \n - 뜻\nput off');
  assert.deepEqual(r.items.map(i => [i.word, i.meaning, i.line]), [['a','뜻',1], ['well-known','',3], ['b','',4], ['put off','',6]]);
  assert.deepEqual(r.missing, [5]);
});
test('parse: 같은 단어(대소문자 무시)는 앞의 것만, dups 에 한 번', () => {
  const r = parseDirectInput('Run - 달리다\nrun - 운영하다\nRUN - x');
  assert.deepEqual(r.items.map(i => i.meaning), ['달리다']); assert.deepEqual(r.dups, ['run']);
});
test('directTitle · directDayKey: 로컬 날짜, 23:59 도 그날', () => {
  assert.equal(directTitle(new Date(2026, 11, 3, 23, 59)), '26.12.03.');
  assert.equal(directTitle(new Date(2027, 0, 9, 0, 1)), '27.01.09.');
  assert.equal(directDayKey(new Date(2026, 11, 3)), '내가 찾은 단어::26.12.03.');
});
test('escape: itemsToTsv 는 & < > 를 바꾼다', () =>
  assert.equal(itemsToTsv([{word: 'a<b', meaning: '작은 & 큰 >'}]), 'a&lt;b\t작은 &amp; 큰 &gt;'));
test('merge: 있던 순서 유지, 같은 단어는 그 자리 교체, 새 단어는 끝에', () => {
  const w = (word, t) => ({word, translation: t});
  assert.deepEqual(mergeDeckWords([w('a','1'), w('B','1')], [w('b','2'), w('c','2')]),
    [w('a','1'), w('b','2'), w('c','2')]);
});
test('merge: 같은 목록을 두 번 합쳐도 늘지 않는다', () => {
  const ws = [{word: 'a'}, {word: 'b'}];
  assert.deepEqual(mergeDeckWords(mergeDeckWords([], ws), ws), ws);
});

test('directStaleKeys: 지금 세션 것만 남기고 지난 direct:<at> 키를 고른다, 다른 키는 건드리지 않는다', () => {
  const P = 'anki-example-picker:';
  const keys = [P + 'direct:100', P + 'direct:200', P + 'direct-draft', P + 'words.txt', P + 'direct.txt', P + ':auto', P + 'auto', P + 'fold:ex', 'other:direct:100'];
  assert.deepEqual(directStaleKeys(keys, 200), [P + 'direct:100']);
  assert.deepEqual(directStaleKeys(keys, 999), [P + 'direct:100', P + 'direct:200']);
  assert.deepEqual(directStaleKeys([P + 'direct:200'], 200), []);
});

test('directSessionKey: 직접 입력 세션 진행 기록의 전체 키', () =>
  assert.equal(directSessionKey(5), 'anki-example-picker:direct:5'));

/* 나눔표는 앞이나 뒤 한쪽에만 띄어쓰기가 있어도 된다. 단어 속 하이픈(양쪽이 글자)은 나누지 않는다 */
const pairs = text => parseDirectInput(text).items.map(i => [i.word, i.meaning]);
test('parse: 나눔표 뒤만 붙여 쓴 줄(resilient -회복력)도 나눈다', () =>
  assert.deepEqual(pairs('resilient -회복력'), [['resilient', '회복력']]));
test('parse: 나눔표 앞만 붙여 쓴 줄(resilient- 회복력)도 나눈다', () =>
  assert.deepEqual(pairs('resilient- 회복력'), [['resilient', '회복력']]));
test('parse: 단어 속 하이픈은 두고 한쪽만 띄운 나눔표에서 나눈다(e-mail -이메일)', () =>
  assert.deepEqual(pairs('e-mail -이메일'), [['e-mail', '이메일']]));
test('parse: well-known 의 하이픈은 나누지 않는다(양쪽 띄움·한쪽 띄움)', () => {
  assert.deepEqual(pairs('well-known - 잘 알려진'), [['well-known', '잘 알려진']]);
  assert.deepEqual(pairs('well-known -잘 알려진'), [['well-known', '잘 알려진']]);
});

test('parse: # 로 시작하는 줄(Anki 머리줄 등)은 건너뛴다 — 단어도 오류도 아님, 줄 번호는 그대로 센다', () => {
  const r = parseDirectInput('#separator:tab\n#html:true\napple\t사과\n  # 메모\nbright - 밝은');
  assert.deepEqual(r.items.map(i => [i.word, i.meaning, i.line]), [['apple', '사과', 3], ['bright', '밝은', 5]]);
  assert.deepEqual(r.missing, []);
});

/* 시작한 뒤 글을 고쳤을 때 고르던 진행을 새 글 순서로 옮기기 */
const it = (word, meaning = '뜻') => ({word, meaning, line: 1});
const S = {a: {status: 'picked', idx: 1}, b: {status: 'skipped'}, c: {status: 'pending'}};
const saved = (over = {}) => ({state: [S.a, S.b, S.c], cur: 2, deck: 'D', notetype: 'N', touched: [0, 2], ...over});
const OLD = [it('a'), it('b'), it('c')];

test('remap: 순서가 바뀌면 상태를 따라 옮기고 touched 는 옮겨진 번호만', () => {
  const r = remapDirectProgress(OLD, [it('c'), it('a')], saved());
  assert.equal(r.state.length, 2);
  assert.equal(r.state[0], S.c); assert.equal(r.state[1], S.a);
  assert.deepEqual(r.touched, [0, 1]);                       // 옛 touched 0(a)·2(c) → 새 1·0
  assert.deepEqual(remapDirectProgress(OLD, [it('c'), it('a')], saved({touched: [1]})).touched, []);   // 지운 b 의 touched 는 버림
});
test('remap: 새 단어 자리는 null, 있던 단어는 옛 상태', () => {
  const r = remapDirectProgress(OLD, [it('a'), it('x'), it('b')], saved());
  assert.equal(r.state[0], S.a); assert.equal(r.state[1], null); assert.equal(r.state[2], S.b);
  assert.deepEqual(r.touched, [0]);
});
test('remap: 뜻만 바뀐 같은 단어는 옛 상태를 지킨다', () =>
  assert.equal(remapDirectProgress(OLD, [it('a', '다른 뜻')], saved()).state[0], S.a));
test('remap: 대소문자만 다르면 같은 단어', () => {
  const r = remapDirectProgress([it('Run')], [it('run')], {state: [S.a], cur: 0, touched: [0]});
  assert.equal(r.state[0], S.a); assert.deepEqual(r.touched, [0]);
});
test('remap: 겹치는 단어가 하나도 없으면 null(새 세션)', () =>
  assert.equal(remapDirectProgress(OLD, [it('x'), it('y')], saved()), null));
test('remap: cur 는 옛 cur 단어의 새 번호 → 없으면 첫 새 단어 → 그것도 없으면 0', () => {
  assert.equal(remapDirectProgress(OLD, [it('a'), it('c')], saved({cur: 2})).cur, 1);
  assert.equal(remapDirectProgress(OLD, [it('a'), it('x'), it('y')], saved({cur: 2})).cur, 1);
  assert.equal(remapDirectProgress(OLD, [it('b'), it('a')], saved({cur: 2})).cur, 0);
});
test('remap: 진행이 없거나 옛 글과 단어 수가 다르면 null', () => {
  assert.equal(remapDirectProgress(OLD, [it('a')], null), null);
  assert.equal(remapDirectProgress(OLD, [it('a')], undefined), null);
  assert.equal(remapDirectProgress(OLD, [it('a')], saved({state: [S.a, S.b]})), null);
});
test('remap: deck·notetype 은 그대로 옮긴다', () => {
  const r = remapDirectProgress(OLD, [it('b')], saved());
  assert.equal(r.deck, 'D'); assert.equal(r.notetype, 'N');
});

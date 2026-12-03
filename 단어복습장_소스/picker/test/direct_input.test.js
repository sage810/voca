// 예문고르기 직접 입력: 글 나누기 · 날짜 제목 · 단어 합치기
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDirectInput, directTitle, directDayKey, itemsToTsv, mergeDeckWords, directStaleKeys } = require('../direct_input.js');

test('parse: " - " 와 Tab 으로 나누고 빈 줄은 건너뛴다', () => {
  const r = parseDirectInput('resilient - 회복력 있는\n\nput off - 미루다\r\nwell-known - 잘 알려진\nabate\t줄다\t발음\t예문');
  assert.deepEqual(r.items.map(i => [i.word, i.meaning, i.line]),
    [['resilient','회복력 있는',1], ['put off','미루다',3], ['well-known','잘 알려진',4], ['abate','줄다',5]]);
  assert.deepEqual(r.missing, []); assert.deepEqual(r.dups, []);
});
test('parse: 뜻 안의 " - " 는 첫 번째에서만 나눈다 · –, — 도 나눔표', () =>
  assert.deepEqual(parseDirectInput('x - a - b\ny – 뜻\nz — 뜻').items.map(i => [i.word, i.meaning]),
    [['x','a - b'], ['y','뜻'], ['z','뜻']]));
test('parse: 뜻이나 단어가 없는 줄은 missing (빈 줄 포함 번호)', () =>
  assert.deepEqual(parseDirectInput('a - 뜻\n\nwell-known\nb - \n - 뜻').missing, [3, 4, 5]));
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

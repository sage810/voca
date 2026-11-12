// 예문고르기: DAY 묶기 · 저장 준비 판단 · 저장 위치 정하기
const test = require('node:test');
const assert = require('node:assert/strict');
const { dayKeyOf, dayGroups, isDayReady, dayPath, daySource, planSave } = require('../save_day.js');

const F = [{id: 1, name: '토익', parentId: null}, {id: 2, name: '노랭이', parentId: 1}];

test('맨 위 이름은 트리 전체에서 찾는다', () =>
  assert.deepEqual(planSave({folders: F, decks: [], path: ['노랭이', 'DAY 03'], source: 's'}),
    {kind: 'create', parentId: 2, makeFolders: [], name: 'DAY 03'}));

test('폴더가 없으면 맨 위부터 만든다', () =>
  assert.deepEqual(planSave({folders: [], decks: [], path: ['A', 'B', 'DAY 03'], source: 's'}),
    {kind: 'create', parentId: null, makeFolders: ['A', 'B'], name: 'DAY 03'}));

test('있는 데까지 내려가고 나머지만 만든다', () =>
  assert.deepEqual(planSave({folders: F, decks: [], path: ['노랭이', '2권', 'DAY 03'], source: 's'}),
    {kind: 'create', parentId: 2, makeFolders: ['2권'], name: 'DAY 03'}));

test('출처가 같은 단어장이 있으면 (다른 폴더로 옮겨 놨어도) 바꾸기', () =>
  assert.deepEqual(planSave({folders: F, decks: [{id: 9, folderId: 1, name: 'DAY 03', pickerSource: 's'}], path: ['노랭이', 'DAY 03'], source: 's'}),
    {kind: 'replace', deckId: 9}));

test('출처 없는 같은 이름 단어장은 겹침', () =>
  assert.deepEqual(planSave({folders: F, decks: [{id: 9, folderId: 2, name: 'DAY 03'}], path: ['노랭이', 'DAY 03'], source: 's'}),
    {kind: 'conflict', deckId: 9, folderId: 2}));

test('출처가 다른 같은 이름 단어장도 겹침', () =>
  assert.deepEqual(planSave({folders: F, decks: [{id: 9, folderId: 2, name: 'DAY 03', pickerSource: 'other'}], path: ['노랭이', 'DAY 03'], source: 's'}),
    {kind: 'conflict', deckId: 9, folderId: 2}));

test('맨 위 이름이 두 곳이면 물어보고, 고르면 그 폴더로', () => {
  const two = [...F, {id: 5, name: '노랭이', parentId: null}];
  assert.deepEqual(planSave({folders: two, decks: [], path: ['노랭이', 'DAY 03'], source: 's'}), {kind: 'ambiguous', candidates: [2, 5]});
  assert.deepEqual(planSave({folders: two, decks: [], path: ['노랭이', 'DAY 03'], source: 's', topFolderId: 5}),
    {kind: 'create', parentId: 5, makeFolders: [], name: 'DAY 03'});
});

test('열기만 한 DAY 는 준비 안 됨', () =>
  assert.equal(isDayReady([0, 1], [{status: 'kept'}, {status: 'none'}], new Set()), false));

test('직접 고른 단어가 있고 모두 정해지면 준비됨', () =>
  assert.equal(isDayReady([0, 1], [{status: 'picked'}, {status: 'kept'}], new Set([0])), true));

test('아직 안 고른 단어가 있으면 준비 안 됨', () =>
  assert.equal(isDayReady([0, 1], [{status: 'picked'}, {status: 'pending'}], new Set([0])), false));

test('다른 DAY 의 단어만 건드렸으면 준비 안 됨', () =>
  assert.equal(isDayReady([0, 1], [{status: 'picked'}, {status: 'skipped'}], new Set([5])), false));

test('dayPath: 나누고 다듬고, 한 조각이면 가져온 단어장', () => {
  assert.deepEqual(dayPath(' 노랭이 :: DAY 03 '), ['노랭이', 'DAY 03']);
  assert.deepEqual(dayPath('words'), ['가져온 단어장', 'words']);
});

test('daySource', () => assert.equal(daySource('노랭이.apkg', '노랭이::DAY 03'), '노랭이.apkg › 노랭이::DAY 03'));

test('dayKeyOf · dayGroups: apkg 는 단어의 덱, txt 는 파일의 덱 이름', () => {
  const apkg = {apkg: {deck: '노랭이'}, words: [{deck: '노랭이::DAY 01'}, {deck: '노랭이::DAY 02'}, {deck: '노랭이::DAY 01'}]};
  assert.equal(dayKeyOf(apkg.words[1], apkg), '노랭이::DAY 02');
  assert.deepEqual([...dayGroups(apkg)], [['노랭이::DAY 01', [0, 2]], ['노랭이::DAY 02', [1]]]);
  const txt = {deckName: '노랭이::DAY 03', words: [{}, {}]};
  assert.deepEqual([...dayGroups(txt)], [['노랭이::DAY 03', [0, 1]]]);
});

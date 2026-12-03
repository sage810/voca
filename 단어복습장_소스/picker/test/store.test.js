// 단어복습장 저장소: 예문고르기 출처 표시(pickerSource) 보존 · 단어 바꾸기
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'app_template.html'), 'utf8');
const cut = (from, to) => { const a = SRC.indexOf(from), b = SRC.indexOf(to, a); assert.ok(a >= 0 && b > a, `템플릿에서 ${from} 를 찾지 못함`); return SRC.slice(a, b); };
const makeCloudBackend = new Function(cut('const PART_WORDS', 'let backend = localBackend;') + '\nreturn makeCloudBackend;')();
const makeStore = new Function('backend', 'newId', cut('const Store = {', '/* 지우기 전에 보여 줄 수량') + '\nreturn Store;');

/* 가짜 서버 db: 쓴 객체를 그대로 보관(undefined 키가 남는지 볼 수 있게) */
function fakeDb(){
  const docs = new Map();
  const col = {
    doc: id => ({ set: async d => { docs.set(id, {...d}); }, delete: async () => { docs.delete(id); } }),
    limit: () => ({ get: async () => ({ docs: [...docs].map(([id, d]) => ({id, data: () => d})) }) }),
  };
  return { docs, api: { collection: () => col } };
}
const w = n => ({word: 'w' + n, senses: [{pos: '명사', text: '뜻' + n}], before: '', blank: 'w' + n, after: '', translation: '', marked: null, source: ''});

test('pickerSource 가 서버 목록 문서에 남고 다시 읽어도 있다', async () => {
  const db = fakeDb(), cloud = makeCloudBackend(db.api, 'u');
  await cloud.putDeck({id: 1, folderId: 2, name: 'DAY 03', words: [w(1), w(2), w(3)], importedAt: 5, pickerSource: 'a.apkg › 노랭이::DAY 03'});
  assert.equal(db.docs.get('d1').pickerSource, 'a.apkg › 노랭이::DAY 03');
  const again = makeCloudBackend(db.api, 'u');
  await again.load();
  assert.equal((await again.decks())[0].pickerSource, 'a.apkg › 노랭이::DAY 03');
});

test('pickerSource 가 없으면 목록 문서에 키를 쓰지 않는다', async () => {
  const db = fakeDb(), cloud = makeCloudBackend(db.api, 'u');
  await cloud.putDeck({id: 2, folderId: 2, name: '손으로 만든 것', words: [w(1)], importedAt: 5});
  assert.equal('pickerSource' in db.docs.get('d2'), false);
});

test('addDeck 4번째 인자로 pickerSource 를 넣는다 (없으면 키 없음)', async () => {
  const put = [];
  const Store = makeStore({putDeck: async d => { put.push(d); }}, () => 77);
  await Store.addDeck(3, 'DAY 03', [w(1)], 's');
  await Store.addDeck(3, 'DAY 04', [w(1)]);
  assert.equal(put[0].pickerSource, 's');
  assert.equal('pickerSource' in put[1], false);
});

test('replaceDeckWords: 같은 id·폴더·이름, 단어·출처·가져온 시각만 바뀐다', async () => {
  const old = {id: 9, folderId: 2, name: 'DAY 03', words: [w(1)], importedAt: 5};
  const put = [];
  const Store = makeStore({decks: async () => [old], putDeck: async (d, metaOnly) => { put.push([d, metaOnly]); }}, () => 0);
  await Store.replaceDeckWords(9, [w(1), w(2)], 's');
  assert.equal(put.length, 1);
  const [d, metaOnly] = put[0];
  assert.equal(metaOnly, undefined);
  assert.deepEqual([d.id, d.folderId, d.name, d.words.length, d.pickerSource], [9, 2, 'DAY 03', 2, 's']);
  assert.ok(d.importedAt > 5);
});

test('Store.reload: 다른 기기가 쓴 단어장을 다시 읽는다', async () => {
  const db = fakeDb(), A = makeCloudBackend(db.api, 'u'), B = makeCloudBackend(db.api, 'u');   // 같은 서버의 두 기기
  await A.load();
  await B.putDeck({id: 1, folderId: null, name: 'x', words: [w(1), w(2), w(3)], importedAt: 1});
  const Store = makeStore(A, () => 9);
  assert.deepEqual(await Store.allDecks(), []);
  await Store.reload();
  const decks = await Store.allDecks();
  assert.equal(decks.length, 1);
  assert.deepEqual(decks[0].words.map(x => x.word), ['w1', 'w2', 'w3']);
});

test('Store.reload: load 가 없는 백엔드(이 기기 저장)에서는 아무 일도 안 한다', async () => {
  const Store = makeStore({decks: async () => [], folders: async () => []}, () => 1);
  await Store.reload();
  assert.deepEqual(await Store.allDecks(), []);
});

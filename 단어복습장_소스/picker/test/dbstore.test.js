// 예문고르기: 대본 DB 를 아티팩트 저장소(assets)에 나눠 올리고 불러오기
const test = require('node:test');
const assert = require('node:assert/strict');
const { MAX_PART, stripJsWrapper, chunkSentences, chunkArray, uploadDb, loadDb } = require('../dbstore.js');

const utf8 = s => Buffer.byteLength(s, 'utf8');
const DB = {sources: [['해리포터', '해리포터 1권', ''], ['셜록', '셜록 S01E01', 'Sherlock']], rows: Array.from({length: 20}, (_, i) => [i % 2, `지어낸 문장 number ${i} is here.`])};
const TOEIC = Array.from({length: 8}, (_, i) => [`Please submit report ${i}.`, '동사', '제출하다', `보고서 ${i}를 제출하세요.`]);
const SENT_TEXT = 'window.SENTENCE_DB=' + JSON.stringify(DB) + ';\n';
const TOEIC_TEXT = 'window.TOEIC_DB=' + JSON.stringify(TOEIC) + ';\n';

function fakeAssets({maxBytes = 1e9, maxFiles = 1000} = {}){
  const store = new Map(); let n = 0, failAt = 0;
  return {
    store, failNth(k){ failAt = k; },
    upload: async blob => {
      if (failAt && --failAt === 0) throw Object.assign(new Error('network'), {code: 'network'});
      const text = await blob.text(), size = utf8(text);
      const used = [...store.values()].reduce((a, x) => a + x.size, 0);
      if (used + size > maxBytes || store.size + 1 > maxFiles) throw Object.assign(new Error('full'), {code: 'quota_or_state'});
      const id = 'a' + (++n); store.set(id, {text, size}); return {id, url: '/_blob/' + id, sizeBytes: size, contentType: blob.type};
    },
    list: async () => ({assets: [], usage: {files: store.size, bytes: [...store.values()].reduce((a, x) => a + x.size, 0), maxFiles, maxBytes}}),
    delete: async id => ({deleted: store.delete(id)}),
  };
}
function fakeRef(){
  let doc = null;
  return { get value(){ return doc; },
    get: async () => ({exists: !!doc, data: () => doc && JSON.parse(JSON.stringify(doc))}),
    set: async d => { doc = JSON.parse(JSON.stringify(d)); }, delete: async () => { doc = null; } };
}
function memCache(){ let v = null; return {get: async () => v, put: async x => { v = x; }}; }
const confirmNo = async () => false, confirmYes = async () => true;

test('MAX_PART 는 19MiB', () => assert.equal(MAX_PART, 19 * 1024 * 1024));

test('stripJsWrapper: 껍데기를 벗겨 JSON 으로', () => {
  assert.equal(stripJsWrapper('window.TOEIC_DB=[["a","명사","뜻","해석"]];\n', 'TOEIC_DB').length, 1);
  assert.equal(stripJsWrapper(SENT_TEXT, 'SENTENCE_DB').rows.length, 20);
  assert.throws(() => stripJsWrapper(TOEIC_TEXT, 'SENTENCE_DB'), /sentences\.js 형식이 아니에요/);
  assert.throws(() => stripJsWrapper('hello', 'TOEIC_DB'), /toeic\.js 형식이 아니에요/);
});

test('chunkSentences: 조각마다 maxBytes 이하, 합치면 원본, 첫 조각에 sources', () => {
  const parts = chunkSentences(DB, 200);
  assert.ok(parts.length > 1);
  parts.forEach(p => assert.ok(utf8(p) <= 200, `조각 ${utf8(p)}바이트`));
  const objs = parts.map(p => JSON.parse(p));
  assert.deepEqual(objs[0].sources, DB.sources);
  assert.deepEqual(objs.flatMap(o => o.rows), DB.rows);
});

test('chunkArray: 조각마다 maxBytes 이하, 합치면 원본', () => {
  const parts = chunkArray(TOEIC, 150);
  assert.ok(parts.length > 1);
  parts.forEach(p => assert.ok(utf8(p) <= 150));
  assert.deepEqual(parts.flatMap(p => JSON.parse(p)), TOEIC);
});

test('올리기 → 목록 문서 → 불러오기 → 두 번째는 캐시', async () => {
  const assets = fakeAssets(), ref = fakeRef(), cache = memCache();
  const idx = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  assert.ok(idx.sentences.length >= 2);
  assert.deepEqual([idx.works, idx.rows, idx.toeicCount], [2, 20, 8]);
  assert.deepEqual(ref.value, idx);
  let fetches = 0;
  const fetchText = async id => { fetches++; return assets.store.get(id).text; };
  const a = await loadDb({indexRef: ref, fetchText, cache});
  assert.deepEqual(a.SENTENCE_DB, DB); assert.deepEqual(a.TOEIC_DB, TOEIC);
  const before = fetches;
  const b = await loadDb({indexRef: ref, fetchText, cache});
  assert.equal(fetches, before);
  assert.deepEqual(b.SENTENCE_DB, DB);
});

test('목록 문서가 없으면 null', async () => assert.equal(await loadDb({indexRef: fakeRef(), fetchText: async () => '', cache: memCache()}), null));

test('다시 올리다 실패하면 옛 목록 그대로, 이번에 올린 조각은 지움', async () => {
  const assets = fakeAssets(), ref = fakeRef();
  const old = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  const oldIds = [...assets.store.keys()];
  assets.failNth(2);
  await assert.rejects(uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300}));
  assert.deepEqual(ref.value, old);
  assert.deepEqual([...assets.store.keys()], oldIds);
});

test('다시 올리면 새 목록으로 바뀌고 옛 조각은 지워진다', async () => {
  const assets = fakeAssets(), ref = fakeRef();
  await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  const oldIds = new Set(assets.store.keys());
  const idx = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  assert.ok([...assets.store.keys()].every(id => !oldIds.has(id)));
  assert.equal(ref.value.version, idx.version);
});

test('두 벌이 안 들어가면 묻고, 아니요면 그대로 · 예면 옛 것 지우고 올림', async () => {
  const probe = fakeAssets(), pref = fakeRef();
  await uploadDb({assets: probe, indexRef: pref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  const one = [...probe.store.values()].reduce((a, x) => a + x.size, 0);
  const assets = fakeAssets({maxBytes: one + Math.floor(one / 2)}), ref = fakeRef();
  const old = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  await assert.rejects(uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300}), e => e.code === 'cancelled');
  assert.deepEqual(ref.value, old);
  const idx = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmYes, onProgress(){}, maxPart: 300});
  assert.notEqual(idx.version, old.version);
  assert.equal([...assets.store.values()].reduce((a, x) => a + x.size, 0), one);
});

test('한 벌도 안 들어가면 too_big', async () => {
  await assert.rejects(uploadDb({assets: fakeAssets({maxBytes: 100}), indexRef: fakeRef(), sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmYes, onProgress(){}, maxPart: 300}),
    e => e.code === 'too_big' && e.overBytes > 0);
});

test('같은 밀리초에 다시 올려도 version 은 늘 새 값 (옛 캐시를 새 DB로 착각하지 않게)', async () => {
  const realNow = Date.now; Date.now = () => 1000;
  try {
    const assets = fakeAssets(), ref = fakeRef();
    const a = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmYes, onProgress(){}});
    const b = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmYes, onProgress(){}});
    assert.ok(b.version > a.version);
  } finally { Date.now = realNow; }
});

// 최종 검토 I1: 실패·중단된 올리기가 저장소에 조각을 남겨 용량을 영영 잡아먹지 않게
function flakyRef(failSets = 1){
  const r = fakeRef(), set = r.set;
  r.set = async d => { if (failSets > 0){ failSets--; throw Object.assign(new Error('db down'), {code: 'network'}); } return set(d); };
  return r;
}
test('목록 문서 쓰기가 실패하면 이번에 올린 조각을 치우고, 다시 올리면 된다', async () => {
  const probe = fakeAssets(), pref = fakeRef();
  await uploadDb({assets: probe, indexRef: pref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  const one = [...probe.store.values()].reduce((a, x) => a + x.size, 0);
  const assets = fakeAssets({maxBytes: one + Math.floor(one / 2)}), ref = flakyRef(1);
  await assert.rejects(uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300}));
  assert.equal(assets.store.size, 0);
  const idx = await uploadDb({assets, indexRef: ref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  assert.ok(idx.sentences.length >= 1);
});
test('올리는 중 창이 닫혀 남은 조각은 다음 올리기 때 치운다 (pendingRef 에 적어 둔 것만)', async () => {
  const probe = fakeAssets(), pref = fakeRef();
  await uploadDb({assets: probe, indexRef: pref, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  const one = [...probe.store.values()].reduce((a, x) => a + x.size, 0);
  const assets = fakeAssets({maxBytes: one + Math.floor(one / 2)}), ref = fakeRef(), pending = fakeRef();
  // 올리는 도중에는 올린 조각 id 가 pending 에 적혀 있어야 함
  const seen = [];
  await uploadDb({assets, indexRef: fakeRef(), pendingRef: pending, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo,
    onProgress(i){ seen.push(pending.value ? pending.value.ids.length : 0); }, maxPart: 300});
  assert.ok(seen.every((n, i) => n === i + 1), '조각마다 pending 에 적힘: ' + seen);
  assert.equal(pending.value, null, '끝나면 pending 을 지움');
  // 창이 닫힌 것처럼: 조각은 저장소에 있고 pending 에만 적혀 있음 (목록 문서 없음)
  const crashed = [...assets.store.keys()];
  await pending.set({ids: crashed});
  const other = await assets.upload(new Blob(['{"x":1}'], {type: 'application/json'}));   // 다른 사람·다른 용도 파일은 건드리지 않음
  const idx = await uploadDb({assets, indexRef: ref, pendingRef: pending, sentencesText: SENT_TEXT, toeicText: TOEIC_TEXT, confirmDeleteOld: confirmNo, onProgress(){}, maxPart: 300});
  assert.ok(crashed.every(id => !assets.store.has(id)), '남은 조각을 치움');
  assert.ok(assets.store.has(other.id), '적혀 있지 않은 파일은 그대로');
  assert.ok(idx.sentences.length >= 1);
  assert.equal(pending.value, null);
});

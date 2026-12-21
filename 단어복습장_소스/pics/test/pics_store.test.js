// 뜻 그림: 그림·요청 db 저장소 (pics/<단어키> · picq/<단어키>)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { makePicStore } = require('../pics_store.js');

const AT = new Date('2026-12-17T00:00:00Z');
const W = {word: 'return', senses: [{pos: '동사', text: '돌아오다'}], before: 'Rei ', blank: 'returned', after: ' home.', translation: '레이가 돌아왔다.'};

/* 메모리 가짜 db. 브라우저 가짜 claude(picker/test/mock_claude.js)처럼 undefined 값은 거절하고(안쪽까지), 실제 db 처럼 문서 id 는 단어키 글자만 받는다.
   db.reads = 문서 읽기 횟수 · db.maxWrites = 동시에 쓰던 가장 많은 개수 · db.failIf(op, 경로) 가 참이면 그 읽기·쓰기·조회가 던진다.
   읽기는 부른 때의 문서 값을 돌려준다(읽는 동안 문서가 바뀌어도 낡은 값이 오는 실제 db 처럼) */
function fakeDb() {
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  const hasUndefined = v => v === undefined || (v !== null && typeof v === 'object' && Object.values(v).some(hasUndefined));
  const db = {docs: {}, reads: 0, writing: 0, maxWrites: 0, failIf: null};
  const check = (op, p) => { if (db.failIf && db.failIf(op, p)) throw Object.assign(new Error('db down'), {op, p}); };
  db.collection = c => ({
    doc: id => {
      if (!/^[a-z0-9_\-.:@+~]+$/.test(id)) throw new Error('문서 id 로 쓸 수 없는 글자예요: ' + id);
      const p = c + '/' + id;
      return {
        id,
        get: async () => {
          db.reads++; check('get', p);
          const exists = p in db.docs, snap = clone(db.docs[p]);
          return {id, exists, data: () => clone(snap)};
        },
        set: async d => {
          db.writing++; db.maxWrites = Math.max(db.maxWrites, db.writing);
          try { await new Promise(r => setImmediate(r)); check('set', p); if (hasUndefined(d)) throw new Error('undefined 값'); db.docs[p] = clone(d); }
          finally { db.writing--; }
        },
        update: async f => {          // 실제 db 처럼 있는 문서에 필드만 합친다(없는 문서는 거절). 안쪽 값은 통째로 바꾼다
          await new Promise(r => setImmediate(r)); check('update', p);
          if (!(p in db.docs)) throw new Error('없는 문서예요: ' + p);
          if (hasUndefined(f)) throw new Error('undefined 값');
          db.docs[p] = {...db.docs[p], ...clone(f)};
        },
        delete: async () => { check('delete', p); delete db.docs[p]; },
      };
    },
    orderBy: (field, dir) => ({limit: n => ({get: async () => {
      check('query', c);
      const rows = Object.keys(db.docs).filter(p => p.startsWith(c + '/')).map(p => ({id: p.slice(c.length + 1), data: () => clone(db.docs[p])}));
      const by = r => String(r.data()[field] === undefined ? '' : r.data()[field]);
      rows.sort((a, b) => by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0);
      if (dir === 'desc') rows.reverse();
      return {docs: rows.slice(0, n)};
    }})}),
  });
  return db;
}
const setup = () => { const db = fakeDb(); return {db, s: makePicStore(db, {now: () => AT})}; };

/* fn 이 console.warn 으로 남긴 것을 모아 돌려준다 (끝나면 원래대로) */
async function warnings(fn) {
  const real = console.warn, calls = [];
  console.warn = (...a) => { calls.push(a); };
  try { await fn(); } finally { console.warn = real; }
  return calls;
}

test('db 가 없으면 조용히 아무것도 안 한다', async () => {
  const s = makePicStore(null);
  const warns = await warnings(async () => {
    assert.equal(await s.get('return'), null); assert.equal(await s.requestOf('return'), null); assert.equal(await s.request(W, 'redraw', 'x'), false);
    assert.equal(await s.queueMissing([W], 'fill'), 0); assert.deepEqual(await s.recent(5), []);
    s.forget('return');
  });
  assert.deepEqual(warns, []);
});
test('request 는 picq/<키> 에 쓴다', async () => {
  const {db, s} = setup();
  assert.equal(await s.request({...W, word: 'Put off'}, 'redraw', '비교로'), true);
  assert.equal(db.docs['picq/put_off'].memo, '비교로'); assert.equal(db.docs['picq/put_off'].reason, 'redraw');
  assert.deepEqual(db.docs['picq/put_off'], {word: 'Put off', senses: [{pos: '동사', text: '돌아오다'}], example: 'Rei returned home.', translation: '레이가 돌아왔다.',
    memo: '비교로', reason: 'redraw', at: '2026-12-17T00:00:00.000Z'});
  assert.equal(await s.request({...W, word: 'put OFF'}, 'redraw', '나나가 주는 쪽'), true);      // 다시 요청하면 덮어쓴다
  assert.equal(db.docs['picq/put_off'].memo, '나나가 주는 쪽');
  assert.equal(await s.request(W, 'new'), true); assert.ok(!('memo' in db.docs['picq/return']));       // 메모를 안 주면 키를 뺀다
});
test('request — now 를 안 주면 지금 시각을 쓴다', async () => {
  const db = fakeDb();
  assert.equal(await makePicStore(db).request(W, 'new'), true);
  assert.ok(Math.abs(Date.parse(db.docs['picq/return'].at) - Date.now()) < 10000);
});
test('특수 글자가 든 단어도 db 에 쓸 수 있는 같은 키로 읽고 쓴다', async () => {
  const {db, s} = setup();
  for (const word of ["o'clock", 'naïve', 'Put  off', 'Mr. Smith']) assert.equal(await s.request({word}, 'new'), true, word);
  assert.deepEqual(Object.keys(db.docs).sort(), ['picq/mr._smith', 'picq/na~c3~afve', 'picq/o~27clock', 'picq/put_off']);
  db.docs['pics/o~27clock'] = {word: "o'clock", kind: 'motion'};
  assert.equal((await s.get("O'Clock")).kind, 'motion'); assert.equal((await s.requestOf("o'CLOCK")).reason, 'new');
});
test('빈 단어(빈 키)는 db 를 건드리지 않는다', async () => {
  const {db, s} = setup();
  for (const w of ['', '   ', null, undefined]) { assert.equal(await s.get(w), null); assert.equal(await s.requestOf(w), null); s.forget(w); }
  assert.equal(await s.request({word: ' '}, 'new'), false); assert.equal(await s.request(null, 'new'), false);
  assert.equal(await s.queueMissing([{word: ''}, null, {}], 'fill'), 0);
  assert.equal(db.reads, 0); assert.deepEqual(db.docs, {});
});
test('requestOf 는 picq/<키> 를 매번 새로 읽는다', async () => {
  const {db, s} = setup();
  assert.equal(await s.requestOf('b'), null);
  db.docs['picq/b'] = {word: 'b', reason: 'redraw', memo: 'x'};
  assert.deepEqual(await s.requestOf('B'), {word: 'b', reason: 'redraw', memo: 'x'});
});
test('queueMissing 은 그림이 있거나 이미 요청된 단어를 건너뛰고, 다시 그리기 메모를 지우지 않는다', async () => {
  const {db, s} = setup();
  db.docs['pics/a'] = {word: 'a', kind: 'motion'}; db.docs['picq/b'] = {word: 'b', reason: 'redraw', memo: '나나가 주는 쪽'};
  const n = await s.queueMissing([{word: 'a'}, {word: 'b'}, {word: 'c'}, {word: 'C'}], 'fill');
  assert.equal(n, 1); assert.equal(db.docs['picq/b'].memo, '나나가 주는 쪽'); assert.equal(db.docs['picq/c'].reason, 'fill');
  assert.ok(!('picq/a' in db.docs));
  assert.deepEqual(db.docs['picq/c'], {word: 'c', senses: [], example: '', translation: '', reason: 'fill', at: '2026-12-17T00:00:00.000Z'});    // 같은 키는 처음 것으로 한 번
  assert.equal(await s.queueMissing([{word: 'c'}], 'new'), 0);                                                                          // 방금 넣은 것도 다시 넣지 않는다
});
// ── 최종 검토 F1: 기억해 둔 "그림 없음"은 낡을 수 있다 — 같은 탭에서 그 사이 Claude 가 그리고 picq 를 지웠다 ──
test('queueMissing 은 기억해 둔 "그림 없음"을 믿지 않고 새로 읽는다 — 그 사이 그려진 단어에 요청을 다시 쓰지 않는다', async () => {
  const {db, s} = setup();
  assert.equal(await s.get('return'), null);                                                               // 처음 저장할 때 "그림 없음"을 기억한다(탭은 그대로 열려 있다)
  db.docs['pics/return'] = {word: 'return', kind: 'motion'};                                                // 그 뒤 Claude 가 그림을 쓰고 요청(picq)을 지웠다
  assert.equal(await s.queueMissing([W], 'new'), 0);                                                        // 같은 날 다시 저장해도 기억을 믿고 요청을 다시 쓰지 않는다
  assert.ok(!('picq/return' in db.docs));
  db.reads = 0;
  assert.equal((await s.get('return')).kind, 'motion'); assert.equal(db.reads, 0);                          // 새로 읽은 그림은 기억에 남아, 뒤의 get 도 맞는 값을 본다
});
test('queueMissing 은 문서를 하나씩 차례로 쓴다', async () => {
  const {db, s} = setup();
  assert.equal(await s.queueMissing(['a', 'b', 'c', 'd'].map(word => ({word})), 'new'), 4);
  assert.equal(db.maxWrites, 1);
});
test('get 은 기억하고 forget 하면 다시 읽는다', async () => {
  const {db, s} = setup();
  db.docs['pics/x'] = {word: 'x', kind: 'motion'}; db.reads = 0;
  await s.get('x'); await s.get('X'); assert.equal(db.reads, 1);
  s.forget('x'); await s.get('x'); assert.equal(db.reads, 2);
});
test('get 은 없는 그림(null)도 기억하고, 읽는 중인 같은 단어는 한 번만 읽는다', async () => {
  const {db, s} = setup();
  assert.equal(await s.get('nope'), null); assert.equal(await s.get('nope'), null); assert.equal(db.reads, 1);
  db.docs['pics/x'] = {word: 'x'}; db.reads = 0;
  assert.deepEqual(await Promise.all([s.get('x'), s.get('X'), s.get('x')]), [{word: 'x'}, {word: 'x'}, {word: 'x'}]); assert.equal(db.reads, 1);
});
test('읽는 중에 forget 한 단어는 그때 읽던 낡은 답을 기억하지 않는다', async () => {
  const {db, s} = setup();
  db.docs['pics/x'] = {word: 'x', v: 1};
  const old = s.get('x');
  s.forget('x'); db.docs['pics/x'] = {word: 'x', v: 2};
  assert.equal((await old).v, 1);
  assert.equal((await s.get('x')).v, 2);
});
test('recent 는 at 최신 순 n 개, key 를 붙인다', async () => {
  const {db, s} = setup();
  db.docs['pics/p1'] = {word: 'p1', at: '2026-12-01T00:00:00Z'}; db.docs['pics/p2'] = {word: 'p2', at: '2026-12-03T00:00:00Z'}; db.docs['pics/p3'] = {word: 'p3', at: '2026-12-02T00:00:00Z'};
  db.docs['picq/p9'] = {word: 'p9', at: '2027-01-01T00:00:00Z'};
  assert.deepEqual((await s.recent(2)).map(p => p.key), ['p2', 'p3']);
  assert.deepEqual(await s.recent(10), [{key: 'p2', word: 'p2', at: '2026-12-03T00:00:00Z'}, {key: 'p3', word: 'p3', at: '2026-12-02T00:00:00Z'}, {key: 'p1', word: 'p1', at: '2026-12-01T00:00:00Z'}]);
  assert.deepEqual(await makePicStore(fakeDb()).recent(5), []);                                            // 그린 그림이 하나도 없으면 [] — 읽기 실패(null)와 다르다
});

// ── 판단 R9: db 오류에도 던지지 않는다 — 카드·예문 고르기가 그림 때문에 멈추면 안 되므로 ──
// (최종 검토 F5 · 판단 R26: recent 만 오류일 때 [] 가 아니라 null — 빈 목록은 "아직 그린 그림이 없어요"로 보여서 읽기 실패와 구별한다. db 가 없을 때는 그대로 [])
async function expectNeutral(s) {
  assert.equal(await s.get('x'), null); assert.equal(await s.requestOf('x'), null); assert.equal(await s.request({word: 'x'}, 'redraw', 'm'), false);
  assert.equal(await s.queueMissing([{word: 'x'}, {word: 'y'}], 'fill'), 0); assert.equal(await s.recent(5), null);
}
test('db 오류에는 던지지 않고 중립 값을 돌려주며 console.warn 으로 남긴다 — 오류 결과는 기억하지 않는다', async () => {
  const {db, s} = setup();
  db.docs['pics/x'] = {word: 'x', kind: 'motion'};
  db.failIf = () => true;
  const warns = await warnings(() => expectNeutral(s));
  assert.equal(warns.length, 5);                                                                           // 실패한 호출마다 한 번
  for (const [msg, e] of warns) { assert.match(msg, /^뜻 그림: /); assert.equal(e.message, 'db down'); }
  db.failIf = null; db.reads = 0;
  assert.deepEqual(await s.get('x'), {word: 'x', kind: 'motion'}); assert.equal(db.reads, 1);              // 실패를 기억하지 않았으니 다시 db 에서 읽는다
  await s.get('x'); assert.equal(db.reads, 1);                                                             // 성공한 읽기는 기억한다
  const down = {collection() { throw new Error('db down'); }};                                              // 부르자마자 던지는 db 도
  assert.equal((await warnings(() => expectNeutral(makePicStore(down)))).length, 5);
});
test('queueMissing 은 db 오류가 나면 거기서 멈추고 그때까지 쓴 개수를 돌려준다', async () => {
  const {db, s} = setup();
  db.failIf = (op, p) => op === 'set' && p === 'picq/b';
  const warns = await warnings(async () => assert.equal(await s.queueMissing([{word: 'a'}, {word: 'b'}, {word: 'c'}], 'fill'), 1));
  assert.equal(warns.length, 1); assert.match(warns[0][0], /^뜻 그림: /);
  assert.deepEqual(Object.keys(db.docs), ['picq/a']);                                                      // c 는 시도하지 않았다
  db.failIf = null;
  assert.equal(await s.queueMissing([{word: 'a'}, {word: 'b'}, {word: 'c'}], 'fill'), 2);                  // 다시 하면 a 는 건너뛰고 b·c
});

// ── 작업 2: save (그림 쓰기) · markFailed (단어 탓 실패 기록) ──
const PIC = {word: 'return', kind: 'motion', scene: '<svg viewBox="0 0 400 200"></svg>', alt: '돌아오는 레이', sense: '돌아오다', req: {word: 'return'}, by: 'app'};
test('save 는 새 그림을 pics/<키> 에 쓰고 picq 를 지우고 기억에 남긴다', async () => {
  const {db, s} = setup();
  db.docs['picq/return'] = {word: 'return', reason: 'new'};
  assert.equal(await s.save('Return', PIC), 'saved');
  assert.deepEqual(db.docs['pics/return'], {...PIC, v: 1, at: '2026-12-17T00:00:00.000Z'});
  assert.ok(!('picq/return' in db.docs));
  db.reads = 0;
  assert.deepEqual(await s.get('return'), {...PIC, v: 1, at: '2026-12-17T00:00:00.000Z'}); assert.equal(db.reads, 0);     // 읽기 없이 새 그림
});
test('save 는 그림이 이미 있으면 쓰지 않고 요청만 지운 뒤 exists — 옛 그림이 그대로다', async () => {
  const {db, s} = setup();
  db.docs['pics/return'] = {word: 'return', kind: 'compare', old: true}; db.docs['picq/return'] = {word: 'return', reason: 'new'};
  assert.equal(await s.save('return', PIC), 'exists');
  assert.deepEqual(db.docs['pics/return'], {word: 'return', kind: 'compare', old: true});
  assert.ok(!('picq/return' in db.docs));
});
test('save 는 기억에 낡은 null 이 있어도 새로 읽어 exists 를 낸다 (F1)', async () => {
  const {db, s} = setup();
  assert.equal(await s.get('return'), null);                                                               // "그림 없음"을 기억한다
  db.docs['pics/return'] = {word: 'return', kind: 'compare', old: true};                                    // 그 사이 다른 곳에서 그렸다
  assert.equal(await s.save('return', PIC), 'exists');
  assert.equal(db.docs['pics/return'].old, true);
  assert.equal((await s.get('return')).old, true);
});
test('save overwrite 는 옛 그림을 새 그림으로 바꾼다', async () => {
  const {db, s} = setup();
  db.docs['pics/return'] = {word: 'return', kind: 'compare', old: true}; db.docs['picq/return'] = {word: 'return', reason: 'redraw'};
  assert.equal(await s.get('return').then(p => p.old), true);
  assert.equal(await s.save('return', PIC, {overwrite: true}), 'saved');
  assert.deepEqual(db.docs['pics/return'], {...PIC, v: 1, at: '2026-12-17T00:00:00.000Z'});
  assert.ok(!('picq/return' in db.docs));
  assert.equal((await s.get('return')).kind, 'motion');
});
test('markFailed 는 picq/<키>.fail 을 120자까지 적고 다른 필드는 그대로 둔다', async () => {
  const {db, s} = setup();
  db.docs['picq/return'] = {word: 'return', reason: 'new', memo: '나나가 주는 쪽'};
  assert.equal(await s.markFailed('Return', {code: 'invalid', reason: 'x'.repeat(130)}), true);
  assert.deepEqual(db.docs['picq/return'], {word: 'return', reason: 'new', memo: '나나가 주는 쪽', fail: {code: 'invalid', reason: 'x'.repeat(120), at: '2026-12-17T00:00:00.000Z'}});
});
test('markFailed 는 요청 문서가 없으면 false — 문서를 만들지 않는다', async () => {
  const {db, s} = setup();
  assert.equal(await s.markFailed('return', {code: 'skip', reason: '어려워요'}), false);
  assert.deepEqual(db.docs, {});
  assert.equal(await s.markFailed('', {code: 'skip', reason: ''}), false);
});
test('save 는 요청(picq)만 못 지워도 saved — 그림은 저장됐고 기억도 맞다, 경고 한 번', async () => {
  const {db, s} = setup();
  db.docs['picq/return'] = {word: 'return', reason: 'new'};
  db.failIf = (op, p) => op === 'delete' && p === 'picq/return';
  const warns = await warnings(async () => assert.equal(await s.save('return', PIC), 'saved'));
  assert.equal(warns.length, 1); assert.match(warns[0][0], /^뜻 그림: /);
  assert.deepEqual(db.docs['pics/return'], {...PIC, v: 1, at: '2026-12-17T00:00:00.000Z'});
  assert.ok('picq/return' in db.docs);                                                                      // 남은 요청은 해롭지 않다
  db.reads = 0; assert.equal((await s.get('return')).kind, 'motion'); assert.equal(db.reads, 0);
});
test('save 는 그림이 이미 있고 요청만 못 지워도 exists', async () => {
  const {db, s} = setup();
  db.docs['pics/return'] = {word: 'return', kind: 'compare', old: true}; db.docs['picq/return'] = {word: 'return', reason: 'new'};
  db.failIf = (op, p) => op === 'delete' && p === 'picq/return';
  const warns = await warnings(async () => assert.equal(await s.save('return', PIC), 'exists'));
  assert.equal(warns.length, 1); assert.match(warns[0][0], /^뜻 그림: /);
  assert.equal(db.docs['pics/return'].old, true);
});
test('save · markFailed — 빈 키나 db 없음은 db 를 건드리지 않고 false', async () => {
  const {db, s} = setup();
  assert.equal(await s.save('  ', PIC), false); assert.equal(await s.markFailed(null, {code: 'skip'}), false);
  assert.equal(db.reads, 0); assert.deepEqual(db.docs, {});
  assert.equal(await makePicStore(null).save('return', PIC), false);
});
test('save · markFailed — db 가 던지면 던지지 않고 false, 경고 한 번', async () => {
  const {db, s} = setup();
  db.docs['picq/return'] = {word: 'return', reason: 'new'};
  db.failIf = (op, p) => op === 'set' && p === 'pics/return';
  let warns = await warnings(async () => assert.equal(await s.save('return', PIC), false));
  assert.equal(warns.length, 1); assert.match(warns[0][0], /^뜻 그림: /);
  assert.ok(!('pics/return' in db.docs)); assert.ok('picq/return' in db.docs);                              // 못 썼으니 요청은 남는다
  db.failIf = (op, p) => op === 'update';
  warns = await warnings(async () => assert.equal(await s.markFailed('return', {code: 'invalid', reason: 'r'}), false));
  assert.equal(warns.length, 1); assert.match(warns[0][0], /^뜻 그림: /);
  db.failIf = (op, p) => op === 'get';
  warns = await warnings(async () => { assert.equal(await s.save('return', PIC), false); assert.equal(await s.markFailed('return', {code: 'invalid', reason: 'r'}), false); });
  assert.equal(warns.length, 2);
  db.failIf = null;
  assert.equal(await s.save('return', PIC), 'saved');                                                       // 실패는 기억하지 않는다
});

// ── 묶음: 브라우저에서는 pics_core.js · pics_store.js 가 한 함수 안에 이어 붙는다 (작업 4) ──
test('pics_core.js 와 한 스코프에 이어 붙여도 이름이 겹치지 않고 돈다', async () => {
  const dir = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  assert.doesNotMatch(read('pics_store.js'), /^\}\)\(\);/m);                                              // 묶음 끝 표시(줄 맨 앞 `})();`)와 겹치지 않게
  const makeStore = new Function('module', read('pics_core.js') + '\n' + read('pics_store.js') + '\nreturn makePicStore;')(undefined);    // module 이 없는 곳 = 브라우저
  const db = fakeDb();
  assert.equal(await makeStore(db, {now: () => AT}).request(W, 'new'), true);
  assert.equal(db.docs['picq/return'].example, 'Rei returned home.');
});

// ── 가짜 claude(picker/test/mock_claude.js): 이 저장소를 브라우저 확인(작업 5~7)에서 돌릴 때 쓰는 db ──
test('가짜 claude 의 db 로도 돈다 — orderBy().limit() 와 문서 읽기 지연(docDelay)', async () => {
  const win = {fetch: async () => ({})}, mem = {};
  new Function('window', 'localStorage', fs.readFileSync(path.join(__dirname, '..', '..', 'picker', 'test', 'mock_claude.js'), 'utf8'))(win, {getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; }});
  const db = await win.claude.use('db'), s = makePicStore(db, {now: () => AT});
  for (const [k, at] of [['p1', '2026-12-01'], ['p2', '2026-12-03'], ['p3', '2026-12-02']]) await db.collection('pics').doc(k).set({word: k, at});
  await db.collection('picq').doc('p9').set({word: 'p9', at: '2027-01-01'});                               // 다른 칸은 섞이지 않는다
  assert.deepEqual((await s.recent(2)).map(p => p.key), ['p2', 'p3']);
  assert.deepEqual((await db.collection('pics').orderBy('at', 'asc').limit(5).get()).docs.map(d => d.id), ['p1', 'p3', 'p2']);
  assert.equal((await db.collection('pics').limit(1000).get()).docs.length, 3);                            // 지금 쓰는 limit() 은 그대로
  assert.equal(await s.request(W, 'new'), true); assert.equal(win.__mock.docs['picq/return'].reason, 'new');
  win.__mock.docDelay = {'pics/p1': 40};
  const order = [];
  await Promise.all(['p1', 'p2'].map(w => s.get(w).then(() => order.push(w))));
  assert.deepEqual(order, ['p2', 'p1']);                                                                   // 지연을 건 경로만 늦게 온다
});

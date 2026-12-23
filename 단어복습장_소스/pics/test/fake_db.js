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

module.exports = { fakeDb };

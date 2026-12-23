/* ============ 뜻 그림 · 그림·요청 db 저장소 (화면과 무관) ============
   pics/<단어키> = 그려 둔 그림, picq/<단어키> = 그려 달라는 요청. 문서 하나가 단어 하나다(같은 단어는 단어장이 달라도 하나).
   db 가 없거나(이 기기 저장) 오류가 나도 던지지 않는다 — 카드·예문 고르기가 그림 때문에 멈추면 안 되므로,
   못 읽으면 null · 못 쓰면 false 를 돌려주고 console.warn 으로 남긴다. 오류 결과는 기억(캐시)하지 않는다.
   최근 그림을 훑는 recent 도 오류면 null 이다 — 빈 목록 [] 은 "그린 그림이 없다"는 뜻이라 읽기 실패와 구별해야 한다(db 가 없을 때만 []).
   브라우저에서는 pics_core.js·pics_view.js 와 한 묶음(같은 스코프)이고, node 에서는 파일마다 require 한다.
   - 가져오는 이름은 node 에서만 var 로 선언한다 (묶음에서는 pics_core.js 의 function 선언과 겹치지 않게).
   - 이 파일에는 `})();` 만 있는 줄을 두지 않는다 (묶음 끝을 찾는 표시와 겹치지 않게). */
if (typeof module !== 'undefined' && typeof picKey === 'undefined') { var { picKey, requestEntry } = require('./pics_core.js'); }

/* db: 아티팩트 db 공간(claude.use('db')) 또는 null. opts.now: 요청에 적을 시각(Date)을 돌려주는 함수 (시험용) */
function makePicStore(db, opts) {
  const now = (opts && opts.now) || (() => new Date());
  const cache = new Map();                                    // 단어키 → 그림 문서(없으면 null)를 읽는 약속(Promise). 읽기에 실패하면 지운다
  const warn = (what, e) => console.warn('뜻 그림: ' + what, e);
  const keyOf = word => db ? picKey(word) : '';               // 빈 키 = 할 일 없음 (db 가 없을 때도)
  const docAt = (col, key) => db.collection(col).doc(key);
  const readDoc = async (col, key) => { const snap = await docAt(col, key).get(); return snap.exists ? (snap.data() || {}) : null; };

  /* 이 둘은 db 오류를 던진다 — 부르는 쪽이 잡아서 중립 값으로 바꾼다 */
  function picAt(key) {
    let p = cache.get(key);
    if (!p) {
      p = readDoc('pics', key); cache.set(key, p);
      p.catch(() => { if (cache.get(key) === p) cache.delete(key); });   // 그 사이 forget 으로 바뀐 칸은 건드리지 않는다
    }
    return p;
  }
  const reqAt = key => readDoc('picq', key);
  const dropReq = async key => { try { await docAt('picq', key).delete(); } catch (e) { warn('그림 요청을 지우지 못했어요', e); } };   // 남은 요청은 해롭지 않다 — 저장 결과를 바꾸지 않는다

  return {
    /* 그림 문서(pics/<키>) 또는 null. 세션 동안 기억한다(없다는 답도) */
    async get(word) {
      const key = keyOf(word); if (!key) return null;
      try { return await picAt(key); } catch (e) { warn('그림을 읽지 못했어요', e); return null; }
    },
    /* 그림 요청 문서(picq/<키>) 또는 null. 기억하지 않는다 — 요청 상태는 늘 새로 본다 */
    async requestOf(word) {
      const key = keyOf(word); if (!key) return null;
      try { return await reqAt(key); } catch (e) { warn('그림 요청을 읽지 못했어요', e); return null; }
    },
    /* 그려 달라는 요청을 쓴다(이미 있으면 덮어쓴다). 썼으면 true */
    async request(w, reason, memo = '') {
      const key = keyOf(w && w.word); if (!key) return false;
      try { await docAt('picq', key).set(requestEntry(w, reason, memo, now())); return true; }
      catch (e) { warn('그림 요청을 쓰지 못했어요', e); return false; }
    },
    /* 그림도 요청도 없는 단어만 요청으로 넣고, 넣은 개수를 돌려준다. 같은 키는 한 번만, 문서는 하나씩 차례로 쓴다.
       그림은 세션 기억을 믿지 않고 단어마다 새로 읽는다 — 기억해 둔 "그림 없음"은 낡았을 수 있다(탭을 열어 둔 사이 Claude 가 그리고 요청을 지웠다).
       새로 읽은 값은 기억에 남아 뒤의 get 도 맞는 값을 본다. 요청이 이미 있으면 건너뛴다 — 다시 그리기 메모를 덮어쓰지 않게.
       db 오류가 나면 거기서 멈추고 그때까지 쓴 개수를 돌려준다 */
    async queueMissing(words, reason) {
      const seen = new Set(); let n = 0;
      for (const w of words || []) {
        const key = keyOf(w && w.word);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        try {
          cache.delete(key);                                      // 기억을 버리고 db 에서 새로 읽는다
          if (await picAt(key) || await reqAt(key)) continue;
          await docAt('picq', key).set(requestEntry(w, reason, '', now()));
          n++;
        } catch (e) { warn('그림 요청을 넣지 못했어요', e); return n; }
      }
      return n;
    },
    /* 최근 그린 그림 n 개(at 최신 순). 줄마다 key = 문서 id. 읽지 못하면(db 오류) null — 그린 그림이 없다는 [] 과 구별한다. db 가 없으면 [] */
    async recent(n) {
      if (!db) return [];
      try { return (await db.collection('pics').orderBy('at', 'desc').limit(n).get()).docs.map(d => ({...d.data(), key: d.id})); }
      catch (e) { warn('최근 그림을 읽지 못했어요', e); return null; }
    },
    /* 그림을 pics/<키> 에 쓰고 요청(picq/<키>)을 지운다 → 'saved' | 'exists' | false(db 오류·빈 키).
       덮어쓰기(opts.overwrite)는 [다시 그리기]만 한다. 그 밖에는 쓰기 직전에 그림을 새로 읽고(기억은 낡았을 수 있다),
       이미 있으면 쓰지 않고 요청만 지운 뒤 'exists' (F1). 쓴 그림은 기억에 남겨 뒤의 get 이 db 를 다시 읽지 않게 한다 */
    async save(word, pic, opts) {
      const key = keyOf(word); if (!key) return false;
      const overwrite = !!(opts && opts.overwrite);
      try {
        if (!overwrite) {
          cache.delete(key);
          if (await picAt(key)) { await dropReq(key); return 'exists'; }
        }
        const doc = {...pic, v: 1, at: now().toISOString()};
        await docAt('pics', key).set(doc);
        cache.set(key, Promise.resolve(doc));
        await dropReq(key);
        return 'saved';
      } catch (e) { warn('그림을 저장하지 못했어요', e); return false; }
    },
    /* 단어 탓으로 못 그린 이유를 picq/<키>.fail 에 적는다(다른 필드는 그대로). 요청 문서가 없거나 db 오류면 false */
    async markFailed(word, info) {
      const key = keyOf(word); if (!key) return false;
      try {
        if (!await reqAt(key)) return false;
        const {code, reason} = info || {};
        await docAt('picq', key).update({fail: {code, reason: String(reason == null ? '' : reason).slice(0, 120), at: now().toISOString()}});
        return true;
      } catch (e) { warn('그림 실패를 기록하지 못했어요', e); return false; }
    },
    /* 기억해 둔 그림을 잊는다 — 다음 get 이 다시 읽는다 */
    forget(word) { cache.delete(picKey(word)); }
  };
}

if (typeof module !== 'undefined') module.exports = { makePicStore };

/* 테스트용 가짜 window.claude — 브라우저 e2e 에서만 addInitScript 로 넣는다(게시물에는 들어가지 않음).
   db · user · assets · sample · downloads 를 메모리에 흉내 내고, 새로고침해도 이어지게 localStorage('__mockClaude')에 남긴다.
   테스트가 바꿀 수 있는 손잡이: __mock.maxBytes, __mock.failUploadAt(n번째 올리기 실패), __mock.sampleError('rate_limited' 등), __mock.sampleDelay(ms), __mock.lastSampleOpts(마지막 sample 옵션),
   __mock.docDelay({'pics/return': 800} 처럼 문서 경로별 읽기 지연 ms), __mock.noSample(true 면 use('sample') 이 null),
   sample.json 은 opts.signal 을 따른다(이미 멈췄거나 기다리는 중에 멈추면 {code:'cancelled'} 로 거절),
   window.__mockSampleAnswer(prompt) -> 답(JSON 값). /_blob/<id> fetch 는 여기서 답하고 __mock.blobFetches 를 센다. */
(() => {
  const KEY = '__mockClaude';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const st = Object.assign({docs: {}, assets: {}, downloads: [], samples: 0, blobFetches: 0, maxBytes: 50 * 1024 * 1024, maxFiles: 100}, saved);
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  window.__mock = st;
  window.__mockPersist = persist;
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  const bytes = s => new TextEncoder().encode(s).length;

  const docRef = p => ({
    id: p.split('/').pop(),
    get: async () => {
      if (st.docDelay && st.docDelay[p]) await new Promise(r => setTimeout(r, st.docDelay[p]));
      return {id: p.split('/').pop(), exists: p in st.docs, data: () => clone(st.docs[p])};
    },
    set: async d => {
      if (Object.values(d).some(v => v === undefined)) throw {code: 'invalid_argument', message: 'undefined 값'};
      st.docs[p] = clone(d); persist();
    },
    delete: async () => { delete st.docs[p]; persist(); },
    // 진짜 db 처럼: 있는 문서에 필드만 합친다(없는 문서면 오류)
    update: async d => {
      if (!(p in st.docs)) throw {code: 'not_found', message: '문서가 없어요'};
      if (Object.values(d).some(v => v === undefined)) throw {code: 'invalid_argument', message: 'undefined 값'};
      st.docs[p] = Object.assign({}, st.docs[p], clone(d)); persist();
    },
  });
  const docsIn = c => Object.keys(st.docs)
    .filter(p => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/'))
    .map(p => ({id: p.slice(c.length + 1), exists: true, data: () => clone(st.docs[p])}));
  const collection = c => ({
    doc: id => docRef(c + '/' + id),
    limit: () => ({get: async () => ({docs: docsIn(c)})}),
    // orderBy(필드, 'asc'|'desc').limit(n).get() — 글자 비교로 줄 세워 앞에서 n 개 (필드가 없는 문서는 빈 글로 본다)
    orderBy: (field, dir) => ({limit: n => ({get: async () => {
      const by = d => { const v = d.data()[field]; return v === undefined || v === null ? '' : String(v); };
      const docs = docsIn(c).sort((a, b) => by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0);
      if (dir === 'desc') docs.reverse();
      return {docs: docs.slice(0, n)};
    }})}),
  });
  const db = {collection, doc: docRef};
  const user = {id: async () => 'u-test', isOwner: () => true, canEdit: () => true};

  const usage = () => ({files: Object.keys(st.assets).length, bytes: Object.values(st.assets).reduce((n, a) => n + a.size, 0), maxFiles: st.maxFiles, maxBytes: st.maxBytes});
  const assets = {
    upload: async blob => {
      if (st.failUploadAt && --st.failUploadAt === 0){ persist(); throw {code: 'network', message: '가짜 올리기 실패'}; }
      const text = await blob.text(), size = bytes(text), u = usage();
      if (u.bytes + size > st.maxBytes || u.files + 1 > st.maxFiles) throw {code: 'quota_or_state', message: '가득 참'};
      const id = (Date.now().toString(16) + Math.random().toString(16).slice(2)).padEnd(32, '0').slice(0, 32);
      st.assets[id] = {text, size, type: blob.type || 'application/json'}; persist();
      return {id, url: '/_blob/' + id, sizeBytes: size, contentType: st.assets[id].type};
    },
    list: async () => ({assets: Object.entries(st.assets).map(([id, a]) => ({id, url: '/_blob/' + id, contentType: a.type, sizeBytes: a.size, createdAt: ''})), usage: usage()}),
    delete: async id => { const had = id in st.assets; delete st.assets[id]; persist(); return {deleted: had}; },
  };
  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opts) => {
    const m = String(url).match(/\/_blob\/([0-9a-z]+)/);
    if (!m) return realFetch(url, opts);
    st.blobFetches++; persist();
    const a = st.assets[m[1]];
    return a ? new Response(a.text, {status: 200, headers: {'content-type': a.type}}) : new Response('', {status: 404});
  };

  const sample = Object.assign(async () => ({text: '', truncated: false}), {
    json: async (prompt, opts) => {
      st.samples++; st.lastSampleOpts = opts || null; persist();
      const sig = opts && opts.signal, cancelled = {code: 'cancelled', message: 'cancelled'};
      if (sig && sig.aborted) throw cancelled;                                     // 이미 멈췄으면 바로 거절
      if (st.sampleDelay) await new Promise((res, rej) => {                       // 기다리는 중에 멈추면 바로 거절
        const t = setTimeout(res, st.sampleDelay);
        if (sig) sig.addEventListener('abort', () => { clearTimeout(t); rej(cancelled); }, {once: true});
      });
      if (st.sampleError) throw {code: st.sampleError, message: st.sampleError};
      return window.__mockSampleAnswer ? window.__mockSampleAnswer(String(prompt)) : {};
    },
    limits: async () => ({maxPromptBytes: 262144}),
  });
  // data 가 Blob 이면 글자로 읽어 남긴다(text = 전체, head = 앞 200자) — 앱이 만든 파일 내용을 시험에서 볼 수 있게
  const downloads = {save: async ({filename, data}) => { const text = data && typeof data.text === 'function' ? await data.text() : String(data); st.downloads.push({filename, size: text.length, head: text.slice(0, 200), text}); persist(); return {saved: true}; }};

  const spaces = {db, user, assets, sample, downloads};
  window.claude = {use: async name => name === 'sample' && st.noSample ? null : spaces[name] || null};   // noSample: sample 기능이 없는 곳(앱 안 Claude 없음)
})();

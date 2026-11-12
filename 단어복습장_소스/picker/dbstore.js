/* ============ 대본 DB 올리기 · 불러오기 ============
   sentences.js · toeic.js 를 JSON 조각(≤ 19MiB)으로 나눠 아티팩트 저장소(assets)에 올리고,
   조각 목록을 db 문서(data/users/<id>/pickerDb)에 적는다. 저장소 파일은 fetch 로만 읽는다(스크립트로 실행하지 않음).
   불러온 DB 는 그 PC 브라우저(IndexedDB)에 캐시해 다음엔 받지 않는다. */
const MAX_PART = 19 * 1024 * 1024;

function utf8Len(s){
  let n = 0;
  for (let i = 0; i < s.length; i++){
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff){ n += 4; i++; }
    else n += 3;
  }
  return n;
}
const codeError = (code, extra) => Object.assign(new Error(code), {code}, extra || {});

function stripJsWrapper(text, varName){
  const file = varName === 'SENTENCE_DB' ? 'sentences.js' : 'toeic.js';
  const t = String(text).replace(/^﻿/, '').trim();
  const head = 'window.' + varName + '=';
  if (!t.startsWith(head)) throw new Error(`${file} 형식이 아니에요`);
  try { return JSON.parse(t.slice(head.length).replace(/;\s*$/, '')); }
  catch (e) { throw new Error(`${file} 형식이 아니에요`); }
}

/* 조각 하나 = head + 항목들(쉼표로) + tail. 항목을 차례로 담다가 maxBytes 를 넘기 직전에 끊는다 */
function chunkItems(items, firstHead, head, tail, maxBytes){
  const out = []; let buf = [], size = 0, h = firstHead;
  const flush = () => { out.push(h + buf.join(',') + tail); buf = []; h = head; };
  size = utf8Len(h) + utf8Len(tail);
  for (const it of items){
    const s = JSON.stringify(it), b = utf8Len(s) + (buf.length ? 1 : 0);
    if (buf.length && size + b > maxBytes){ flush(); size = utf8Len(h) + utf8Len(tail); }
    buf.push(s); size += utf8Len(s) + (buf.length > 1 ? 1 : 0);
  }
  if (buf.length || !out.length) flush();
  return out;
}
const chunkSentences = (db, maxBytes) => chunkItems(db.rows, '{"sources":' + JSON.stringify(db.sources) + ',"rows":[', '{"rows":[', ']}', maxBytes);
const chunkArray = (arr, maxBytes) => chunkItems(arr, '[', '[', ']', maxBytes);

async function deleteAll(assets, list){ for (const p of list) { try { await assets.delete(p.id); } catch (e) {} } }

/* pendingRef(있으면): 올리는 동안 이번에 올린 조각 id 를 적어 두는 문서. 창이 닫히거나 멈춰 목록 문서까지 못 가면
   다음 올리기 때 거기 적힌 조각만 지운다 (저장소 전체를 훑어 지우지 않음 — 다른 편집자의 파일일 수 있으므로). */
async function uploadDb({assets, indexRef, pendingRef, sentencesText, toeicText, confirmDeleteOld, onProgress, maxPart = MAX_PART}){
  const db = stripJsWrapper(sentencesText, 'SENTENCE_DB'), toeic = stripJsWrapper(toeicText, 'TOEIC_DB');
  if (!db || !Array.isArray(db.sources) || !Array.isArray(db.rows)) throw new Error('sentences.js 형식이 아니에요');
  if (!Array.isArray(toeic)) throw new Error('toeic.js 형식이 아니에요');
  const sParts = chunkSentences(db, maxPart), tParts = chunkArray(toeic, maxPart);
  const all = [...sParts.map(p => ['s', p]), ...tParts.map(p => ['t', p])];
  const need = all.reduce((n, [, p]) => n + utf8Len(p), 0);

  const snap = await indexRef.get();
  let old = snap.exists ? snap.data() : null;
  const prevVersion = (old && old.version) || 0;
  const oldList = old ? [...(old.sentences || []), ...(old.toeic || [])] : [];
  const oldBytes = oldList.reduce((n, p) => n + (p.bytes || 0), 0);
  if (pendingRef){                                       // 지난번에 끝나지 못한 올리기의 조각 치우기
    const ps = await pendingRef.get(), keep = new Set(oldList.map(p => p.id));
    const left = ps.exists ? ((ps.data() || {}).ids || []).filter(id => !keep.has(id)) : [];
    if (left.length) await deleteAll(assets, left.map(id => ({id})));
    if (ps.exists) await pendingRef.delete();
  }
  const {usage} = await assets.list();
  const free = usage.maxBytes - usage.bytes, freeFiles = usage.maxFiles - usage.files;
  if (need > free || all.length > freeFiles){
    if (need <= free + oldBytes && all.length <= freeFiles + oldList.length){
      if (!(await confirmDeleteOld(need, free))) throw codeError('cancelled');
      await deleteAll(assets, oldList);
      await indexRef.delete();
      old = null;
    } else throw codeError('too_big', {needBytes: need, maxBytes: usage.maxBytes, overBytes: need - (free + oldBytes)});
  }

  const up = {s: [], t: []};
  let index;
  try {
    for (let i = 0; i < all.length; i++){
      const [kind, part] = all[i];
      const r = await assets.upload(new Blob([part], {type: 'application/json'}));
      up[kind].push({id: r.id, bytes: r.sizeBytes || utf8Len(part)});
      if (pendingRef) await pendingRef.set({ids: [...up.s, ...up.t].map(p => p.id)});
      if (onProgress) onProgress(i + 1, all.length);
    }
    index = {version: Math.max(Date.now(), prevVersion + 1), sentences: up.s, toeic: up.t,   // 같은 밀리초에 다시 올려도 옛 캐시와 겹치지 않게
      works: new Set(db.sources.map(s => s[0])).size, rows: db.rows.length, toeicCount: toeic.length, uploadedAt: Date.now()};
    await indexRef.set(index);
  } catch (e) {
    await deleteAll(assets, [...up.s, ...up.t]);       // 이번에 올린 것만 치우고 옛 목록은 그대로 (목록 문서 쓰기 실패도)
    if (pendingRef) { try { await pendingRef.delete(); } catch (_) {} }
    throw e;
  }
  if (pendingRef) { try { await pendingRef.delete(); } catch (_) {} }
  if (old) await deleteAll(assets, oldList);
  return index;
}

async function loadDb({indexRef, fetchText, cache}){
  const snap = await indexRef.get();
  if (!snap.exists) return null;
  const index = snap.data();
  const c = await cache.get().catch(() => null);
  if (c && c.version === index.version) return {SENTENCE_DB: c.SENTENCE_DB, TOEIC_DB: c.TOEIC_DB, index};
  let sources = [], rows = [], toeic = [];
  for (const p of index.sentences){
    const o = JSON.parse(await fetchText(p.id));
    if (o.sources) sources = o.sources;
    rows = rows.concat(o.rows);
  }
  for (const p of index.toeic) toeic = toeic.concat(JSON.parse(await fetchText(p.id)));
  const SENTENCE_DB = {sources, rows};
  await cache.put({version: index.version, SENTENCE_DB, TOEIC_DB: toeic}).catch(() => {});
  return {SENTENCE_DB, TOEIC_DB: toeic, index};
}

/* 저장소 파일 읽기 (브라우저) */
async function blobText(id){
  const r = await fetch('/_blob/' + id);
  if (!r.ok) throw new Error('대본 DB 조각을 받지 못했어요 (' + r.status + ')');
  return r.text();
}

/* 그 PC 브라우저 캐시 — 실패하면 캐시 없이 동작 */
function idbCache(){
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('voca-picker-cache', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('db');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const run = (mode, fn) => open().then(d => new Promise((ok, no) => {
    const t = d.transaction('db', mode), req = fn(t.objectStore('db'));
    t.oncomplete = () => { ok(req.result); d.close(); }; t.onerror = () => { no(t.error); d.close(); };
  }));
  return {
    get: () => run('readonly', s => s.get('current')).then(v => v || null).catch(() => null),
    put: v => run('readwrite', s => s.put(v, 'current')).then(() => {}).catch(() => {}),
  };
}

if (typeof module !== 'undefined') module.exports = {MAX_PART, utf8Len, stripJsWrapper, chunkSentences, chunkArray, uploadDb, loadDb, blobText, idbCache};

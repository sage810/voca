/* ============ DAY 묶기 · 저장 위치 정하기 (화면·저장소와 무관한 순수 함수) ============
   한 DAY = 단어 덱 경로의 마지막 덱(apkg) 또는 파일 하나(txt). DAY 가 다 정해지면 단어복습장 단어장 하나가 된다. */
const DAY_DONE = new Set(['picked', 'skipped', 'kept', 'none']);

const dayKeyOf = (w, file) => file.apkg ? w.deck : file.deckName;

function dayGroups(file){
  const m = new Map();
  file.words.forEach((w, k) => { const key = dayKeyOf(w, file); if (!m.has(key)) m.set(key, []); m.get(key).push(k); });
  return m;
}

/* 모두 정해졌고, 사용자가 이 DAY 에서 직접 바꾼 단어가 하나라도 있을 때만 (덱을 열기만 해서는 저장 안 함) */
const isDayReady = (idx, state, touched) => idx.every(k => DAY_DONE.has(state[k].status)) && idx.some(k => touched.has(k));

function dayPath(dayKey){
  const parts = String(dayKey || '').split('::').map(s => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts : ['가져온 단어장', parts[0] || '단어장'];
}

const daySource = (sourceName, dayKey) => `${sourceName} › ${dayKey}`;

/* 어디에 저장할지: replace(같은 출처) · ambiguous(맨 위 폴더 이름이 여러 곳) · conflict(같은 이름, 다른 출처) · create */
function planSave({folders, decks, path, source, topFolderId}){
  const same = decks.find(d => d.pickerSource === source);
  if (same) return {kind: 'replace', deckId: same.id};
  const name = path[path.length - 1], dirs = path.slice(0, -1);
  let parentId = null, i = 0;
  if (dirs.length){
    let top;
    if (topFolderId != null) top = folders.find(f => f.id === topFolderId);
    else {
      const hits = folders.filter(f => f.name === dirs[0]);
      if (hits.length > 1) return {kind: 'ambiguous', candidates: hits.map(f => f.id)};
      top = hits[0];
    }
    if (top){
      parentId = top.id; i = 1;
      for (; i < dirs.length; i++){
        const child = folders.find(f => (f.parentId ?? null) === parentId && f.name === dirs[i]);
        if (!child) break;
        parentId = child.id;
      }
    }
  }
  const makeFolders = dirs.slice(i);
  if (!makeFolders.length){
    const clash = decks.find(d => d.folderId === parentId && d.name === name && d.pickerSource !== source);
    if (clash) return {kind: 'conflict', deckId: clash.id, folderId: parentId};
  }
  return {kind: 'create', parentId, makeFolders, name};
}

if (typeof module !== 'undefined') module.exports = {dayKeyOf, dayGroups, isDayReady, dayPath, daySource, planSave};

// 예문고르기 "직접 입력": 글 나누기 · 날짜 제목 · 단어 합치기 (순수 함수)
const DIRECT_FOLDER = '내가 찾은 단어';
const DIRECT_SOURCE = '직접 입력';

const directKey = w => String(w == null ? '' : w).trim().toLowerCase();
const directEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const directFlat = s => String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').trim();

// 한 줄을 [단어, 뜻] 으로. Tab 이 있으면 Tab(나머지 칸은 버림), 없으면 첫 나눔표 -, –, — (앞이나 뒤 한쪽이라도 띄어 쓴 것.
// well-known · e-mail 처럼 양쪽이 글자인 단어 속 하이픈과 make a point of -ing 의 자리표시 -ing 는 나누지 않는다).
function directSplit(line) {
  if (line.includes('\t')) { const c = line.split('\t'); return [c[0].trim(), (c[1] || '').trim()]; }
  const m = /\s+[-–—](?!ing\b)\s*|\s*[-–—]\s+/.exec(line);
  if (!m) return [line.trim(), ''];
  return [line.slice(0, m.index).trim(), line.slice(m.index + m[0].length).trim()];
}

function parseDirectInput(text) {
  const items = [], missing = [], dups = [], seen = new Set();
  String(text == null ? '' : text).split(/\r\n|\r|\n/).forEach((line, i) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;        // 빈 줄 · # 줄(Anki 내보내기 머리줄 #separator:tab 등)은 건너뜀
    const [word, meaning] = directSplit(line);
    if (!word) { missing.push(i + 1); return; }  // 단어만 적은 줄은 뜻을 빈 채로 — 열면 AI가 찾아 채운다(fillMeanings)
    const k = directKey(word);
    if (seen.has(k)) { if (!dups.includes(k)) dups.push(k); return; }
    seen.add(k);
    items.push({word, meaning, line: i + 1});
  });
  return {items, missing, dups};
}

const directTwo = n => String(n).padStart(2, '0');
function directTitle(date) {
  return directTwo(date.getFullYear() % 100) + '.' + directTwo(date.getMonth() + 1) + '.' + directTwo(date.getDate()) + '.';
}
const directDayKey = date => DIRECT_FOLDER + '::' + directTitle(date);

const itemsToTsv = items => items.map(it => directEsc(directFlat(it.word)) + '\t' + directEsc(directFlat(it.meaning))).join('\n');

// 있던 순서를 지키고, 같은 단어는 그 자리에서 새 것으로 바꾸고, 새 단어는 끝에 붙인다. 입력은 바꾸지 않는다.
function mergeDeckWords(oldWords, newWords) {
  const out = [], at = new Map();
  for (const w of [...oldWords, ...newWords]) {
    const k = directKey(w.word);
    if (at.has(k)) out[at.get(k)] = w;
    else { at.set(k, out.length); out.push(w); }
  }
  return out;
}

// 끝난 직접 입력 세션의 진행 기록 키만 골라낸다: `anki-example-picker:direct:<at>` 중 지금(keepAt) 것이 아닌 것.
// 임시 글(direct-draft)·파일 세션·auto·fold 키는 접두사가 달라 걸리지 않는다.
const DIRECT_SESSION_PREFIX = 'anki-example-picker:direct:';
const directSessionKey = at => DIRECT_SESSION_PREFIX + at;      // 세션(at = 처음 시작한 시각) 진행 기록의 전체 localStorage 키
const directStaleKeys = (keys, keepAt) => keys.filter(k => k.startsWith(DIRECT_SESSION_PREFIX) && k !== directSessionKey(keepAt));

// 시작한 뒤 글을 고쳤을 때 고르던 진행(saved = {state, cur, deck, notetype, touched})을 새 글의 단어 순서로 옮긴다.
// 같은 단어(대소문자 무시, 뜻은 안 봄)는 옛 상태 그대로, 새 단어 자리는 null, 지운 단어는 버린다.
// 진행이 옛 글과 맞지 않거나 겹치는 단어가 하나도 없으면 null(새 세션). 입력은 바꾸지 않는다.
function remapDirectProgress(oldItems, newItems, saved) {
  if (!saved || !Array.isArray(saved.state) || saved.state.length !== oldItems.length) return null;
  const was = new Map(oldItems.map((it, i) => [directKey(it.word), i]));
  const from = newItems.map(it => was.has(directKey(it.word)) ? was.get(directKey(it.word)) : -1);
  if (!from.some(i => i >= 0)) return null;
  const touchedOld = new Set(Array.isArray(saved.touched) ? saved.touched : []);
  const state = from.map(i => i >= 0 ? saved.state[i] : null);
  const touched = from.map((i, j) => i >= 0 && touchedOld.has(i) ? j : -1).filter(j => j >= 0);
  let cur = typeof saved.cur === 'number' ? from.indexOf(saved.cur) : -1;
  if (cur < 0) cur = state.indexOf(null);
  if (cur < 0) cur = 0;
  return {state, cur, deck: saved.deck, notetype: saved.notetype, touched};
}

if (typeof module !== 'undefined') module.exports = {DIRECT_FOLDER, DIRECT_SOURCE, parseDirectInput, directTitle, directDayKey, itemsToTsv, mergeDeckWords, directStaleKeys, directSessionKey, remapDirectProgress};

// 예문고르기 "직접 입력": 글 나누기 · 날짜 제목 · 단어 합치기 (순수 함수)
const DIRECT_FOLDER = '내가 찾은 단어';
const DIRECT_SOURCE = '직접 입력';

const directKey = w => String(w == null ? '' : w).trim().toLowerCase();
const directEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const directFlat = s => String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').trim();

// 한 줄을 [단어, 뜻] 으로. Tab 이 있으면 Tab(나머지 칸은 버림), 없으면 첫 " - " (–, — 도).
function directSplit(line) {
  if (line.includes('\t')) { const c = line.split('\t'); return [c[0].trim(), (c[1] || '').trim()]; }
  const m = /\s+[-–—]\s+/.exec(line);
  if (!m) return [line.trim(), ''];
  return [line.slice(0, m.index).trim(), line.slice(m.index + m[0].length).trim()];
}

function parseDirectInput(text) {
  const items = [], missing = [], dups = [], seen = new Set();
  String(text == null ? '' : text).split(/\r\n|\r|\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const [word, meaning] = directSplit(line);
    if (!word || !meaning) { missing.push(i + 1); return; }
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
const directStaleKeys = (keys, keepAt) => keys.filter(k => k.startsWith(DIRECT_SESSION_PREFIX) && k !== DIRECT_SESSION_PREFIX + keepAt);

if (typeof module !== 'undefined') module.exports = {DIRECT_FOLDER, DIRECT_SOURCE, parseDirectInput, directTitle, directDayKey, itemsToTsv, mergeDeckWords, directStaleKeys};

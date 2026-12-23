// 예문고르기 "MD 파일 내려받기": 단어 · 뜻 · 예문 · 예문 해석을 단어별로 묶은 마크다운 (순수 함수)
// 값은 Anki 내보내기와 같은 필드 HTML(<b> 강조 · 품사 꼬리표 · <br> · &amp; 등)을 받아 마크다운 글자로 바꾼다.
// 예문고르기.html 에도 같은 코드가 들어 있다 — 고치면 둘 다 고친다.

const MD_ENTITY = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
const mdUnescapeHtml = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return MD_ENTITY[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
// 글자 속 마크다운 기호가 서식으로 읽히지 않게: \ * _ ` 와 태그처럼 보이는 <
const mdEscapeText = s => s.replace(/[\\*_`]/g, '\\$&').replace(/<(?=[A-Za-z\/!?])/g, '\\<');
// 줄 맨 앞이 목록·제목·인용으로 읽히지 않게 (자막의 "- Where?" 같은 줄)
const mdEscapeLineStart = s => s.replace(/^([-+#]\s|>)/, '\\$1').replace(/^(\d+)([.)]\s)/, '$1\\$2');

// 필드 HTML → 마크다운 줄 목록. <b>·<strong> → **굵게**, 품사 꼬리표 → [품사], <br>·<div>·<p>·<li> → 줄 나눔, 소리 태그·그 밖 태그는 뺀다
function mdLines(html) {
  const src = String(html == null ? '' : html).replace(/\[sound:[^\]]*\]/gi, ' ');
  let out = '', bold = '', boldDepth = 0;
  const spans = [];                                   // 열린 span 마다 품사 꼬리표인지
  const put = t => { if (boldDepth) bold += t; else out += t; };
  const flushBold = () => {                           // 굵게 앞뒤 공백은 ** 밖으로(안쪽에 있으면 굵게로 읽히지 않음), 빈 굵게는 버림
    out += bold.split('\n').map(x => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(x); return m[1] + (m[2] ? `**${m[2]}**` : '') + m[3]; }).join('\n');
    bold = '';
  };
  for (const m of src.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|<!--[\s\S]*?-->|([^<]+|<)/gi)) {
    if (m[4] != null) {
      const t = mdEscapeText(mdUnescapeHtml(m[4]));
      if (spans.includes(true)) { if (t.trim()) put(`[${t.trim()}] `); }
      else put(t);
      continue;
    }
    if (!m[2]) continue;                              // <!-- 주석 -->
    const close = m[1] === '/', tag = m[2].toLowerCase();
    if (tag === 'b' || tag === 'strong') {
      if (!close) boldDepth++;
      else if (boldDepth && !--boldDepth) flushBold();
    } else if (tag === 'br' || tag === 'div' || tag === 'p' || tag === 'li') put('\n');
    else if (tag === 'span') { if (!close) spans.push(/class\s*=\s*["'][^"']*\bpos\b/i.test(m[3])); else spans.pop(); }
  }
  if (boldDepth) flushBold();
  return out.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

// Anki 덱 이름 → 제목: 하위 덱 :: 는 ›
const mdTitle = deck => String(deck == null ? '' : deck).split('::').map(x => x.trim()).filter(Boolean).join(' › ');

// rows: [{word, meaning, example, translation}] (필드 HTML) → 마크다운 글
function buildMarkdown(title, rows) {
  const out = [];
  const t = mdTitle(title);
  if (t) out.push('# ' + mdEscapeText(t), '');
  (rows || []).forEach(r => {
    out.push('## ' + (mdLines(r.word).join(' ') || '(단어 없음)'), '');
    const meaning = mdLines(r.meaning).join(' · ');
    if (meaning) out.push('**뜻** ' + meaning, '');
    const ex = mdLines(r.example).map(mdEscapeLineStart), tr = mdLines(r.translation).map(mdEscapeLineStart);
    const quote = [...ex, ...(ex.length && tr.length ? [''] : []), ...tr].map(x => x ? '> ' + x : '>');
    if (quote.length) out.push(...quote, '');
  });
  return out.join('\n');
}

// ---- 거꾸로: buildMarkdown 이 만든 글 → {deck, rows: [{word, senses: [{pos, text}], example, translation}]}
// deck 은 Anki 이름(› → ::), 예문·해석은 필드 HTML(굵게 → <b>, 여러 줄 → <br>)
const mdEscHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// \X 이스케이프를 풀고 ** 굵게 경계로 나눈 조각들 [{t, bold}]
function mdPieces(s) {
  const parts = [];
  let cur = '', bold = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && i + 1 < s.length) { cur += s[++i]; continue; }
    if (s[i] === '*' && s[i + 1] === '*') { parts.push({t: cur, bold}); cur = ''; bold = !bold; i++; continue; }
    cur += s[i];
  }
  parts.push({t: cur, bold});
  return parts;
}
const mdPlain = s => mdPieces(s).map(p => p.t).join('').trim();
const mdHtml = s => mdPieces(s).map(p => !p.t ? '' : p.bold ? `<b>${mdEscHtml(p.t)}</b>` : mdEscHtml(p.t)).join('').trim();

function parseMarkdown(text) {
  let deck = '', cur = null;
  const rows = [];
  const finish = () => {
    if (!cur || !cur.word || cur.word === '(단어 없음)') return;
    const q = cur.quote, gap = q.indexOf('');               // 빈 > 줄 앞은 예문, 뒤는 해석
    const ex = (gap < 0 ? q : q.slice(0, gap)).filter(Boolean), tr = gap < 0 ? [] : q.slice(gap + 1).filter(Boolean);
    rows.push({word: cur.word, senses: cur.senses, example: ex.map(mdHtml).join('<br>'), translation: tr.map(mdHtml).join('<br>')});
  };
  for (const raw of String(text == null ? '' : text).replace(/^﻿/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!cur && !deck && line.startsWith('# ')) { deck = mdPlain(line.slice(2)).split('›').map(x => x.trim()).filter(Boolean).join('::'); continue; }
    if (line.startsWith('## ')) { finish(); cur = {word: mdPlain(line.slice(3)), senses: [], quote: []}; continue; }
    if (!cur) continue;
    if (line.startsWith('**뜻**')) {
      cur.senses = line.slice(6).split(' · ').map(s => {
        const m = /^\[([^\]]+)\]\s*(.*)$/.exec(s.trim());
        return {pos: m ? mdPlain(m[1]) : '', text: mdPlain(m ? m[2] : s)};
      }).filter(s => s.text);
    } else if (line === '>' || line.startsWith('> ')) cur.quote.push(line.slice(2).trim());
  }
  finish();
  return {deck, rows};
}

if (typeof module !== 'undefined') module.exports = {mdLines, mdTitle, buildMarkdown, parseMarkdown};

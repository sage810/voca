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
  for (const m of src.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|<!-{2}[\s\S]*?-{2}>|([^<]+|<)/gi)) {
    if (m[4] != null) {
      const t = mdEscapeText(mdUnescapeHtml(m[4]));
      if (spans.includes(true)) { if (t.trim()) put(`[${t.trim()}] `); }
      else put(t);
      continue;
    }
    if (!m[2]) continue;                              // HTML 주석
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

// rows: [{word, meaning, example, translation, example2?, translation2?, source?}] (필드 HTML) → 마크다운 글. 둘째 예문이 있으면 둘째 인용 블록이 하나 더 붙고,
// 출처(해리포터 1권 등)가 있으면 맨 뒤에 **출처** 줄
// 예문 + 해석 → '> ' 인용 줄 목록 (해석이 있으면 사이에 빈 인용 줄)
const mdQuote = (example, translation) => {
  const ex = mdLines(example).map(mdEscapeLineStart), tr = mdLines(translation).map(mdEscapeLineStart);
  return [...ex, ...(ex.length && tr.length ? [''] : []), ...tr].map(x => x ? '> ' + x : '>');
};
function buildMarkdown(title, rows) {
  const out = [];
  const t = mdTitle(title);
  if (t) out.push('# ' + mdEscapeText(t), '');
  (rows || []).forEach(r => {
    out.push('## ' + (mdLines(r.word).join(' ') || '(단어 없음)'), '');
    const meaning = mdLines(r.meaning).join(' · ');
    if (meaning) out.push('**뜻** ' + meaning, '');
    for (const quote of [mdQuote(r.example, r.translation), mdQuote(r.example2, r.translation2)]) if (quote.length) out.push(...quote, '');
    const source = mdLines(r.source).join(' ');
    if (source) out.push('**출처** ' + source, '');
  });
  return out.join('\n');
}

// ---- 거꾸로: buildMarkdown 이 만든 글 → {deck, rows: [{word, senses: [{pos, text}], example, translation, example2, translation2, source}]}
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

// 인용 블록 하나(줄 목록) → 예문·해석: 빈 > 줄 앞은 예문, 뒤는 해석
const mdQuoteFields = q => {
  const gap = q ? q.indexOf('') : -1, ex = !q ? [] : gap < 0 ? q : q.slice(0, gap), tr = gap < 0 ? [] : q.slice(gap + 1);
  return {example: ex.filter(Boolean).map(mdHtml).join('<br>'), translation: tr.filter(Boolean).map(mdHtml).join('<br>')};
};
// 둘째 인용 블록(둘째 예문)은 example2 · translation2 로
function parseMarkdown(text) {
  let deck = '', cur = null, open = false;
  const rows = [];
  const finish = () => {
    if (!cur || !cur.word || cur.word === '(단어 없음)') return;
    const a = mdQuoteFields(cur.quotes[0]), b = mdQuoteFields(cur.quotes[1]);
    rows.push({word: cur.word, senses: cur.senses, example: a.example, translation: a.translation, example2: b.example, translation2: b.translation, source: cur.source});
  };
  for (const raw of String(text == null ? '' : text).replace(/^﻿/, '').split(/\r?\n/)) {
    const line = raw.trim();
    const quote = line === '>' || line.startsWith('> ');
    if (!quote) open = false;                                // 인용 밖의 줄(빈 줄 등)이 오면 블록이 끝난다
    if (!cur && !deck && line.startsWith('# ')) { deck = mdPlain(line.slice(2)).split('›').map(x => x.trim()).filter(Boolean).join('::'); continue; }
    if (line.startsWith('## ')) { finish(); cur = {word: mdPlain(line.slice(3)), senses: [], quotes: [], source: ''}; continue; }
    if (!cur) continue;
    if (line.startsWith('**뜻**')) {
      cur.senses = line.slice(6).split(' · ').map(s => {
        const m = /^\[([^\]]+)\]\s*(.*)$/.exec(s.trim());
        return {pos: m ? mdPlain(m[1]) : '', text: mdPlain(m ? m[2] : s)};
      }).filter(s => s.text);
    } else if (line.startsWith('**출처**')) cur.source = mdEscHtml(mdPlain(line.slice(6)));
    else if (quote) {
      if (!open) { cur.quotes.push([]); open = true; }
      cur.quotes[cur.quotes.length - 1].push(line.slice(2).trim());
    }
  }
  finish();
  return {deck, rows};
}

if (typeof module !== 'undefined') module.exports = {mdLines, mdTitle, buildMarkdown, parseMarkdown};

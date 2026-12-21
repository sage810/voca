/* ============ 뜻 그림 · 그리는 순수 함수 (화면·저장소와 무관) ============
   단어키 · 그림 요청 · 상태 글자 · 캐릭터 그리기 · 장면 조합.
   브라우저에서는 pics_store.js·pics_view.js 와 한 묶음(같은 스코프)이고, node 에서는 파일마다 require 한다.
   - 내보내는 함수는 모두 function 선언이다 (pics_store.js 가 node 에서 var 로 가져와도 묶음에서 겹치지 않게).
   - 이 파일에는 `})();` 만 있는 줄을 두지 않는다 (묶음 끝을 찾는 표시와 겹치지 않게). */

/* 확정 그림체 (캐릭터_시안.html 의 THEMES.all). ref = 따 온 원본의 기준색, pal = 앱에서 보이는 색 */
const PIC_THEME = {
  ink: '#4b3b6b', eye: '#26224a',
  line: 12.5, shadow: 50, shadowAlpha: 0.18,                    // 캐릭터 좌표: 잉크 선 굵기 · 그림자 어긋남(dx=dy) · 그림자 진하기
  ref: {white: '#ffffff', peach: '#fadec8', cream: '#fef6f0', pink: '#fc96b0', mouth: '#d83e67', tearDeep: '#86d4fb', tearLight: '#aee0fa'},
  pal: {white: '#ffffff', peach: '#ffe0cc', cream: '#fffdf7', pink: '#f7a8c4', mouth: '#c96a97', tearDeep: '#a9dce4', tearLight: '#cfeaf5'},
  scene: {w: 400, h: 200, ground: 186, line: 3.4, shadow: 5}    // 장면 좌표: 크기 · 땅 y · 소품 선 굵기 · 소품 그림자 어긋남
};

/* <g data-char data-x data-y data-h …></g> (또는 <g …/>) — 캐릭터가 들어갈 자리 */
const PIC_SLOT = /<g(\s[^<>]*?\bdata-char\s*=[^<>]*?)(?:\/>|>\s*<\/g>)/g;

/* ---------- 단어 · 요청 ---------- */

/* db 문서 id 로 쓰는 단어키: 앞뒤 공백 없애고 → 소문자 → 연속 공백은 _ → [a-z0-9_\-.:@+] 밖의 글자(~ 포함)는 UTF-8 바이트마다 ~ + 두 자리 16진수 */
function picKey(word) {
  const enc = new TextEncoder();
  return String(word == null ? '' : word).trim().toLowerCase().replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\-.:@+]/gu, ch => Array.from(enc.encode(ch), b => '~' + b.toString(16).padStart(2, '0')).join(''));
}

/* 그림 칸 높이: 예문이 둘인 카드는 둘째 해석 끝줄이 화면 밖으로 밀려서 더 작게 */
function pictureHeight(w) { return w && w.ex2 ? 96 : 128; }

/* 한 문장으로 이은 예문. which=2 는 둘째 예문. 예문이 없으면 ''
   (앱은 예문이 없는 단어의 blank 에 단어를 채워 두므로, 예문이 있는지는 앞·뒤 글로 본다 — 카드 뒷면과 같은 기준) */
function exampleOf(w, which) {
  const x = which === 2 ? w.ex2 : w;
  return x && (x.before || x.after) ? (x.before || '') + (x.blank || w.word) + (x.after || '') : '';
}

/* picq/<단어키> 에 쓰는 그림 요청. db 에는 undefined 를 넣을 수 없어서 없는 값은 []·'' 로 채우고, 있을 때만 쓰는 키(example2·translation2·memo)는 뺀다.
   w 는 단어장 단어(Word: before/blank/after · ex2 로 예문을 잇는다) 또는 이미 문장으로 된 요청 모양(example 이 글자 — 그림 문서의 req): 그때는 예문·해석을 그대로 쓴다 */
function requestEntry(w, reason, memo, now = new Date()) {
  const given = typeof w.example === 'string';
  const e = {
    word: w.word || '',
    senses: (w.senses || []).map(s => ({pos: s.pos || '', text: s.text || ''})),
    example: given ? w.example : exampleOf(w, 1),
    translation: w.translation || ''
  };
  const example2 = given ? w.example2 : exampleOf(w, 2), translation2 = given ? w.translation2 : w.ex2 && w.ex2.translation, note = String(memo || '').trim();
  if (example2) e.example2 = example2;
  if (translation2) e.translation2 = translation2;
  if (note) e.memo = note;
  e.reason = reason; e.at = now.toISOString();
  return e;
}

/* 그림 보기 화면의 상태 글자. pic = pics/<키> 문서, req = picq/<키> 문서 (없으면 null) */
function statusOf(pic, req) {
  if (req && req.reason === 'redraw') return '다시 그리기 요청됨';
  if (pic) return '그림 있음';
  return req ? '그림 대기 중' : '그림 없음';
}

/* 움직이는 그림(①④)인가: 다시 보기 버튼을 달지 정할 때 쓴다 */
function hasMotion(pic) {
  return !!pic && (pic.kind === 'motion' || pic.kind === 'split') && typeof pic.scene === 'string' && pic.scene.includes('@keyframes');
}

/* ---------- 그리기 ---------- */

/* 따 온 면 색(#rrggbb)을 ref 에서 RGB 거리가 가장 가까운 기준색으로 보고 그 pal 색으로 바꾼다. 색 모양이 아니면 그대로 */
function picRgb(hex) { return /^#[0-9a-f]{6}$/i.test(hex) ? [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) : null; }
function toneColor(hex) {
  const c = picRgb(hex);
  if (!c) return hex;
  let best = null, bd = Infinity;
  for (const k in PIC_THEME.ref) {
    const r = picRgb(PIC_THEME.ref[k]), d = (c[0] - r[0]) ** 2 + (c[1] - r[1]) ** 2 + (c[2] - r[2]) ** 2;
    if (d < bd) { bd = d; best = k; }
  }
  return PIC_THEME.pal[best];
}

function picNum(n) { return +n.toFixed(6); }   // 110.00000000000001 같은 부동소수 찌꺼기만 정리 (화면에서는 원본과 한 픽셀도 안 달라짐)

/* 캐릭터 한 포즈 안쪽: 몸 → 면(색 바꿈) → 잉크 선 → 눈. 이것들은 그림자 묶음 안, 몸 밖 표시(marks)는 밖.
   잉크 선에만 같은 색 stroke 를 둘러 1px 굵게 하고, 눈동자에는 두르지 않는다 */
function picCharInner(c) {
  const T = PIC_THEME;
  const path = (d, fill, inked) => d ? `<path d="${d}" fill="${fill}" fill-rule="evenodd"${inked ? ` stroke="${T.ink}" stroke-width="${T.line}" stroke-linejoin="round"` : ''}/>` : '';
  const eyes = c.eyes.map(e => `<g>${path(e.ink, T.eye)}${e.hl.map(h => path(h.d, toneColor(h.fill))).join('')}</g>`).join('');
  const body = `<g>${path(c.body, toneColor(c.base))}${c.fills.map(f => path(f.d, toneColor(f.fill))).join('')}${path(c.ink, T.ink, true)}${eyes}</g>`;
  return `<g filter="url(#stk)">${body}</g>` + (c.marks ? `<g>${path(c.marks, T.ink, true)}</g>` : '');
}

/* 발 가운데를 (x, y) 에 두고 키 h 로 그린 중첩 <svg>. 모르는 이름이거나 숫자가 아니면 '' */
function placeChar(chars, name, x, y, h) {
  const c = chars && Object.prototype.hasOwnProperty.call(chars, name) ? chars[name] : null;
  if (!c || ![x, y, h].every(Number.isFinite) || h <= 0) return '';
  const [vx, vy, vw, vh] = c.viewBox, s = h / vh;
  return `<svg x="${picNum(x - (c.foot[0] - vx) * s)}" y="${picNum(y - (c.foot[1] - vy) * s)}" width="${picNum(vw * s)}" height="${picNum(h)}" viewBox="${c.viewBox.join(' ')}" overflow="visible">${picCharInner(c)}</svg>`;
}

/* 흐림 없이 어긋난 잉크 그림자 필터. pad·size 는 필터 영역(%), d 는 어긋남 */
function picShadow(id, pad, size, d) {
  return `<filter id="${id}" x="-${pad}%" y="-${pad}%" width="${size}%" height="${size}%" color-interpolation-filters="sRGB">` +
    `<feFlood flood-color="${PIC_THEME.ink}" flood-opacity="${PIC_THEME.shadowAlpha}"/><feComposite in2="SourceAlpha" operator="in"/>` +
    `<feOffset dx="${d}" dy="${d}" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

/* 장면 설계도(scene)를 완성된 SVG 글로: 필터를 깔고, 캐릭터 자리를 캐릭터로 바꾸고, 반복 횟수를 끼운다.
   times: 3 = 뒷면이 열릴 때 · 1 = 다시 보기 · 0 = 움직임 없이 멈춘 장면
   캐릭터 자리 중 하나라도 모르는 이름(chars 에 자기 것으로 없는 이름, 따옴표 없어 못 읽은 이름 포함)이면 그 캐릭터만 빠진 그림이 되므로 ''(빈 글) — 화면은 이를 망가진 그림 문서로 보고 그림 칸을 숨긴다 */
function composeScene(chars, scene, times) {
  let unknown = false;
  const body = (typeof scene === 'string' ? scene : '').replace(PIC_SLOT, (m, attrs) => {
    const slot = {};
    const rest = attrs.replace(/\s+data-(char|x|y|h)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (m2, k, dq, sq) => { slot[k] = dq !== undefined ? dq : sq; return ''; });
    if (!(chars && Object.prototype.hasOwnProperty.call(chars, slot.char))) unknown = true;
    return `<g${rest}>${placeChar(chars, slot.char, Number(slot.x), Number(slot.y), Number(slot.h))}</g>`;
  });
  if (unknown) return '';
  const S = PIC_THEME.scene;
  const repeat = times > 0 ? `*{animation-iteration-count:${times}!important}` : '*{animation:none!important}';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S.w} ${S.h}">\n` +
    `<defs>${picShadow('stk', 8, 120, PIC_THEME.shadow)}${picShadow('stkS', 10, 125, S.shadow)}</defs>\n` +
    `${body}\n<style>${repeat}</style>\n</svg>`;
}

/* ---------- 장면 검사 (앱과 세션 도구 check_scene.mjs 가 같이 쓴다) ---------- */

/* 캐릭터 자리 <g data-char data-x data-y data-h …></g> 를 composeScene(PIC_SLOT)이 읽는 식 그대로 읽는다.
   값은 글자 그대로이고 읽지 못했으면(없거나 따옴표가 없음) undefined. 식이 어긋나지 않는지는 check_scene.test.js 가 composeScene 과 맞춰 본다 */
const PIC_ATTR = /\s+data-(char|x|y|h)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
function picSlotsOf(scene) {
  return Array.from(scene.matchAll(PIC_SLOT), m => {
    const slot = {};
    for (const a of m[1].matchAll(PIC_ATTR)) slot[a[1]] = a[2] !== undefined ? a[2] : a[3];
    return slot;
  });
}

/* SMIL 애니메이션 태그(<animate>·<animateTransform>·<animateMotion>·<set>). 태그 이름 바로 뒤가 공백·/·> 인 것만 본다(<settings> 같은 다른 이름은 아니다).
   앱은 CSS animation 의 반복 횟수·none 만 덮어써서 3번·1번·멈춤을 정하므로(composeScene) SMIL 은 멈출 수 없다 */
const PIC_SMIL = /<(?:animate(?:Transform|Motion)?|set)(?=[\s/>])/;
const PIC_SMIL_PROBLEM = '움직임은 CSS @keyframes 만 써요 — SMIL(<animate>·<set>)은 앱이 반복 횟수를 정할 수 없어요';
/* 앱 화면에 그대로 끼워 넣기엔 위험한 것: <script> · on… 속성 · <foreignObject> · 바깥 주소(href="http…") */
const PIC_UNSAFE = /<script|<foreignObject|\son[a-z]+\s*=|href\s*=\s*["']?\s*https?:/i;
const PIC_SCENE_MAX = 20000;

/* 그릴 수 없는 까닭들(캐릭터가 빠지거나, 앱이 멈출 수 없거나, 화면에 끼우기 위험하거나, 너무 긴 장면). 비어 있으면 그려도 된다.
   모르는 이름은 한 줄에 모아서, 값이 틀린 자리는 자리마다 한 줄, SMIL 은 한 줄.
   parse(글) → boolean 을 주면 SVG 문법도 본다(브라우저에서는 DOMParser). 안 주면 보지 않는다. 장면은 뿌리가 여럿일 수 있어 <svg> 로 감싸서 넘긴다 */
function sceneProblems(chars, scene, {parse} = {}) {
  const text = typeof scene === 'string' ? scene : '';
  if (!text.trim()) return ['장면이 비어 있어요 — 그릴 것이 없어요'];
  const slots = picSlotsOf(text), problems = [];
  if (!slots.length) problems.push('캐릭터 자리가 없어요 — 레이나 나나를 <g data-char="rei" …></g> 로 넣어야 해요');
  const names = new Set();
  const known = name => !!chars && Object.prototype.hasOwnProperty.call(chars, name);
  slots.forEach((s, i) => { if (!known(s.char)) names.add(s.char || `(${i + 1}번째 자리: data-char 값을 읽지 못함 — "rei" 처럼 따옴표로 감싸야 해요)`); });
  if (names.size) problems.push(`모르는 캐릭터 이름: ${Array.from(names).join(', ')} (쓸 수 있는 포즈: ${Object.keys(chars || {}).join(', ')})`);
  slots.forEach((s, i) => {
    if (!known(s.char)) return;
    const issues = [];
    for (const k of ['x', 'y', 'h']) {
      const v = s[k], n = Number(v);
      if (v === undefined) issues.push(`data-${k} 가 없거나 따옴표로 감싸지 않았어요`);
      else if (!Number.isFinite(n)) issues.push(`data-${k}="${v}" 는 숫자가 아니에요`);
      else if (k === 'h' && n <= 0) issues.push(`data-h="${v}" 는 0 보다 커야 해요`);
    }
    if (issues.length) problems.push(`${s.char} 자리(${i + 1}번째): ${issues.join(', ')} — 이대로면 캐릭터가 빠진 그림이 돼요`);
  });
  if (PIC_SMIL.test(text)) problems.push(PIC_SMIL_PROBLEM);
  if (PIC_UNSAFE.test(text)) problems.push('장면에 쓸 수 없는 것이 있어요: <script>·on… 속성·<foreignObject>·바깥 주소');
  if (text.length > PIC_SCENE_MAX) problems.push('장면이 너무 길어요(20,000자까지)');
  if (typeof parse === 'function') {
    let ok = false;
    try { ok = !!parse('<svg xmlns="http://www.w3.org/2000/svg">' + text + '</svg>'); } catch (e) { ok = false; }
    if (!ok) problems.push('SVG 로 읽지 못했어요 — 태그를 다 닫고 글자 속 & 는 &amp;, < 는 &lt; 로 써야 해요');
  }
  return problems;
}

if (typeof module !== 'undefined') module.exports = {PIC_THEME, toneColor, picKey, pictureHeight, exampleOf, requestEntry, statusOf, placeChar, composeScene, hasMotion, sceneProblems};

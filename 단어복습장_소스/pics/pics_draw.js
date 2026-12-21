/* ============ 뜻 그림 · 앱이 직접 그리기 — 프롬프트 만들기와 답 읽기 (화면·db 와 무관한 순수 함수) ============
   앱 안 Claude(sample.json)에게 단어 몇 개의 뜻 그림 장면을 그려 달라고 부탁하는 글을 만들고(buildDrawPrompt),
   돌아온 답을 요청과 맞춰 읽어 단어마다 "저장해도 되는 그림" 또는 "실패(까닭)"로 가른다(readDrawAnswer).
   규칙 글은 .claude/skills/word-pictures/SKILL.md 참고 2·3 을 줄인 것이다 — 규칙을 고치면 둘을 같이 고친다.
   브라우저에서는 pics_core.js·pics_store.js·pics_view.js 와 한 묶음(같은 스코프)이고, node 에서는 파일마다 require 한다.
   - 가져오는 이름은 node 에서만 var 로 선언한다 (묶음에서는 pics_core.js 의 function 선언과 겹치지 않게).
   - DOMParser 는 불러올 때 만지지 않는다 — drawPictures 가 돌 때에만, parse 를 안 받았을 때 만든다 (묶음을 document 없이 돌리는 시험이 있다).
   - 이 파일에는 `})();` 만 있는 줄을 두지 않는다 (묶음 끝을 찾는 표시와 겹치지 않게). */
if (typeof module !== 'undefined' && typeof picKey === 'undefined') { var { picKey, requestEntry, sceneProblems } = require('./pics_core.js'); }

/* [단어장 그림 채우기]·DAY 저장 뒤 [그림 그리기]가 한 번에 그리는 장수 */
const PIC_DRAW_BATCH = 5;

/* Claude 가 쓸 수 있는 포즈 이름 (pics/chars.json 의 키와 같다) */
const PIC_DRAW_POSES = ['rei', 'nana', 'rei_wave', 'rei_cry', 'rei_sleep', 'rei_surprise', 'nana_wave', 'nana_cry', 'nana_sleep', 'nana_surprise'];

/* 답의 kind 다섯 값: 그림 넷 + 그리기 어려움 */
const PIC_DRAW_KINDS = ['motion', 'split', 'metaphor', 'compare'];

/* 프롬프트에 보여 줄 예시 장면 셋. 모두 data-h="55" (캐릭터 기본 키). 레이·나나 자리는 속이 빈 <g data-char …></g> 다 */
const PIC_DRAW_EXAMPLES = [
  {word: "résumé", kind: "motion", sense: "이력서", alt: "레이 쪽에서 나나에게 이력서가 건네져요", scene: `<style>
  .doc{animation:hand 2.6s ease-in-out both;transform-box:fill-box;transform-origin:center}
  @keyframes hand{0%{transform:translate(-112px,42px) scale(.55) rotate(-10deg)}60%,100%{transform:translate(0,0) scale(1) rotate(0deg)}}
  .arrow{animation:arr 2.6s ease-in-out both}
  @keyframes arr{0%,55%{opacity:0}80%,100%{opacity:1}}
</style>
<line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/>
<g data-char="rei" data-x="82" data-y="185" data-h="55"></g>
<g data-char="nana" data-x="318" data-y="185" data-h="55"></g>
<g class="arrow"><g fill="none" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".7">
  <path d="M112 166 C 160 150, 240 150, 286 164" stroke-dasharray="7 9"/>
  <path d="M275.6 155.4 L286 164 L272.7 166.9"/>
</g></g>
<g class="doc">
  <g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round">
    <rect x="166" y="44" width="80" height="100" rx="5" fill="#fffdf7"/>
    <rect x="196" y="37" width="20" height="13" rx="3" fill="#f7a8c4" stroke-width="2.6"/>
  </g>
  <g stroke="#4b3b6b" stroke-linejoin="round" stroke-linecap="round">
    <rect x="176" y="56" width="26" height="30" rx="3" fill="#c4d8f7" stroke-width="2.6"/>
    <circle cx="189" cy="67" r="5.5" fill="#fffdf7" stroke-width="2.2"/>
    <path d="M180 85 Q 189 72 198 85" fill="#fffdf7" stroke-width="2.2"/>
    <path d="M210 61 H234 M210 70 H230 M210 79 H234" fill="none" stroke-width="2.6"/>
    <path d="M176 98 H236 M176 108 H232 M176 118 H236 M176 128 H222" fill="none" stroke-width="2.6" opacity=".7"/>
  </g>
</g>`},
  {word: "devise", kind: "motion", sense: "고안하다, 발명하다", alt: "전구가 켜지고 그 생각이 톱니바퀴 기계로 이어져요", scene: `<style>
  .bulb{animation:glow 2.8s ease-in-out both}
  @keyframes glow{0%,30%{fill:#fffdf7}45%,100%{fill:#fbe6a2}}
  .rays{animation:rays 2.8s ease-in-out both}
  @keyframes rays{0%,35%{opacity:0}50%,100%{opacity:1}}
  .arrow{animation:arrow 2.8s ease-in-out both}
  @keyframes arrow{0%,50%{opacity:0}68%,100%{opacity:1}}
  .gear{animation:pop 2.8s ease-in-out both;transform-box:fill-box;transform-origin:center}
  @keyframes pop{0%,62%{transform:scale(0);opacity:0}80%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:1}}
</style>
<line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/>
<g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="262" y="152" width="96" height="9" rx="2" fill="#d6c4f5"/>
  <line x1="274" y1="161" x2="274" y2="186"/>
  <line x1="346" y1="161" x2="346" y2="186"/>
</g>
<g class="gear" filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round">
  <path d="M332.6 115.6 L339.8 116.3 L339.8 123.7 L332.6 124.4 L329.1 132.9 L333.6 138.5 L328.5 143.6 L322.9 139.1 L314.4 142.6 L313.7 149.8 L306.3 149.8 L305.6 142.6 L297.1 139.1 L291.5 143.6 L286.4 138.5 L290.9 132.9 L287.4 124.4 L280.2 123.7 L280.2 116.3 L287.4 115.6 L290.9 107.1 L286.4 101.5 L291.5 96.4 L297.1 100.9 L305.6 97.4 L306.3 90.2 L313.7 90.2 L314.4 97.4 L322.9 100.9 L328.5 96.4 L333.6 101.5 L329.1 107.1 Z" fill="#f7a8c4"/>
  <circle cx="310" cy="120" r="8" fill="#fffdf7"/>
</g>
<g data-char="rei" data-x="120" data-y="185" data-h="55"></g>
<g transform="translate(0 40)">
<g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round">
  <circle class="bulb" cx="120" cy="34" r="15" fill="#fbe6a2"/>
  <rect x="113" y="48" width="14" height="9" rx="2" fill="#d6c4f5"/>
</g>
<g class="rays" fill="none" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round">
  <path d="M120 13 V5 M134.9 19.1 L140.5 13.5 M105.1 19.1 L99.5 13.5 M141 34 H149 M99 34 H91"/>
</g>
</g>
<g class="arrow"><g fill="none" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".7">
  <path d="M156 78 C 205 52, 255 62, 282 90" stroke-dasharray="7 9"/>
  <path d="M271.7 83.9 L282 90 L282.1 78"/>
</g></g>`},
  {word: "research", kind: "split", sense: "연구, 조사", alt: "re + search — 돋보기로 책을 다시 훑어요", scene: `<style>
  .lens{animation:sweep 2.8s ease-in-out both}
  @keyframes sweep{0%{transform:translate(0,0)}20%{transform:translate(-36px,0)}45%{transform:translate(36px,0)}70%{transform:translate(-36px,0)}90%,100%{transform:translate(0,0)}}
</style>
<g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round">
  <rect x="92" y="12" width="68" height="42" rx="10" fill="#f7a8c4"/>
  <rect x="198" y="12" width="146" height="42" rx="10" fill="#cfeaf5"/>
</g>
<g font-family="'Segoe UI','Apple SD Gothic Neo','Malgun Gothic',sans-serif" font-weight="800" font-size="30" fill="#4b3b6b" text-anchor="middle">
  <text x="126" y="44">re</text>
  <text x="179" y="44">+</text>
  <text x="271" y="44">search</text>
</g>
<line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/>
<g data-char="rei" data-x="110" data-y="185" data-h="55"></g>
<g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round">
  <path d="M222 178 L222 150 Q 249 143 276 152 L276 182 Q 249 173 222 178 Z" fill="#fffdf7"/>
  <path d="M276 152 Q 303 143 330 150 L330 178 Q 303 173 276 182 Z" fill="#fffdf7"/>
</g>
<g fill="none" stroke="#4b3b6b" stroke-width="2.4" stroke-linecap="round" opacity=".55">
  <path d="M232 160 Q 249 156 266 162 M232 168 Q 249 164 266 170 M286 162 Q 303 156 320 160 M286 170 Q 303 164 320 168"/>
</g>
<g class="lens">
  <g filter="url(#stkS)" stroke="#4b3b6b" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <line x1="288" y1="128" x2="302" y2="142" stroke-width="7"/>
    <circle cx="276" cy="116" r="17" fill="#a9dce4"/>
  </g>
</g>`}
];

/* 규칙 글 — SKILL.md 참고 2·3 을 줄였다. 이 글에는 단어·예문이 들어가지 않는다 */
const PIC_DRAW_RULES = `당신은 영어 단어장 앱 "단어복습장"의 그림 작가예요. 단어 카드 뒷면에 넣을 "뜻 그림"의 장면을 SVG 조각 코드로 그려 주세요.
사람·동물이 나오면 레이(흰 고양이)와 나나(살구색 햄스터)만 나와요. 예문 속 사람이나 이름은 그리지 않아요.

## 외우기 쉽게 그리기 (가장 중요해요)

그림의 목적은 단어를 보면 뜻이 바로 떠오르고 오래 기억나게 하는 거예요. 예쁜 그림보다 "아, 그래서 이 뜻이구나" 하고 바로 이해되는 그림이 좋아요.
- 단어 조각에 뜻이 있으면 그 조각으로 그려요. 접두사(re- 다시·뒤로, pre- 미리, ex- 밖으로, in-·im- 안으로·아닌, un- 아닌, sub- 아래, inter- 사이 …), 어근(port 나르다, spect 보다, dict 말하다, ject 던지다 …), 접미사(-able 할 수 있는, -less 없는, -ful 가득한, -er·-or 하는 사람, -ee 받는 사람 …). 조각을 글자로 크게 쓰고, 조각의 뜻이 움직임으로 합쳐져 단어의 뜻이 되게 해요 (예: re + turn → 다시 + 돌다 → 돌아오다).
- 구동사는 뒤의 작은 말이 가진 핵심 그림으로 보여요: off 떨어져 나감, up 위로·끝까지, out 밖으로, down 아래로·줄어듦, over 넘어서, back 되돌아옴 … (예: call off → 잡혀 있던 일정이 떨어져 나가 지워짐).
- 조각으로 풀리지 않는 단어는 뜻의 핵심 장면 하나를 크게, 과장해서 보여요. 한 그림에는 생각 하나만 담아요.
- 어원과 다른 억지 풀이는 하지 않아요. 조각 풀이가 확실하지 않으면 핵심 장면으로 그려요.

## 장면 코드 규칙

- 장면은 viewBox 0 0 400 200 안에 그리는 SVG 조각이에요. <svg>·<defs>·<script> 는 쓰지 않아요. 바깥 <svg> 와 필터(stk·stkS)는 앱이 끼워요. id="stk"·id="stkS" 를 새로 만들지 않아요.
- 땅은 y=186 선이에요: <line x1="10" y1="186" x2="390" y2="186" stroke="#4b3b6b" stroke-width="3.4" stroke-linecap="round"/>
- XML 규칙을 지켜요. 태그를 모두 닫고, 글자 속 & 는 &amp;, < 는 &lt; 로 써요.
- 400×200 안에 모두 들어가야 해요. 가장자리에서 잘리는 것이 없게 해요.
- 레이·나나는 꼭 넣지 않아도 돼요. 캐릭터가 뜻을 더 잘 보여 줄 때만 넣고, 소품·글자·움직임만으로 뜻이 더 또렷하면 캐릭터 없이 그려요.
- <foreignObject>, on… 속성(onclick 등), 바깥 주소(href="http…")는 쓰지 않아요.
- 장면 하나는 20,000자까지예요.

### 캐릭터 (속이 빈 자리표시자만)

- 캐릭터는 <g data-char="rei" data-x="168" data-y="185" data-h="55"></g> 처럼 속이 빈 자리표시자로만 넣어요. 발 가운데가 (data-x, data-y), 키가 data-h 예요. 앱이 이 자리에 캐릭터를 그려 넣어요.
- 속에 아무것도 넣지 않고 바로 닫아요. 값은 따옴표로 감싸요. 손으로 캐릭터를 그리거나 새 포즈를 만들지 않아요.
- 땅에 선 캐릭터는 data-y="185", data-h="55" 가 기본이에요. (소품은 그대로 크게 그려서 뜻을 보여요.)
- 포즈 이름은 이 열 개뿐이에요: ${PIC_DRAW_POSES.join(', ')}
  - rei · nana: 서 있는 정면 / _wave: 한 손 흔들기 / _cry: 눈물, 손 모음 / _sleep: 엎드려 잠(가로로 넓고 낮음) / _surprise: 양손을 들고 놀람
  - 팔 모양을 바꿀 수 없으니 "누가 무엇을 한다"는 소품과 위치·방향으로 보여요.

### 소품 (그림체)

- 선 굵기는 3.4, 잉크색은 #4b3b6b, stroke-linejoin="round" 예요.
- 면 색은 아래 열 가지에서만 골라요: 분홍 #f7a8c4 · 크림 #fffdf7 · 베리 #c96a97 · 아쿠아 #a9dce4 · 버터 #fbe6a2 · 민트 #bfe9dd · 라벤더 #d6c4f5 · 페리윙클 #c4d8f7 · 살구 #ffe0cc · 하늘 #cfeaf5. 형광색은 쓰지 않아요.
- 소품을 묶은 <g> 에 filter="url(#stkS)" 를 걸어요 (흐림 없는 어긋난 잉크 그림자).
- 카드에서는 그림이 작게 보여요. 작은 소품·가는 선은 뭉개지니 크고 굵고 단순하게 그려요. 캐릭터 얼굴은 잘 안 보이니, 뜻은 크게 그린 소품·글자·움직임으로 보여요.

### 움직임

- 움직임은 <style> 안의 @keyframes 로만 해요. SMIL(<animate>·<animateTransform>·<animateMotion>·<set>)은 앱이 멈출 수 없어서 쓰지 않아요.
- 애니메이션이 없을 때의 기본 모습, 그리고 모든 @keyframes 의 100% 는 뜻이 가장 잘 보이는 장면이에요. animation-fill-mode 는 both 로 해요 (줄임말이면 끝에 both: animation: hop 2.8s ease-in-out both).
- 한 번 재생은 2~3초예요. infinite 와 반복 횟수는 쓰지 않아요 (앱이 정해요). 끝나면 완전히 멈춰요.
- 캐릭터를 움직이려면 자리표시자 <g> 에 class 를 달고 그 클래스에 CSS transform 애니메이션을 걸어요. 애니메이션을 거는 요소에는 transform 속성을 같이 두지 않아요 — 뒤집으려면 바깥에 <g transform="translate(2×x 0) scale(-1 1)"> 를 한 겹 감싸요.
- 소품을 돌리거나 키울 때는 기준점을 함께 줘요: transform-box: fill-box; transform-origin: center.

### 글자 (쪼개기 kind=split)

- SVG <text> 로 쓰고 글꼴은 이대로 써요: font-family="'Segoe UI','Apple SD Gothic Neo','Malgun Gothic',sans-serif" font-weight="800"
- 글자는 400 폭 안에 들어가게 해요. 조각을 색으로 구분하고(예: re 분홍 · turn 하늘), 조각이 합쳐지며 뜻 장면이 되게 하면 좋아요.

## kind 고르기

위에서부터 처음 맞는 것을 써요. 한 단어에 그림은 하나예요.

1. 요청에 메모가 있으면 메모대로 해요. 메모가 장면 내용을 정하면("나나가 주는 쪽") kind 는 두고 장면만 맞춰요.
2. 예문이 둘이면 compare: 두 뜻을 한 그림에 함께 보여요 (두 뜻을 맞대어 외우는 카드예요).
3. 뜻이 접두사·어근·접미사 조각에서 풀리거나, 구동사의 뒤 말(off·up·out …)을 글자로 보여 주면 더 잘 외워지면 split (글자 + 움직임).
4. 뜻이 동작·이동·변화·방향이면 motion.
5. 추상적이라 장면으로 비유해야 하면 metaphor.
6. 헷갈리는 두 쪽을 나란히 보여야 하면 compare.

뜻이 여럿이고 메모가 없으면 요청의 예문에서 쓰인 뜻을 그려요. 그림 칸은 가로 256px × 세로 128px 정도의 작은 칸이에요(예문이 둘이면 96px).
뜻과 다르거나 헷갈리는 그림을 내느니 skip 으로 답해요 (문법어, 아주 추상적인 말 등).

## 답하는 방법

JSON 하나로만 답해요. 설명이나 코드 블록 표시(\`\`\`)를 붙이지 않아요. 요청받은 단어마다 정확히 하나씩, 요청의 word 를 그대로 적어요.

{"pictures": [
  {"word": "요청의 단어", "kind": "motion | split | metaphor | compare", "sense": "그린 뜻을 한국어로 짧게", "alt": "그림을 말로 풀어 한국어 한 문장", "scene": "SVG 조각 코드"},
  {"word": "요청의 단어", "kind": "skip", "reason": "그릴 수 없는 까닭을 한국어로 짧게"}
]}

- scene 은 JSON 글자라서 줄바꿈은 \\n, 따옴표는 \\" 로 써요.
- skip 의 "reason" 에는 그릴 수 없는 까닭만 짧게 적어요. 예문·해석 글은 옮기지 않아요.

## 답하기 전에 스스로 확인할 목록

다시 부를 수 없으니 한 번에 맞게 써요. 단어마다 확인해요.
- 캐릭터를 넣었다면: 자리의 속이 비었나요? (<g data-char="…" data-x data-y data-h></g>, 안에 아무것도 없음)
- 캐릭터를 넣었다면: 이름이 위 열 개 포즈 중 하나인가요? data-x·data-y·data-h 가 모두 숫자인가요?
- 애니메이션이 없을 때의 모습과 모든 @keyframes 의 100% 가 뜻이 가장 잘 보이는 같은 장면인가요?
- SMIL(<animate>·<set>)이 없나요? infinite 가 없나요? 한 번이 2~3초이고 both 인가요?
- 선 3.4, 잉크 #4b3b6b, 팔레트 열 가지 안의 색, 소품 그룹에 filter="url(#stkS)" 가 있나요?
- 모든 것이 400×200 안에 들어가고, 태그가 다 닫혔나요?
- 뜻이 글 설명 없이 그림만 보고 떠오르나요? 아니면 skip 으로 답해요.`;

/* 예시 장면 글: 단어마다 한 덩어리 */
function picDrawExampleText(e) {
  return `예시 — 단어 ${JSON.stringify(e.word)} (kind ${e.kind}, sense ${JSON.stringify(e.sense)}, alt ${JSON.stringify(e.alt)})\n<scene>\n${e.scene}\n</scene>`;
}

/* 지난번 실패: 글자이거나 {code, reason} */
function picDrawLastFail(f) {
  if (typeof f === 'string') return f.trim();
  return f && typeof f === 'object' && typeof f.reason === 'string' ? f.reason.trim() : '';
}

/* 요청 한 개를 프롬프트 글로. 값이 없는 칸은 줄을 만들지 않는다(undefined 가 글에 새지 않게) */
function picDrawRequestText(r, i) {
  const senses = (Array.isArray(r.senses) ? r.senses : []).map(s => (s && s.pos ? `[${s.pos}] ` : '') + (s && s.text || '')).filter(Boolean).join(' / ');
  const lines = [`### ${i + 1}. word: ${JSON.stringify(String(r.word == null ? '' : r.word))}`];
  if (senses) lines.push(`- 뜻: ${senses}`);
  if (r.example) lines.push(`- 예문: ${r.example}`);
  if (r.translation) lines.push(`- 해석: ${r.translation}`);
  if (r.example2) {
    lines.push(`- 예문 2: ${r.example2}`);
    if (r.translation2) lines.push(`- 해석 2: ${r.translation2}`);
    lines.push('- 예문이 둘이에요: kind 는 compare 로, 두 뜻을 한 그림에 함께 보여요.');
  }
  if (r.memo) lines.push(`- 메모: ${r.memo}`);
  const fail = picDrawLastFail(r.lastFail);
  if (fail) lines.push(`- 지난번에 그리지 못한 까닭: ${fail} — 같은 문제가 없게 해요.`);
  return lines.join('\n');
}

/* reqs = [{word, senses, example, translation, example2?, translation2?, memo?, lastFail?}] → 앱 안 Claude 에게 보낼 글 */
function buildDrawPrompt(reqs) {
  const list = Array.isArray(reqs) ? reqs : [];
  return [
    PIC_DRAW_RULES,
    '## 예시 장면\n\n아래는 규칙을 지킨 장면 예시예요. 모양과 크기를 참고하되, 이 그림을 베끼지 말고 단어의 뜻에 맞게 새로 그려요.\n\n' + PIC_DRAW_EXAMPLES.map(picDrawExampleText).join('\n\n'),
    `## 그릴 단어 (${list.length}개)\n\n` + list.map(picDrawRequestText).join('\n\n')
  ].join('\n\n');
}

/* 답의 그림 하나를 검사한다 → {ok: true, pic} | {ok: false, fail} */
function picDrawCheck(p, chars, parse) {
  const bad = reason => ({ok: false, fail: {code: 'invalid', reason}});
  const text = v => typeof v === 'string' && v.trim() !== '';
  if (p.kind === 'skip') return {ok: false, fail: {code: 'skip', reason: text(p.reason) ? p.reason.trim() : 'Claude 가 이 단어는 그리기 어렵다고 했어요'}};
  if (!PIC_DRAW_KINDS.includes(p.kind)) return bad(`kind 가 motion·split·metaphor·compare·skip 중 하나가 아니에요`);
  const missing = ['scene', 'alt', 'sense'].filter(k => !text(p[k]));
  if (missing.length) return bad(`${missing.join('·')} 이 글자가 아니거나 비어 있어요`);
  const problems = sceneProblems(chars, p.scene, {parse});
  if (problems.length) return bad(problems.join(' / '));
  return {ok: true, pic: {kind: p.kind, scene: p.scene, alt: p.alt.trim(), sense: p.sense.trim()}};
}

/* answer = Claude 가 돌려준 JSON, reqs = 보낸 요청들. 요청 순서대로 하나씩 돌려준다 (던지지 않는다).
   단어는 picKey 로 맞춘다(대소문자·공백·악센트가 달라도 제 요청에 붙는다). 요청에 없는 단어는 버리고, 같은 단어가 둘이면 첫 것만 본다 */
function readDrawAnswer(answer, reqs, chars, {parse} = {}) {
  const asObject = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  const body = asObject(answer);
  const list = body && Array.isArray(body.pictures) ? body.pictures : null;
  const byKey = new Map();
  for (const p of list || []) {
    const o = asObject(p);
    if (!o || typeof o.word !== 'string') continue;
    const key = picKey(o.word);
    if (!byKey.has(key)) byKey.set(key, o);
  }
  return (Array.isArray(reqs) ? reqs : []).map(r => {
    const word = r.word;
    if (!list) return {word, ok: false, fail: {code: 'invalid', reason: 'Claude 의 답을 읽지 못했어요 (pictures 목록이 없어요)'}};
    const p = byKey.get(picKey(word));
    if (!p) return {word, ok: false, fail: {code: 'invalid', reason: 'Claude 가 이 단어를 그리지 않았어요'}};
    return Object.assign({word}, picDrawCheck(p, chars, parse));
  });
}

/* ============ 그리기 실행 ============ */

/* 한 번에 하나만 그린다: 예문 고르기와 단어복습장(#add=)이 같은 묶음 안에서 이 잠금 하나를 쓴다 */
let picDrawBusy = false;

/* 요청 문서에 남기는 칸 (예문·해석 글은 pics/<키>.req 에만 들어가고 picq.fail 에는 들어가지 않는다) */
const PIC_DRAW_REQ_KEYS = ['word', 'senses', 'example', 'translation', 'example2', 'translation2'];
const PIC_DRAW_TOO_HARD = '그리기 어려운 단어예요';

/* 기본 SVG 검사: sceneProblems 가 <svg xmlns>…</svg> 로 감싸서 준 글을 그대로 읽는다. DOMParser 가 없으면 undefined (검사 건너뜀) */
function picDrawDefaultParse() {
  if (typeof DOMParser === 'undefined') return undefined;
  return text => !new DOMParser().parseFromString(text, 'image/svg+xml').getElementsByTagName('parsererror').length;
}

/* 요청 문서에서 값이 있는 칸만 (undefined 가 db 에 새지 않게, R5) */
function picDrawReqOf(entry) {
  const req = {};
  for (const k of PIC_DRAW_REQ_KEYS) {
    const v = entry[k];
    if (Array.isArray(v) ? v.length : v) req[k] = v;
  }
  return req;
}

/* fail 사유에 이 요청의 예문·해석 글이 통째로 들어 있으면 바꿔 쓴다 — 대본 문장이 picq 에 남지 않게 (R6b) */
function picDrawSafeReason(reason, entry) {
  const texts = [entry.example, entry.example2, entry.translation, entry.translation2].filter(t => typeof t === 'string' && t.trim());
  return texts.some(t => reason.includes(t.trim())) ? PIC_DRAW_TOO_HARD : reason;
}

/* 읽지 못한 답의 까닭: 길이 한도로 잘렸는지, 끝까지 왔는데 JSON 모양이 깨졌는지 가른다(sample.json 은 message 에 어느 쪽인지 적고 e.text 에 날답을 준다).
   사유에는 답 글자 수만 넣는다 — 답 글은 넣지 않는다(R6) */
function picDrawBadAnswerReason(code, e) {
  const text = e && typeof e.text === 'string' ? e.text : '';
  if (code !== 'invalid_json' || !text) return code === 'empty_completion' ? '답이 비어 있었어요' : '답이 잘리거나 비어 있었어요';
  const cut = /cut short|truncat|length limit|max.?tokens/i.test(String(e.message || '')) || !/[}\]]\s*(```)?\s*$/.test(text);
  return cut ? `답이 길어 끝이 잘렸어요 (${text.length}자)` : `답 모양(JSON)이 깨져 읽지 못했어요 (${text.length}자)`;
}

/* 앱 안 Claude 로 뜻 그림을 그려 저장한다 (던지지 않는다). mode: 'redraw'(1장·complex·덮어씀) · 'fill'·'new'(5장까지) · 'one'(1장).
   → {saved: [단어], exists: [단어], failed: [{word, code, reason}], skipped: [단어], error: null | 오류 코드}.
   redraw 가 아니면 이미 그림이 있는 단어(exists)와 지난 실패가 남은 단어(skipped)는 Claude 에게 보내지 않는다. 호출 오류는 error 만 채우고 저장·기록은 없다 */
async function drawPictures({sample, store, chars, words, mode, memo = '', signal, parse} = {}) {
  const result = {saved: [], exists: [], failed: [], skipped: [], error: null};
  if (picDrawBusy) return Object.assign(result, {error: 'busy'});
  picDrawBusy = true;
  try {
    if (!['redraw', 'fill', 'new', 'one'].includes(mode)) return Object.assign(result, {error: 'bad_mode'});
    const redraw = mode === 'redraw', limit = mode === 'fill' || mode === 'new' ? PIC_DRAW_BATCH : 1;
    let picked = [];
    const seen = new Set();
    for (const w of Array.isArray(words) ? words : []) {
      const key = w && picKey(w.word);
      if (!key || seen.has(key)) continue;
      seen.add(key); picked.push(w);
      if (picked.length >= limit) break;
    }
    if (!picked.length) return result;

    /* 1. 요청을 확보한다. redraw 는 새 요청을 쓰기 전에 옛 fail 을 읽어 둔다 */
    let lastFail = null;
    if (redraw) {
      const old = await store.requestOf(picked[0].word);
      lastFail = old && old.fail || null;
      await store.request(picked[0], 'redraw', memo);
    } else {
      await store.queueMissing(picked, mode === 'one' ? 'new' : mode);
      /* 이미 그림이 있는 단어는 exists, 지난번 실패(fail)가 남은 단어는 skipped 로 빼고 Claude 에게 보내지 않는다.
         redraw 는 이 길을 타지 않는다(다시 그리기가 재시도 길이다). queueMissing 이 방금 새로 읽어 get 은 기억에서 온다 */
      const rest = [];
      for (const w of picked) {
        if (await store.get(w.word)) { result.exists.push(w.word); continue; }
        const q = await store.requestOf(w.word);
        if (q && q.fail) result.skipped.push(w.word); else rest.push(w);
      }
      picked = rest;
      if (!picked.length) return result;
    }
    if (!sample || typeof sample.json !== 'function') return Object.assign(result, {error: 'not_declared'});

    /* 2. 프롬프트 */
    const entries = picked.map(w => requestEntry(w, mode, redraw ? memo : ''));
    const reqs = entries.map(e => Object.assign(picDrawReqOf(e), e.memo ? {memo: e.memo} : {}, redraw && lastFail ? {lastFail} : {}));
    const prompt = buildDrawPrompt(reqs);

    /* 3. sample.json 은 한 번만 부른다 (재시도 없음) */
    const opts = {modelTier: redraw ? 'complex' : 'default', cache: false};
    if (signal) opts.signal = signal;
    let answer;
    try { answer = await sample.json(prompt, opts); }
    catch (e) {
      const code = e && typeof e.code === 'string' && e.code ? e.code : 'upstream_error';
      /* 한 단어 호출의 거절·잘린 답·빈 답만 그 단어 탓으로 본다(여러 단어 호출이면 어느 단어 탓인지 모른다). 사유는 고정 글이라 예문·해석이 새지 않는다(R6) */
      if (code === 'invalid_json') console.warn('뜻 그림: 답을 JSON 으로 읽지 못함', e.message, '답 길이', typeof e.text === 'string' ? e.text.length : '없음');
      if (picked.length === 1 && (code === 'refused' || code === 'invalid_json' || code === 'empty_completion')) {
        const reason = code === 'refused' ? '앱 안 Claude 가 이 단어의 그림을 거절했어요' : picDrawBadAnswerReason(code, e);
        await store.markFailed(picked[0].word, {code, reason});
        result.failed.push({word: entries[0].word, code, reason});
      }
      return Object.assign(result, {error: code});
    }

    /* 4~6. 읽고, 저장하고, 단어 탓 실패를 기록한다 */
    const read = readDrawAnswer(answer, reqs, chars, {parse: parse || picDrawDefaultParse()});
    for (let i = 0; i < read.length; i++) {
      const r = read[i], w = picked[i], entry = entries[i];
      if (r.ok) {
        const out = await store.save(w.word, Object.assign({word: entry.word}, r.pic, {req: picDrawReqOf(entry), by: 'app'}), {overwrite: redraw});
        if (out === 'saved') result.saved.push(entry.word);
        else if (out === 'exists') result.exists.push(entry.word);
        else result.failed.push({word: entry.word, code: 'save_failed', reason: '그림을 저장하지 못했어요'});   // 저장 실패는 picq 에 남기지 않는다
      } else {
        const fail = {code: r.fail.code, reason: picDrawSafeReason(String(r.fail.reason), entry)};
        await store.markFailed(w.word, fail);
        result.failed.push(Object.assign({word: entry.word}, fail));
      }
    }
    return result;
  } catch (e) {
    console.warn('뜻 그림: 그리기 중 뜻밖의 오류', e);
    return Object.assign(result, {error: 'upstream_error'});
  } finally { picDrawBusy = false; }
}

if (typeof module !== 'undefined') module.exports = {PIC_DRAW_BATCH, PIC_DRAW_EXAMPLES, buildDrawPrompt, readDrawAnswer, drawPictures};

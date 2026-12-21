/* ============ 뜻 그림 · 그림 칸에 보이기 (브라우저 전용) ============
   renderPicture 가 그림 문서(pics/<단어키>) 하나를 칸(box)에 그린다. 단어복습장 카드 뒷면과 예문 고르기가 같이 쓴다.
   pics_core.js·pics_store.js 와 한 묶음(같은 스코프)이다 — build_app.js 가 chars.json 과 함께 이어 붙여 앱 본문 script 안에 넣고,
   이 파일 끝에서 window.VocaPics 로 내보낸다. (PIC_CHARS 는 그 묶음 맨 앞에서 정해진다.)
   - 불러올 때 document 를 건드리지 않는다(빌드 시험이 document = {} 로 묶음을 돌린다). 스타일·요소는 renderPicture 안에서만 만든다.
   - 장면 SVG 는 꼭 <img>(Blob URL) 로 보인다. composeScene 이 끼우는 `*{animation…!important}` 는 <img> 안(자기만의 문서)에서만 안전하다 —
     페이지 안에 SVG 를 그대로 넣으면 이 규칙이 앱·예문 고르기의 모든 요소에 걸린다.
   - 이 파일에는 `})();` 만 있는 줄을 두지 않는다 (묶음 끝을 찾는 표시와 겹치지 않게). */

/* ↻ 아이콘 (캐릭터_시안/tools/card_template.html 의 ICON_REPLAY) */
const PIC_ICON_REPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></svg>';

/* 색은 글자 값으로 쓴다 — 예문 고르기는 앱의 CSS 변수 밖에 있다. 잉크 #4b3b6b · 크림 #fffdf7 · 포커스 분홍 #ee9dbf.
   ↻ 버튼: 누르는 자리 44px 안에 보이는 34px 네모(앱 제목줄 버튼과 같은 말투). 칸의 높이는 부르는 쪽이 정한다(pictureHeight) */
const PIC_CSS = [
  '.pic-box{position:relative;display:flex;flex:none;justify-content:center}',
  '.pic-box[hidden]{display:none}',                                                      // display 를 정한 규칙이 hidden 을 이기지 않게
  '.pic-img{display:block;height:100%;width:auto;max-width:100%;object-fit:contain}',
  '.pic-replay{position:absolute;top:0;right:0;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer}',
  '.pic-replay-face{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:34px;height:34px;margin:5px;' +
    'border:2px solid #4b3b6b;border-radius:10px;background:#fffdf7;box-shadow:2px 2px 0 rgba(75,59,107,.15)}',
  '.pic-replay svg{display:block;width:18px;height:18px;fill:none;stroke:#4b3b6b;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
  '.pic-replay:active .pic-replay-face{transform:translate(2px,2px);box-shadow:none}',
  '.pic-replay:focus-visible{outline:none}',
  '.pic-replay:focus-visible .pic-replay-face{outline:3px solid #ee9dbf;outline-offset:2px}'
].join('\n');

const picUrls = new WeakMap();                                // 칸 → 그 칸에 만든 Blob URL (다시 그릴 때 거둔다)
function picDropUrl(box) { const u = picUrls.get(box); if (u) { URL.revokeObjectURL(u); picUrls.delete(box); } }
function picStyle() {
  if (document.getElementById('vocaPicsStyle')) return;
  const el = document.createElement('style');
  el.id = 'vocaPicsStyle'; el.textContent = PIC_CSS;
  (document.head || document.documentElement).appendChild(el);
}

/* 정지 그림(asset) 문서면 renderPicture 가 불러올 주소, 아니면 '' (scene 이 있으면 장면을 그리므로 '').
   단어 카드가 앞면을 보이는 동안 같은 주소를 미리 받아 둘 때도 쓴다 */
function picAssetUrl(pic) {
  if (!pic || (typeof pic.scene === 'string' && pic.scene.trim())) return '';
  const asset = typeof pic.asset === 'string' ? pic.asset.trim() : '';
  return asset ? '/_blob/' + encodeURIComponent(asset) : '';
}

/* 칸(box)에 그림 문서 pic 을 그린다. opts.times: 3 = 뒷면이 열릴 때 · 1 = 다시 보기 · 0 = 움직임 없이 멈춘 장면 (빼면 0 — 동작 줄이기를 어기느니 멈춘 그림이 낫다).
   - scene 이 있으면 composeScene 으로 SVG 글을 만들어 Blob URL <img> 로 보인다 (blob: 이미지를 막는 곳이면 data: 로 한 번만 다시). 없고 asset 이 있으면 "/_blob/<자산 id>" <img>.
   - 그릴 것이 있으면 칸을 바로 연다(box.hidden = false) — 칸 높이는 부르는 쪽이 정해 두므로, 이미지가 늦게 떠도 아래 글·버튼이 밀리지 않는다.
     그릴 것이 없거나(null·scene·asset 없음, 모르는 캐릭터가 든 장면 = composeScene 이 '') 끝내 못 불러오면(data: 로 다시 해도) box.hidden = true — 카드는 그림 없이 그대로 간다.
   - 움직이는 그림(hasMotion)이면 오른쪽 위에 ↻ 버튼: 눌러도 카드가 넘어가지 않고(stopPropagation) 1번 다시 움직인다. 마우스·터치로 누른 뒤에는 포커스를 놓아(blur) Enter·Space 가 앱의 카드 넘기기를 하게 한다.
   그렸으면 {replay()}, 그릴 것이 없으면 null. */
function renderPicture(box, pic, opts) {
  picStyle();
  picDropUrl(box);
  for (const el of Array.from(box.children)) if (el.classList.contains('pic-img') || el.classList.contains('pic-replay')) el.remove();   // 앞서 그린 것만 치운다
  const scene = pic && typeof pic.scene === 'string' && pic.scene.trim() ? pic.scene : '';
  const assetSrc = scene ? '' : picAssetUrl(pic);
  const times = opts && opts.times > 0 ? opts.times : 0;
  const first = scene ? composeScene(PIC_CHARS, scene, times) : '';   // '' = 모르는 캐릭터가 든 장면 → scene 이 없는 것과 같이 그릴 수 없는 문서
  box.classList.add('pic-box');                               // 숨기는 길에서도 먼저 붙인다 — .pic-box[hidden]{display:none} 이 늘 먹게
  if (!first && !assetSrc) { box.hidden = true; return null; }

  const img = document.createElement('img');
  img.className = 'pic-img';
  img.alt = pic.alt == null ? '' : String(pic.alt);
  box.appendChild(img);
  box.hidden = false;                                         // 칸은 바로 연다 (이미지 load 를 기다리면 그만큼 늦게 열려 카드 글이 밀린다)
  const live = () => img.parentNode === box;                  // 칸을 다른 그림으로 다시 그렸다면 이 그림의 늦은 소식(error)은 무시한다
  let svg = '', viaData = false;
  img.addEventListener('error', () => {
    if (!live()) return;
    if (scene && !viaData) { viaData = true; picDropUrl(box); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
    else box.hidden = true;
  });

  function draw(n, composed) {                                // 장면을 새로 그린다 (새 SVG 문서 = 움직임이 처음부터). composed = 이미 만들어 둔 SVG 글(처음 그릴 때)
    if (!live()) return;
    picDropUrl(box);
    svg = composed || composeScene(PIC_CHARS, scene, n);
    if (viaData) { img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return; }
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    picUrls.set(box, url);
    img.src = url;
  }

  if (!scene) {
    img.src = assetSrc;
    return {replay() {}};                                     // 정지 그림은 다시 볼 것이 없다
  }
  if (hasMotion(pic)) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pic-replay'; btn.setAttribute('aria-label', '그림 다시 보기');
    btn.innerHTML = '<span class="pic-replay-face">' + PIC_ICON_REPLAY + '</span>';
    btn.addEventListener('click', e => { e.stopPropagation(); draw(1); if (e.detail) btn.blur(); });   // 마우스·터치로 눌렀으면(detail ≥ 1) 포커스를 놓는다 — 아니면 그 뒤 Enter·Space 가 ↻ 로 가서 카드가 안 넘어간다. 키보드로 눌렀으면(detail 0) 그대로
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });   // 키보드로 눌러도 앱의 Enter·Space = 카드 넘기기로 새지 않게
    box.appendChild(btn);
  }
  draw(times, first);
  return {replay: () => draw(1)};
}

window.VocaPics = {PIC_THEME, picKey, pictureHeight, statusOf, makePicStore, renderPicture, composeScene, assetUrl: picAssetUrl, chars: PIC_CHARS, drawPictures, sceneProblems, PIC_DRAW_BATCH};

/**
 * 피드백 모드 — 화면 오버레이. 프레임워크 없이 순수 DOM 이라 React/Vue/정적 페이지 어디서나 쓴다.
 * 개발 서버에서만 불러온다(진입점의 import.meta.env.DEV 가드). 켜면:
 *   - 아무 요소나 클릭 → 그 요소를 가리킨 채 메모를 적어 보낸다 (앱의 클릭 동작은 막힘)
 *   - 요소에 글자가 있으면 바로 고쳐 보낼 수 있다 ("원문" → "수정문"). 화면에도 바로 반영돼 미리 볼 수 있다
 *   - Esc 로 끈다
 *   - 보낸 뒤에도 "보낸 목록"에서 처리 전 항목을 다시 보고 고치거나 지울 수 있다 (저장 직후 알림의 "보기·수정" 으로도 열림)
 * 보낸 내용은 서버(vite-plugin.js / standalone.mjs)가 .claude/feedback.md 에 쌓고, Claude 가 다음 세션에서 읽어 처리한다.
 *
 * 모양은 디자인 토큰(CSS 변수 --fbm-*, tokens/TOKENS.md)으로 정한다 — 기본값 위에 앱 CSS 의 :root 가, 그 위에 tokens 옵션이 덮는다.
 *
 *   mountFeedbackMode({
 *     app: '앱 이름',                 // 기록의 "화면" 줄에 찍힘 (기본 document.title)
 *     endpoint: '/__feedback',        // 서버 주소 (독립 서버면 'http://localhost:5199/__feedback')
 *     locale: 'ko' | 'en',            // 화면 글자 (기본 ko)
 *     messages: { send: '전송' },     // 글자 일부 덮어쓰기 (src/messages/ko.js 의 키)
 *     tokens: { 'color-accent': '#0a84ff' },   // 디자인 토큰 덮어쓰기 (이름에서 --fbm- 뺀 것)
 *     position: 'bottom-right' | 'bottom-left', // 도크(버튼) 위치
 *     designRecommend: true,          // false 면 "디자인 추천 받기" 체크칸을 뺀다 (ui-ux-pro-max 스킬이 없는 프로젝트)
 *   })  →  { destroy() }
 */
import defaultTokens from './tokens.js';
import ko from './messages/ko.js';
import en from './messages/en.js';

const LOCALES = { ko, en };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function mountFeedbackMode({
  app = document.title, endpoint = '/__feedback', locale = 'ko', messages = {}, tokens = {}, position = 'bottom-right', designRecommend = true,
} = {}) {
  if (document.getElementById('fbm-root')) return { destroy() {} };
  const M = { ...(LOCALES[locale] ?? ko), ...messages };
  const t = (key, vars = {}) => String(M[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

  const root = document.createElement('div');
  root.id = 'fbm-root';
  if (position === 'bottom-left') root.classList.add('fbm-left');
  for (const [k, v] of Object.entries(tokens)) root.style.setProperty(`--fbm-${k}`, v);

  const defaults = Object.entries(defaultTokens).map(([k, v]) => `--fbm-${k}:${v}`).join(';');
  root.innerHTML = `
    <style>
      /* 기본 토큰: :where() 라 특이도 0 — 앱 CSS 의 :root{--fbm-…} 가 순서와 상관없이 이긴다 */
      :where(:root){${defaults}}
      #fbm-root{position:fixed;inset:0;pointer-events:none;z-index:var(--fbm-layer-root);font:var(--fbm-font-size)/1.5 var(--fbm-font-sans);color:var(--fbm-color-ink)}
      #fbm-root *{box-sizing:border-box}
      .fbm-dock{position:fixed;z-index:1;right:var(--fbm-size-edge);bottom:var(--fbm-size-edge);display:flex;align-items:center;gap:var(--fbm-size-gap);pointer-events:none}
      #fbm-root.fbm-left .fbm-dock{right:auto;left:var(--fbm-size-edge);flex-direction:row-reverse}
      .fbm-listbtn{pointer-events:auto;min-height:var(--fbm-size-touch);padding:8px 14px;border:1.5px solid var(--fbm-color-border);border-radius:var(--fbm-radius-pill);background:var(--fbm-color-surface);color:var(--fbm-color-ink);font:inherit;font-weight:700;cursor:pointer;box-shadow:var(--fbm-shadow-dock)}
      .fbm-listbtn[aria-expanded=true]{border-color:var(--fbm-color-accent);color:var(--fbm-color-accent-ink)}
      .fbm-toggle{pointer-events:auto;display:flex;align-items:center;gap:6px;min-height:var(--fbm-size-touch);padding:8px 14px;border:0;border-radius:var(--fbm-radius-pill);background:var(--fbm-color-ink);color:var(--fbm-color-on-ink);font:inherit;font-weight:700;cursor:pointer;box-shadow:var(--fbm-shadow-dock-strong)}
      .fbm-toggle.on{background:var(--fbm-color-danger)}
      .fbm-toggle .fbm-badge{min-width:18px;height:18px;padding:0 5px;border-radius:var(--fbm-radius-pill);background:var(--fbm-color-accent);color:var(--fbm-color-on-accent);font-size:var(--fbm-font-size-xs);line-height:18px;text-align:center}
      .fbm-hl{position:fixed;pointer-events:none;border:2px solid var(--fbm-color-danger);background:var(--fbm-color-danger-tint);border-radius:var(--fbm-radius-highlight);display:none}
      .fbm-panel{position:fixed;z-index:2;max-height:calc(100vh - 2 * var(--fbm-size-edge));overflow-y:auto;pointer-events:auto;width:var(--fbm-size-panel-width);max-width:calc(100vw - 2 * var(--fbm-size-edge));background:var(--fbm-color-surface);border:1px solid var(--fbm-color-border);border-radius:var(--fbm-radius-panel);box-shadow:var(--fbm-shadow-panel);padding:12px;display:none}
      .fbm-panel.open{display:block}
      .fbm-panel h3{margin:0 0 6px;font-size:var(--fbm-font-size);font-weight:800}
      .fbm-panel .fbm-el{font:var(--fbm-font-size-sm)/1.4 var(--fbm-font-mono);color:var(--fbm-color-ink-soft);word-break:break-all;margin-bottom:8px}
      .fbm-panel label,.fbm-list label{display:block;font-size:var(--fbm-font-size-sm);font-weight:700;color:var(--fbm-color-ink-soft);margin:8px 0 4px}
      .fbm-panel textarea,.fbm-panel input,.fbm-list textarea,.fbm-list input{width:100%;font:inherit;color:var(--fbm-color-ink);background:var(--fbm-color-surface);padding:8px 10px;border:1.5px solid var(--fbm-color-border-field);border-radius:var(--fbm-radius-control);resize:vertical}
      .fbm-panel textarea,.fbm-list textarea{min-height:70px}
      .fbm-panel label.fbm-check,.fbm-list label.fbm-check{display:flex;align-items:center;gap:6px;color:var(--fbm-color-ink);font-weight:600;cursor:pointer;white-space:nowrap;margin-bottom:0}
      .fbm-panel .fbm-hint{margin:2px 0 0 22px;font-size:var(--fbm-font-size-sm);color:var(--fbm-color-ink-soft)}
      .fbm-panel input[type=checkbox],.fbm-list input[type=checkbox]{width:16px;height:16px;margin:0;padding:0;accent-color:var(--fbm-color-accent)}
      .fbm-row{display:flex;gap:6px;justify-content:flex-end;margin-top:10px}
      .fbm-btn{min-height:var(--fbm-size-control);padding:6px 12px;border:0;border-radius:var(--fbm-radius-control);font:inherit;font-weight:700;cursor:pointer;background:var(--fbm-color-surface-alt);color:var(--fbm-color-ink)}
      .fbm-btn.primary{background:var(--fbm-color-accent);color:var(--fbm-color-on-accent)}
      .fbm-list{position:fixed;z-index:2;right:var(--fbm-size-edge);width:var(--fbm-size-list-width);max-width:calc(100vw - 2 * var(--fbm-size-edge));overflow-y:auto;pointer-events:auto;background:var(--fbm-color-surface);border:1px solid var(--fbm-color-border);border-radius:var(--fbm-radius-panel);box-shadow:var(--fbm-shadow-panel);padding:12px;display:none}
      #fbm-root.fbm-left .fbm-list{right:auto;left:var(--fbm-size-edge)}
      .fbm-list.open{display:block}
      .fbm-list-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}
      .fbm-list-head h3{margin:0;font-size:var(--fbm-font-size);font-weight:800;flex:1}
      .fbm-list-head .fbm-sub{font-weight:600;color:var(--fbm-color-ink-soft);font-size:var(--fbm-font-size-sm)}
      .fbm-item{border:1px solid var(--fbm-color-border);border-radius:var(--fbm-radius-item);padding:10px;margin-bottom:8px;background:var(--fbm-color-surface)}
      .fbm-item.editing{border-color:var(--fbm-color-accent);box-shadow:0 0 0 2px var(--fbm-color-accent-ring)}
      .fbm-item.done{background:var(--fbm-color-surface-done);color:var(--fbm-color-ink-soft)}
      .fbm-item-top{display:flex;justify-content:space-between;gap:8px;font-size:var(--fbm-font-size-xs);color:var(--fbm-color-ink-soft)}
      .fbm-item-top .fbm-route{font:var(--fbm-font-size-xs)/1.4 var(--fbm-font-mono);word-break:break-all}
      .fbm-item-top .fbm-when{white-space:nowrap}
      .fbm-item-el{margin:4px 0 0;font:var(--fbm-font-size-sm)/1.4 var(--fbm-font-mono);color:var(--fbm-color-ink-soft);word-break:break-all}
      .fbm-item p{margin:4px 0 0;word-break:break-word}
      .fbm-item .fbm-chip{display:inline-block;margin-top:6px;padding:1px 8px;border-radius:var(--fbm-radius-pill);background:var(--fbm-color-accent-tint);color:var(--fbm-color-accent-ink);font-size:var(--fbm-font-size-xs);font-weight:700}
      .fbm-item .fbm-result{font-size:var(--fbm-font-size-sm)}
      .fbm-btn.danger{color:var(--fbm-color-danger-ink)}
      .fbm-btn.danger.armed{background:var(--fbm-color-danger);color:var(--fbm-color-on-ink)}
      .fbm-btn.sm{min-height:var(--fbm-size-control-sm);padding:4px 10px;font-size:var(--fbm-font-size-sm)}
      .fbm-empty{margin:8px 0;color:var(--fbm-color-ink-soft)}
      .fbm-toast{position:fixed;left:50%;bottom:calc(var(--fbm-size-edge) + var(--fbm-size-touch) + var(--fbm-size-gap) + 8px);transform:translateX(-50%);pointer-events:none;padding:8px 14px;border-radius:var(--fbm-radius-pill);background:var(--fbm-color-ink);color:var(--fbm-color-on-ink);font-weight:700;opacity:0;transition:opacity var(--fbm-motion-fade)}
      .fbm-toast.show{opacity:1}
      .fbm-toast .fbm-act{margin-left:10px;padding:2px 10px;border:0;border-radius:var(--fbm-radius-pill);background:var(--fbm-color-surface);color:var(--fbm-color-ink);font:inherit;font-weight:800;cursor:pointer}
    </style>
    <div class="fbm-hl"></div>
    <div class="fbm-panel" role="dialog" aria-label="${esc(t('panelAria'))}">
      <h3>${esc(t('panelTitle'))}</h3>
      <div class="fbm-el"></div>
      <label for="fbm-text">${esc(t('labelText'))} <span style="font-weight:400">${esc(t('labelTextHint'))}</span></label>
      <input id="fbm-text" type="text" autocomplete="off" />
      <label for="fbm-note">${esc(t('labelNote'))}</label>
      <textarea id="fbm-note" placeholder="${esc(t('notePlaceholder'))}"></textarea>
      ${designRecommend ? `<label class="fbm-check"><input id="fbm-design" type="checkbox" /> ${esc(t('design'))}</label>
      <div class="fbm-hint">${esc(t('designHint'))}</div>` : ''}
      <div class="fbm-row"><button type="button" class="fbm-btn" data-act="cancel">${esc(t('cancel'))}</button><button type="button" class="fbm-btn primary" data-act="send">${esc(t('send'))}</button></div>
    </div>
    <div class="fbm-list" role="dialog" aria-label="${esc(t('listAria'))}"></div>
    <div class="fbm-dock">
      <button type="button" class="fbm-listbtn" aria-expanded="false">${esc(t('listButton'))}</button>
      <button type="button" class="fbm-toggle" aria-pressed="false">${esc(t('toggleOff'))} <span class="fbm-badge" hidden>0</span></button>
    </div>
    <div class="fbm-toast" role="status"></div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const dock = $('.fbm-dock'), listBtn = $('.fbm-listbtn'), listPanel = $('.fbm-list');
  const toggle = $('.fbm-toggle'), hl = $('.fbm-hl'), panel = $('.fbm-panel'), elInfo = $('.fbm-el');
  const textIn = $('#fbm-text'), noteIn = $('#fbm-note'), designIn = $('#fbm-design'), badge = $('.fbm-badge'), toast = $('.fbm-toast');
  let on = false, target = null, textNode = null;
  const tokenPx = (name, fallback) => { const v = parseFloat(getComputedStyle(root).getPropertyValue(`--fbm-${name}`)); return Number.isNaN(v) ? fallback : v; };

  const isOurs = (el) => root.contains(el);
  function pick(e) { return isOurs(e.target) ? null : e.target; }
  function outline(el) {
    if (!el) { hl.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    Object.assign(hl.style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  }
  function ownText(el) { // 자식 요소가 아닌, 이 요소가 직접 가진 글자(버튼 라벨 등)
    const n = [...el.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim());
    return n ?? null;
  }
  function describe(el) {
    const seg = (n) => {
      let s = n.tagName.toLowerCase();
      if (n.id) return `${s}#${n.id}`;
      const cls = [...n.classList].filter((c) => !c.startsWith('fbm')).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      const sib = n.parentElement ? [...n.parentElement.children].filter((c) => c.tagName === n.tagName) : [];
      if (sib.length > 1) s += `:nth-of-type(${sib.indexOf(n) + 1})`;
      return s;
    };
    const parts = [];
    for (let n = el, i = 0; n && n !== document.body && i < 6; n = n.parentElement, i++) { parts.unshift(seg(n)); if (n.tagName === 'MAIN') break; }
    return { element: seg(el), path: parts.join(' > ') };
  }

  function onMove(e) { if (on && !panel.classList.contains('open')) outline(pick(e)); }
  function onClick(e) {
    if (!on) return;
    const el = pick(e);
    if (!el) return; // 오버레이 자체 클릭은 통과
    e.preventDefault(); e.stopPropagation();
    target = el; textNode = ownText(el);
    outline(el);
    const d = describe(el);
    elInfo.textContent = `${d.element}  ·  ${d.path}`;
    textIn.value = textNode ? textNode.textContent.trim() : '';
    textIn.disabled = !textNode;
    noteIn.value = ''; if (designIn) designIn.checked = false;
    const r = el.getBoundingClientRect();
    closeList();
    panel.classList.add('open'); // 먼저 열어서 실제 크기를 잰 뒤 자리를 정한다 (높이를 짐작하면 칸이 늘 때 화면 밖으로 밀린다)
    placePanel(r);
    (textNode ? textIn : noteIn).focus();
  }
  /**
   * 패널 자리: 요소 아래 → 요소 위 → 화면 안에 맞춤 순으로 고른다. 패널이 도크(버튼 줄)와 가로로 겹치면
   * 세로로 그 버튼 위까지만 쓴다 (버튼이 패널의 보내기 버튼을 가리지 않게).
   */
  function placePanel(r) {
    const E = tokenPx('size-edge', 16), vw = window.innerWidth, vh = window.innerHeight;
    const ph = panel.offsetHeight, pw = panel.offsetWidth, tg = dock.getBoundingClientRect();
    const left = Math.min(vw - pw - E, Math.max(E, r.left));
    const overlapsDock = left + pw > tg.left - 8 && left < tg.right + 8;
    const floor = overlapsDock ? tg.top - 8 : vh - E; // 이 가로 구간에서 패널이 쓸 수 있는 맨 아래
    const fits = (top) => top >= E && top + ph <= floor;
    let top = r.bottom + 8;
    if (!fits(top)) top = r.top - ph - 8;
    if (!fits(top)) top = Math.max(E, Math.min(r.bottom + 8, floor - ph));
    Object.assign(panel.style, { top: `${top}px`, left: `${Math.max(E, left)}px` });
  }
  function closePanel() { panel.classList.remove('open'); outline(null); target = null; textNode = null; }
  function setOn(v) {
    on = v; toggle.classList.toggle('on', on); toggle.setAttribute('aria-pressed', String(on));
    toggle.childNodes[0].textContent = `${on ? t('toggleOn') : t('toggleOff')} `;
    document.documentElement.style.cursor = on ? 'crosshair' : '';
    if (!on) closePanel();
  }
  async function send() {
    if (!target) return;
    const d = describe(target);
    const original = textNode ? textNode.textContent.trim() : '';
    const edited = textNode ? textIn.value.trim() : '';
    const changed = textNode && edited && edited !== original;
    const note = noteIn.value.trim();
    const design = !!designIn?.checked; // Claude 가 ui-ux-pro-max 스킬로 후보를 먼저 제안하도록 표시
    if (!changed && !note && !design) { noteIn.focus(); return; }
    const body = { app, route: location.pathname + location.search, element: d.element, path: d.path, text: original, note, viewport: `${window.innerWidth}×${window.innerHeight}` };
    if (changed) body.newText = edited;
    if (design) body.design = true;
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || t('errSaveFail'));
      if (changed) textNode.textContent = textNode.textContent.replace(original, edited); // 미리보기(새로고침하면 원래대로)
      say(t('toastSaved', { file: j.file }), { label: t('toastView'), fn: () => openList(j.key) }); refreshBadge(); closePanel(); if (listPanel.classList.contains('open')) loadList();
    } catch (e) { say(t('toastSendFail', { error: e.message })); }
  }
  function say(msg, action) {
    toast.textContent = msg; toast.style.pointerEvents = 'none';
    if (action) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fbm-act'; b.textContent = action.label;
      b.addEventListener('click', () => { toast.classList.remove('show'); toast.style.pointerEvents = 'none'; action.fn(); });
      toast.append(b); toast.style.pointerEvents = 'auto';
    }
    toast.classList.add('show'); clearTimeout(say.t);
    say.t = setTimeout(() => { toast.classList.remove('show'); toast.style.pointerEvents = 'none'; }, action ? 7000 : 2200);
  }

  // ---- 보낸 목록: 처리 전 항목을 다시 보고 고치거나 지운다 (처리된 항목은 읽기만) ----
  let entries = [], editingKey = null, showDone = false, armedKey = null;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (label, cls, fn) => { const b = mk('button', `fbm-btn sm ${cls || ''}`, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  async function loadList() {
    try { const j = await (await fetch(`${endpoint}${endpoint.includes('?') ? '&' : '?'}list=1`)).json(); entries = j.entries ?? []; renderList(); } catch { say(t('toastLoadFail')); }
  }
  function placeList() {
    const d = dock.getBoundingClientRect();
    listPanel.style.bottom = `${window.innerHeight - d.top + 8}px`;
    listPanel.style.maxHeight = `${Math.max(160, d.top - 24)}px`;
  }
  function openList(key) {
    closePanel(); editingKey = key ?? null; armedKey = null;
    listPanel.classList.add('open'); listBtn.setAttribute('aria-expanded', 'true'); placeList(); loadList();
  }
  function closeList() { listPanel.classList.remove('open'); listBtn.setAttribute('aria-expanded', 'false'); editingKey = null; armedKey = null; }
  function renderList() {
    const open = entries.filter((e) => !e.done), done = entries.filter((e) => e.done);
    listPanel.replaceChildren();
    const head = mk('div', 'fbm-list-head');
    const h = mk('h3', null, `${t('listTitle')} `); h.append(mk('span', 'fbm-sub', t('listOpenCount', { n: open.length })));
    head.append(h, btn(t('close'), '', closeList));
    listPanel.append(head);
    if (!open.length) listPanel.append(mk('p', 'fbm-empty', t('empty')));
    open.forEach((e) => listPanel.append(itemView(e)));
    if (done.length) {
      listPanel.append(btn(showDone ? t('hideDone', { n: done.length }) : t('showDone', { n: done.length }), '', () => { showDone = !showDone; renderList(); }));
      if (showDone) { const wrap = mk('div'); wrap.style.marginTop = '8px'; done.forEach((e) => wrap.append(itemView(e))); listPanel.append(wrap); }
    }
    placeList();
    const ed = listPanel.querySelector('.fbm-item.editing');
    if (ed) { ed.scrollIntoView({ block: 'nearest' }); ed.querySelector('input,textarea')?.focus(); }
  }
  function itemView(e) {
    const box = mk('div', `fbm-item${e.done ? ' done' : ''}${editingKey === e.key ? ' editing' : ''}`);
    box.dataset.key = e.key;
    const top = mk('div', 'fbm-item-top'); top.append(mk('span', 'fbm-route', e.route || '/'), mk('span', 'fbm-when', e.when));
    box.append(top, mk('div', 'fbm-item-el', e.element ?? ''));
    if (editingKey === e.key && !e.done) return editView(e, box);
    if (e.newText != null) box.append(mk('p', null, t('textChange', { from: e.text, to: e.newText })));
    if (e.note) box.append(mk('p', null, e.note));
    if (e.design) box.append(mk('span', 'fbm-chip', t('designChip')));
    if (e.done) { box.append(mk('p', 'fbm-result', e.result)); return box; }
    const row = mk('div', 'fbm-row');
    const del = btn(t('remove'), 'danger', async () => {
      if (armedKey !== e.key) {
        armedKey = e.key; del.textContent = t('removeConfirm'); del.classList.add('armed'); // 두 번 눌러야 지워진다 (실수 방지)
        setTimeout(() => { if (armedKey === e.key) { armedKey = null; del.textContent = t('remove'); del.classList.remove('armed'); } }, 3000);
        return;
      }
      await mutate('DELETE', { key: e.key }, t('toastRemoved'));
    });
    row.append(del, btn(t('edit'), 'primary', () => { editingKey = e.key; armedKey = null; renderList(); }));
    box.append(row);
    return box;
  }
  function editView(e, box) {
    let tIn = null;
    if (e.newText != null) {
      const l = mk('label', null, t('editedLabel', { text: e.text }));
      tIn = mk('input'); tIn.type = 'text'; tIn.value = e.newText; tIn.autocomplete = 'off';
      box.append(l, tIn);
    }
    const nl = mk('label', null, t('labelNote')), nIn = mk('textarea'); nIn.value = e.note ?? '';
    let dIn = null, dl = null;
    if (designRecommend) { dl = mk('label', 'fbm-check'); dIn = mk('input'); dIn.type = 'checkbox'; dIn.checked = e.design; dl.append(dIn, ` ${t('design')}`); }
    const row = mk('div', 'fbm-row');
    const save = async () => {
      const body = { key: e.key, note: nIn.value };
      if (dIn) body.design = dIn.checked;
      if (tIn) body.newText = tIn.value;
      await mutate('PUT', body, t('toastUpdated'));
    };
    row.append(btn(t('cancel'), '', () => { editingKey = null; renderList(); }), btn(t('save'), 'primary', save));
    box.append(nl, nIn);
    if (dl) box.append(dl);
    box.append(row);
    nIn.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); save(); } });
    return box;
  }
  async function mutate(method, body, okMsg) {
    try {
      const r = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || t('errFail'));
      editingKey = null; armedKey = null; say(okMsg); refreshBadge(); loadList();
    } catch (err) { say(t('toastFail', { error: err.message })); }
  }
  async function refreshBadge() {
    try { const j = await (await fetch(endpoint)).json(); badge.textContent = j.open; badge.hidden = !j.open; } catch { /* 서버 없음 */ }
  }

  const onToggle = () => setOn(!on);
  const onListBtn = () => (listPanel.classList.contains('open') ? closeList() : openList());
  const onResize = () => { if (listPanel.classList.contains('open')) placeList(); };
  const onPanelClick = (e) => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'send') send(); else if (a === 'cancel') closePanel(); };
  const onPanelKey = (e) => { if (e.key === 'Enter' && e.target === textIn) { e.preventDefault(); send(); } };
  const onKey = (e) => { if (e.key === 'Escape' && (on || listPanel.classList.contains('open'))) { if (panel.classList.contains('open')) closePanel(); else if (listPanel.classList.contains('open')) closeList(); else setOn(false); } };
  const onScroll = () => { if (target) outline(target); };
  toggle.addEventListener('click', onToggle);
  listBtn.addEventListener('click', onListBtn);
  window.addEventListener('resize', onResize);
  panel.addEventListener('click', onPanelClick);
  panel.addEventListener('keydown', onPanelKey);
  document.addEventListener('mousemove', onMove, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('scroll', onScroll, true);
  refreshBadge();

  return {
    destroy() {
      setOn(false); closeList();
      window.removeEventListener('resize', onResize); window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('mousemove', onMove, true); document.removeEventListener('click', onClick, true); document.removeEventListener('keydown', onKey, true);
      root.remove();
    },
  };
}

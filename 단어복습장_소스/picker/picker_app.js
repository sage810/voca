/* ============ 예문 고르기 — 단어복습장 안의 PC 작업 화면 ============
   단어복습장이 넓은 화면의 + 메뉴에서 이 파일을 불러와 VocaPicker.open(host) 를 부른다.
   host = {Store, parseAnkiExport, use(name) -> Promise<namespace|null>, onClose() -> Promise} */
const VocaPicker = (() => {
  let root = null, host = null;

  function ensureStyle(){
    if (document.getElementById('pickerStyle')) return;
    const s = document.createElement('style');
    s.id = 'pickerStyle';
    s.textContent = PICKER_CSS;
    document.head.appendChild(s);
  }

  function open(h){
    host = h;
    ensureStyle();
    if (!root){
      root = document.createElement('div');
      root.id = 'picker';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-label', '예문 고르기');
      document.body.appendChild(root);
    }
    root.innerHTML = `<header class="bar"><h1>예문 고르기</h1><span class="spacer"></span><button class="btn" id="pkClose">단어복습장으로</button></header>`;
    root.hidden = false;
    document.documentElement.classList.add('picker-open');
    root.querySelector('#pkClose').onclick = close;
  }

  async function close(){
    if (!root) return;
    root.hidden = true;
    document.documentElement.classList.remove('picker-open');
    if (host && host.onClose) await host.onClose();
  }

  return {open, close};
})();
window.VocaPicker = VocaPicker;

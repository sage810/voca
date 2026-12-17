/* 브라우저 확인 도우미 — 의존성 없음 (Node 24 에 든 WebSocket·fetch 로 DevTools 프로토콜을 직접 쓴다)
   단어복습장·예문 고르기 브라우저 확인(pics/test/*.e2e.mjs)과 장면 확인 도구가 같이 쓴다.
   - serve(map, port): 작은 정적 서버. map = {'/주소': 파일 경로 | 상태 번호(404·204 …) | {file 또는 body, status?, headers?}}.
     map 에 없는 주소는 404. port 를 빼거나 0 이면 빈 포트를 쓴다. 돌려주는 것: {port, origin, close()}
   - openPage({url, width, height, initScripts, reducedMotion}): 헤드리스 Edge(없으면 Chrome)를 따로 만든 임시 프로필로 띄워 url 을 연다.
     initScripts = 페이지 스크립트보다 먼저 도는 스크립트 글들(가짜 window.claude 등). reducedMotion = 동작 줄이기 흉내.
     돌려주는 것: evaluate(식) · waitFor(식, ms, 무엇) · click(선택자) · key('Enter'|'Space') · screenshot(파일, clip?) · send(CDP 명령) · errors(콘솔 오류) · close()
   close() 는 꼭 부른다(finally) — 브라우저를 끄고 임시 프로필을 지운다. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const BROWSERS = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp'};
const KEYS = {Enter: {key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r'}, Space: {key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' '}};
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function serve(map, port = 0) {
  const server = http.createServer((req, res) => {
    let at;
    try { at = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400); return res.end(); }   // 깨진 %xx 주소에 서버가 죽지 않게
    let e = Object.hasOwn(map, at) ? map[at] : 404;
    if (typeof e === 'string') e = {file: e};
    else if (typeof e === 'number') e = {status: e};
    const headers = {'cache-control': 'no-store', ...e.headers};
    let body = e.body;
    if (body == null && e.file) { try { body = fs.readFileSync(e.file); } catch { res.writeHead(404, headers); return res.end(); } }
    if (body == null) { res.writeHead(e.status || 404, headers); return res.end(); }
    res.writeHead(e.status || 200, {'content-type': TYPES[path.extname(e.file || at).toLowerCase()] || 'application/octet-stream', ...headers});
    res.end(body);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const p = server.address().port;
      resolve({port: p, origin: `http://127.0.0.1:${p}`, close: () => new Promise(r => { server.closeAllConnections(); server.close(() => r()); })});
    });
  });
}

export function findBrowser() {
  const exe = BROWSERS.find(p => fs.existsSync(p));
  if (!exe) throw new Error('Edge·Chrome 을 찾지 못했어요: ' + BROWSERS.join(' · '));
  return exe;
}

/* 브라우저가 고른 디버깅 포트(--remote-debugging-port=0)를 프로필의 DevToolsActivePort 에서 읽는다. 1행 = 포트, 2행 = 브라우저 주소 */
async function debugPort(profile, proc) {
  const file = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150; i++) {
    if (proc.spawnError) throw new Error('브라우저를 띄우지 못했어요: ' + proc.spawnError.message);
    if (proc.exitCode !== null) throw new Error('브라우저가 바로 꺼졌어요(종료 코드 ' + proc.exitCode + ')');
    try { const [port, browserPath] = fs.readFileSync(file, 'utf8').split('\n'); if (Number(port) > 0 && browserPath) return {port: Number(port), browserPath: browserPath.trim()}; } catch {}
    await sleep(100);
  }
  throw new Error('브라우저의 DevTools 포트를 15초 안에 찾지 못했어요');
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    const timer = setTimeout(() => { try { ws.close(); } catch {} rej(new Error('DevTools 연결이 10초 안에 열리지 않았어요: ' + wsUrl)); }, 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); res(); }, {once: true});
    ws.addEventListener('error', () => { clearTimeout(timer); rej(new Error('DevTools 에 연결하지 못했어요: ' + wsUrl)); }, {once: true});
  });
  let seq = 0;
  const pending = new Map(), listeners = new Set();
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id === undefined) { for (const fn of listeners) fn(m.method, m.params); return; }
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id); clearTimeout(p.timer);
    if (m.error) p.reject(new Error(`${p.method}: ${m.error.message}`)); else p.resolve(m.result);
  });
  ws.addEventListener('close', () => { for (const p of pending.values()) { clearTimeout(p.timer); p.reject(new Error(`${p.method}: 브라우저 연결이 끊겼어요`)); } pending.clear(); });
  const send = (method, params = {}, ms = 20000) => new Promise((resolve, reject) => {
    const id = ++seq, timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method}: ${ms}ms 안에 답이 없어요`)); }, ms);
    pending.set(id, {resolve, reject, timer, method});
    ws.send(JSON.stringify({id, method, params}));
  });
  const listen = fn => { listeners.add(fn); return () => listeners.delete(fn); };
  return {ws, send, listen};
}

export async function openPage({url, width = 390, height = 844, initScripts = [], reducedMotion = false}) {
  const exe = findBrowser();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'voca-cdp-'));
  const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], {stdio: 'ignore'});
  proc.on('error', e => { proc.spawnError = e; });          // 띄우기 실패('error' 를 아무도 안 들으면 프로세스가 죽어 정리를 건너뛴다) → debugPort 가 알린다
  let conn = null, browserWs = '';

  async function close() {
    try { conn && conn.ws.close(); } catch {}
    if (proc.exitCode === null && proc.signalCode === null) {
      const exited = new Promise(r => proc.once('exit', r));
      try {                                                   // 먼저 브라우저에게 스스로 끄라고 한다(딸린 프로세스까지 정리됨), 안 되면 강제로
        if (browserWs) { const b = await connect(browserWs); await b.send('Browser.close', {}, 3000).catch(() => {}); }
      } catch {}
      if (await Promise.race([exited.then(() => true), sleep(3000).then(() => false)]) === false) { proc.kill(); await Promise.race([exited, sleep(3000)]); }
    }
    for (let i = 0; i < 20; i++) { try { fs.rmSync(profile, {recursive: true, force: true}); break; } catch { await sleep(250); } }
  }

  try {
    const {port, browserPath} = await debugPort(profile, proc);
    browserWs = `ws://127.0.0.1:${port}${browserPath}`;
    for (let tries = 1; !conn; tries++) {                    // 막 뜬 브라우저가 탭을 바꿨으면 연결이 안 된다 — 탭 목록부터 다시 (3번까지)
      let target = null;
      for (let i = 0; i < 100 && !target; i++) {
        try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
        if (!target) await sleep(100);
      }
      if (!target) throw new Error('브라우저 탭을 찾지 못했어요');
      try { conn = await connect(target.webSocketDebuggerUrl); }
      catch (e) { if (tries >= 3) throw e; await sleep(500); }
    }
    const {send, listen} = conn;
    const errors = [];
    listen((method, p) => {
      if (method === 'Runtime.exceptionThrown') errors.push('예외: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text));
      else if (method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('console.error: ' + p.args.map(a => a.value ?? a.description).join(' '));
      else if (method === 'Log.entryAdded' && p.entry.level === 'error') errors.push(`${p.entry.source}: ${p.entry.text}${p.entry.url ? ' (' + p.entry.url + ')' : ''}`);
    });
    const waitEvent = (name, ms) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => { off(); reject(new Error(`${name} 를 ${ms}ms 기다려도 오지 않았어요`)); }, ms);
      const off = listen(method => { if (method === name) { clearTimeout(timer); off(); resolve(); } });
    });

    await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
    await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: false});
    await send('Emulation.setFocusEmulationEnabled', {enabled: true});
    if (reducedMotion) await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
    for (const source of initScripts) await send('Page.addScriptToEvaluateOnNewDocument', {source});
    const loaded = waitEvent('Page.loadEventFired', 30000);
    loaded.catch(() => {});                                   // navigate 가 먼저 실패하면 아무도 기다리지 않는다 — 30초 뒤 처리 안 된 거부로 프로세스가 죽지 않게(아래 await 는 그대로 던짐)
    const nav = await send('Page.navigate', {url});
    if (nav.errorText) throw new Error(`${url} 를 열지 못했어요: ${nav.errorText}`);
    await loaded;

    const page = {
      send, errors, close,
      async evaluate(expression) {
        const r = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true, userGesture: true});
        if (r.exceptionDetails) throw new Error('페이지에서 오류: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
        return r.result.value;
      },
      /* 식이 참이 될 때까지 기다린다(그사이 식이 던지는 오류는 참지 않음으로 본다). what = 시간이 넘었을 때 알릴 이름.
         시간이 넘어도 ms/50 번은 물어본 뒤에 포기한다 — 컴퓨터가 잠깐 멈춘 시간이 기다림을 다 써 버리지 않게 */
      async waitFor(expression, ms = 5000, what = expression) {
        const end = Date.now() + ms, minTries = Math.ceil(ms / 50);
        let last = null;
        for (let tries = 1; ; tries++) {
          try { if (await page.evaluate(expression)) return; last = null; } catch (e) { last = e; }
          if (Date.now() > end && tries >= minTries) throw new Error(`${ms}ms 기다려도 안 됐어요: ${what}${last ? ' — ' + last.message : ''}`);
          await sleep(50);
        }
      },
      /* 진짜 마우스처럼 가운데를 누른다. 다른 요소에 가려져 있거나 안 보이면 누르지 않고 알린다 */
      async click(selector) {
        const at = await page.evaluate(`(() => {
          const el = document.querySelector(${JSON.stringify(selector)});
          if (!el) return null;
          el.scrollIntoView({block: 'center', inline: 'center'});
          const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
          return {x, y, ok: r.width > 0 && r.height > 0 && !!hit && (hit === el || el.contains(hit))};
        })()`);
        if (!at) throw new Error('누를 요소가 없어요: ' + selector);
        if (!at.ok) throw new Error('가려져 있거나 안 보여서 누를 수 없어요: ' + selector);
        await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: at.x, y: at.y});
        // 누르기와 떼기를 한꺼번에 보낸다 — 그사이 컴퓨터가 잠깐 멈춰도 페이지가 0.5초 "꾹 누르기"(단어복습장 bindLongPress)로 알지 않게
        await Promise.all([send('Input.dispatchMouseEvent', {type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: 1}),
          send('Input.dispatchMouseEvent', {type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: 1})]);
      },
      /* 포커스가 있는 요소에 키를 한 번 누른다 */
      async key(name) {
        const k = KEYS[name];
        if (!k) throw new Error('모르는 키: ' + name);
        await send('Input.dispatchKeyEvent', {type: 'keyDown', ...k});
        await send('Input.dispatchKeyEvent', {type: 'keyUp', key: k.key, code: k.code, windowsVirtualKeyCode: k.windowsVirtualKeyCode});
      },
      /* clip = {x, y, width, height, scale?} (없으면 보이는 화면 전체) */
      async screenshot(file, clip) {
        const r = await send('Page.captureScreenshot', {format: 'png', ...(clip ? {clip: {scale: 1, ...clip}} : {})});
        fs.mkdirSync(path.dirname(file), {recursive: true});
        fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
        return file;
      }
    };
    return page;
  } catch (e) {
    await close();
    throw e;
  }
}

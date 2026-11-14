#!/usr/bin/env node
/**
 * voca 폴더의 HTML 파일들에 "피드백 모드"를 붙여서 보여 주는 개발용 서버.
 * HTML 파일은 고치지 않는다 — 이 서버가 내보낼 때만 오버레이(tools/feedback-mode/overlay.js)를 끼워 넣는다.
 * 그래서 드라이브/앱스 스크립트에 올리는 파일에는 피드백 모드가 들어가지 않는다.
 *
 *   node feedback-dev.mjs [--port 5199]
 *   → http://127.0.0.1:5199/  에서 파일을 골라 연다. 화면 구석의 "피드백" 버튼 → 요소 클릭 → 보내기
 *   → 쌓이는 곳: .claude/feedback.md   (Claude 에게 "피드백 처리해줘")
 *
 * 이 PC 안(127.0.0.1)에서만 열린다. 기록 파일에 쓰는 요청은 이 서버가 낸 화면에서 온 것만 받는다(Origin 검사).
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFeedbackHandler } from './tools/feedback-mode/handler.js';

const root = dirname(fileURLToPath(import.meta.url));
const kitDir = join(root, 'tools', 'feedback-mode');
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def; };
const port = Number(arg('port', 5199));
const ENDPOINT = '/__feedback';
const handler = createFeedbackHandler({ path: join(root, '.claude', 'feedback.md'), label: '.claude/feedback.md' });

/* 파일별 오버레이 옵션. 단어복습장은 오른쪽 아래에 + 버튼이 있어서 피드백 버튼을 왼쪽 아래로 옮긴다 */
const APP_OPTS = { '단어복습장.html': { position: 'bottom-left' } };

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg',
};

/** 요청 경로 → base 폴더 안의 실제 경로. 폴더 밖이거나 점(.)으로 시작하는 폴더·node_modules 는 막는다. */
function safePath(base, pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.some((p) => p === '..' || p.startsWith('.') || p === 'node_modules')) return null;
  const full = resolve(base, ...parts);
  return full === base || full.startsWith(base + sep) ? full : null;
}

/** HTML 에 오버레이 불러오는 한 줄을 끼워 넣는다. doctype 이 없는 조각 파일(단어복습장)은 아티팩트 뼈대처럼 감싼다. */
function inject(html, name) {
  let out = html;
  if (!/^\s*<!doctype/i.test(out)) {
    out = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' + out;
  }
  const opts = JSON.stringify({ app: name, endpoint: ENDPOINT, ...(APP_OPTS[name] ?? {}) });
  const tag = `<script type="module">import('/__fbm/overlay.js').then((m)=>m.mountFeedbackMode(${opts})).catch((e)=>console.error('피드백 모드를 불러오지 못했어요',e));</script>`;
  const at = out.toLowerCase().lastIndexOf('</body>');
  return at >= 0 ? out.slice(0, at) + tag + out.slice(at) : out + '\n' + tag;
}

function sendText(res, code, type, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

async function indexPage() {
  const names = (await readdir(root)).filter((f) => f.toLowerCase().endsWith('.html')).sort();
  const items = names.map((n) => `<li><a href="/${encodeURIComponent(n)}">${n}</a></li>`).join('');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>피드백 모드 · voca</title>
<style>body{font:16px/1.7 system-ui,'Malgun Gothic',sans-serif;max-width:560px;margin:40px auto;padding:0 20px}li{margin:6px 0}code{background:#eee;padding:1px 6px;border-radius:4px}</style>
<h1>피드백 모드</h1>
<p>열 파일을 고르세요. 화면 구석의 <b>피드백</b> 버튼 → 요소 클릭 → 보내기. 기록은 <code>.claude/feedback.md</code> 에 쌓여요.</p>
<ul>${items}</ul>
<p style="color:#666;font-size:14px">끄기: 화면에서 Esc · 서버 끄기: 터미널에서 Ctrl+C</p>`;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(url.pathname);

    // 1) 기록 서버 — 쓰기 요청은 같은 서버가 낸 화면에서 온 것만(다른 사이트가 몰래 요청을 쌓지 못하게)
    if (pathname === ENDPOINT) {
      const origin = req.headers.origin;
      if (req.method !== 'GET' && origin && origin !== `http://127.0.0.1:${port}` && origin !== `http://localhost:${port}`) {
        sendText(res, 403, 'text/plain; charset=utf-8', 'forbidden origin');
        return;
      }
      req.url = url.search || '/';
      handler(req, res);
      return;
    }

    // 2) 오버레이 파일 (키트 폴더의 .js 만)
    if (pathname.startsWith('/__fbm/')) {
      const file = safePath(kitDir, pathname.slice('/__fbm/'.length));
      if (!file || extname(file) !== '.js') { sendText(res, 404, 'text/plain; charset=utf-8', 'not found'); return; }
      sendText(res, 200, MIME['.js'], await readFile(file));
      return;
    }

    // 3) 처음 화면: 파일 목록
    if (pathname === '/') { sendText(res, 200, MIME['.html'], await indexPage()); return; }

    // 4) voca 폴더의 파일
    const file = safePath(root, pathname);
    const type = file && MIME[extname(file).toLowerCase()];
    if (!file || !type || !(await stat(file).then((s) => s.isFile(), () => false))) { sendText(res, 404, 'text/plain; charset=utf-8', 'not found'); return; }
    if (type.startsWith('text/html')) {
      const name = pathname.split('/').filter(Boolean).pop();
      sendText(res, 200, type, inject(await readFile(file, 'utf8'), name));
      return;
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', type);
    createReadStream(file).pipe(res);
  } catch (e) {
    sendText(res, 500, 'text/plain; charset=utf-8', String(e?.message ?? e));
  }
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `포트 ${port} 를 이미 쓰고 있어요. 다른 포트로: node feedback-dev.mjs --port 5200` : e.message);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => {
  console.log(`피드백 모드 서버: http://127.0.0.1:${port}/   (기록 → .claude/feedback.md, 끄려면 Ctrl+C)`);
});

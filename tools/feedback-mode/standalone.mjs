#!/usr/bin/env node
/**
 * Vite 가 아닌 앱(webpack·Next·정적 페이지 …)용 독립 서버. 오버레이는 그대로 쓰고, 기록만 이 서버가 받는다.
 *
 *   node tools/feedback-mode/standalone.mjs [--port 5199] [--file .claude/feedback.md] [--endpoint /__feedback] [--lang ko|en]
 *
 * 앱 쪽: mountFeedbackMode({ endpoint: 'http://localhost:5199/__feedback' })  (다른 주소라 CORS 를 열어 둔다 — 개발 PC 안에서만 쓸 것)
 * 같은 서버 안에 붙이려면 이 파일 대신 handler.js 의 createFeedbackHandler 를 Express/Connect 에 마운트한다.
 */
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { createFeedbackHandler } from './handler.js';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def; };
const port = Number(arg('port', 5199));
const file = arg('file', '.claude/feedback.md');
const endpoint = arg('endpoint', '/__feedback');
const handler = createFeedbackHandler({ path: resolve(process.cwd(), file), label: file, lang: arg('lang', 'ko'), cors: true });

createServer((req, res) => {
  const url = req.url ?? '/';
  if (url !== endpoint && !url.startsWith(`${endpoint}?`)) { res.statusCode = 404; res.end(); return; }
  req.url = url.slice(endpoint.length) || '/';
  handler(req, res);
}).listen(port, '127.0.0.1', () => console.log(`feedback mode server: http://127.0.0.1:${port}${endpoint} → ${file}`));

/**
 * 피드백 모드 — Vite 개발 서버 플러그인.
 * 화면 오버레이(overlay.js)가 보내는 피드백을 로컬 파일(기본 .claude/feedback.md)에 덧붙인다(실제 처리는 handler.js).
 * `apply: 'serve'` 라 빌드/배포본에는 아예 들어가지 않는다.
 *
 *   // vite.config.js
 *   import feedbackMode from './tools/feedback-mode/vite-plugin.js';
 *   export default defineConfig({ plugins: [react(), feedbackMode()] });
 *
 * 옵션: { file: '.claude/feedback.md', endpoint: '/__feedback', lang: 'ko' | 'en' }
 *   file      기록 파일(프로젝트 루트 기준). 기본 .claude/feedback.md
 *   endpoint  오버레이가 부르는 주소. 오버레이의 endpoint 옵션과 같아야 한다.
 *   lang      서버가 화면에 돌려주는 오류 글자 언어(기록 파일 형식은 항상 한국어 고정).
 */
import { resolve } from 'node:path';
import { createFeedbackHandler } from './handler.js';

export default function feedbackMode({ file = '.claude/feedback.md', endpoint = '/__feedback', lang = 'ko' } = {}) {
  return {
    name: 'feedback-mode',
    apply: 'serve',
    configureServer(server) {
      const path = resolve(server.config.root, file);
      server.middlewares.use(endpoint, createFeedbackHandler({ path, label: file, lang }));
      server.config.logger.info(`  ➜  feedback mode: dock button (bottom corner) → ${file}`);
    },
  };
}

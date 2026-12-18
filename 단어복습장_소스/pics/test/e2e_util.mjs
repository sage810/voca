/* 뜻 그림 브라우저 확인(app_pics.e2e.mjs · picker_pics.e2e.mjs)이 같이 쓰는 도우미 (판단 R21)
   - ok · eq: 조건이 틀리면 까닭을 담아 던진다
   - runner(diagnose) → {session, finish}: session 은 브라우저 하나를 띄워 setup 뒤 항목들을 차례로 돌리고 항목마다 PASS/FAIL 을 적는다.
     finish 는 모은 결과를 번호 순으로 셈해 적고 종료 코드(모두 맞으면 0)로 끝낸다. diagnose(page) = 항목이 틀렸을 때 덧붙일 화면 상태 글(파일마다 다름)
   - appFiles(extra) · withServers(body): 빌드한 단어복습장·예문 고르기를 내주는 작은 서버들을 띄우고, 끝나면(실패해도) 모두 끈다
   - SRC · SHOTS · MOCK · SCENE · shot · picRead: 두 파일이 같이 쓰는 값과 도우미 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, openPage } from '../cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.join(HERE, '..', '..');                                     // 단어복습장_소스
export const SHOTS = process.argv[2] ? path.resolve(process.argv[2]) : '';          // 사진 폴더(실행할 때 주면 눈으로 볼 사진을 남긴다)
export const MOCK = fs.readFileSync(path.join(SRC, 'picker', 'test', 'mock_claude.js'), 'utf8');   // 가짜 window.claude
export const SCENE = fs.readFileSync(path.join(HERE, 'fixtures', 'return.scene.svg'), 'utf8');    // return 장면 설계도

export function ok(cond, msg) { if (!cond) throw new Error(msg); }
export function eq(actual, expected, what) { if (actual !== expected) throw new Error(`${what}: ${JSON.stringify(actual)} (바라는 값 ${JSON.stringify(expected)})`); }
export const secs = ms => (ms / 1000).toFixed(1) + 's';

export async function shot(page, name) { if (SHOTS) console.log('       사진: ' + await page.screenshot(path.join(SHOTS, name))); }
/* 그림 저장소(앱의 picStore — 예문 고르기의 host.getPicStore() 가 돌려주는 것과 같은 것)가 이 단어의 그림 문서 읽기를 마칠 때까지.
   같은 읽기(세션 기억)를 함께 기다리므로, 화면이 그 뒤에 할 일(그리기·숨기기)도 끝나 있다 */
export const picRead = (page, word) => page.evaluate(`picStore.get(${JSON.stringify(word)}).then(() => true)`);

/* ---------- 서버 ---------- */
const SKELETON = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n';   // 아티팩트가 게시할 때 감싸는 뼈대(feedback-dev.mjs 와 같은 흉내) — 없으면 쿼크 모드
/* serve() 에 줄 지도: /app.html = 빌드한 단어복습장(뼈대로 감쌈) · /picker.js = 빌드한 예문 고르기. extra = 더하거나 바꿀 주소 */
export function appFiles(extra = {}) {
  const appHtml = SKELETON + fs.readFileSync(path.join(SRC, '..', '단어복습장.html'), 'utf8');
  return {'/app.html': {body: appHtml}, '/picker.js': path.join(SRC, 'dist', 'picker.js'), '/favicon.ico': 204, ...extra};
}
/* body(start) 를 돌린다. start(지도) = 서버를 하나 띄워 {origin …} 을 돌려준다. 띄운 서버는 끝나면(던져도) 모두 끈다 */
export async function withServers(body) {
  const servers = [];
  try { return await body(async map => { const s = await serve(map); servers.push(s); return s; }); }
  finally { for (const s of servers) await s.close(); }
}

/* ---------- 항목 실행 ---------- */
export function runner(diagnose) {
  const results = [], T0 = Date.now();
  function record(n, title, err, ms) {
    results.push({n, ok: !err});
    const took = ms == null ? '' : ` (${secs(ms)})`;
    console.log(err ? `FAIL ${n}. ${title}${took}\n       → ${err}` : `PASS ${n}. ${title}${took}`);
  }
  /* 브라우저 하나를 띄워 setup 뒤 항목들([번호, 제목, fn(page)])을 차례로 돌린다. 띄우기·setup 이 실패하면 그 항목들은 모두 FAIL.
     브라우저 띄우기(앱과 무관한 바깥 일)만 한 번 다시 해 보고 그랬다고 적는다 — 앱 단계(setup·항목)는 다시 하지 않는다 */
  async function session(name, opts, setup, items) {
    console.log(`— ${name}`);
    let page = null;
    const t = Date.now();
    const fail = async why => { for (const [n, title] of items) record(n, title, why); if (page) await page.close(); };
    try { page = await openPage(opts); }
    catch (e) {
      console.log(`  (브라우저를 다시 띄워요 — 첫 시도 ${secs(Date.now() - t)}: ${e.message})`);
      try { page = await openPage(opts); } catch (e2) { return fail(`${name} 브라우저를 띄우지 못함(${secs(Date.now() - t)}): ${e2.message}`); }
    }
    try { if (setup) await setup(page); }
    catch (e) { return fail(`${name} 준비 실패(${secs(Date.now() - t)}): ${e.message}` + await diagnose(page)); }
    console.log(`  (브라우저·준비 ${secs(Date.now() - t)})`);
    try {
      for (const [n, title, fn] of items) {
        const ti = Date.now();
        try { await fn(page); record(n, title, null, Date.now() - ti); } catch (e) { record(n, title, e.message + await diagnose(page), Date.now() - ti); }
      }
    } finally { const tc = Date.now(); await page.close(); if (Date.now() - tc > 5000) console.log(`  (브라우저 끄기가 ${secs(Date.now() - tc)} 걸렸어요)`); }
  }
  /* 모은 결과를 적고 끝낸다: 모두 맞으면 PASS n/n(종료 코드 0), 아니면 틀린 항목 번호(종료 코드 1) */
  function finish() {
    results.sort((a, b) => a.n - b.n);
    const pass = results.filter(r => r.ok).length, bad = results.filter(r => !r.ok).map(r => r.n);
    console.log(`걸린 시간 ${secs(Date.now() - T0)}`);
    console.log(bad.length ? `FAIL ${pass}/${results.length} — 틀린 항목: ${bad.join(', ')}` : `PASS ${pass}/${results.length}`);
    process.exit(bad.length ? 1 : 0);
  }
  return {session, finish};
}

/* 장면 확인 도구 — Claude 가 그린 장면(scene 설계도)을 저장하기 전에 그려 본다.
     node 단어복습장_소스/pics/check_scene.mjs <장면 파일> <출력 폴더>
   앱처럼 composeScene 으로 완성한 SVG 를 <img> 로 보이고 사진을 찍는다 (composeScene 이 끼우는 `*{…!important}` 는 <img> 안에서만 안전하다).
   사진은 800×400 = 그림 칸(높이 128px)과 같은 2:1 이고 바탕은 카드 바탕(크림)이다.
     still.png                                   멈춘 장면 (times 0 = 기본 스타일)
     play_0.7.png · play_1.4.png · play_2.1.png · end.png   움직이는 장면 (times 1 = ↻) 0.7 · 1.4 · 2.1 · 3.5초.
       그림이 뜬 때부터 실제 시간으로 잰다 — 헤드리스 가상 시간은 SVG 이미지 속 애니메이션에 적용되지 않는다.
   장면이 망가졌으면(판단 R22) 캐릭터가 빠진 그림을 조용히 그리지 않고, 까닭을 알린 뒤 사진 없이 끝낸다:
     모르는 캐릭터 이름 · 아는 캐릭터인데 data-x/y/h 가 없거나 숫자가 아니거나 h ≤ 0 · 빈 장면 · SMIL 애니메이션(<animate>·<animateTransform>·<animateMotion>·<set>) — 장면 글만 읽어 알 수 있어서 브라우저를 띄우기 전에 거른다
       (SMIL 은 앱이 멈출 수 없다: 앱은 CSS animation 의 반복 횟수·none 만 덮어써서 3번·1번·멈춤을 정한다. 움직임은 <style> 의 @keyframes 로만)
     SVG 로 읽을 수 없는 장면 — 브라우저가 알려 준다
   종료 코드: 0 = 사진을 만들었다 · 1 = 장면이 망가졌다 · 2 = 그 밖의 실패(인자·파일·브라우저).
   다른 곳에서 가져다 쓸 때: checkScene(장면 글, 출력 폴더) · validateScene(장면 글) · SceneError. 가져와도 명령줄 부분은 돌지 않는다. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openPage, serve } from './cdp.mjs';

const require = createRequire(import.meta.url);
const { composeScene } = require('./pics_core.js');
const CHARS = require('./chars.json');

const SIZE = {width: 800, height: 400};
const PLAY = [['play_0.7', 700], ['play_1.4', 1400], ['play_2.1', 2100], ['end', 3500]];   // 움직이는 장면 사진: [파일 이름, 그림이 뜬 뒤 몇 ms]

/* 사진 찍을 페이지: 그림 하나를 <img> 로 보인다. 앱의 그림 칸처럼 바탕은 카드 바탕(#fffdf7) */
const PAGE = `<!doctype html><meta charset="utf-8"><title>장면 확인</title>
<style>html,body{margin:0;background:#fffdf7}img{display:block;width:${SIZE.width}px;height:${SIZE.height}px}</style>
<img id="p" width="${SIZE.width}" height="${SIZE.height}" alt="">
<script>
/* 그림을 바꿔 끼운다(움직임은 처음부터). 다 불러오면 그 시각(t0)을 기억하고 true, SVG 로 못 읽으면 false */
function show(url) { const img = document.getElementById('p'); return new Promise(done => { img.onload = () => { window.t0 = performance.now(); done(true); }; img.onerror = () => done(false); img.src = url; }); }
/* 그림이 뜬 지 ms 가 될 때까지 기다렸다가 실제로 지난 ms 를 돌려준다 */
function until(ms) { return new Promise(done => setTimeout(() => done(performance.now() - t0), Math.max(0, t0 + ms - performance.now()))); }
</script>`;

/* 장면이 망가져 그리지 않을 때 던진다. problems = 고칠 곳을 알리는 글들 */
export class SceneError extends Error {
  constructor(problems) { super(problems.join('\n')); this.name = 'SceneError'; this.problems = problems; }
}

/* ---------- 장면 검사 (브라우저 없이) ---------- */

/* 캐릭터 자리 <g data-char data-x data-y data-h …></g> 를 composeScene(pics_core.js 의 PIC_SLOT)이 읽는 식 그대로 읽는다.
   값은 글자 그대로이고 읽지 못했으면(없거나 따옴표가 없음) undefined. 식이 어긋나지 않는지는 check_scene.test.js 가 composeScene 과 맞춰 본다 */
const SLOT = /<g(\s[^<>]*?\bdata-char\s*=[^<>]*?)(?:\/>|>\s*<\/g>)/g;
const ATTR = /\s+data-(char|x|y|h)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
function slotsOf(scene) {
  return Array.from(scene.matchAll(SLOT), m => {
    const slot = {};
    for (const a of m[1].matchAll(ATTR)) slot[a[1]] = a[2] !== undefined ? a[2] : a[3];
    return slot;
  });
}

/* SMIL 애니메이션 태그(<animate>·<animateTransform>·<animateMotion>·<set>). 태그 이름 바로 뒤가 공백·/·> 인 것만 본다(<settings> 같은 다른 이름은 아니다).
   앱은 CSS animation 의 반복 횟수·none 만 덮어써서 3번·1번·멈춤을 정하므로(composeScene) SMIL 은 멈출 수 없다 */
const SMIL = /<(?:animate(?:Transform|Motion)?|set)(?=[\s/>])/;
const SMIL_PROBLEM = '움직임은 CSS @keyframes 만 써요 — SMIL(<animate>·<set>)은 앱이 반복 횟수를 정할 수 없어요';

/* 그릴 수 없는(캐릭터가 빠지거나 앱이 멈출 수 없는) 까닭들. 비어 있으면 그려도 된다. 모르는 이름은 한 줄에 모아서, 값이 틀린 자리는 자리마다 한 줄, SMIL 은 한 줄 */
export function validateScene(scene) {
  const text = typeof scene === 'string' ? scene : '';
  if (!text.trim()) return ['장면이 비어 있어요 — 그릴 것이 없어요'];
  const slots = slotsOf(text), problems = [];
  const names = new Set();
  slots.forEach((s, i) => { if (!Object.hasOwn(CHARS, s.char)) names.add(s.char || `(${i + 1}번째 자리: data-char 값을 읽지 못함 — "rei" 처럼 따옴표로 감싸야 해요)`); });
  if (names.size) problems.push(`모르는 캐릭터 이름: ${Array.from(names).join(', ')} (쓸 수 있는 포즈: ${Object.keys(CHARS).join(', ')})`);
  slots.forEach((s, i) => {
    if (!Object.hasOwn(CHARS, s.char)) return;
    const issues = [];
    for (const k of ['x', 'y', 'h']) {
      const v = s[k], n = Number(v);
      if (v === undefined) issues.push(`data-${k} 가 없거나 따옴표로 감싸지 않았어요`);
      else if (!Number.isFinite(n)) issues.push(`data-${k}="${v}" 는 숫자가 아니에요`);
      else if (k === 'h' && n <= 0) issues.push(`data-h="${v}" 는 0 보다 커야 해요`);
    }
    if (issues.length) problems.push(`${s.char} 자리(${i + 1}번째): ${issues.join(', ')} — 이대로면 캐릭터가 빠진 그림이 돼요`);
  });
  if (SMIL.test(text)) problems.push(SMIL_PROBLEM);
  return problems;
}

/* ---------- 사진 찍기 ---------- */

/* 장면을 검사하고, 괜찮으면 outDir 에 사진 5장을 만든다. 장면이 망가졌으면 아무것도 쓰지 않고 SceneError.
   돌려주는 것: {frames: [{name, file, seconds, actual}]} — seconds = 정한 시각(멈춘 장면은 0), actual = 실제로 찍으려던 시각(초) */
export async function checkScene(sceneText, outDir) {
  const problems = validateScene(sceneText);
  if (problems.length) throw new SceneError(problems);
  const still = composeScene(CHARS, sceneText, 0), play = composeScene(CHARS, sceneText, 1);
  if (!still || !play) throw new SceneError([`모르는 캐릭터 이름이 있어요 (쓸 수 있는 포즈: ${Object.keys(CHARS).join(', ')})`]);   // validateScene 이 놓친 것 — composeScene 의 판정이 마지막

  const server = await serve({'/check.html': {body: PAGE}, '/still.svg': {body: still}, '/play.svg': {body: play}});
  let page = null;
  try {
    page = await openPage({url: server.origin + '/check.html', ...SIZE});
    const shoot = name => page.screenshot(path.join(outDir, name + '.png'), {x: 0, y: 0, ...SIZE});
    const unreadable = () => new SceneError(['장면을 SVG 그림으로 읽지 못했어요 — 태그가 모두 닫혔는지, & · < 같은 글자가 그대로 들어 있지 않은지 확인해 주세요']);

    if (!await page.evaluate(`show('/still.svg')`)) throw unreadable();
    const frames = [{name: 'still', file: await shoot('still'), seconds: 0, actual: 0}];
    if (!await page.evaluate(`show('/play.svg')`)) throw unreadable();
    for (const [name, ms] of PLAY) {
      const actual = await page.evaluate(`until(${ms})`);
      frames.push({name, file: await shoot(name), seconds: ms / 1000, actual: actual / 1000});
    }
    return {frames};
  } finally {
    try { if (page) await page.close(); } finally { await server.close(); }
  }
}

/* ---------- 명령줄 ---------- */

async function main(args) {
  const [scenePath, outDir] = args;
  if (!scenePath || !outDir) { console.error('사용법: node 단어복습장_소스/pics/check_scene.mjs <장면 파일> <출력 폴더>'); return 2; }
  let text;
  try { text = fs.readFileSync(scenePath, 'utf8'); }
  catch (e) { console.error(`장면 파일을 읽지 못했어요: ${scenePath} (${e.code || e.message})`); return 2; }
  try {
    const {frames} = await checkScene(text, path.resolve(outDir));
    for (const f of frames) console.log(`${f.file}  (${f.name === 'still' ? '멈춘 장면' : `움직임 ${f.seconds}초 · 실제 ${f.actual.toFixed(2)}초`})`);
    console.log(`사진 ${frames.length}장 (${SIZE.width}×${SIZE.height}) — 멈춘 장면 1장 + 움직임 ${frames.length - 1}장`);
    return 0;
  } catch (e) {
    if (e instanceof SceneError) { console.error('이 장면은 그리지 않았어요 — 아래를 고친 뒤 다시 돌려 주세요:'); for (const p of e.problems) console.error('  · ' + p); return 1; }
    console.error('장면을 그려 보지 못했어요: ' + e.message);
    return 2;
  }
}

const isMain = (() => { try { return fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isMain) process.exitCode = await main(process.argv.slice(2));

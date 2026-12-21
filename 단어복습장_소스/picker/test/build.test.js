// picker 빌드: dist/picker.js 묶음 · 단어복습장 입구
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const SRC_DIR = path.join(__dirname, '..', '..');               // 단어복습장_소스
const ROOT = path.join(SRC_DIR, '..');

test('build_app.js 가 dist/picker.js 를 만들고 문법이 맞다', () => {
  execFileSync(process.execPath, [path.join(SRC_DIR, 'build_app.js')], { stdio: 'pipe' });
  const js = fs.readFileSync(path.join(SRC_DIR, 'dist', 'picker.js'), 'utf8');
  assert.doesNotThrow(() => new Function(js));
  assert.match(js, /APKG\.read/);
  assert.match(js, /VocaPicker/);
  assert.match(js, /PICKER_CSS/);
});

test('단어복습장.html 에 예문 고르기 입구와 지연 불러오기가 있다', () => {
  const html = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8');
  assert.match(html, /id="menuPick"/);
  assert.match(html, /예문 골라 단어장 만들기/);
  assert.match(html, /function openPicker/);
  assert.doesNotMatch(html, /APKG\.read/);                   // 휴대폰이 받는 본문에는 고르기 코드가 없다
});

test('apkg.js 는 node 에서 APKG.read 를 내보낸다', () => {
  const { APKG } = require(path.join(SRC_DIR, 'picker', 'apkg.js'));
  assert.equal(typeof APKG.read, 'function');
});

// git 이 파일을 CRLF 로 꺼내는 PC(core.autocrlf=true)에서도 빌드 결과가 커밋된 것과 같도록 LF 로만
test('빌드 결과 picker.js 는 꺼낸 줄바꿈(CRLF/LF)과 상관없이 LF 만 쓴다', () => {
  execFileSync(process.execPath, [path.join(SRC_DIR, 'build_app.js')], { stdio: 'pipe' });
  const js = fs.readFileSync(path.join(SRC_DIR, 'dist', 'picker.js'), 'utf8');
  assert.ok(!js.includes('\r'), 'picker.js 에 CR 문자가 있음');
  const cssLine = js.split('\n').find(l => l.startsWith('const PICKER_CSS = '));
  const css = JSON.parse(cssLine.slice('const PICKER_CSS = '.length, -1));
  assert.ok(!css.includes('\r'), '안에 넣은 CSS 에 CR 이 있음');
});

// 입구 조건(PICK_SCREEN)을 기기 화면 크기에 대 본다. 'and' 로 이은 min/max-width·height 만 쓰는 조건이어야 한다.
test('예문 고르기 입구는 PC·아이패드에서 열리고 휴대폰(세로·가로)에서는 숨는다', () => {
  const html = fs.readFileSync(path.join(SRC_DIR, 'app_template.html'), 'utf8');
  const q = (html.match(/const PICK_SCREEN = '([^']+)'/) || [])[1];
  assert.ok(q, 'PICK_SCREEN 조건을 찾지 못함');
  assert.doesNotMatch(q, /pointer|hover/, '마우스 여부를 물으면 아이패드(터치)가 막힌다');
  const fits = (w, h) => q.split(/\s+and\s+/).every(part => {
    const m = part.match(/^\((min|max)-(width|height):\s*(\d+)px\)$/);
    assert.ok(m, '알 수 없는 조건: ' + part);
    const v = m[2] === 'width' ? w : h;
    return m[1] === 'min' ? v >= +m[3] : v <= +m[3];
  });
  const open = {                                            // 브라우저 안 보이는 크기(CSS px)
    'PC 1920×960': [1920, 960], 'PC 좁힌 창 1000×700': [1000, 700],
    '아이패드 미니 세로 744×1050': [744, 1050], '아이패드 미니 가로 1133×630': [1133, 630],
    '아이패드 11인치 세로 820×1100': [820, 1100], '아이패드 13인치 가로 1366×950': [1366, 950],
  };
  const shut = {
    '아이폰 세로 393×760': [393, 760], '아이폰 프로 맥스 가로 932×430': [932, 430],
    '갤럭시 울트라 가로 915×412': [915, 412],
  };
  for (const [name, [w, h]] of Object.entries(open)) assert.ok(fits(w, h), name + ' 에서 입구가 안 보임');
  for (const [name, [w, h]] of Object.entries(shut)) assert.ok(!fits(w, h), name + ' 에서 입구가 보임(DB 를 모바일 데이터로 받을 수 있음)');
});

// 뜻 그림: pics/ 의 캐릭터 데이터·그리는 코드가 한 묶음(window.VocaPics)으로 앱 본문 <script> 안에 들어간다
test('단어복습장.html 에 VocaPics 묶음과 캐릭터 데이터가 들어 있다', () => {
  execFileSync(process.execPath, [path.join(SRC_DIR, 'build_app.js')], { stdio: 'pipe' });
  const html = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8');
  assert.match(html, /window\.VocaPics\s*=/); assert.match(html, /const PIC_CHARS = \{"rei"/); assert.doesNotMatch(html, /__PICS__/);
});
test('VocaPics 묶음만 떼어 돌려도 picKey 가 동작한다', () => {
  const js = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8').match(/\(function\(\)\{\nconst PIC_CHARS[\s\S]*?\n\}\)\(\);/)[0];
  const win = {}; new Function('window', 'document', 'module', js)(win, {}, undefined);
  assert.equal(win.VocaPics.picKey('Put off'), 'put_off'); assert.equal(Object.keys(win.VocaPics.chars).length, 10);
});
// 'use strict' 는 스크립트 맨 앞에 있어야만 지시문이다 — 그 앞에 묶음(문장)이 오면 앱 전체가 조용히 느슨한 모드가 된다. 묶음은 그 바로 뒤에 두고, 엄격 모드에서도 돈다
test("뜻 그림 묶음은 앱 본문의 'use strict' 바로 뒤에 들어가고 엄격 모드에서도 돈다", () => {
  const html = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8');
  assert.match(html, /<script>\s*'use strict';\s*\(function\(\)\{\nconst PIC_CHARS/);
  const js = html.match(/\(function\(\)\{\nconst PIC_CHARS[\s\S]*?\n\}\)\(\);/)[0];
  const win = {}; new Function('window', 'document', 'module', "'use strict';\n" + js)(win, {}, undefined);
  assert.equal(typeof win.VocaPics.renderPicture, 'function');
});
test('뜻 그림 묶음에 drawPictures 가 들어 있고 document 없이도 window.VocaPics 로 나온다', () => {
  const html = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8');
  const js = html.match(/\(function\(\)\{\nconst PIC_CHARS[\s\S]*?\n\}\)\(\);/)[0];
  assert.match(js, /function drawPictures\(/);
  const win = {}; new Function('window', 'document', 'module', "'use strict';\n" + js)(win, {}, undefined);
  assert.equal(typeof win.VocaPics.drawPictures, 'function');
  assert.equal(typeof win.VocaPics.sceneProblems, 'function');
  assert.equal(win.VocaPics.PIC_DRAW_BATCH, 5);
});
// MD 내려받기: picker/export_md.js 의 buildMarkdown 이 window.VocaMd 로 앱 본문 <script> 안(뜻 그림 묶음 바로 뒤)에 들어간다
test('단어복습장.html 에 VocaMd.buildMarkdown 이 들어 있고 떼어 돌려도 마크다운이 나온다', () => {
  execFileSync(process.execPath, [path.join(SRC_DIR, 'build_app.js')], { stdio: 'pipe' });
  const html = fs.readFileSync(path.join(ROOT, '단어복습장.html'), 'utf8');
  assert.match(html, /window\.VocaMd\s*=\s*\{buildMarkdown/); assert.doesNotMatch(html, /__VOCAMD__/);
  const js = html.match(/\(function\(\)\{\n\/\/ 예문고르기 "MD 파일 내려받기"[\s\S]*?\n\}\)\(\);/)[0];
  const win = {}; new Function('window', 'module', "'use strict';\n" + js)(win, undefined);
  assert.equal(typeof win.VocaMd.buildMarkdown, 'function');
  assert.equal(win.VocaMd.buildMarkdown('세트', [{word: 'a', meaning: '뜻', example: '', translation: ''}]), ['# 세트', '', '## a', '', '**뜻** 뜻', ''].join('\n'));
});
test('템플릿에 MD 자리(/*__VOCAMD__*/)가 없으면 빌드가 이유를 알리며 멈춘다', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voca-build-'));
  try {
    const src = path.join(tmp, path.basename(SRC_DIR));
    fs.cpSync(SRC_DIR, src, { recursive: true, filter: p => { const rel = path.relative(SRC_DIR, p); return rel !== 'dist' && !rel.endsWith(path.sep + 'test'); } });
    const tpl = path.join(src, 'app_template.html'), html = fs.readFileSync(tpl, 'utf8');
    assert.ok(html.includes('/*__VOCAMD__*/'), '템플릿에 자리가 있어야 이 시험이 뜻이 있다');
    fs.writeFileSync(tpl, html.replace('/*__VOCAMD__*/', ''));
    assert.throws(() => execFileSync(process.execPath, [path.join(src, 'build_app.js')], { stdio: 'pipe' }),
      e => String(e.stderr).includes('MD 자리(/*__VOCAMD__*/)를 찾지 못했어요'));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
test('템플릿에 뜻 그림 자리(/*__PICS__*/)가 없으면 빌드가 이유를 알리며 멈춘다', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voca-build-'));
  try {
    const src = path.join(tmp, path.basename(SRC_DIR));          // build_app.js 는 자기 폴더 기준으로 읽고 ../단어복습장.html 에 쓰므로 소스를 통째로 복사해서 돌린다
    fs.cpSync(SRC_DIR, src, { recursive: true, filter: p => { const rel = path.relative(SRC_DIR, p); return rel !== 'dist' && !rel.endsWith(path.sep + 'test'); } });
    const tpl = path.join(src, 'app_template.html'), html = fs.readFileSync(tpl, 'utf8');
    assert.ok(html.includes('/*__PICS__*/'), '템플릿에 자리가 있어야 이 시험이 뜻이 있다');
    fs.writeFileSync(tpl, html.replace('/*__PICS__*/', ''));
    assert.throws(() => execFileSync(process.execPath, [path.join(src, 'build_app.js')], { stdio: 'pipe' }),
      e => String(e.stderr).includes('뜻 그림 자리(/*__PICS__*/)를 찾지 못했어요'));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

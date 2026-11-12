// picker 빌드: dist/picker.js 묶음 · 단어복습장 입구
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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

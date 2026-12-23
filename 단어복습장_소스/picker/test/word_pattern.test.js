// 예문고르기 검색어: 단어 → 정규식, A · sb · one's · -ing 같은 자리표시는 빈칸으로
const test = require('node:test');
const assert = require('node:assert/strict');
const { deaccent, patternOf } = require('../word_pattern.js');

const hit = (w, s) => patternOf(w).test(deaccent(s).toLowerCase());

test('-ing / ~ing 자리표시', () => {
  assert.ok(hit('make a point of -ing', 'Leonard, you know I make a point of never interfering in your personal affairs.'));
  assert.ok(hit('make a point of ~ing', 'He made a point of sending regular food packages.'));
  assert.ok(hit('make a point of -ing', 'Padma was making a point of talking to him.'));
  assert.ok(!hit('make a point of -ing', 'You make a point of it.'));
});

test('대문자 A 는 1~6단어 빈칸, 7단어 이상은 안 걸림', () => {
  assert.ok(hit('make A a regular habit', 'You should make exercise a regular habit.'));
  assert.ok(hit('make A a regular habit', "You've made getting us lost a regular habit, Doctor."));
  assert.ok(hit('make A a regular habit', 'Harry made sending food packages to Sirius a regular habit.'));
  assert.ok(!hit('make A a regular habit', 'make a regular habit'));
  assert.ok(!hit('make A a regular habit', 'make sure you all know that this is a regular habit'));
});

test("sb · sth · one's · oneself", () => {
  assert.ok(hit('remind sb of sth', 'You remind me of my father.'));
  assert.ok(hit("do one's best", 'He did his best.'));
  assert.ok(hit('pride oneself on', 'She prides herself on her cooking.'));
});

test('자리표시가 맨 앞', () => {
  assert.ok(hit('A as well as B', 'cats as well as dogs'));
});

test('글자 그대로의 A·B·C (A lot of · Plan B · 대문자로만 쓴 단어)는 자리표시가 아니다', () => {
  const same = (w, lower) => assert.equal(patternOf(w).source, patternOf(lower).source, w);
  same('A lot of', 'a lot of');
  same('Plan B', 'plan b');
  same('vitamin C', 'vitamin c');
  same('TAKE A BREAK', 'take a break');
  assert.ok(hit('A or B', 'tea or coffee'));
});

test('someone·somebody·something 은 맨 앞이면 글자 그대로', () => {
  assert.ok(!hit('someone', 'Mr Dursley was the director of a firm.'));
  assert.ok(hit('someone', 'Someone is here.'));
  assert.ok(!hit('something of a', 'Dursley was the director of a firm.'));
  assert.ok(hit('have something to do with', 'It had nothing to do with you.'));
  assert.ok(hit('remind someone of something', 'You remind me of my father.'));
});

test('자리표시 없는 단어는 지금과 같다', () => {
  assert.ok(hit('abandon', 'They abandoned the ship.'));
  assert.ok(hit('take a break', 'Let us take a break.'));
  assert.ok(!hit('take a break', 'Let us take my break.'));
  assert.equal(patternOf('  '), null);
});

test('be 로 시작하면 am·is·are·was·were·been·being 과 줄임꼴로 찾는다', () => {
  ['He was absent from school.', 'She is absent from work today.', "I'm absent from the meeting.", "I’m absent from the meeting.",
   "They're absent from class.", "He wasn't absent from a single lesson.", 'You have been absent from training.',
   'Being absent from home is hard.', 'Try to be absent from it.'].forEach(s => assert.ok(hit('be absent from', s), s));
  assert.ok(!hit('be absent from', 'Lay it on the bed absent from view.'));
  assert.ok(hit('be in charge of', 'Who is in charge of this ship?'));
});

test('맨 끝의 to do 는 to + 아무 낱말, 중간의 to do 는 글자 그대로', () => {
  assert.ok(hit('have permission to do', 'He had permission to keep asking questions.'));
  assert.ok(hit('have permission to do', 'If I might have permission to approach?'));
  assert.ok(hit('have permission to do', 'You have permission to do it.'));
  assert.ok(!hit('have permission to do', 'You have permission.'));
  assert.ok(!hit('have something to do with', 'It had nothing to say with you.'));
  assert.ok(!hit('make do', 'make it'));
});

test('예문고르기.html 에 넣은 검색어 코드가 word_pattern.js 와 같고, 생성 프롬프트에 자리표시 지시가 있다', () => {
  const fs = require('node:fs'), path = require('node:path');
  const lf = s => s.replace(/\r\n/g, '\n');
  const html = lf(fs.readFileSync(path.join(__dirname, '..', '..', '..', '예문고르기.html'), 'utf8'));
  const m = /\/\* ---- word_pattern\.js 시작[^\n]*\n([\s\S]*?)\n\/\* ---- word_pattern\.js 끝 ---- \*\//.exec(html);
  assert.ok(m, '예문고르기.html 에 word_pattern.js 시작/끝 표시가 없음');
  const src = lf(fs.readFileSync(path.join(__dirname, '..', 'word_pattern.js'), 'utf8')).replace(/\nif \(typeof module[^\n]*\n?$/, '\n').trimEnd();
  assert.equal(m[1], src);
  assert.ok(html.includes("- 단어 속 A, B, sb, sth, one's, oneself, -ing, to do 같은 자리표시는 알맞은 말로 채워 쓴다."));
});

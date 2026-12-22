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

test('대문자 A 는 1~4단어 빈칸, 5단어 이상은 안 걸림', () => {
  assert.ok(hit('make A a regular habit', 'You should make exercise a regular habit.'));
  assert.ok(hit('make A a regular habit', "You've made getting us lost a regular habit, Doctor."));
  assert.ok(!hit('make A a regular habit', 'make a regular habit'));
  assert.ok(!hit('make A a regular habit', 'make it clear that this is a regular habit'));
});

test("sb · sth · one's · oneself", () => {
  assert.ok(hit('remind sb of sth', 'You remind me of my father.'));
  assert.ok(hit("do one's best", 'He did his best.'));
  assert.ok(hit('pride oneself on', 'She prides herself on her cooking.'));
});

test('자리표시가 맨 앞', () => {
  assert.ok(hit('A as well as B', 'cats as well as dogs'));
});

test('자리표시 없는 단어는 지금과 같다', () => {
  assert.ok(hit('abandon', 'They abandoned the ship.'));
  assert.ok(hit('take a break', 'Let us take a break.'));
  assert.ok(!hit('take a break', 'Let us take my break.'));
  assert.equal(patternOf('  '), null);
});

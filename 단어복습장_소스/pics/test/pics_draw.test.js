// 뜻 그림: 앱이 그리는 프롬프트와 답 읽기 (순수 함수). 예문은 모두 지어낸 문장이다.
const test = require('node:test');
const assert = require('node:assert/strict');
const { PIC_DRAW_BATCH, PIC_DRAW_EXAMPLES, buildDrawPrompt, readDrawAnswer } = require('../pics_draw.js');
const { picKey, sceneProblems } = require('../pics_core.js');
const CHARS = require('../chars.json');

const GOOD = '<g data-char="rei" data-x="168" data-y="185" data-h="55"></g>';
const req = (word, extra) => Object.assign({word, senses: [{pos: '동사', text: '뜻 하나'}], example: 'Made up line.', translation: '지어낸 문장.'}, extra);
const pic = (word, extra) => Object.assign({word, kind: 'motion', sense: '뜻', alt: '레이가 선다', scene: GOOD}, extra);
const read = (pictures, reqs) => readDrawAnswer({pictures}, reqs, CHARS);

test('PIC_DRAW_BATCH 는 5', () => { assert.equal(PIC_DRAW_BATCH, 5); });

test('PIC_DRAW_EXAMPLES — 셋, 모두 키 55 이고 검사를 통과한다', () => {
  assert.equal(PIC_DRAW_EXAMPLES.length, 3);
  assert.deepEqual(PIC_DRAW_EXAMPLES.map(e => e.word), ['résumé', 'devise', 'research']);
  for (const e of PIC_DRAW_EXAMPLES) {
    assert.deepEqual(Object.keys(e).sort(), ['alt', 'kind', 'scene', 'sense', 'word']);
    assert.ok(e.alt && e.sense);
    assert.ok(['motion', 'split'].includes(e.kind));
    assert.ok(/data-h="55"/.test(e.scene), e.word);
    assert.ok(!/data-h="(?!55")/.test(e.scene), e.word + ' 에 55 가 아닌 키가 있어요');
    assert.deepEqual(sceneProblems(CHARS, e.scene), [], e.word);
    assert.deepEqual(sceneProblems(CHARS, e.scene, {parse: () => true}), [], e.word);
  }
});

test('buildDrawPrompt — 규칙의 정확한 값이 들어 있다', () => {
  const p = buildDrawPrompt([req('return')]);
  for (const s of ['viewBox 0 0 400 200', '186', 'data-h="55"', '3.4', '#4b3b6b', 'stkS', '@keyframes', 'SMIL', 'both', 'filter="url(#stkS)"']) assert.ok(p.includes(s), s);
  for (const pose of Object.keys(CHARS)) assert.ok(p.includes(pose), pose);
  for (const color of ['#f7a8c4', '#fffdf7', '#c96a97', '#a9dce4', '#fbe6a2', '#bfe9dd', '#d6c4f5', '#c4d8f7', '#ffe0cc', '#cfeaf5']) assert.ok(p.includes(color), color);
  assert.ok(p.includes("'Segoe UI','Apple SD Gothic Neo','Malgun Gothic',sans-serif"));
  assert.ok(p.includes('font-weight="800"'));
});

test('buildDrawPrompt — 예시 장면 셋이 들어 있다', () => {
  const p = buildDrawPrompt([req('return')]);
  for (const e of PIC_DRAW_EXAMPLES) { assert.ok(p.includes(e.scene), e.word); assert.ok(p.includes(e.alt), e.word); }
});

test('buildDrawPrompt — 답 모양과 스스로 확인할 목록, skip 규칙', () => {
  const p = buildDrawPrompt([req('return')]);
  for (const s of ['"pictures"', '"word"', '"kind"', '"sense"', '"alt"', '"scene"', '"skip"', '"reason"', 'motion', 'split', 'metaphor', 'compare']) assert.ok(p.includes(s), s);
  assert.ok(p.includes('스스로 확인'));
  for (const s of ['속이 비었', '포즈', '100%', '400×200', '그림만 보고']) assert.ok(p.includes(s), s);
  assert.ok(/reason.{0,60}예문.{0,30}(옮기지|넣지)/s.test(p), 'skip reason 에 예문을 옮기지 말라는 줄');
});

test('buildDrawPrompt — 요청마다 단어·뜻·예문·해석이 들어 있다', () => {
  const p = buildDrawPrompt([
    req('return', {senses: [{pos: '동사', text: '돌아오다'}, {pos: '명사', text: '귀환'}], example: 'Zed came back at dawn.', translation: '제드는 새벽에 돌아왔다.'}),
    req('résumé', {example: 'Nia sent her papers.', translation: '니아는 서류를 보냈다.'})
  ]);
  for (const s of ['return', '돌아오다', '귀환', 'Zed came back at dawn.', '제드는 새벽에 돌아왔다.', 'résumé', 'Nia sent her papers.', '니아는 서류를 보냈다.']) assert.ok(p.includes(s), s);
});

test('buildDrawPrompt — 메모·lastFail·compare 는 있을 때만 들어간다', () => {
  const plain = buildDrawPrompt([req('return')]);
  assert.ok(!plain.includes('undefined'));
  assert.ok(!plain.includes('메모:'));
  assert.ok(!plain.includes('지난번에'));
  assert.ok(!plain.includes('예문이 둘이에요'));
  const rich = buildDrawPrompt([req('return', {memo: '나나가 주는 쪽', lastFail: {code: 'invalid', reason: '모르는 캐릭터 이름: cat', at: '2026-12-20T00:00:00.000Z'}, example2: 'Made up second.', translation2: '지어낸 둘째.'})]);
  assert.ok(rich.includes('나나가 주는 쪽'));
  assert.ok(rich.includes('모르는 캐릭터 이름: cat'));
  assert.ok(rich.includes('Made up second.') && rich.includes('지어낸 둘째.'));
  assert.ok(rich.includes('예문이 둘이에요') && rich.includes('compare'));
  assert.ok(!rich.includes('undefined'));
});

test('buildDrawPrompt — lastFail 이 글자(reason)만 와도 된다', () => {
  const p = buildDrawPrompt([req('return', {lastFail: 'skip 이었어요'})]);
  assert.ok(!p.includes('undefined'));
});

test('readDrawAnswer — 맞는 장면은 ok', () => {
  const out = read([pic('return', {kind: 'split', sense: '돌아오다', alt: '돌아오는 레이'})], [req('return')]);
  assert.deepEqual(out, [{word: 'return', ok: true, pic: {kind: 'split', scene: GOOD, alt: '돌아오는 레이', sense: '돌아오다'}}]);
});

test('readDrawAnswer — 요청 순서대로 하나씩 나온다', () => {
  const out = read([pic('b'), pic('a')], [req('a'), req('b')]);
  assert.deepEqual(out.map(o => o.word), ['a', 'b']);
  assert.ok(out.every(o => o.ok));
});

test('readDrawAnswer — 모르는 포즈는 invalid + sceneProblems 문구', () => {
  const bad = '<g data-char="cat" data-x="1" data-y="2" data-h="55"></g>';
  const [o] = read([pic('return', {scene: bad})], [req('return')]);
  assert.equal(o.ok, false);
  assert.equal(o.fail.code, 'invalid');
  assert.ok(o.fail.reason.includes(sceneProblems(CHARS, bad)[0]));
  assert.ok(o.fail.reason.includes('모르는 캐릭터 이름'));
});

test('readDrawAnswer — parse 를 sceneProblems 에 넘긴다', () => {
  const [o] = readDrawAnswer({pictures: [pic('return')]}, [req('return')], CHARS, {parse: () => false});
  assert.equal(o.ok, false);
  assert.ok(o.fail.reason.includes('SVG 로 읽지 못했어요'));
});

test('readDrawAnswer — skip 은 code skip + 그 reason', () => {
  const [o] = readDrawAnswer({pictures: [{word: 'the', kind: 'skip', reason: '문법어라 그릴 장면이 없어요'}]}, [req('the')], CHARS);
  assert.deepEqual(o, {word: 'the', ok: false, fail: {code: 'skip', reason: '문법어라 그릴 장면이 없어요'}});
});

test('readDrawAnswer — skip 에 reason 이 없어도 던지지 않는다', () => {
  const [o] = readDrawAnswer({pictures: [{word: 'the', kind: 'skip'}]}, [req('the')], CHARS);
  assert.equal(o.fail.code, 'skip');
  assert.equal(typeof o.fail.reason, 'string');
  assert.ok(o.fail.reason.length > 0);
});

test('readDrawAnswer — reason 은 자르지 않는다 (120자 자르기는 저장하는 쪽 markFailed 가 한다)', () => {
  const [o] = readDrawAnswer({pictures: [{word: 'the', kind: 'skip', reason: '가'.repeat(300)}]}, [req('the')], CHARS);
  assert.equal(o.fail.reason, '가'.repeat(300));
});

test('readDrawAnswer — 빠진 단어는 invalid', () => {
  const out = read([pic('a')], [req('a'), req('b')]);
  assert.equal(out[0].ok, true);
  assert.deepEqual(out[1], {word: 'b', ok: false, fail: {code: 'invalid', reason: 'Claude 가 이 단어를 그리지 않았어요'}});
});

test('readDrawAnswer — 요청에 없는 단어는 버리고, 같은 단어 둘이면 첫 것', () => {
  const out = read([pic('zzz'), pic('a', {alt: '첫째'}), pic('a', {alt: '둘째'})], [req('a')]);
  assert.equal(out.length, 1);
  assert.equal(out[0].pic.alt, '첫째');
});

test('readDrawAnswer — 같은 단어 둘 중 첫 것이 걸리면 그것만 본다(둘째로 건너뛰지 않는다)', () => {
  const out = read([pic('a', {kind: 'dance'}), pic('a')], [req('a')]);
  assert.equal(out[0].ok, false);
});

test('readDrawAnswer — 특수 글자 단어는 picKey 로 맞춰 제 요청에 붙는다', () => {
  for (const [asked, said] of [['résumé', 'Résumé'], ['résumé', ' résumé '], ["o'clock", " O'Clock"], ['Put  off', 'put off']]) {
    const out = read([pic(said)], [req(asked)]);
    assert.equal(out.length, 1, said);
    assert.equal(out[0].word, asked, said);
    assert.equal(out[0].ok, true, said);
    assert.equal(picKey(out[0].word), picKey(asked));
  }
});

test('readDrawAnswer — kind 가 다섯 값 밖이면 invalid', () => {
  for (const kind of ['dance', '', undefined, 3, null, 'Motion']) {
    const [o] = read([pic('a', {kind})], [req('a')]);
    assert.equal(o.ok, false, String(kind));
    assert.equal(o.fail.code, 'invalid');
  }
  for (const kind of ['motion', 'split', 'metaphor', 'compare']) assert.equal(read([pic('a', {kind})], [req('a')])[0].ok, true, kind);
});

test('readDrawAnswer — scene·alt·sense 가 글자가 아니면 invalid', () => {
  for (const key of ['scene', 'alt', 'sense']) for (const v of [undefined, null, 5, ['x'], {a: 1}, '']) {
    const [o] = read([pic('a', {[key]: v})], [req('a')]);
    assert.equal(o.ok, false, key + '=' + JSON.stringify(v));
    assert.equal(o.fail.code, 'invalid');
    assert.ok(o.fail.reason.length > 0);
  }
});

test('readDrawAnswer — 답이 객체가 아니거나 pictures 가 배열이 아니면 전부 invalid, 던지지 않는다', () => {
  const reqs = [req('a'), req('b')];
  for (const answer of [null, undefined, [], {}, 'text', 5, {pictures: 'x'}, {pictures: null}, {pictures: {}}]) {
    const out = readDrawAnswer(answer, reqs, CHARS);
    assert.equal(out.length, 2, JSON.stringify(answer));
    assert.deepEqual(out.map(o => o.word), ['a', 'b']);
    assert.ok(out.every(o => !o.ok && o.fail.code === 'invalid' && o.fail.reason));
  }
});

test('readDrawAnswer — pictures 안에 객체가 아닌 값이 섞여 있어도 던지지 않는다', () => {
  const out = read([null, 7, 'x', [], pic('a')], [req('a')]);
  assert.equal(out.length, 1);
  assert.equal(out[0].ok, true);
});

test('readDrawAnswer — word 가 글자가 아닌 그림은 버린다', () => {
  const out = read([{kind: 'motion', scene: GOOD, alt: 'x', sense: 'y'}, pic('a')], [req('a')]);
  assert.equal(out.length, 1);
  assert.equal(out[0].ok, true);
});

test('readDrawAnswer — ok 결과에는 undefined 값이 없다 (R5)', () => {
  const [o] = read([pic('a', {extra: 'x'})], [req('a')]);
  assert.deepEqual(Object.keys(o.pic).sort(), ['alt', 'kind', 'scene', 'sense']);
  assert.ok(Object.values(o.pic).every(v => v !== undefined));
});

test('readDrawAnswer — 예시 장면은 답으로 와도 ok', () => {
  const answers = PIC_DRAW_EXAMPLES.map(e => Object.assign({}, e));
  const out = readDrawAnswer({pictures: answers}, answers.map(e => req(e.word)), CHARS);
  assert.ok(out.every(o => o.ok), JSON.stringify(out.filter(o => !o.ok)));
});

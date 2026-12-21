// 뜻 그림: 앱이 그리는 프롬프트와 답 읽기 (순수 함수). 예문은 모두 지어낸 문장이다.
const test = require('node:test');
const assert = require('node:assert/strict');
const { PIC_DRAW_BATCH, PIC_DRAW_EXAMPLES, buildDrawPrompt, readDrawAnswer, drawPictures } = require('../pics_draw.js');
const { makePicStore } = require('../pics_store.js');
const { fakeDb } = require('./fake_db.js');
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

test('buildDrawPrompt — 규칙에 캐릭터 자리·캐릭터는 골라 넣기·금지 목록·길이 제한이 들어 있다 (R6a)', () => {
  const p = buildDrawPrompt([req('return')]);
  assert.ok(p.includes('<g data-char') && p.includes('꼭 넣지 않아도 돼요'), '캐릭터는 뜻을 살릴 때만');
  assert.ok(!p.includes('하나 이상 있어야'), '캐릭터 필수 규칙은 없다');
  assert.ok(p.includes('외우기 쉽게 그리기') && p.includes('접미사') && p.includes('구동사'), '외우기 쉬운 그림(조각·구동사) 원칙');
  assert.ok(p.indexOf('split (글자') < p.indexOf('motion.'), '조각으로 풀리면 split 이 motion 보다 먼저');
  for (const s of ['<foreignObject>', 'on…', 'href="http', '20,000']) assert.ok(p.includes(s), s);
});

/* ---- drawPictures ---- */
const AT = new Date('2026-12-21T00:00:00Z');
const setup = () => { const db = fakeDb(); return {db, store: makePicStore(db, {now: () => AT})}; };
/* answer: 답(객체) 또는 (prompt, opts) → 답. 부른 기록은 sample.calls */
function fakeSample(answer) {
  const sample = {calls: [], json: async (prompt, opts) => {
    sample.calls.push({prompt, opts});
    const a = typeof answer === 'function' ? answer(prompt, opts) : answer;
    if (a instanceof Error) throw a;
    return a;
  }};
  return sample;
}
const codeErr = code => Object.assign(new Error(code), {code});
const answerFor = (...words) => ({pictures: words.map(w => pic(w))});
const run = (o) => drawPictures(Object.assign({chars: CHARS, mode: 'fill', words: []}, o));

test('drawPictures — 성공 2장: saved 2, pics 2문서(by·req·v), picq 0', async () => {
  const {db, store} = setup();
  const sample = fakeSample(answerFor('alpha', 'beta'));
  const out = await run({sample, store, words: [req('alpha'), req('beta')]});
  assert.deepEqual(out, {saved: ['alpha', 'beta'], exists: [], failed: [], skipped: [], error: null});
  const docs = Object.keys(db.docs);
  assert.deepEqual(docs.filter(k => k.startsWith('pics/')).sort(), ['pics/alpha', 'pics/beta']);
  assert.equal(docs.filter(k => k.startsWith('picq/')).length, 0);
  const d = db.docs['pics/alpha'];
  assert.equal(d.by, 'app'); assert.equal(d.v, 1); assert.equal(d.at, AT.toISOString());
  assert.equal(d.word, 'alpha');
  assert.deepEqual(Object.keys(d).sort(), ['alt', 'at', 'by', 'kind', 'req', 'scene', 'sense', 'v', 'word']);
  assert.deepEqual(d.req, {word: 'alpha', senses: [{pos: '동사', text: '뜻 하나'}], example: 'Made up line.', translation: '지어낸 문장.'});
  assert.equal(sample.calls.length, 1);
});

test('drawPictures — sample.json 에 {modelTier, cache:false, signal} 을 넘기고, redraw 만 complex', async () => {
  const signal = new AbortController().signal;
  for (const [mode, tier] of [['fill', 'default'], ['new', 'default'], ['one', 'default'], ['redraw', 'complex']]) {
    const {store} = setup();
    const sample = fakeSample(answerFor('alpha'));
    await run({sample, store, mode, signal, words: [req('alpha')]});
    assert.deepEqual(sample.calls[0].opts, {modelTier: tier, cache: false, signal}, mode);
  }
});

test('drawPictures — 요청 이유: one·new 는 new, fill 은 fill, redraw 는 redraw', async () => {
  for (const [mode, reason] of [['one', 'new'], ['new', 'new'], ['fill', 'fill'], ['redraw', 'redraw']]) {
    const {db, store} = setup();
    await run({sample: fakeSample(codeErr('upstream_error')), store, mode, words: [req('alpha')]});
    assert.equal(db.docs['picq/alpha'].reason, reason, mode);
  }
});

test('drawPictures — fill 인데 그림이 이미 있으면 exists, 옛 그림은 그대로, 요청은 지워진다', async () => {
  const {db, store} = setup();
  db.docs['pics/beta'] = {kind: 'motion', scene: GOOD, alt: '옛 그림', sense: '옛', v: 1, at: 'x', by: 'session'};
  const out = await run({sample: fakeSample(answerFor('alpha', 'beta')), store, words: [req('alpha'), req('beta')]});
  assert.deepEqual(out, {saved: ['alpha'], exists: ['beta'], failed: [], skipped: [], error: null});
  assert.equal(db.docs['pics/beta'].alt, '옛 그림');
  assert.ok(!('picq/beta' in db.docs));
});

test('drawPictures — redraw 는 덮어쓰고 옛 fail 사유를 프롬프트에 넣고, 새 요청이라 fail 은 지워진다', async () => {
  const {db, store} = setup();
  db.docs['pics/alpha'] = {kind: 'motion', scene: GOOD, alt: '옛 그림', sense: '옛', v: 1, at: 'x'};
  db.docs['picq/alpha'] = {word: 'alpha', reason: 'redraw', fail: {code: 'invalid', reason: '모르는 캐릭터 이름: cat', at: 'x'}};
  const sample = fakeSample(answerFor('alpha'));
  const out = await run({sample, store, mode: 'redraw', memo: '나나가 주는 쪽', words: [req('alpha')]});
  assert.deepEqual(out.saved, ['alpha']);
  assert.ok(sample.calls[0].prompt.includes('모르는 캐릭터 이름: cat'));
  assert.ok(sample.calls[0].prompt.includes('나나가 주는 쪽'));
  assert.equal(db.docs['pics/alpha'].alt, '레이가 선다');
  assert.ok(!('picq/alpha' in db.docs));
  assert.ok(!('memo' in db.docs['pics/alpha'].req));
});

test('drawPictures — redraw 는 한 장만 쓴다', async () => {
  const {store} = setup();
  const sample = fakeSample(answerFor('alpha'));
  await run({sample, store, mode: 'redraw', words: [req('alpha'), req('beta')]});
  assert.equal((sample.calls[0].prompt.match(/### \d+\. word:/g) || []).length, 1);
});

test('drawPictures — invalid·skip 은 failed 에 들고 picq.fail 이 남는다', async () => {
  const {db, store} = setup();
  const answer = {pictures: [pic('alpha', {scene: '<g data-char="cat_x" data-x="1" data-y="1" data-h="1"></g>'}), {word: 'beta', kind: 'skip', reason: '문법어라 그릴 수 없어요'}, pic('gamma')]};
  const out = await run({sample: fakeSample(answer), store, words: [req('alpha'), req('beta'), req('gamma')]});
  assert.deepEqual(out.saved, ['gamma']);
  assert.deepEqual(out.failed.map(f => [f.word, f.code]), [['alpha', 'invalid'], ['beta', 'skip']]);
  assert.ok(out.failed.every(f => typeof f.reason === 'string' && f.reason));
  assert.equal(db.docs['picq/alpha'].fail.code, 'invalid');
  assert.equal(db.docs['picq/beta'].fail.code, 'skip');
  assert.equal(db.docs['picq/beta'].fail.reason, '문법어라 그릴 수 없어요');
  assert.ok(!('picq/gamma' in db.docs));
  assert.ok(!('pics/alpha' in db.docs));
});

test('drawPictures — 호출 오류는 {error: code} 로, 저장도 fail 도 없고 sample 은 한 번만 부른다', async () => {
  for (const code of ['rate_limited', 'cancelled', 'upstream_error', 'invalid_json']) {
    const {db, store} = setup();
    const sample = fakeSample(codeErr(code));
    const out = await run({sample, store, words: [req('alpha'), req('beta')]});
    assert.deepEqual(out, {saved: [], exists: [], failed: [], skipped: [], error: code});
    assert.equal(sample.calls.length, 1, code);
    assert.deepEqual(Object.keys(db.docs).sort(), ['picq/alpha', 'picq/beta'], code);
    assert.ok(!db.docs['picq/alpha'].fail, code);
  }
});

test('drawPictures — 코드 없는 오류는 upstream_error, 던지지 않는다', async () => {
  const {store} = setup();
  const out = await run({sample: fakeSample(new Error('boom')), store, words: [req('alpha')]});
  assert.equal(out.error, 'upstream_error');
});

test('drawPictures — 한 단어 호출의 refused 는 fail.code refused, 여러 단어면 기록하지 않는다', async () => {
  const one = setup();
  const out = await run({sample: fakeSample(codeErr('refused')), store: one.store, mode: 'one', words: [req('alpha')]});
  assert.equal(out.error, 'refused');
  assert.equal(one.db.docs['picq/alpha'].fail.code, 'refused');
  const many = setup();
  await run({sample: fakeSample(codeErr('refused')), store: many.store, words: [req('alpha'), req('beta')]});
  assert.ok(!many.db.docs['picq/alpha'].fail && !many.db.docs['picq/beta'].fail);
});

test('drawPictures — 한 단어 호출의 invalid_json·empty_completion(답이 잘리거나 비어 있음)도 그 단어의 fail 로 남고, 5단어면 기록하지 않는다', async () => {
  for (const [code, reason] of [['invalid_json', '답이 잘리거나 비어 있었어요'], ['empty_completion', '답이 비어 있었어요']]) {
    const one = setup();
    const out = await run({sample: fakeSample(codeErr(code)), store: one.store, mode: 'one', words: [req('alpha')]});
    assert.equal(out.error, code);
    assert.deepEqual(out.failed, [{word: 'alpha', code, reason}]);
    assert.equal(one.db.docs['picq/alpha'].fail.code, code);
    assert.equal(one.db.docs['picq/alpha'].fail.reason, reason);
    const many = setup(), names = ['a1', 'a2', 'a3', 'a4', 'a5'];
    const bad = await run({sample: fakeSample(codeErr(code)), store: many.store, words: names.map(n => req(n))});
    assert.equal(bad.error, code);
    assert.deepEqual(bad.failed, []);
    for (const n of names) assert.ok(!many.db.docs['picq/' + n].fail, code + ' ' + n);
  }
});

test('drawPictures — 한 단어 invalid_json 은 날답(e.text)으로 잘림·모양 깨짐을 가르고, 사유에는 글자 수만 넣는다', async () => {
  const cut = '{"pictures": [{"word": "alpha", "scene": "<g', short = '{"pictures": []}', broken = '{"pictures": [{"word": "alpha", "scene": "<g a="1"/>"}]}';
  const cases = [
    [Object.assign(codeErr('invalid_json'), {text: cut}), `답이 길어 끝이 잘렸어요 (${cut.length}자)`],
    [Object.assign(codeErr('invalid_json'), {message: 'The reply was cut short by the length limit', text: short}), `답이 길어 끝이 잘렸어요 (${short.length}자)`],
    [Object.assign(codeErr('invalid_json'), {text: broken}), `답 모양(JSON)이 깨져 읽지 못했어요 (${broken.length}자)`],
  ];
  for (const [err, reason] of cases) {
    const one = setup();
    const out = await run({sample: fakeSample(err), store: one.store, mode: 'one', words: [req('alpha')]});
    assert.equal(out.error, 'invalid_json');
    assert.equal(one.db.docs['picq/alpha'].fail.reason, reason);
    assert.ok(!one.db.docs['picq/alpha'].fail.reason.includes('pictures'), '날답 글은 사유에 넣지 않는다');
  }
});

test('drawPictures — fill·new 에 6단어를 주면 5단어만 쓴다', async () => {
  for (const mode of ['fill', 'new']) {
    const {db, store} = setup();
    const names = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
    const sample = fakeSample(answerFor(...names));
    const out = await run({sample, store, mode, words: names.map(n => req(n))});
    assert.equal(out.saved.length, PIC_DRAW_BATCH, mode);
    assert.ok(!sample.calls[0].prompt.includes('"a6"'));
    assert.ok(!('picq/a6' in db.docs) && !('pics/a6' in db.docs));
  }
});

test('drawPictures — 특수 글자 단어는 picKey 로 맞춰 저장하고 문서 id 는 picKey(요청 word)', async () => {
  const {db, store} = setup();
  const out = await run({sample: fakeSample({pictures: [pic('RÉSUMÉ ')]}), store, words: [req('résumé')]});
  assert.deepEqual(out.saved, ['résumé']);
  assert.ok(`pics/${picKey('résumé')}` in db.docs);
});

test('drawPictures — 끝나지 않은 호출이 있으면 busy, sample 은 한 번만, 끝나면 다시 부를 수 있다', async () => {
  const {db, store} = setup();
  let release;
  const sample = fakeSample(() => new Promise(r => { release = () => r(answerFor('alpha')); }));
  const first = run({sample, store, words: [req('alpha')]});
  const second = await run({sample, store, words: [req('beta')]});
  assert.deepEqual(second, {saved: [], exists: [], failed: [], skipped: [], error: 'busy'});
  assert.ok(!('picq/beta' in db.docs) && !('pics/beta' in db.docs), 'busy 호출은 아무것도 쓰지 않는다');
  while (!release) await new Promise(r => setImmediate(r));
  assert.equal(sample.calls.length, 1);
  release();
  assert.deepEqual((await first).saved, ['alpha']);
  const again = await run({sample: fakeSample(answerFor('beta')), store, words: [req('beta')]});
  assert.deepEqual(again.saved, ['beta']);
});

test('drawPictures — 오류가 나도 잠금이 풀린다', async () => {
  const {store} = setup();
  await run({sample: fakeSample(codeErr('rate_limited')), store, words: [req('alpha')]});
  const out = await run({sample: fakeSample(answerFor('alpha')), store, words: [req('alpha')]});
  assert.deepEqual(out.saved, ['alpha']);
});

test('drawPictures — store 가 던져도 잠금이 풀린다', async () => {
  const {store} = setup();
  const broken = Object.assign({}, store, {queueMissing: async () => { throw new Error('store down'); }});
  const real = console.warn; console.warn = () => {};
  let out; try { out = await run({sample: fakeSample(answerFor('alpha')), store: broken, words: [req('alpha')]}); } finally { console.warn = real; }
  assert.equal(out.error, 'upstream_error');
  const again = await run({sample: fakeSample(answerFor('alpha')), store, words: [req('alpha')]});
  assert.deepEqual(again.saved, ['alpha']);
});

test('drawPictures — fill 은 그림이 있는 단어(exists)와 fail 이 남은 단어(skipped)를 Claude 에게 보내지 않는다', async () => {
  const {db, store} = setup();
  db.docs['pics/beta'] = {word: 'beta', kind: 'motion', scene: GOOD, alt: '옛 그림', sense: '옛', v: 1, at: 'x'};
  db.docs['picq/gamma'] = {word: 'gamma', reason: 'fill', fail: {code: 'skip', reason: '어려워요', at: 'x'}};
  const sample = fakeSample(answerFor('alpha', 'beta', 'gamma', 'delta'));
  const out = await run({sample, store, words: [req('alpha'), req('beta'), req('gamma'), req('delta')]});
  assert.deepEqual(out, {saved: ['alpha', 'delta'], exists: ['beta'], failed: [], skipped: ['gamma'], error: null});
  assert.equal(sample.calls.length, 1);
  const p = sample.calls[0].prompt;
  assert.ok(p.includes('"alpha"') && p.includes('"delta"'));
  assert.ok(!p.includes('"beta"') && !p.includes('"gamma"'));
  assert.equal(db.docs['pics/beta'].alt, '옛 그림');
  assert.equal(db.docs['picq/gamma'].fail.code, 'skip');
});

test('drawPictures — 모두 걸러지면 sample 을 부르지 않고 오류도 없다', async () => {
  for (const mode of ['fill', 'new', 'one']) {
    const {db, store} = setup();
    db.docs['pics/beta'] = {word: 'beta', kind: 'motion', scene: GOOD, alt: '옛', sense: '옛', v: 1, at: 'x'};
    db.docs['picq/gamma'] = {word: 'gamma', reason: 'fill', fail: {code: 'invalid', reason: 'x', at: 'x'}};
    const sample = fakeSample(answerFor('beta', 'gamma'));
    const words = mode === 'one' ? [req('beta')] : [req('beta'), req('gamma')];
    const out = await run({sample, store, mode, words});
    assert.equal(sample.calls.length, 0, mode);
    assert.equal(out.error, null, mode);
    assert.deepEqual(out.saved, [], mode);
    assert.deepEqual(out.exists, ['beta'], mode);
    assert.deepEqual(out.skipped, mode === 'one' ? [] : ['gamma'], mode);
  }
});

test('drawPictures — redraw 는 fail 이 남은 단어도 다시 그린다', async () => {
  const {db, store} = setup();
  db.docs['picq/alpha'] = {word: 'alpha', reason: 'fill', fail: {code: 'invalid', reason: '모르는 캐릭터', at: 'x'}};
  const sample = fakeSample(answerFor('alpha'));
  const out = await run({sample, store, mode: 'redraw', words: [req('alpha')]});
  assert.equal(sample.calls.length, 1);
  assert.deepEqual(out, {saved: ['alpha'], exists: [], failed: [], skipped: [], error: null});
});

test('drawPictures — sample 이 없으면 요청만 쌓고 not_declared', async () => {
  const {db, store} = setup();
  const out = await run({sample: undefined, store, words: [req('alpha')]});
  assert.equal(out.error, 'not_declared');
  assert.ok('picq/alpha' in db.docs);
});

test('drawPictures — 저장이 실패하면 failed 에 save_failed 로 알리고 fail 은 기록하지 않는다', async () => {
  const {db, store} = setup();
  db.failIf = (op, p) => op === 'set' && p === 'pics/alpha';
  const real = console.warn; console.warn = () => {};
  let out; try { out = await run({sample: fakeSample(answerFor('alpha')), store, words: [req('alpha')]}); } finally { console.warn = real; }
  assert.deepEqual(out.saved, []);
  assert.deepEqual(out.failed.map(f => [f.word, f.code]), [['alpha', 'save_failed']]);
  assert.ok(!db.docs['picq/alpha'].fail);
});

test('drawPictures — fail 사유에 예문·해석 글이 그대로 들어 있으면 바꿔 쓴다 (R6b)', async () => {
  const {db, store} = setup();
  const w = req('alpha', {example: 'The made-up fox waved at nobody.', translation: '지어낸 여우가 아무에게도 손 흔들었다.'});
  const answer = {pictures: [{word: 'alpha', kind: 'skip', reason: 'The made-up fox waved at nobody. 는 그리기 어려워요'}]};
  const out = await run({sample: fakeSample(answer), store, words: [w]});
  assert.equal(out.failed[0].reason, '그리기 어려운 단어예요');
  assert.equal(db.docs['picq/alpha'].fail.reason, '그리기 어려운 단어예요');
  const t = setup();
  const answer2 = {pictures: [{word: 'alpha', kind: 'skip', reason: '해석 지어낸 여우가 아무에게도 손 흔들었다. 라서요'}]};
  await run({sample: fakeSample(answer2), store: t.store, words: [w]});
  assert.equal(t.db.docs['picq/alpha'].fail.reason, '그리기 어려운 단어예요');
});

test('drawPictures — 단어가 없으면 아무것도 하지 않는다', async () => {
  const {store} = setup();
  const sample = fakeSample(answerFor('alpha'));
  assert.deepEqual(await run({sample, store, words: []}), {saved: [], exists: [], failed: [], skipped: [], error: null});
  assert.equal(sample.calls.length, 0);
});

test('drawPictures — parse 를 안 주면 DOMParser 가 있을 때 만들어 쓰고, 받은 글을 다시 감싸지 않는다 (R3·R4)', async () => {
  const seen = [];
  global.DOMParser = class { parseFromString(text, type) { seen.push([text, type]); return {getElementsByTagName: () => (text.includes('BAD') ? [{}] : [])}; } };
  try {
    const {store} = setup();
    const out = await run({sample: fakeSample({pictures: [pic('alpha'), pic('beta', {scene: GOOD + '<!--BAD-->'})]}), store, words: [req('alpha'), req('beta')]});
    assert.deepEqual(out.saved, ['alpha']);
    assert.deepEqual(out.failed.map(f => f.code), ['invalid']);
    assert.equal(seen.length, 2);
    assert.deepEqual(seen[0], ['<svg xmlns="http://www.w3.org/2000/svg">' + GOOD + '</svg>', 'image/svg+xml']);
  } finally { delete global.DOMParser; }
});

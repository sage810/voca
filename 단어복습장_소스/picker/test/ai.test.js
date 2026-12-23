// 예문고르기: AI 를 Claude(sample)로 — 프롬프트 · 묶음 · 멈춤
const test = require('node:test');
const assert = require('node:assert/strict');
const { pickPrompt, translatePrompt, batchPickPrompt, packBatches, askJson, aiErrorText, runBatches } = require('../ai.js');

const bytes = s => Buffer.byteLength(s, 'utf8');
const item = (n, size = 50) => ({word: 'word' + n, meaning: '뜻' + n, blocks: ['작품: 지어낸 작품\n  ▶ 문장: ' + 'x'.repeat(size)]});

test('pickPrompt: 지금 예문고르기와 같은 지시 · 번호 붙은 후보', () => {
  const p = pickPrompt({word: 'resume', meaning: '이력서', blocks: ['블록A', '블록B']});
  assert.match(p, /^너는 토익 단어 학습용 Anki 카드를 만드는 도우미다/);
  assert.match(p, /단어장 뜻: 이력서/);
  assert.match(p, /\[1\] 블록A\n\n\[2\] 블록B/);
  assert.match(p, /최대 6개 골라라/);
  assert.match(p, /해석 규칙:/);
  assert.match(p, /"picks":\[\{"no":3/);
});

test('pickPrompt: 후보가 없으면 (없음)', () => assert.match(pickPrompt({word: 'a', meaning: 'b', blocks: []}), /\(없음\)/));

test('translatePrompt: 블록과 출력 형식', () => {
  const p = translatePrompt({word: 'resume', meaning: '이력서', block: '작품: X\n  ▶ 문장: Send me your resume.'});
  assert.match(p, /▶ 문장을 자연스러운 한국어로 해석해라/);
  assert.match(p, /Send me your resume\./);
  assert.match(p, /\{"translation":"\.\.\."\}/);
});

test('batchPickPrompt: 단어마다 번호가 1부터, words 배열로 답하게', () => {
  const p = batchPickPrompt([item(1), item(2)]);
  assert.match(p, /### 단어 1\n단어: word1/);
  assert.match(p, /### 단어 2\n단어: word2[\s\S]*\[1\] /);
  assert.match(p, /\{"words":\[\{"word":/);
});

test('packBatches: 묶음 프롬프트가 maxBytes 이하, 단어 수 이하, 순서 유지', () => {
  const items = Array.from({length: 10}, (_, i) => item(i, 3000));
  const batches = packBatches(items, 10000, 6);
  assert.ok(batches.length > 1);
  batches.forEach(b => { assert.ok(bytes(batchPickPrompt(b)) <= 10000); assert.ok(b.length <= 6); });
  assert.deepEqual(batches.flat().map(x => x.word), items.map(x => x.word));
  assert.ok(packBatches(items.slice(0, 3), 1e6, 6).length === 1);
});

test('askJson: sample.json 을 default 등급으로', async () => {
  let seen;
  const out = await askJson({json: async (p, o) => { seen = [p, o]; return {ok: 1}; }}, 'P');
  assert.deepEqual(out, {ok: 1});
  assert.deepEqual(seen, ['P', {modelTier: 'default'}]);
});

test('aiErrorText 문구', () => {
  assert.equal(aiErrorText('not_granted'), 'Claude 사용을 허용하지 않아서 AI 없이 골라요. 페이지를 다시 열면 다시 물어봐요.');
  assert.equal(aiErrorText('rate_limited'), 'Claude 사용량이 잠시 꽉 찼어요. 조금 뒤에 다시 눌러 주세요.');
  assert.equal(aiErrorText('invalid_json'), "AI 답을 읽지 못했어요. '다시 찾기'를 눌러 주세요.");
  assert.equal(aiErrorText('whatever'), 'AI에 연결하지 못했어요. 다시 시도해 주세요.');
});

test('runBatches: rate_limited 에서 멈추고 다시 시도하지 않는다', async () => {
  let calls = 0; const got = [];
  const sample = {json: async p => { calls++; if (calls === 2) throw {code: 'rate_limited'}; return {words: [{word: 'word0', meaning: [], picks: [{no: 1, sense: 's', translation: 't'}]}, {word: 'word1', meaning: [], picks: []}]}; }};
  const r = await runBatches({sample, batches: [[item(0), item(1)], [item(2)], [item(3)]], onResult: (it, res) => got.push([it.word, res])});
  assert.equal(r.stoppedBy, 'rate_limited');
  assert.equal(calls, 2);
  assert.deepEqual(got.map(g => g[0]), ['word0', 'word1']);
  assert.equal(got[0][1].picks.length, 1);
});

test('runBatches: invalid_json 묶음은 오류로 두고 다음 묶음은 계속', async () => {
  let calls = 0; const got = [];
  const sample = {json: async () => { calls++; if (calls === 1) throw {code: 'invalid_json'}; return {words: [{word: 'word2', meaning: [], picks: []}]}; }};
  const r = await runBatches({sample, batches: [[item(0), item(1)], [item(2)]], onResult: (it, res) => got.push([it.word, res])});
  assert.equal(r.stoppedBy, null);
  assert.equal(got.length, 3);
  assert.ok(got[0][1].error && got[1][1].error);
  assert.ok(!got[2][1].error);
});

// 최종 검토 I2: '다시 찾기'·'다시 해석'은 5분 저장된 답을 다시 받지 않게 cache:false
test('askJson: fresh 면 cache:false, 아니면 기본(저장된 답 재사용 허용)', async () => {
  const seen = [];
  const sample = {json: async (p, o) => { seen.push(o); return {}; }};
  await askJson(sample, 'P', {fresh: true});
  await askJson(sample, 'P');
  assert.deepEqual(seen[0], {modelTier: 'default', cache: false});
  assert.deepEqual(seen[1], {modelTier: 'default'});
});

/* ---- 대본 기반 예문 생성 ---- */
const { genPrompt, cleanGen } = require('../ai.js');
const WORKS = [{name: '해리포터 1권', en: "Harry Potter and the Sorcerer's Stone"}, {name: '존 윅', en: ''}];
const gen = (sentence, work, extra = {}) => ({sentence, work, sense: '여유가 있다', translation: '해석', ...extra});
const hasAfford = s => /\bafford/i.test(s);

test('genPrompt: 단어 · 뜻 · 작품 목록(원제) · 5개 · 실제 줄거리 지시', () => {
  const p = genPrompt({word: 'afford', meaning: '~할 여유가 있다', works: WORKS});
  assert.match(p, /^너는 토익 단어 학습용 Anki 카드를 만드는 도우미다/);
  assert.match(p, /단어: afford\n단어장 뜻: ~할 여유가 있다/);
  assert.match(p, /- 해리포터 1권 \(Harry Potter and the Sorcerer's Stone\)\n- 존 윅\n/);
  assert.match(p, /정확히 5개/);
  assert.match(p, /실제로 나오는 인물·사건·장면만/);
  assert.match(p, /"work":"\.\.\."/);
  assert.doesNotMatch(p, /▶/);
});

test('cleanGen: 단어가 없는 문장 · 목록에 없는 작품은 버린다', () => {
  const r = {items: [gen('He could not afford it.', '해리포터 1권'), gen('He had no money.', '해리포터 1권'), gen('We can afford it.', '겨울왕국')]};
  assert.deepEqual(cleanGen(r, {works: WORKS, has: hasAfford}), [{s: 'He could not afford it.', work: '해리포터 1권', sense: '여유가 있다', tr: '해석'}]);
});

test('cleanGen: 작품 이름·문장 앞뒤 공백을 다듬고 5개까지만', () => {
  const r = {items: Array.from({length: 7}, (_, i) => gen(` I can afford ${i}. `, ' 존 윅 '))};
  const out = cleanGen(r, {works: WORKS, has: hasAfford});
  assert.equal(out.length, 5);
  assert.deepEqual(out[0], {s: 'I can afford 0.', work: '존 윅', sense: '여유가 있다', tr: '해석'});
});

test('cleanGen: 엉뚱한 답이면 빈 배열', () => {
  for (const r of [null, {}, {items: 'x'}, {items: [null, {sentence: 1, work: '존 윅'}, {sentence: 'afford', work: 3}]}])
    assert.deepEqual(cleanGen(r, {works: WORKS, has: hasAfford}), []);
});

/* ---- 단어만 적힌 파일: 뜻 찾기 ---- */
const { meaningsPrompt, cleanMeanings } = require('../ai.js');

test('meaningsPrompt: 번호 붙은 단어 목록 · 자주 쓰이는 뜻 1~3개 · words 배열로 답하게', () => {
  const p = meaningsPrompt(['bring', 'take care of']);
  assert.match(p, /^너는 토익 단어 학습용 Anki 카드를 만드는 도우미다/);
  assert.match(p, /단어 목록:\n1\. bring\n2\. take care of\n/);
  assert.match(p, /자주 쓰이는 뜻만 1~3개/);
  assert.match(p, /"words":\[\{"word":"strive"/);
});

test('cleanMeanings: 단어 순서대로 뜻 글자만, 같은 품사 덩어리는 쉼표로 잇기', () => {
  const r = {words: [
    {word: 'issue', meaning: [{pos: '명사', text: '문제,  쟁점'}, {pos: '동사', text: '발행하다'}]},
    {word: 'bring', meaning: [{pos: '동사', text: '가져오다'}]},
  ]};
  assert.deepEqual(cleanMeanings(r, ['bring', 'issue']), ['가져오다', '문제, 쟁점, 발행하다']);
});

test('cleanMeanings: 이름이 안 맞으면 자리로, 못 찾은 단어·엉뚱한 답은 빈 글자', () => {
  assert.deepEqual(cleanMeanings({words: [{word: 'Bring', meaning: [{pos: '동사', text: '가져오다'}]}, {word: 'zzyzx', meaning: []}]}, ['bring', 'zzyzx']), ['가져오다', '']);
  for (const r of [null, {}, {words: 'x'}, {words: [null]}]) assert.deepEqual(cleanMeanings(r, ['a', 'b']), ['', '']);
});

test('genPrompt: 단어 속 자리표시(A · -ing 등)는 알맞은 말로 채우라고 한다', () => {
  const p = genPrompt({word: 'make A a regular habit', meaning: 'A하는 습관을 들이다', works: [{name: '닥터 후'}]});
  assert.ok(p.includes("- 단어 속 A, B, sb, sth, one's, oneself, -ing, to do 같은 자리표시는 알맞은 말로 채워 쓴다."));
});

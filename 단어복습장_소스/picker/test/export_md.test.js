// 예문고르기 MD 내려받기: 단어 · 뜻 · 예문 · 예문 해석을 단어별로 묶은 마크다운
const test = require('node:test');
const assert = require('node:assert/strict');
const { mdLines, mdTitle, buildMarkdown, parseMarkdown } = require('../export_md.js');

test('parseMarkdown: buildMarkdown 을 거꾸로 — 덱 이름 · 품사별 뜻 · 예문 HTML(<b>) · 해석, 예문 없는 단어는 빈 칸', () => {
  const md = buildMarkdown('노랭이::03.800점::DAY01', [
    {word: 'apprentice', meaning: '<span class="pos pos-noun">명사</span>견습생, 도제', example: 'I am his <b>apprentice</b>.', translation: "'내가 그의 견습생이다.'", source: '해리포터 1권'},
    {word: 'cease', meaning: '<span class="pos pos-verb">동사</span>그치다<br><span class="pos pos-noun">명사</span>중지 (계획·제의)', example: '', translation: ''},
    {word: 'make A a regular habit', meaning: 'A 하는 습관을 들이다', example: "You can't <b>make drinking</b> alone <b>a regular habit</b>.", translation: '습관으로 만들면 안 돼.'},
    {word: 'a*b', meaning: '별', example: '- Where? <b>a*b</b> &amp; &lt;i&gt; 1. x', translation: '# 해석 &amp; 끝'},
  ]);
  const r = parseMarkdown(md);
  assert.equal(r.deck, '노랭이::03.800점::DAY01');
  assert.deepEqual(r.rows, [
    {word: 'apprentice', senses: [{pos: '명사', text: '견습생, 도제'}], example: 'I am his <b>apprentice</b>.', translation: "'내가 그의 견습생이다.'", example2: '', translation2: '', source: '해리포터 1권'},
    {word: 'cease', senses: [{pos: '동사', text: '그치다'}, {pos: '명사', text: '중지 (계획·제의)'}], example: '', translation: '', example2: '', translation2: '', source: ''},
    {word: 'make A a regular habit', senses: [{pos: '', text: 'A 하는 습관을 들이다'}], example: "You can't <b>make drinking</b> alone <b>a regular habit</b>.", translation: '습관으로 만들면 안 돼.', example2: '', translation2: '', source: ''},
    {word: 'a*b', senses: [{pos: '', text: '별'}], example: '- Where? <b>a*b</b> &amp; &lt;i&gt; 1. x', translation: '# 해석 &amp; 끝', example2: '', translation2: '', source: ''},
  ]);
});

test('parseMarkdown: 둘째 인용 블록은 둘째 예문(example2 · translation2)', () => {
  const md = buildMarkdown('', [{word: 'lie', meaning: '눕다', example: 'I <b>lie</b> down.', translation: '나는 눕는다.', example2: 'I <b>lay</b> it.', translation2: '나는 그것을 놓았다.'}]);
  const [r] = parseMarkdown(md).rows;
  assert.deepEqual([r.example, r.translation, r.example2, r.translation2], ['I <b>lie</b> down.', '나는 눕는다.', 'I <b>lay</b> it.', '나는 그것을 놓았다.']);
});

test('buildMarkdown: 출처는 예문 아래 **출처** 줄(둘째 예문이 있으면 그 뒤), 출처가 없으면 줄 없음', () => {
  assert.equal(buildMarkdown('', [{word: 'a', meaning: '뜻', example: 'An <b>a</b>.', translation: '하나.', source: '가디언즈 오브 갤럭시'}]),
    ['## a', '', '**뜻** 뜻', '', '> An **a**.', '>', '> 하나.', '', '**출처** 가디언즈 오브 갤럭시', ''].join('\n'));
  const md = buildMarkdown('', [{word: 'lie', meaning: '눕다', example: 'I <b>lie</b>.', translation: '', example2: 'I <b>lay</b> it.', translation2: '', source: '해리포터 1권 · AI 생성'}]);
  assert.ok(md.endsWith('> I **lay** it.\n\n**출처** 해리포터 1권 · AI 생성\n'));
  assert.equal(parseMarkdown(md).rows[0].source, '해리포터 1권 · AI 생성');
  assert.equal(parseMarkdown(md).rows[0].example2, 'I <b>lay</b> it.');
  assert.ok(!buildMarkdown('', [{word: 'b', meaning: '뜻', example: 'A <b>b</b>.', translation: '', source: ''}]).includes('출처'));
});

test('parseMarkdown: 해석 없는 예문 · 제목 없는 글 · 마크다운이 아닌 글', () => {
  assert.deepEqual(parseMarkdown('## x\n\n**뜻** 엑스\n\n> An **x**.\n'), {deck: '', rows: [{word: 'x', senses: [{pos: '', text: '엑스'}], example: 'An <b>x</b>.', translation: '', example2: '', translation2: '', source: ''}]});
  assert.deepEqual(parseMarkdown('apple\t사과\n'), {deck: '', rows: []});
});

test('buildMarkdown: 제목 + 단어별 묶음(뜻 · 예문 · 해석), 예문 없는 단어는 단어·뜻만', () => {
  const md = buildMarkdown('노랭이::DAY 03', [
    {word: 'abandon', meaning: '<span class="pos pos-verb">동사</span>버리다, 포기하다', example: 'I will never <b>abandon</b> you.', translation: '난 절대 널 버리지 않을 거야.'},
    {word: 'cease', meaning: '<span class="pos pos-verb">동사</span>그치다<br><span class="pos pos-noun">명사</span>중지', example: '', translation: ''},
  ]);
  assert.equal(md, [
    '# 노랭이 › DAY 03', '',
    '## abandon', '',
    '**뜻** [동사] 버리다, 포기하다', '',
    '> I will never **abandon** you.', '>', '> 난 절대 널 버리지 않을 거야.', '',
    '## cease', '',
    '**뜻** [동사] 그치다 · [명사] 중지', '',
  ].join('\n'));
});

test('buildMarkdown: 제목이 비면 # 줄 없음 · 뜻이 비면 뜻 줄 없음 · 해석 없는 예문은 예문만', () => {
  assert.equal(buildMarkdown('', [{word: 'x', meaning: '', example: 'An <b>x</b>.', translation: ''}]),
    ['## x', '', '> An **x**.', ''].join('\n'));
});

test('mdLines: 글자 엔티티를 풀고 소리 태그는 빼고 마크다운 기호는 글자로 남긴다', () => {
  assert.deepEqual(mdLines('Tom &amp; Jerry&#39;s *best* &lt;b&gt; snake_case&nbsp;x [sound:a.mp3]'),
    ["Tom & Jerry's \\*best\\* \\<b> snake\\_case x"]);
});

test('mdLines: <br> · <div> 로 줄을 나누고 빈 줄과 겹친 공백은 정리', () => {
  assert.deepEqual(mdLines('<div>1. 버리다</div><div>2.  포기하다</div><br><br>'), ['1. 버리다', '2. 포기하다']);
});

test('mdLines: 굵게 앞뒤 공백은 ** 밖으로 · 빈 굵게는 지움 · 그 밖 태그는 글자만', () => {
  assert.deepEqual(mdLines('I <b>gave up </b>smoking'), ['I **gave up** smoking']);
  assert.deepEqual(mdLines('a<b> </b>b'), ['a b']);
  assert.deepEqual(mdLines('<span style="color:red">red</span> <i>it</i> <strong>st</strong>'), ['red it **st**']);
});

test('buildMarkdown: 자막의 "- 대사" 처럼 줄 맨 앞 기호가 목록으로 읽히지 않게', () => {
  const md = buildMarkdown('', [{word: 'w', meaning: '뜻', example: '- Where?<br>- Home.', translation: '- 어디?<br>1. 집.'}]);
  assert.equal(md, ['## w', '', '**뜻** 뜻', '', '> \\- Where?', '> \\- Home.', '>', '> \\- 어디?', '> 1\\. 집.', ''].join('\n'));
});

test('예문고르기.html 에 넣은 마크다운 코드가 export_md.js 와 같다', () => {
  const fs = require('node:fs'), path = require('node:path');
  const lf = s => s.replace(/\r\n/g, '\n');
  const html = lf(fs.readFileSync(path.join(__dirname, '..', '..', '..', '예문고르기.html'), 'utf8'));
  const m = /\/\* ---- export_md\.js 시작[^\n]*\n([\s\S]*?)\n\/\* ---- export_md\.js 끝 ---- \*\//.exec(html);
  assert.ok(m, '예문고르기.html 에 export_md.js 시작/끝 표시가 없음');
  const src = lf(fs.readFileSync(path.join(__dirname, '..', 'export_md.js'), 'utf8')).replace(/\nif \(typeof module[^\n]*\n?$/, '\n').trimEnd();
  assert.equal(m[1], src);
});

test('buildMarkdown: 둘째 예문(example2·translation2)은 첫 인용 블록 뒤에 빈 줄을 두고 같은 모양으로 · 없으면 출력이 그대로', () => {
  const base = {word: 'report', meaning: '<span class="pos">동사</span>알리다<br><span class="pos">명사</span>보고서', example: 'Nana will <b>report</b> the news.', translation: '나나가 소식을 알릴 것이다.'};
  assert.equal(buildMarkdown('', [{...base, example2: 'Rei read the <b>report</b> twice.', translation2: '레이는 그 보고서를 두 번 읽었다.'}]), [
    '## report', '',
    '**뜻** [동사] 알리다 · [명사] 보고서', '',
    '> Nana will **report** the news.', '>', '> 나나가 소식을 알릴 것이다.', '',
    '> Rei read the **report** twice.', '>', '> 레이는 그 보고서를 두 번 읽었다.', '',
  ].join('\n'));
  assert.equal(buildMarkdown('', [{...base, example2: '', translation2: ''}]), buildMarkdown('', [base]));   // 빈 둘째 예문은 없는 것과 같다
  assert.equal(buildMarkdown('', [{word: 'w', meaning: '', example: '', translation: '', example2: 'A <b>w</b>.'}]), ['## w', '', '> A **w**.', ''].join('\n'));
});

test('export_md.js 는 앱 <script> 안에 그대로 들어가므로 </script 와 <!-- 가 없다', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'export_md.js'), 'utf8');
  assert.ok(!src.includes('</script') && !src.includes('<!--'));
});

test('mdTitle: Anki 하위 덱 :: 를 › 로', () => {
  assert.equal(mdTitle('노랭이::DAY 03'), '노랭이 › DAY 03');
  assert.equal(mdTitle(' 26.12.03. '), '26.12.03.');
  assert.equal(mdTitle(null), '');
});

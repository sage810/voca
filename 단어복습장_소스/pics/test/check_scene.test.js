// 장면 확인 도구(pics/check_scene.mjs): 정지·움직임 사진 5장 + 망가진 장면은 사진 없이 거절(판단 R22)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { composeScene } = require('../pics_core.js');
const CHARS = require('../chars.json');

const TOOL = path.join(__dirname, '..', 'check_scene.mjs');
const FIXTURE = path.join(__dirname, 'fixtures', 'return.scene.svg');
const REI = 'data-char="rei" data-x="168" data-y="185" data-h="110"';
const load = () => import('../check_scene.mjs');                  // ESM 도구는 동적으로 가져온다 (가져와도 명령줄 도구는 돌지 않는다)
const run = (...args) => spawnSync(process.execPath, [TOOL, ...args], {encoding: 'utf8', timeout: 90000});
async function withTmp(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'voca-check-scene-'));
  try { return await fn(dir); } finally { fs.rmSync(dir, {recursive: true, force: true}); }
}
const pngSize = file => { const b = fs.readFileSync(file); assert.equal(b.subarray(1, 4).toString('latin1'), 'PNG', file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('픽스처 장면 → 사진 5장(800×400): 움직이는 사진은 정지 사진과 다르고 서로도 다르다', {timeout: 120000}, () => withTmp(dir => {
  const out = path.join(dir, 'out');
  const r = run(FIXTURE, out);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const bytes = {};
  for (const name of ['still', 'play_0.7', 'play_1.4', 'play_2.1', 'end']) {
    const file = path.join(out, name + '.png');
    assert.ok(fs.existsSync(file), name + '.png 가 없어요');
    assert.deepEqual(pngSize(file), [800, 400], name);
    assert.ok(r.stdout.includes(file), name + ' 경로를 알려 주지 않았어요');
    bytes[name] = fs.readFileSync(file);
  }
  assert.ok(!bytes.still.equals(bytes['play_1.4']), '1.4초 사진이 정지 사진과 같아요 — 움직이지 않아요');
  const moving = ['still', 'play_0.7', 'play_1.4', 'play_2.1'].map(n => bytes[n].toString('base64'));
  assert.equal(new Set(moving).size, 4, '0.7·1.4·2.1초 사진이 서로 같아요 — 시간이 흐르지 않아요');
  assert.match(r.stdout, /움직임/);                                // 한 줄 요약
}));

test('R22 CLI — 모르는 캐릭터 이름: 이름과 포즈를 알리고 종료 코드 1, 사진도 폴더도 만들지 않는다', async () => withTmp(async dir => {
  const scene = path.join(dir, 'bad.scene.svg'), out = path.join(dir, 'out');
  const text = `<g ${REI}></g><g data-char="nobody" data-x="1" data-y="1" data-h="1"></g>`;
  fs.writeFileSync(scene, text);
  const r = run(scene, out);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /모르는 캐릭터 이름: nobody \(쓸 수 있는 포즈: rei, nana, rei_wave/);
  assert.equal(fs.existsSync(out), false);
  const { checkScene, SceneError } = await load();                // 함수로 불러도 같다: 던지고, 아무것도 쓰지 않는다
  await assert.rejects(checkScene(text, out), e => e instanceof SceneError && /모르는 캐릭터 이름: nobody/.test(e.message));
  assert.equal(fs.existsSync(out), false);
}));

test('R22 CLI — 아는 캐릭터인데 자리 값이 틀림: 자리와 속성을 알리고 종료 코드 1, 사진도 폴더도 만들지 않는다', async () => withTmp(async dir => {
  const scene = path.join(dir, 'bad.scene.svg'), out = path.join(dir, 'out');
  const text = `<g ${REI}></g><g data-char="nana" data-x="40" data-y="185"></g>`;     // 둘째 자리에 data-h 가 없다
  fs.writeFileSync(scene, text);
  const r = run(scene, out);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /nana 자리\(2번째\).*data-h/);
  assert.equal(fs.existsSync(out), false);
  const { checkScene, SceneError } = await load();
  await assert.rejects(checkScene(text, out), e => e instanceof SceneError && /nana 자리\(2번째\).*data-h/.test(e.message));
  assert.equal(fs.existsSync(out), false);
}));

test('SVG 로 읽을 수 없는 장면(& 가 그대로 들어 있음): 브라우저가 알려 주면 종료 코드 1, 사진 없이 브라우저도 정리하고 끝낸다', {timeout: 120000}, () => withTmp(dir => {
  const scene = path.join(dir, 'broken.scene.svg'), out = path.join(dir, 'out');
  fs.writeFileSync(scene, `<g ${REI}></g><text x="20" y="40">Tom & Jerry</text>`);          // & 는 &amp; 로 써야 SVG 가 된다
  const r = run(scene, out);                                                              // 브라우저가 안 꺼졌으면 이 호출이 끝나지 않는다
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /SVG 그림으로 읽지 못했어요/);
  assert.equal(fs.existsSync(path.join(out, 'still.png')), false);
}));

test('CLI — 인자가 모자라면 사용법을 알리고 종료 코드 2', () => {
  const r = run();
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /사용법/);
  assert.equal(run(path.join(os.tmpdir(), 'voca-check-scene-없는파일.svg'), path.join(os.tmpdir(), 'x')).status, 2);   // 못 읽는 파일도 2
});

test('validateScene — 그릴 수 있는 장면은 문제 없음(픽스처 · 소품만 · 따옴표·속성 순서가 다른 자리)', async () => {
  const { validateScene } = await load();
  assert.deepEqual(validateScene(fs.readFileSync(FIXTURE, 'utf8')), []);
  assert.deepEqual(validateScene('<line x1="0" x2="9"/><g data-char="rei" data-x="100" data-y="185" data-h="55"></g>'), []);
  assert.deepEqual(validateScene(`<g ${REI}/><g class="m" data-h='100' data-y='185' data-x='50' data-char='nana_wave' transform="scale(-1 1)"> </g>`), []);
});

test('validateScene — 빈 장면은 거절', async () => {
  const { validateScene } = await load();
  assert.equal(validateScene('').length, 1); assert.equal(validateScene(' \n\t').length, 1);
});

// ── 최종 검토 F6: SMIL 애니메이션은 앱이 멈출 수 없다 — 앱은 CSS animation 반복 횟수·none 으로만 3번/1번/멈춤을 정한다 ──
test('SMIL 애니메이션(<animate>·<animateTransform>·<animateMotion>·<set>)은 거절: 종료 코드 1, 사진도 폴더도 만들지 않는다', async () => withTmp(async dir => {
  const { validateScene } = await load();
  const MSG = '움직임은 CSS @keyframes 만 써요 — SMIL(<animate>·<set>)은 앱이 반복 횟수를 정할 수 없어요';
  const smil = [
    '<animate attributeName="opacity" from="0" to="1" dur="1s" repeatCount="indefinite"/>',
    '<animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="2s"/>',
    '<animateMotion path="M0,0 L50,0" dur="2s"></animateMotion>',
    '<set attributeName="fill" to="#fbe6a2" begin="1s"/>'
  ];
  for (const tag of smil) assert.deepEqual(validateScene(`<g ${REI}></g><rect x="9" y="9" width="9" height="9">${tag}</rect>`), [MSG], tag);   // 캐릭터가 멀쩡해도 SMIL 하나로 거절한다
  assert.deepEqual(validateScene(`<style>@keyframes hop{50%{transform:translateY(-9px)}}.m{animation:hop 2s both}</style><g class="m" ${REI}></g>`), []);   // CSS @keyframes 는 그대로 된다
  const problems = validateScene(`<g data-char="nobody" data-x="1" data-y="1" data-h="1"></g>${smil[0]}`);                                       // 다른 문제와 섞이면 둘 다 알린다
  assert.equal(problems.length, 2); assert.match(problems[0], /모르는 캐릭터 이름: nobody/); assert.equal(problems[1], MSG);
  const scene = path.join(dir, 'smil.scene.svg'), out = path.join(dir, 'out');
  fs.writeFileSync(scene, `<g ${REI}></g><rect x="9" y="9" width="9" height="9">${smil[3]}</rect>`);
  const r = run(scene, out);                                                                                                                       // 명령줄도 장면 글만 읽고 브라우저를 띄우기 전에 거른다
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.ok(r.stderr.includes(MSG), r.stderr);
  assert.equal(fs.existsSync(out), false);
}));

test('validateScene — 모르는 이름: 한 번에 모두(겹치는 이름은 한 번만), 쓸 수 있는 포즈 10개와 함께', async () => {
  const { validateScene } = await load();
  const bad = (name, n) => `<g data-char="${name}" data-x="${n}" data-y="1" data-h="1"></g>`;
  const problems = validateScene(bad('reii', 1) + `<g ${REI}></g>` + bad('nobody', 2) + bad('reii', 3));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^모르는 캐릭터 이름: reii, nobody \(쓸 수 있는 포즈: rei, nana, rei_wave, .+, nana_surprise\)$/);
  for (const name of Object.keys(CHARS)) assert.ok(problems[0].includes(name), name);
  const unreadable = validateScene(`<g ${REI}></g><g data-char=rei data-x="1" data-y="1" data-h="1"></g>`);   // 따옴표 없는 이름은 앱도 못 읽는다
  assert.equal(unreadable.length, 1); assert.match(unreadable[0], /^모르는 캐릭터 이름: \(2번째 자리: data-char 값을 읽지 못함 .*\) \(쓸 수 있는 포즈: /);
  assert.match(validateScene(bad('', 1))[0], /^모르는 캐릭터 이름: \(1번째 자리: data-char 값을 읽지 못함/);   // 빈 이름도
});

test('validateScene — 아는 이름인데 자리 값이 틀림: 몇 번째 어느 자리의 어느 속성인지 알린다', async () => {
  const { validateScene } = await load();
  const slot = (x, y, h, name = 'rei') => `<g data-char="${name}"${x === null ? '' : ` data-x="${x}"`}${y === null ? '' : ` data-y="${y}"`}${h === null ? '' : ` data-h="${h}"`}></g>`;
  const one = (s, expected) => { const p = validateScene(s); assert.equal(p.length, 1, s); assert.match(p[0], expected, s); };
  one(slot(null, 185, 110), /^rei 자리\(1번째\): data-x .*없/);                                // 없음
  one(slot(168, 'abc', 110), /data-y="abc" .*숫자가 아니에요/);                                // 숫자 아님
  one(slot(168, 185, 'Infinity'), /data-h="Infinity" .*숫자가 아니에요/);                      // 유한하지 않음
  one(slot(168, 185, 0), /data-h="0" .*0 보다 커야/);                                          // h ≤ 0
  one(slot(168, 185, -5), /data-h="-5" .*0 보다 커야/);
  one(slot(168, 185, ''), /data-h="" .*0 보다 커야/);                                          // 빈 값은 composeScene 처럼 0 으로 읽는다 → 키가 0
  one('<g data-char="rei" data-x="168" data-y="185" data-h=110></g>', /data-h .*없/);          // 따옴표가 없으면 읽지 못한다
  const many = validateScene(slot(1, 2, 3) + slot(null, 'x', 0, 'nana_cry') + slot(1, 2, 3) + slot(1, 2, null, 'rei_wave'));
  assert.equal(many.length, 2);
  assert.match(many[0], /^nana_cry 자리\(2번째\): .*data-x .*data-y="x" .*data-h="0"/);          // 한 자리의 문제는 한 줄에 모두
  assert.match(many[1], /^rei_wave 자리\(4번째\): data-h /);
  const mixed = validateScene(slot(1, 2, 3, 'nobody') + slot(1, 2, null));                         // 모르는 이름과 값 문제가 섞이면 둘 다
  assert.equal(mixed.length, 2); assert.match(mixed[0], /모르는 캐릭터 이름: nobody/); assert.match(mixed[1], /rei 자리\(2번째\)/);
});

test('validateScene — composeScene 이 자리를 읽는 대로 읽는다(모르는 이름 ⟺ composeScene 이 빈 글, 값 문제 ⟺ 캐릭터가 빠짐)', async () => {
  const { validateScene } = await load();
  const slots = [
    '<g data-char="rei" data-x="1" data-y="2" data-h="3"></g>', '<g data-char="rei" data-x="1" data-y="2" data-h="3"/>',
    "<g class='m' data-char='rei' data-x='1' data-y='2' data-h='3' transform=\"scale(-1 1)\"> </g>", '<g data-h="3" data-y="2" data-x="1" data-char="nana"></g>',
    '<g data-char = "rei" data-x = " 1 " data-y="2" data-h="1e2"></g>', '<g data-char="rei_surprise" data-x="-5" data-y="0" data-h="0.5"></g>',
    '<g data-char="rei" data-x="" data-y="2" data-h="3"></g>',     // 빈 x·y 는 앱이 0 으로 그린다 — 이 도구도 거절하지 않는다
    '<g data-char="nobody" data-x="1" data-y="2" data-h="3"></g>', '<g data-char="nobody" data-x="1" data-y="2" data-h="3"/>', '<g data-char="constructor" data-x="1" data-y="2" data-h="3"></g>',
    '<g data-char=rei data-x="1" data-y="2" data-h="3"></g>', '<g data-char="" data-x="1" data-y="2" data-h="3"></g>', '<g data-char="REI" data-x="1" data-y="2" data-h="3"></g>',
    '<g data-char="rei" data-y="2" data-h="3"></g>', '<g data-char="rei" data-x="a" data-y="2" data-h="3"></g>', '<g data-char="rei" data-x="1" data-y="2" data-h="0"></g>',
    '<g data-char="rei" data-x="1" data-y="2" data-h="-1"></g>', '<g data-char="rei" data-x="1" data-y="2" data-h="Infinity"></g>', '<g data-char="rei" data-x="1" data-y="2" data-h=3></g>',
    '<g data-char="rei" mydata-x="1" data-y="2" data-h="3"></g>',                  // 이름이 비슷한 속성은 data-x 가 아니다
    '<g data-char="rei" data-x="1" data-x="abc" data-y="2" data-h="3"></g>', '<g data-char="rei" data-x="abc" data-x="1" data-y="2" data-h="3"></g>'   // 같은 속성이 둘이면 뒤의 것
  ];
  for (const s of slots) for (const scene of [s, '<circle r="1"/>' + s + '<g ' + 'data-char="rei" data-x="1" data-y="2" data-h="3"></g>']) {
    const composed = composeScene(CHARS, scene, 0), problems = validateScene(scene);
    const flaggedUnknown = problems.some(p => p.startsWith('모르는 캐릭터 이름')), flaggedValue = problems.some(p => !p.startsWith('모르는 캐릭터 이름'));
    assert.equal(flaggedUnknown, composed === '', `모르는 이름 판정이 composeScene 과 달라요: ${scene}`);
    if (composed !== '') {                                          // 그릴 수 있는 장면에서, 캐릭터가 하나라도 빠졌으면 값 문제로 알려야 한다
      const drawn = composed.split('overflow="visible"').length - 1, slotsInScene = scene.split('data-char').length - 1;
      assert.equal(flaggedValue, drawn < slotsInScene, `값 문제 판정이 달라요(그려진 캐릭터 ${drawn}/${slotsInScene}): ${scene}`);
    }
  }
});

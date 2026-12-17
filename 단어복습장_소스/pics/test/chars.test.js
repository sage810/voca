// 캐릭터 데이터(chars.json): 포즈 10개 · 부품 모양 · 크기
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../chars.json');

test('포즈 10개', () => assert.deepEqual(Object.keys(C).sort(),
  ['nana','nana_cry','nana_sleep','nana_surprise','nana_wave','rei','rei_cry','rei_sleep','rei_surprise','rei_wave']));
test('부품 모양', () => { for (const [n, c] of Object.entries(C)) {
  assert.equal(c.viewBox.length, 4, n); assert.equal(c.foot.length, 2, n);
  assert.match(c.base, /^#[0-9a-f]{6}$/, n); assert.match(c.body, /^M/, n);
  assert.ok(Array.isArray(c.fills) && Array.isArray(c.eyes), n);
  assert.equal(typeof c.ink, 'string'); assert.equal(typeof c.marks, 'string'); assert.ok(c.lineW > 15 && c.lineW < 35, n); } });
test('150KB 미만', () => assert.ok(require('fs').statSync(require.resolve('../chars.json')).size < 150000));

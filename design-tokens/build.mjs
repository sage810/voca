// Voca 디자인 토큰 빌드 — 의존성 없음(node 18+).
//   node build.mjs           tokens.json → tokens.css, fonts.css
//   node build.mjs --inline  위 둘에 더해 voca.inline.css(서체 내장 + 토큰 + 부품을 한 파일로) — 바깥 파일을 못 부르는 claude.ai 아티팩트용
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const PREFIX = '--voca-';
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui']);
const FONTS = [   // [글꼴 이름, 굵기, 파일, unicode-range]
  ['GangwonEdu', 400, 'gangwon-edu-400.woff2'],
  ['CookieRun', 400, 'cookierun-400.woff2'],
  ['CookieRun', 700, 'cookierun-700.woff2'],
  ['Maplestory', 300, 'maplestory-300.woff2'],
  ['Maplestory', 700, 'maplestory-700.woff2'],
  ['Silkscreen', 400, 'silkscreen-400.woff2', 'U+0000-00FF,U+2000-206F'],
  ['Silkscreen', 700, 'silkscreen-700.woff2', 'U+0000-00FF,U+2000-206F'],
  // 예문·해석 문장(font.sentence). 영문·문장부호·한글 2,350자 서브셋, woff(이 PC 에 woff2 압축 모듈이 없어서).
  // 원본·서브셋 만들기: ../단어복습장_소스/fonts/ (make_subset.py)
  ['NEXON Lv2 Gothic', 500, 'nexon-lv2-gothic-500.sub.woff'],
];
const fmt = file => file.endsWith('.woff2') ? 'woff2' : 'woff';   // format() 과 data: 종류

const tokens = JSON.parse(readFileSync(join(DIR, 'tokens.json'), 'utf8'));
const cssName = path => PREFIX + path.join('-');

// tokens.json 을 돌며 { path, type, value, description } 목록을 만든다($type 은 위 묶음에서 물려받음)
const list = [];
(function walk(node, path, type){
  if (node.$type) type = node.$type;
  if ('$value' in node){ list.push({ path, type, value: node.$value, description: node.$description, ext: node.$extensions }); return; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k], type);
})(tokens, [], undefined);
const byPath = new Map(list.map(t => [t.path.join('.'), t]));

const alias = v => {
  const m = typeof v === 'string' && v.match(/^\{([^}]+)\}$/);
  if (!m) return null;
  if (!byPath.has(m[1])) throw new Error(`없는 토큰을 가리켜요: ${v}`);
  return `var(${cssName(m[1].split('.'))})`;
};
const color = v => {
  const a = alias(v); if (a) return a;
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})$/i.exec(v);
  if (!m) return v;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  const al = +(parseInt(m[2], 16) / 255).toFixed(2);
  return `rgba(${r},${g},${b},${String(al).replace(/^0/, '')})`;
};
const plain = v => alias(v) ?? String(v);
const family = v => alias(v) ?? v.map(f => GENERIC.has(f) ? f : `'${f}'`).join(',');

function toCss(t){
  const v = t.value;
  switch (t.type){
    case 'color': return color(v);
    case 'fontFamily': return family(v);
    case 'typography': return `${plain(v.fontWeight)} ${plain(v.fontSize)}/${plain(v.lineHeight)} ${family(v.fontFamily)}`;
    case 'shadow': return [v.offsetX, v.offsetY, v.blur, v.spread && v.spread !== '0px' ? v.spread : null, color(v.color)].filter(Boolean).join(' ');
    case 'gradient': return `linear-gradient(${t.ext?.['voca.angle'] ?? '180deg'},${v.map(s => `${color(s.color)} ${+(s.position * 100).toFixed(2)}%`).join(',')})`;
    default: return plain(v);
  }
}

// tokens.css
let out = `/* Voca 디자인 토큰 — node build.mjs 가 tokens.json 으로 만든 파일. 직접 고치지 말고 tokens.json 을 고친다.\n   쓰는 법: README.md */\n:root{\n`;
let group = null;
for (const t of list){
  if (t.path[0] !== group){ group = t.path[0]; out += `${out.endsWith('{\n') ? '' : '\n'}  /* ${group} */\n`; }
  out += `  ${cssName(t.path)}: ${toCss(t)};${t.description ? `   /* ${t.description} */` : ''}\n`;
  if (t.type === 'typography' && t.value.letterSpacing) out += `  ${cssName(t.path)}-tracking: ${t.value.letterSpacing};\n`;
}
out += '}\n';
writeFileSync(join(DIR, 'tokens.css'), out);

// fonts.css
const face = ([name, weight, file, range], src) =>
  `@font-face{font-family:'${name}';font-style:normal;font-weight:${weight};font-display:swap;${range ? `unicode-range:${range};` : ''}src:url(${src}) format('${fmt(file)}');}`;
const fontsCss = `/* Voca 서체 — tokens.css 보다 먼저 불러온다. 글꼴 파일 경로는 이 파일 기준 fonts/ */\n` +
  FONTS.map(f => face(f, `'fonts/${f[2]}'`)).join('\n') + '\n';
writeFileSync(join(DIR, 'fonts.css'), fontsCss);
console.log(`tokens.css  토큰 ${list.length}개`);
console.log(`fonts.css   서체 ${FONTS.length}개`);

if (process.argv.includes('--inline')){
  const embedded = FONTS.map(f => face(f, `data:font/${fmt(f[2])};base64,${readFileSync(join(DIR, 'fonts', f[2])).toString('base64')}`)).join('\n');
  const comps = ['components.css', 'soft.css'].map(f => readFileSync(join(DIR, f), 'utf8')).join('\n').replace(/\r\n?/g, '\n');
  const inline = `/* Voca 디자인 — 서체 내장 + 토큰 + 부품 한 파일(node build.mjs --inline). <style> 에 그대로 넣는다. */\n${embedded}\n\n${out}\n${comps}`;
  writeFileSync(join(DIR, 'voca.inline.css'), inline);
  console.log(`voca.inline.css  ${(inline.length / 1e6).toFixed(2)}MB`);
}

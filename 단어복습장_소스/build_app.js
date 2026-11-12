// 사용법: node build_app.js  →  ../단어복습장.html 생성 (서체를 파일 안에 내장)
//   기본: design_snapshot_2026-10-05.css (10월 5일 모양 고정 — 서체·토큰·공용 부품 CSS 가 한 덩어리로 들어 있음)
//   node build_app.js --latest : 공용 디자인 원본(code/info class/design)의 지금 CSS 로 빌드 — 모양이 바뀔 수 있음
const fs = require('fs');
let html = fs.readFileSync(__dirname + '/app_template.html', 'utf8');
if (process.argv.includes('--latest')){
  const D = 'C:/Users/comsc/OneDrive/바탕 화면/code/info class/design/';
  let tokens = fs.readFileSync(D + 'tokens.css', 'utf8');
  tokens = tokens.replace(/url\('fonts\/([^']+\.woff2)'\)/g, (m, f) =>
    `url(data:font/woff2;base64,${fs.readFileSync(D + 'fonts/' + f).toString('base64')})`);
  const comps = fs.readFileSync(D + 'components.css', 'utf8');
  html = html.replace('/*__TOKENS__*/', () => tokens).replace('/*__COMPONENTS__*/', () => comps);
} else {
  const snap = fs.readFileSync(__dirname + '/design_snapshot_2026-10-05.css', 'utf8');
  html = html.replace('/*__TOKENS__*/\n/*__COMPONENTS__*/', () => snap);
}
if (html.includes('/*__TOKENS__*/') || html.includes('/*__COMPONENTS__*/')) throw new Error('디자인 CSS 자리를 채우지 못했어요');
fs.writeFileSync(__dirname + '/../단어복습장.html', html);
console.log('built', (html.length/1e6).toFixed(2) + 'MB', process.argv.includes('--latest') ? '(최신 공용 CSS)' : '(10-05 스냅샷)');

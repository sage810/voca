// 사용법: node build_app.js  →  ../단어복습장.html 생성 (서체를 파일 안에 내장)
//   기본: design_snapshot_2026-10-05.css (10월 5일 모양 고정 — 서체·토큰·공용 부품 CSS 가 한 덩어리로 들어 있음)
//   node build_app.js --latest : 공용 디자인 원본(code/info class/design)의 지금 CSS 로 빌드 — 모양이 바뀔 수 있음
const fs = require('fs');
const readLf = f => fs.readFileSync(f, 'utf8').replace(/\r\n?/g, '\n');   // git 이 CRLF 로 꺼낸 PC 에서도 결과가 같게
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
  html = html.replace(/\/\*__TOKENS__\*\/\r?\n\/\*__COMPONENTS__\*\//, () => snap);   // 윈도우에서 받은 템플릿은 줄 끝이 CRLF
}
if (html.includes('/*__TOKENS__*/') || html.includes('/*__COMPONENTS__*/')) throw new Error('디자인 CSS 자리를 채우지 못했어요');
/* 단어복습장 전용 추가 글꼴(fonts/fonts.css) — 글꼴 파일을 base64 로 바꿔 </style> 바로 앞(디자인 CSS 뒤)에 넣는다 */
const FONT_DIR = __dirname + '/fonts/';
if (fs.existsSync(FONT_DIR + 'fonts.css')){
  const extra = fs.readFileSync(FONT_DIR + 'fonts.css', 'utf8').replace(/url\('([^']+\.(woff2?))'\)/g, (m, f, ext) =>
    `url(data:font/${ext};base64,${fs.readFileSync(FONT_DIR + f).toString('base64')})`);
  const at = html.indexOf('</style>');
  if (at < 0) throw new Error('추가 글꼴을 넣을 </style> 자리를 찾지 못했어요');
  html = html.slice(0, at) + extra + '\n' + html.slice(at);
}
/* PDF 글꼴(KoPub World 돋움 Medium 서브셋, fonts/make_pdf_font.py 로 만든다) — deflate 로 압축해 base64 로 넣는다.
   앱은 PDF 를 만들 때 DecompressionStream 으로 풀어 쓴 글자만 PDF 에 넣는다 */
const PDF_FONT = FONT_DIR + 'kopub-dotum-medium.pdf.ttf';
if (!html.includes("/*__PDF_FONT__*/''")) throw new Error('PDF 글꼴 자리(/*__PDF_FONT__*/\'\')를 찾지 못했어요');
const pdfFontZ = require('zlib').deflateSync(fs.readFileSync(PDF_FONT), {level: 9}).toString('base64');
html = html.replace("/*__PDF_FONT__*/''", () => JSON.stringify(pdfFontZ));
// 뜻 그림 묶음(pics/): 캐릭터 10포즈(chars.json)와 그리는 코드를 한 묶음으로 만들어 앱 <script> 안, 'use strict' 바로 뒤 자리(__PICS__)에 넣는다 — 앱은 window.VocaPics 로 쓴다.
// 'use strict' 는 스크립트 맨 앞에서만 지시문이라, 묶음을 그 앞에 두면 앱 전체가 조용히 느슨한 모드가 된다.
// 묶음은 글자 그대로 앱 script 안에 들어가므로 pics/ 파일에 </script 나 <!-- 를 쓰면 안 된다(주석에도).
const PICS_DIR = __dirname + '/pics/';
const picsBody = ['const PIC_CHARS = ' + readLf(PICS_DIR + 'chars.json').trim() + ';']
  .concat(['pics_core.js', 'pics_store.js', 'pics_draw.js', 'pics_view.js'].map(f => readLf(PICS_DIR + f)))
  .map(s => s.replace(/\n+$/, '')).join('\n');
if (!html.includes('/*__PICS__*/')) throw new Error('뜻 그림 자리(/*__PICS__*/)를 찾지 못했어요');
html = html.replace('/*__PICS__*/', () => `(function(){\n${picsBody}\n})();`);
// MD 내려받기: picker/export_md.js 의 buildMarkdown·parseMarkdown 을 window.VocaMd 로 앱 <script> 안(뜻 그림 묶음 바로 뒤, 자리 __VOCAMD__)에 넣는다 — 예문 고르기 MD 와 같은 글 모양.
// 글자 그대로 들어가므로 </script 나 <!-- 를 쓰면 안 된다. 맨 끝의 module.exports 줄(시험용)은 뺀다.
const mdBody = readLf(__dirname + '/picker/export_md.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n').trimEnd();
if (mdBody.includes('</script') || mdBody.includes('<!--')) throw new Error('picker/export_md.js 에 </script 나 <!-- 가 있어 앱 <script> 안에 넣을 수 없어요');
if (!html.includes('/*__VOCAMD__*/')) throw new Error('MD 자리(/*__VOCAMD__*/)를 찾지 못했어요');
html = html.replace('/*__VOCAMD__*/', () => `(function(){\n${mdBody}\nwindow.VocaMd = {buildMarkdown, parseMarkdown};\n})();`);
fs.writeFileSync(__dirname + '/../단어복습장.html', html);
console.log('built', (html.length/1e6).toFixed(2) + 'MB', process.argv.includes('--latest') ? '(최신 공용 CSS)' : '(10-05 스냅샷)');

/* 예문 고르기(PC) — picker/ 의 파일들을 한 파일로 묶어 dist/picker.js 로. 단어복습장은 넓은 화면에서 들어갈 때 이 파일을 불러온다.
   게시할 때 files: {"picker.js": "단어복습장_소스/dist/picker.js"} 로 함께 올린다. */
const P = __dirname + '/picker/';
const PICKER_FILES = ['apkg.js', 'save_day.js', 'dbstore.js', 'ai.js', 'direct_input.js', 'export_md.js', 'word_pattern.js', 'picker_app.js'];
const pickerCss = fs.existsSync(P + 'picker.css') ? readLf(P + 'picker.css') : '';
const pickerParts = PICKER_FILES.filter(f => fs.existsSync(P + f)).map(f => `/* ---- ${f} ---- */\n` + readLf(P + f));
const pickerJs = `/* 빌드 결과물 — 고치려면 단어복습장_소스/picker/ 를 고치고 node build_app.js */\n(function(){\nconst PICKER_CSS = ${JSON.stringify(pickerCss)};\n${pickerParts.join('\n')}\n})();\n`;
fs.mkdirSync(__dirname + '/dist', {recursive: true});
fs.writeFileSync(__dirname + '/dist/picker.js', pickerJs);
console.log('built picker.js', (pickerJs.length/1e3).toFixed(0) + 'KB', '(' + pickerParts.length + '개 파일)');

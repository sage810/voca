# 단어복습장 "PDF로 내려받기"에 쓰는 KoPub World 돋움 Medium 서브셋 만들기
#   python 단어복습장_소스/fonts/make_pdf_font.py ["원본 TTF 경로"]
#   원본(5MB, 한국출판인회의 KoPubWorld 서체 묶음의 "KoPubWorld Dotum Medium.ttf") → kopub-dotum-medium.pdf.ttf(약 1MB)
#   경로를 안 주면 이 PC 에 설치된 글꼴(사용자 글꼴 폴더)을 쓴다.
# 남기는 글자: 영문·숫자·기호(ASCII, Latin-1), 문장부호(U+2010–206F), 글자꼴 기호(U+2100–214F), 화살표·수학 기호(U+2190–22FF),
#             원 숫자(U+2460–24FF), 도형·기호(U+25A0–26FF), CJK 기호(U+3000–303F), 한글 자모(U+3131–318E),
#             원 한글(U+3200–32FF), 한글 11,172자 전부(U+AC00–D7A3), 전각 기호(U+FF01–FF5E). 한자는 넣지 않는다.
# PDF 에 넣을 TrueType(glyf) 그대로 두고, 화면용 표(GSUB·GPOS·kern·힌팅)는 뺀다.
# build_app.js 가 이 파일을 압축(deflate)해 base64 로 단어복습장.html 에 넣고,
# 앱은 PDF 를 만들 때마다 그 PDF 에 쓴 글자만 다시 골라 PDF 안에 넣는다(글꼴 포함 허용 fsType=8 확인).
import os
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
default_src = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'Windows', 'Fonts', 'KoPubWorld Dotum Medium.ttf')
src = sys.argv[1] if len(sys.argv) > 1 else default_src
out = os.path.join(here, 'kopub-dotum-medium.pdf.ttf')

ranges = [(0x20, 0x7F), (0xA0, 0x100), (0x2010, 0x2070), (0x2100, 0x2150), (0x2190, 0x2300), (0x2460, 0x2500),
          (0x25A0, 0x2700), (0x3000, 0x3040), (0x3131, 0x318F), (0x3200, 0x3300), (0xAC00, 0xD7A4), (0xFF01, 0xFF5F)]
codes = set()
for a, b in ranges:
    codes.update(range(a, b))

opts = subset.Options()
opts.layout_features = []
opts.hinting = False
opts.name_IDs = [1, 2, 4, 6]
opts.notdef_outline = True
opts.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'kern', 'FFTM', 'gasp']
font = TTFont(src)
if font['OS/2'].fsType & 0x0302:                  # 포함 금지(2)·비트맵만(0x200)·서브셋 금지(0x100)면 멈춘다
    sys.exit(f'이 글꼴은 PDF 에 넣을 수 없어요 (fsType={font["OS/2"].fsType})')
sub = subset.Subsetter(opts)
sub.populate(unicodes=codes)
sub.subset(font)
font.save(out)
cmap = font.getBestCmap()
print('saved', os.path.basename(out), os.path.getsize(out), 'bytes,', len(cmap), 'chars,',
      sum(1 for c in cmap if 0xAC00 <= c <= 0xD7A3), 'hangul,', font['maxp'].numGlyphs, 'glyphs')

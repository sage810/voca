# 단어복습장에 내장할 NEXON Lv2 Gothic 서브셋 만들기
#   python 단어복습장_소스/fonts/make_subset.py
#   nexon-lv2-gothic-500.woff(전체, 글자 손실 없음) → nexon-lv2-gothic-500.sub.woff(내장용)
# 남기는 글자: 영문·숫자·기호(ASCII, Latin-1), 문장부호(U+2010–206F), CJK 기호(U+3000–303F),
#             한글 자모(U+3131–318E), 완성형 한글 2,350자(KS X 1001).
# toeic.js 해석 문장의 한글은 100% 이 2,350자 안에 든다(2026-11-14 확인). 그 밖의 드문 글자는 시스템 고딕으로 대신 그려진다.
# woff2 가 아니라 woff 인 까닭: woff2 압축에 필요한 brotli 모듈이 이 PC 에 없다.
import os
from fontTools import subset
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'nexon-lv2-gothic-500.woff')
out = os.path.join(here, 'nexon-lv2-gothic-500.sub.woff')

codes = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | set(range(0x2010, 0x2070)) \
      | set(range(0x3000, 0x3040)) | set(range(0x3131, 0x318F))
for b1 in range(0xB0, 0xC9):                     # KS X 1001 완성형 한글 영역
    for b2 in range(0xA1, 0xFF):
        try:
            codes.add(ord(bytes([b1, b2]).decode('euc-kr')))
        except UnicodeDecodeError:
            pass

opts = subset.Options()
opts.flavor = 'woff'
opts.layout_features = ['*']
opts.name_IDs = ['*']
opts.notdef_outline = True
font = TTFont(src)
sub = subset.Subsetter(opts)
sub.populate(unicodes=codes)
sub.subset(font)
font.flavor = 'woff'
font.save(out)
print('saved', os.path.basename(out), os.path.getsize(out), 'bytes,', len(font.getBestCmap()), 'chars')

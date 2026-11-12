# 노랭이 예문 파일(들) → toeic.js (토익 예문 DB)
# 사용법: python build_toeic.py 노랭이_예문_기반_1.txt 노랭이_예문_기반_2.txt ...
import re, sys, json, collections
POS = {"n.":"명사","v.":"동사","adj.":"형용사","adv.":"부사","prep.":"전치사","conj.":"접속사"}
FIX = {"r?sum?":"résumé", "R?sum?":"Résumé", "caf?":"café"}
LINE = re.compile(r"예문\s+(?P<en>.+?)\s{2,}뜻\s+(?P<mean>.+?)\s{2,}해석\s+(?P<ko>.+?)\s*$")
out, bad, seen = [], [], set()
posc = collections.Counter()
for path in sys.argv[1:-1] if len(sys.argv) > 2 and sys.argv[-1].endswith(".js") else sys.argv[1:]:
    for raw in open(path, encoding="utf-8-sig"):
        raw = raw.rstrip("\n")
        if not raw.strip() or raw.startswith("#"): continue
        back = raw.split("\t")[-1]
        m = LINE.search(back.strip())
        if not m: bad.append(raw[:120]); continue
        en, mean, ko = m["en"].strip(), m["mean"].strip(), m["ko"].strip()
        for a, b in FIX.items(): en = en.replace(a, b); ko = ko.replace(a, b)
        pm = re.match(r"^([a-z]+\.)\s*(.*)$", mean)
        pos, text = (POS.get(pm[1], "숙어"), pm[2]) if pm else ("숙어", mean)
        posc[pm[1] if pm else "(없음)"] += 1
        key = (en, text)
        if key in seen: continue
        seen.add(key)
        out.append([en, pos, text, ko])
target = sys.argv[-1] if sys.argv[-1].endswith(".js") else "toeic.js"
with open(target, "w", encoding="utf-8") as f:
    f.write("window.TOEIC_DB=")
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("예문", len(out), "개 | 품사 표기:", dict(posc))
if bad: print("읽지 못한 줄", len(bad), bad[:5])
q = [e for e in out if "?" in re.sub(r"\?(\s|$|\")", "", e[0])]
if q: print("물음표 깨짐 의심", len(q), [e[0] for e in q[:8]])

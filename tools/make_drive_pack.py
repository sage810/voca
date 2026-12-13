#!/usr/bin/env python3
"""
transcript/  →  transcript_drive/   (Google Drive 업로드용 사본 생성)

Drive 커넥터는 파일 단위로 검색해 통째로 읽기 때문에, 큰 파일은 일부만 읽힌다.
그래서 큰 파일만 작은 단위로 나눈 사본을 만든다. 원본 transcript/ 는 건드리지 않는다
(build_db.py 가 원본 파일명을 그대로 참조함).

  - 에피소드 대본(.txt)                 : 그대로 복사
  - 해리 포터 소설 7권 (.txt)           : 챕터별 파일로 분할
  - 반지의 제왕 소설 PDF 3권            : 텍스트 추출 → Book/챕터별 분할 (+ 프롤로그, 부록)
  - 메이즈 러너 소설 PDF                : 텍스트 추출 → 챕터별 분할
  - 영화 대본 PDF                       : 텍스트(.txt)로 변환 (Drive 커넥터는 PDF를 앞 80쪽까지만 읽음)
  - 왕좌의 게임 CSV                     : 에피소드별 .txt 로 분할
  - _INDEX.md                           : 폴더/파일 구성 안내 (claude.ai 프로젝트 지침에 참고)

사용:  python tools/make_drive_pack.py              (transcript → transcript_drive)
       python tools/make_drive_pack.py SRC DST
PDF 추출 결과는 .cache/pdf_text/ 에 캐시한다 (PDF는 바뀌지 않으므로 두 번째부터는 빠름).
"""
import csv
import difflib
import re
import shutil
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "transcript"
DST = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "transcript_drive"
CACHE = ROOT / ".cache" / "pdf_text"

warnings = []


def warn(msg):
    warnings.append(msg)
    print("  [경고]", msg)


def safe_name(s):
    s = re.sub(r'[\\/:*?"<>|]', "-", s)
    return re.sub(r"\s+", " ", s).strip(" .")


def norm(s):
    return re.sub(r"[^a-z]", "", s.lower())


def is_caps(s):
    letters = [c for c in s if c.isalpha()]
    return len(letters) >= 3 and all(c.isupper() for c in letters)


SMALL = {"a", "an", "the", "of", "and", "in", "at", "on", "to", "for", "with", "from", "by", "or", "nor", "is"}


def title_case(s):
    out = []
    for i, w in enumerate(s.split()):
        lw = w.lower()
        if i and lw in SMALL:
            out.append(lw)
        else:
            out.append("-".join(p[:1].upper() + p[1:].lower() for p in lw.split("-")))
    return " ".join(out)


def next_nonempty(lines, i):
    while i < len(lines) and not lines[i].strip():
        i += 1
    return lines[i].strip() if i < len(lines) else ""


def write(path: Path, header: str, body: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"# {header}\n\n{body.strip(chr(10))}\n", encoding="utf-8")


# ───────────────────────── PDF ─────────────────────────
def pdf_text(pdf: Path) -> str:
    CACHE.mkdir(parents=True, exist_ok=True)
    c = CACHE / (pdf.name + ".txt")
    if c.exists() and c.stat().st_mtime >= pdf.stat().st_mtime:
        return c.read_text(encoding="utf-8")
    import pypdf
    print(f"  PDF 텍스트 추출 중 (수 분 걸릴 수 있음): {pdf.name}", flush=True)
    r = pypdf.PdfReader(str(pdf))
    t = "\n".join((p.extract_text() or "") for p in r.pages)
    c.write_text(t, encoding="utf-8")
    return t


LIGATURES = {"ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff", "ﬃ": "ffi", "ﬄ": "ffl", "\f": ""}
ACCENTS = {
    "´": dict(zip("aeiouıAEIOU", "áéíóúíÁÉÍÓÚ")),
    "ˆ": dict(zip("aeiouıAEIOU", "âêîôûîÂÊÎÔÛ")),
}


def clean_pdf_text(t: str) -> str:
    for k, v in LIGATURES.items():
        t = t.replace(k, v)
    # pypdf 가 "Lothlo´ rien", "Khazad-du ˆ m" 처럼 분리해 놓은 악센트를 다시 붙인다
    return re.sub(r"([aeiouıAEIOU]) ?([´ˆ]) ?", lambda m: ACCENTS[m.group(2)].get(m.group(1), m.group(1)), t)


# 쪽 머리말("216 the fellowship of the ring", "strider 217"), 쪽 번호, 쪽 구분 "." 제거
RUNNING_HEAD = re.compile(r"^\s*(\d{1,3}\s+[a-z][a-z ,’'\-]{2,50}|[a-z][a-z ,’'\-]{2,50}\s+\d{1,3}|\d{1,3}|\.)\s*$")


def pdf_to_txt(pdf: Path, outdir: Path):
    text = clean_pdf_text(pdf_text(pdf))
    write(outdir / f"{pdf.stem}.txt", f"{pdf.stem} | screenplay (text extracted from PDF)", text)
    return 1


# ───────────────────────── 반지의 제왕 소설 ─────────────────────────
LOTR_VOLUMES = {  # 원본 파일명 → (권, 권 제목)
    "lord of the rings - 01. the fellowship of the ring.pdf": (1, "The Fellowship of the Ring"),
    "lord of the rings - 02. The Two Towers.pdf": (2, "The Two Towers"),
    "lord of the rings - 03. the return of the king.pdf": (3, "The Return of the King"),
}
LOTR_BOOKS = {"ONE": 1, "TWO": 2, "THREE": 3, "FOUR": 4, "FIVE": 5, "SIX": 6}
ROMAN = {1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI"}
LOTR_TITLES = {
    1: ["A Long-expected Party", "The Shadow of the Past", "Three is Company", "A Short Cut to Mushrooms",
        "A Conspiracy Unmasked", "The Old Forest", "In the House of Tom Bombadil", "Fog on the Barrow-downs",
        "At the Sign of the Prancing Pony", "Strider", "A Knife in the Dark", "Flight to the Ford"],
    2: ["Many Meetings", "The Council of Elrond", "The Ring Goes South", "A Journey in the Dark",
        "The Bridge of Khazad-dûm", "Lothlórien", "The Mirror of Galadriel", "Farewell to Lórien",
        "The Great River", "The Breaking of the Fellowship"],
    3: ["The Departure of Boromir", "The Riders of Rohan", "The Uruk-hai", "Treebeard", "The White Rider",
        "The King of the Golden Hall", "Helm's Deep", "The Road to Isengard", "Flotsam and Jetsam",
        "The Voice of Saruman", "The Palantír"],
    4: ["The Taming of Sméagol", "The Passage of the Marshes", "The Black Gate is Closed",
        "Of Herbs and Stewed Rabbit", "The Window on the West", "The Forbidden Pool", "Journey to the Cross-roads",
        "The Stairs of Cirith Ungol", "Shelob's Lair", "The Choices of Master Samwise"],
    5: ["Minas Tirith", "The Passing of the Grey Company", "The Muster of Rohan", "The Siege of Gondor",
        "The Ride of the Rohirrim", "The Battle of the Pelennor Fields", "The Pyre of Denethor",
        "The Houses of Healing", "The Last Debate", "The Black Gate Opens"],
    6: ["The Tower of Cirith Ungol", "The Land of Shadow", "Mount Doom", "The Field of Cormallen",
        "The Steward and the King", "Many Partings", "Homeward Bound", "The Scouring of the Shire",
        "The Grey Havens"],
}
APPENDIX_TITLES = {"A": "Annals of the Kings and Rulers", "B": "The Tale of Years", "C": "Family Trees",
                   "D": "Calendars", "E": "Writing and Spelling", "F": "The Languages and Peoples of the Third Age"}


def split_lotr(pdf: Path, outdir: Path):
    vol, vol_title = LOTR_VOLUMES[pdf.name]
    lines = [l for l in clean_pdf_text(pdf_text(pdf)).split("\n") if not RUNNING_HEAD.match(l)]
    sections = []  # (line_idx, kind, key)
    book = None
    for i, l in enumerate(lines):
        s = l.strip()
        m = re.fullmatch(r"BOOK (ONE|TWO|THREE|FOUR|FIVE|SIX)", s)
        if m:
            book = LOTR_BOOKS[m.group(1)]
            continue
        m = re.fullmatch(r"Chapter (\d+)", s)
        if m and book and i + 1 < len(lines) and is_caps(lines[i + 1]):
            title = [lines[i + 1].strip()]
            if i + 2 < len(lines) and is_caps(lines[i + 2]) and len(lines[i + 2].strip()) <= 40:
                title.append(lines[i + 2].strip())  # 두 줄에 걸친 제목 ("THE BATTLE OF THE" / "PELENNOR FIELDS")
            sections.append((i, "ch", (book, int(m.group(1)), " ".join(title), len(title))))
            continue
        if vol == 1 and s == "PROLOGUE" and not sections:
            sections.append((i, "prologue", None))
            continue
        if not sections:
            continue
        m = re.fullmatch(r"APPENDIX ([A-F])", s)
        if m:
            sections.append((i, "appendix", m.group(1)))
            continue
        if s in ("MAPS", "INDEX", "HarperCollins Publishers Ltd.") or re.fullmatch(r"About the (Author|Publisher)", s):
            sections.append((i, "end", None))
            break

    n = 0
    prefix = f"LOTR{vol} {vol_title}"
    full = f"The Lord of the Rings: {vol_title}"
    for k, (i, kind, key) in enumerate(sections):
        if kind == "end":
            break
        end = sections[k + 1][0] if k + 1 < len(sections) else len(lines)
        if kind == "prologue":
            write(outdir / f"{prefix} - Prologue - Concerning Hobbits.txt", f"{full} | Prologue: Concerning Hobbits",
                  "\n".join(lines[i + 1:end]))
        elif kind == "appendix":
            t = APPENDIX_TITLES[key]
            write(outdir / f"{prefix} - Appendix {key} {safe_name(t)}.txt", f"{full} | Appendix {key}: {t}",
                  "\n".join(lines[i + 1:end]))
        else:
            b, c, extracted, title_lines = key
            try:
                canon = LOTR_TITLES[b][c - 1]
            except (KeyError, IndexError):
                warn(f"{pdf.name}: Book {b} Chapter {c} 는 정식 목차에 없음 → '{extracted}'")
                canon = title_case(extracted)
            if difflib.SequenceMatcher(None, norm(extracted), norm(canon)).ratio() < 0.8:
                warn(f"{pdf.name}: Book {b} Ch {c} 제목 불일치: 추출 '{extracted}' vs 정식 '{canon}'")
            write(outdir / f"{prefix} - Book{b} Ch{c:02d} {safe_name(canon)}.txt",
                  f"{full} | Book {ROMAN[b]}, Chapter {c}: {canon}", "\n".join(lines[i + 1 + title_lines:end]))
        n += 1
    expected = {1: (1, 2), 2: (3, 4), 3: (5, 6)}[vol]
    want = sum(len(LOTR_TITLES[b]) for b in expected)
    got = sum(1 for _, kind, key in sections if kind == "ch")
    if got != want:
        warn(f"{pdf.name}: 챕터 {got}개 발견, 기대 {want}개")
    return n


# ───────────────────────── 메이즈 러너 소설 ─────────────────────────
MAZE_NOVEL = "the_maze_runner_-_full_novel_pdf.pdf"


def split_maze_novel(pdf: Path, outdir: Path):
    lines = clean_pdf_text(pdf_text(pdf)).split("\n")
    marks = [(i, l.strip()) for i, l in enumerate(lines) if re.fullmatch(r"CHAPTER \d+|EPILOGUE", l.strip())]
    nums = [int(s.split()[1]) for _, s in marks if s != "EPILOGUE"]
    if nums != list(range(1, len(nums) + 1)) or marks[-1][1] != "EPILOGUE":
        warn(f"{pdf.name}: 챕터 순서가 이상함: {nums[:5]}...{nums[-3:]}, 마지막={marks[-1][1]}")
    for k, (i, s) in enumerate(marks):
        end = marks[k + 1][0] if k + 1 < len(marks) else len(lines)
        if s == "EPILOGUE":
            label, fname = "Epilogue", "Epilogue"
        else:
            num = int(s.split()[1])
            label, fname = f"Chapter {num}", f"Ch{num:02d}"
        write(outdir / f"Maze Runner (novel) - {fname}.txt", f"The Maze Runner (novel) | {label}", "\n".join(lines[i + 1:end]))
    return len(marks)


# ───────────────────────── 해리 포터 소설 ─────────────────────────
HP_BOOKS = {  # 원본 파일명 → (권, 짧은 제목, 정식 제목)
    "Harry Potter 1 - Sorcerer's Stone.txt": (1, "Sorcerer's Stone", "Harry Potter and the Sorcerer's Stone"),
    "Harry Potter 2 - The Chamber Of Secrets.txt": (2, "Chamber of Secrets", "Harry Potter and the Chamber of Secrets"),
    "Harry Potter 3 - Prisoner of Azkaban.txt": (3, "Prisoner of Azkaban", "Harry Potter and the Prisoner of Azkaban"),
    "Harry Potter 4 - The Goblet of Fire.txt": (4, "Goblet of Fire", "Harry Potter and the Goblet of Fire"),
    "Harry Potter 5 - Order of the Phoenix.txt": (5, "Order of the Phoenix", "Harry Potter and the Order of the Phoenix"),
    "Harry Potter 6 - The Half Blood Prince.txt": (6, "Half-Blood Prince", "Harry Potter and the Half-Blood Prince"),
    "Harry Potter 7 - Deathly Hallows.txt": (7, "Deathly Hallows", "Harry Potter and the Deathly Hallows"),
}
HP_EXPECTED = {1: 17, 2: 18, 3: 22, 4: 37, 5: 38, 6: 30, 7: 37}  # 7권은 36장 + 에필로그
# 권별 챕터 표제 형식.  "next" = 표제 다음 줄이 제목, "inline" = 같은 줄에 제목
HP_RULES = {
    1: ("next", re.compile(r"^CHAPTER ([A-Z-]+)\s*$")),
    3: ("next", re.compile(r"^CHAPTER ([A-Z-]+)\s*$")),
    4: ("inline", re.compile(r"^CHAPTER ([A-Z-]+) - (.+?)\s*$")),
    5: ("next", re.compile(r"^- CHAPTER ([A-Z-]+?)\s*-\s*$")),  # "- CHAPTER TWENTY-" 처럼 공백 빠진 줄도 있음
    6: ("inline", re.compile(r"^Chapter (\d+): (.+?)\s*$")),
    7: ("next", re.compile(r"^\s*(?:Chapter ([A-Za-z-]+)|(Epilogue))\s*$")),
}
WORDNUM = {w: i for i, w in enumerate(
    "ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN "
    "SEVENTEEN EIGHTEEN NINETEEN TWENTY".split())}
WORDNUM["THIRTY"] = 30
# 2권은 OCR 스캔본이라 챕터 표제가 깨져 있거나 통째로 빠져 있다.
# (제목, 본문 첫 문장 anchor, 첫 글자) — anchor 가 있으면 그 문장이 나오는 줄에서 끊고, 없으면 제목을 퍼지 매칭으로 찾는다.
# OCR 이 장 첫머리의 큰 머리글자를 빠뜨려서("arry spent...") 첫 글자를 되살려 준다.
HP2_CHAPTERS = [
    ("The Worst Birthday", None, None), ("Dobby's Warning", None, "H"), ("The Burrow", None, None),
    ("At Flourish and Blotts", None, "L"), ("The Whomping Willow", None, "T"), ("Gilderoy Lockhart", None, "T"),
    ("Mudbloods and Murmurs", "spent a lot of time over the next few days", "H"),
    ("The Deathday Party", "October arrived, spreading a damp chill", None),
    ("The Writing on the Wall", None, None), ("The Rogue Bludger", None, "S"), ("The Dueling Club", None, None),
    ("The Polyjuice Potion", None, "T"),
    ("The Very Secret Diary", "remained in the hospital wing for several weeks", "H"),
    ("Cornelius Fudge", "had always known that Hagrid had an", None),
    ("Aragog", "creeping over the grounds", "S"),
    ("The Chamber of Secrets", "those times we were in that bathroom", None),
    ("The Heir of Slytherin", "standing at the end of a very long", "H"),
    ("Dobby's Reward", None, "F"),
]
SPACED_MARKER = re.compile(r"^\s*\S{1,3}([ \t-]+\S{1,3}){4,}\s*$")  # "C H A P T E RR  O N E" 같은 OCR 표제
PAGE_NOISE = re.compile(r"^\s*\*?\s*\d{1,3}(-\d)?\s*\*?\s*$")      # "122", "* 12-1 *"


def word_to_num(w):
    w = w.upper()
    return int(w) if w.isdigit() else sum(WORDNUM[p] for p in w.split("-"))


def hp_marks_regular(book, lines):
    kind, rx = HP_RULES[book]
    marks, last = [], 0
    for i, l in enumerate(lines):
        m = rx.match(l)
        if not m:
            continue
        if kind == "inline":
            num, title = word_to_num(m.group(1)), m.group(2).strip()
        elif m.group(1) is None:  # 7권 Epilogue
            num, title = last + 1, "Epilogue: " + next_nonempty(lines, i + 1)
        else:
            num, title = word_to_num(m.group(1)), next_nonempty(lines, i + 1)
        marks.append((i, num, title_case(title)))
        last = num
    return marks


def hp_marks_book2(lines):
    marks, start = [], 10  # 책 제목 머리말은 건너뜀
    for n, (title, anchor, cap) in enumerate(HP2_CHAPTERS, 1):
        hit = None
        if anchor:
            hit = next((i for i in range(start, len(lines)) if anchor.lower() in lines[i].lower()), None)
        else:
            nt, best = norm(title), None
            for i in range(start, len(lines)):
                s = lines[i].strip()
                if not s or len(s) > 45:
                    continue
                j = i + 1
                while j < len(lines) and not lines[j].strip():
                    j += 1
                cands = [s] + ([s + " " + lines[j].strip()] if j < len(lines) and len(lines[j].strip()) <= 45 else [])
                for c in cands:
                    letters = sum(ch.isalpha() for ch in c)
                    if letters and sum(ch.isupper() for ch in c) < 0.6 * letters:
                        continue
                    r = difflib.SequenceMatcher(None, norm(c), nt).ratio()
                    if r >= 0.72 and (best is None or r > best[0]):
                        best = (r, i)
                if best and i - best[1] > 40:
                    break
            if best:
                hit = best[1]
                for back in range(1, 4):  # 제목 위의 "C H A P T E R ..." 표제 줄까지 포함
                    if hit - back >= 0 and SPACED_MARKER.match(lines[hit - back]):
                        hit -= back
                        break
        if hit is None:
            warn(f"해리 포터 2권: {n}장 '{title}' 시작점을 못 찾아 앞 장에 합쳐짐")
            continue
        if cap:  # 장 첫 문장(표제 다음 첫 긴 줄)의 빠진 머리글자 복원
            j = next((j for j in range(hit, min(hit + 8, len(lines))) if len(lines[j].strip()) > 45), None)
            if j is not None and lines[j].lstrip()[:1].islower():
                lines[j] = cap + lines[j].lstrip()
        marks.append((hit, n, title))
        start = hit + 5
    return marks


def split_hp(src: Path, outdir: Path):
    book, short, full = HP_BOOKS[src.name]
    lines = [l.rstrip("\r") for l in src.read_text(encoding="utf-8", errors="replace").split("\n")]
    lines = [l for l in lines if not PAGE_NOISE.match(l)]
    marks = hp_marks_book2(lines) if book == 2 else hp_marks_regular(book, lines)
    nums = [n for _, n, _ in marks]
    if nums != list(range(1, len(nums) + 1)):
        warn(f"{src.name}: 챕터 번호가 순서대로가 아님: {nums}")
    if len(marks) != HP_EXPECTED[book]:
        warn(f"{src.name}: 챕터 {len(marks)}개 발견, 기대 {HP_EXPECTED[book]}개")
    for k, (i, n, title) in enumerate(marks):
        end = marks[k + 1][0] if k + 1 < len(marks) else len(lines)
        label = title if title.startswith("Epilogue") else f"Chapter {n}: {title}"
        fname_title = title.replace("Epilogue: ", "Epilogue - ")
        write(outdir / f"HP{book} {short} - {n:02d} {safe_name(fname_title)}.txt",
              f"{full} | {label}", "\n".join(lines[i:end]))
    return len(marks)


# ───────────────────────── 왕좌의 게임 CSV ─────────────────────────
GOT_CSV = "Game_of_Thrones_Script.csv"


def split_got(src: Path, outdir: Path):
    eps = {}
    with open(src, encoding="utf-8", errors="replace", newline="") as f:
        for r in csv.DictReader(f):
            key = (int(re.sub(r"\D", "", r["Season"])), int(re.sub(r"\D", "", r["Episode"])))
            eps.setdefault(key, (r["Episode Title"].strip(), r["Release Date"].strip(), []))[2].append(
                f"{r['Name'].strip().title()}: {r['Sentence'].strip()}")
    for (s, e), (title, date, ls) in sorted(eps.items()):
        write(outdir / f"Game of Thrones S{s:02d}E{e:02d} {safe_name(title)}.txt",
              f"Game of Thrones | S{s:02d}E{e:02d} {title} (aired {date})", "\n".join(ls))
    return len(eps)


# ───────────────────────── 메인 ─────────────────────────
def write_index():
    out = ["# transcript_drive — 구성 안내", "",
           "Google Drive 업로드용 사본. 원본은 voca/transcript/, 생성 스크립트는 tools/make_drive_pack.py.",
           "에피소드/챕터 하나가 파일 하나이며, 생성된 파일은 첫 줄에 `# 작품 | 에피소드·챕터` 머리말이 있다.", ""]
    for d in sorted(p for p in DST.iterdir() if p.is_dir()):
        files = sorted(f.name for f in d.rglob("*") if f.is_file())
        out.append(f"## {d.name}  ({len(files)} files)")
        out += [f"- {x}" for x in files[:3]]
        if len(files) > 3:
            out.append(f"- … and {len(files) - 3} more")
        out.append("")
    (DST / "_INDEX.md").write_text("\n".join(out), encoding="utf-8")


def main():
    if not SRC.is_dir():
        sys.exit(f"원본 폴더가 없음: {SRC}")
    if DST == SRC or SRC in DST.parents or DST in SRC.parents:
        sys.exit(f"출력 폴더가 원본과 겹침: {DST}")
    for attempt in range(5):  # OneDrive 동기화 중이면 삭제가 잠깐 실패할 수 있어 재시도
        if not DST.exists():
            break
        try:
            shutil.rmtree(DST)
        except OSError as e:
            if attempt == 4:
                sys.exit(f"출력 폴더를 지우지 못함 (OneDrive 동기화 중?): {e}")
            time.sleep(2)
    print(f"{SRC}  →  {DST}")
    counts = {}
    for src in sorted(p for p in SRC.rglob("*") if p.is_file()):
        rel = src.relative_to(SRC)
        outdir = DST / rel.parent
        name, ext = src.name, src.suffix.lower()
        if name in HP_BOOKS:
            n = split_hp(src, outdir)
        elif name in LOTR_VOLUMES:
            n = split_lotr(src, outdir)
        elif name == MAZE_NOVEL:
            n = split_maze_novel(src, outdir)
        elif ext == ".pdf":
            n = pdf_to_txt(src, outdir)
        elif name == GOT_CSV:
            n = split_got(src, outdir)
        elif ext == ".txt":
            outdir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, outdir / name)
            n = 1
        else:
            warn(f"건너뜀 (지원하지 않는 형식): {rel}")
            n = 0
        top = rel.parts[0] if len(rel.parts) > 1 else "(root)"
        counts[top] = counts.get(top, 0) + n
    write_index()
    total = sum(counts.values())
    print()
    for k, v in sorted(counts.items()):
        print(f"  {v:5d}  {k}")
    print(f"  {total:5d}  합계 (+ _INDEX.md)")
    print(f"\n경고 {len(warnings)}건" if warnings else "\n경고 없음")


if __name__ == "__main__":
    main()

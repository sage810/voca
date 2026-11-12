# 대본 폴더(transcript/) → sentences.js (문장 DB)
import re, os, json, sys, csv, shutil, subprocess, unicodedata
from collections import Counter

SRC = sys.argv[1] if len(sys.argv) > 1 else "transcript"
OUT = sys.argv[2] if len(sys.argv) > 2 else "sentences.js"

# 파일명 → (시리즈, 세부 출처, 형식)   ※ .pdf 도 그대로 적으면 됨
FILES = {
 "Harry Potter 1 - Sorcerer's Stone.txt": ("해리포터", "해리포터 1권", "novel"),
 "Harry Potter 2 - The Chamber Of Secrets.txt": ("해리포터", "해리포터 2권", "novel"),
 "Harry Potter 3 - Prisoner of Azkaban.txt": ("해리포터", "해리포터 3권", "novel"),
 "Harry Potter 4 - The Goblet of Fire.txt": ("해리포터", "해리포터 4권", "novel"),
 "Harry Potter 5 - Order of the Phoenix.txt": ("해리포터", "해리포터 5권", "novel"),
 "Harry Potter 6 - The Half Blood Prince.txt": ("해리포터", "해리포터 6권", "novel"),
 "Harry Potter 7 - Deathly Hallows.txt": ("해리포터", "해리포터 7권", "novel"),
 "Star-Wars-The-Phantom-Menace.txt": ("스타워즈", "스타워즈 Ep1 보이지 않는 위험", "colon"),
 "Star-Wars-Attack-of-the-Clones.txt": ("스타워즈", "스타워즈 Ep2 클론의 습격", "screenplay"),
 "Star-Wars-Revenge-of-the-Si.txt": ("스타워즈", "스타워즈 Ep3 시스의 복수", "colon"),
 "Star-Wars-A-New-Hope.txt": ("스타워즈", "스타워즈 Ep4 새로운 희망", "screenplay"),
 "Star-Wars-The-Empire-Strikes-Back.txt": ("스타워즈", "스타워즈 Ep5 제국의 역습", "screenplay"),
 "Star-Wars-Return-of-the-Jedi.txt": ("스타워즈", "스타워즈 Ep6 제다이의 귀환", "screenplay"),
 "Star-Wars-The-Force-Awakens.txt": ("스타워즈", "스타워즈 Ep7 깨어난 포스", "screenplay"),
 "Lord-of-the-Rings-Fellowship-of-the-Ring,-The.txt": ("반지의 제왕", "반지의 제왕: 반지 원정대", "screenplay"),
 "Lord-of-the-Rings-The-Two-Towers.txt": ("반지의 제왕", "반지의 제왕: 두 개의 탑", "screenplay"),
 "Lord-of-the-Rings-Return-of-the-King.txt": ("반지의 제왕", "반지의 제왕: 왕의 귀환", "screenplay"),
 "matrix 1.txt": ("매트릭스", "매트릭스 1", "colon"),
 "matrix 2.txt": ("매트릭스", "매트릭스 2 리로디드", "colon"),
 "matrix 3.txt": ("매트릭스", "매트릭스 3 레볼루션", "colon"),
 "Avengers,-The-(2012).txt": ("마블", "어벤져스 (2012)", "screenplay"),
 "Captain America - The First Avenger.txt": ("마블", "캡틴 아메리카: 퍼스트 어벤져", "colon"),
 "Captain America - The Winter Soldier.txt": ("마블", "캡틴 아메리카: 윈터 솔져", "colon"),
 "Captain America - Civil War.txt": ("마블", "캡틴 아메리카: 시빌 워", "colon"),
 "Doctor Strange 1.txt": ("마블", "닥터 스트레인지", "colon"),
 "Doctor Strange 2 - In the Multiverse of Madness.txt": ("마블", "닥터 스트레인지: 대혼돈의 멀티버스", "colon"),
 "Guardians of the Galaxy 1.txt": ("마블", "가디언즈 오브 갤럭시", "colon"),
 "iron-man-2008.pdf": ("마블", "아이언맨", "screenplay"),
 "thor-2011.pdf": ("마블", "토르: 천둥의 신", "screenplay"),
 "avengers-endgame-2019.pdf": ("마블", "어벤져스: 엔드게임", "screenplay"),
 "spider-man-across-the-spider-verse-2023.pdf": ("마블", "스파이더맨: 어크로스 더 유니버스", "screenplay"),
 "John Wick.txt": ("존 윅", "존 윅", "screenplay"),
 "movie maze runner 2014.pdf": ("메이즈 러너", "메이즈 러너 (영화)", "screenplay"),
 "the_maze_runner_-_full_novel_pdf.pdf": ("메이즈 러너", "메이즈 러너 (소설)", "novel"),
 "lord of the rings - 01. the fellowship of the ring.pdf": ("반지의 제왕", "반지의 제왕 소설 1: 반지 원정대", "novel"),
 "lord of the rings - 02. The Two Towers.pdf": ("반지의 제왕", "반지의 제왕 소설 2: 두 개의 탑", "novel"),
 "lord of the rings - 03. the return of the king.pdf": ("반지의 제왕", "반지의 제왕 소설 3: 왕의 귀환", "novel"),
 "barbie-2023.pdf": ("바비", "바비 (2023)", "screenplay"),
}

# 한국어 출처 이름 → 영어 원제 (AI 해석용)
TITLE_EN = {
 "해리포터 1권":"Harry Potter and the Sorcerer's Stone","해리포터 2권":"Harry Potter and the Chamber of Secrets",
 "해리포터 3권":"Harry Potter and the Prisoner of Azkaban","해리포터 4권":"Harry Potter and the Goblet of Fire",
 "해리포터 5권":"Harry Potter and the Order of the Phoenix","해리포터 6권":"Harry Potter and the Half-Blood Prince",
 "해리포터 7권":"Harry Potter and the Deathly Hallows",
 "스타워즈 Ep1 보이지 않는 위험":"Star Wars: Episode I - The Phantom Menace","스타워즈 Ep2 클론의 습격":"Star Wars: Episode II - Attack of the Clones",
 "스타워즈 Ep3 시스의 복수":"Star Wars: Episode III - Revenge of the Sith","스타워즈 Ep4 새로운 희망":"Star Wars: Episode IV - A New Hope",
 "스타워즈 Ep5 제국의 역습":"Star Wars: Episode V - The Empire Strikes Back","스타워즈 Ep6 제다이의 귀환":"Star Wars: Episode VI - Return of the Jedi",
 "스타워즈 Ep7 깨어난 포스":"Star Wars: Episode VII - The Force Awakens",
 "반지의 제왕: 반지 원정대":"The Lord of the Rings: The Fellowship of the Ring","반지의 제왕: 두 개의 탑":"The Lord of the Rings: The Two Towers",
 "반지의 제왕: 왕의 귀환":"The Lord of the Rings: The Return of the King",
 "매트릭스 1":"The Matrix","매트릭스 2 리로디드":"The Matrix Reloaded","매트릭스 3 레볼루션":"The Matrix Revolutions",
 "어벤져스 (2012)":"The Avengers (2012)","캡틴 아메리카: 퍼스트 어벤져":"Captain America: The First Avenger",
 "캡틴 아메리카: 윈터 솔져":"Captain America: The Winter Soldier","캡틴 아메리카: 시빌 워":"Captain America: Civil War",
 "닥터 스트레인지":"Doctor Strange","닥터 스트레인지: 대혼돈의 멀티버스":"Doctor Strange in the Multiverse of Madness",
 "가디언즈 오브 갤럭시":"Guardians of the Galaxy","아이언맨":"Iron Man (2008)","존 윅":"John Wick",
 "메이즈 러너 (영화)":"The Maze Runner (2014 film)","메이즈 러너 (소설)":"The Maze Runner (novel by James Dashner)",
 "토르: 천둥의 신":"Thor (2011)","어벤져스: 엔드게임":"Avengers: Endgame (2019)",
 "스파이더맨: 어크로스 더 유니버스":"Spider-Man: Across the Spider-Verse (2023)",
 "반지의 제왕 소설 1: 반지 원정대":"The Lord of the Rings: The Fellowship of the Ring (novel by J.R.R. Tolkien)",
 "반지의 제왕 소설 2: 두 개의 탑":"The Lord of the Rings: The Two Towers (novel by J.R.R. Tolkien)",
 "반지의 제왕 소설 3: 왕의 귀환":"The Lord of the Rings: The Return of the King (novel by J.R.R. Tolkien)",
 "바비 (2023)":"Barbie (2023)",
}

# 파일명의 소문자 제목 → 제목 표기 ("the girl in the fireplace" → "The Girl in the Fireplace")
SMALL = {"of", "the", "and", "in", "on", "at", "to", "a", "an", "with", "for"}
def title_case(s):
    words = s.lower().split()
    return " ".join(w if i and w in SMALL else "-".join(p[:1].upper() + p[1:] for p in w.split("-"))
                    for i, w in enumerate(words))

def slug(s):
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")

# 닥터 후 (Chakoteya transcript): 파일명 규칙 "10th doctor - 201. new earth.txt" / "9th doctor - rose.txt" 을 자동 인식
# 파일명의 회차 번호·제목이 틀린 경우만 여기서 바로잡음
DW_FIX = {
 "the_idiot_s_lantern": (2, 7, "The Idiot's Lantern"),
 "rise_of_the_cyberman": (2, 5, "Rise of the Cybermen"),
}
# 파일명에 회차 번호가 없는 시즌 (9대 닥터 = 시즌 1)
DW_ORDER = {
 "rose":(1,1,"Rose"), "the_end_of_the_world":(1,2,"The End of the World"), "the_unquiet_dead":(1,3,"The Unquiet Dead"),
 "aliens_of_london":(1,4,"Aliens of London"), "world_war_three":(1,5,"World War Three"), "dalek":(1,6,"Dalek"),
 "the_long_game":(1,7,"The Long Game"), "father_s_day":(1,8,"Father's Day"), "the_empty_child":(1,9,"The Empty Child"),
 "the_doctor_dances":(1,10,"The Doctor Dances"), "boom_town":(1,11,"Boom Town"), "bad_wolf":(1,12,"Bad Wolf"),
 "the_parting_of_the_ways":(1,13,"The Parting of the Ways"),
}
def doctor_who(fname):
    m = re.match(r"(\d+)(?:st|nd|rd|th)[ _]doctor[ _]-[ _](?:(\d)(\d{2})[._ ]+)?(.+)\.txt$", fname, re.I)
    if not m: return None
    name = m.group(4).strip(" _")
    key = slug(name)
    if key in DW_FIX: season, ep, title = DW_FIX[key]
    elif key in DW_ORDER: season, ep, title = DW_ORDER[key]
    elif m.group(2): season, ep, title = int(m.group(2)), int(m.group(3)), title_case(name.replace("_", " "))
    else: return None
    label = f"닥터 후 S{season}E{ep:02d} {title}"
    return ("닥터 후", label, "colon", f"Doctor Who (2005) Series {season} Episode {ep}: {title}")

# 닥터 후 시즌 3~10 (collect_transcripts.py가 Springfield 자막으로 받음): "doctor who S03E01 smith and jones (subtitle).txt"
def doctor_who_sub(fname):
    m = re.match(r"doctor who S(\d+)E(\d+) (.+) \(subtitle\)\.txt$", fname, re.I)
    if not m: return None
    se, ep, title = int(m.group(1)), int(m.group(2)), title_case(m.group(3))
    return ("닥터 후", f"닥터 후 S{se}E{ep:02d} {title}", "subtitle", f"Doctor Who (2005) Series {se} Episode {ep}: {title}")

# 슈퍼내추럴: "supernatural S01E01 Pilot.txt" (화마다 시나리오 / "화자: 대사" / "화자 대사" 형식이 섞여 있음)
#            "... (subtitle).txt" = 대본이 없어 자막으로 채운 화 (collect_transcripts.py)
def supernatural(fname):
    m = re.match(r"supernatural S(\d+)E(\d+) (.+?)( \(subtitle\))?\.txt$", fname, re.I)
    if not m: return None
    se, ep, title = int(m.group(1)), int(m.group(2)), title_case(m.group(3))
    fmt = "subtitle" if m.group(4) else "auto"
    return ("슈퍼내추럴", f"슈퍼내추럴 S{se}E{ep:02d} {title}", fmt, f"Supernatural Season {se} Episode {ep}: {title}")

# 드라마 수집 파일 (collect_transcripts.py): "big_bang_theory-s01e01-pilot_episode.txt", "sex_and_the_city-s01e01-....txt"
SHOWS = {
 "big_bang_theory":  ("빅뱅이론", "drama_colon", "The Big Bang Theory"),
 "sex_and_the_city": ("섹스 앤 더 시티", "subtitle", "Sex and the City"),
}
def drama(fname):
    m = re.match(r"([a-z_]+)-s(\d+)e(\d+)-(.+)\.txt$", fname)
    if not m or m.group(1) not in SHOWS: return None
    ko, fmt, en = SHOWS[m.group(1)]
    se, ep = int(m.group(2)), int(m.group(3))
    words = m.group(4).replace("_s_", "'s_").split("_")
    title = " ".join(w if (i and w in SMALL) else w.capitalize() for i, w in enumerate(words))
    return (ko, f"{ko} S{se:02d}E{ep:02d} {title}", fmt, f"{en} Season {se} Episode {ep}: {title}")

# 셜록 (PDF 대본을 텍스트로 바꾼 파일): "sherlock-s1-ep1-....txt"
SHERLOCK = {(1,1):"A Study in Pink",(1,2):"The Blind Banker",(1,3):"The Great Game",
            (2,1):"The Hounds of Baskerville",(2,2):"A Scandal in Belgravia",(2,3):"The Reichenbach Fall",
            (3,1):"The Empty Hearse",(3,2):"The Sign of Three",(3,3):"His Last Vow",
            (4,1):"The Six Thatchers",(4,2):"The Lying Detective",(4,3):"The Final Problem"}
def sherlock(fname):
    m = re.match(r"sherlock-s(\d+)-ep(\d+)", fname, re.I)
    if not m or not fname.lower().endswith(".txt"): return None
    se, ep = int(m.group(1)), int(m.group(2))
    title = SHERLOCK.get((se, ep), f"Episode {ep}")
    return ("셜록", f"셜록 S{se}E{ep} {title}", "screenplay", f"Sherlock (BBC) Series {se} Episode {ep}: {title}")

# 왕좌의 게임: 대사가 한 줄에 하나씩 든 CSV (Release Date, Season, Episode, Episode Title, Name, Sentence) → 회차마다 한 작품
CSV_TEXT = {}   # 세부 출처 → 그 회차 대사 (한 줄에 하나)
def clean_subtitle(s):
    s = re.sub(r"\bl(?=\b|'(?:m|ll|ve|d|s)\b)", "I", s)          # 자막 OCR 오류: "l'm", "l don't" → I
    s = re.sub(r"\bl([tfns])\b", r"I\1", s)                         # "lt's", "lf", "ln", "ls" → It If In Is
    s = re.sub(r"^[a-z][^*]*\*", " ", s)                            # 앞 줄에서 넘어온 지문 "to Theon* ", "laughs* "
    s = re.sub(r"\*[^*]*\*", " ", s)                                # *지문*
    s = re.sub(r"^[^\[\]]*\]", " ", s).strip()                      # 앞 줄에서 넘어온 "laughs] "
    if re.match(r"[a-z]", s): return ""                             # 소문자로 시작 = 지문("turns to look at ARYA.")이나 잘린 대사
    return s + "." if re.search(r"[A-Za-z0-9]$", s) else s          # 문장부호가 빠진 회차("Give him another go, Ned")

def game_of_thrones(fname, path):
    if not re.match(r"game[ _]of[ _]thrones.*\.csv$", fname, re.I): return []
    eps = {}
    with open(path, encoding="utf-8", errors="replace", newline="") as f:
        for r in csv.DictReader(f):
            se, ep = int(r["Season"].split()[-1]), int(r["Episode"].split()[-1])
            eps.setdefault((se, ep, r["Episode Title"].strip()), []).append(r["Sentence"])
    out = []
    for (se, ep, title), lines in sorted(eps.items()):
        label = f"왕좌의 게임 S{se}E{ep:02d} {title}"
        CSV_TEXT[label] = "\n".join(clean_subtitle(l) for l in normalize("\n".join(lines)).split("\n"))
        out.append((fname, "왕좌의 게임", label, "lines", f"Game of Thrones Season {se} Episode {ep}: {title}"))
    return out

# PDF → 텍스트: pdftotext (Git for Windows 에 들어 있는 xpdf 판) 사용
PDFTOTEXT = shutil.which("pdftotext") or next((p for p in (r"C:\Program Files\Git\mingw64\bin\pdftotext.exe",
                                                          r"C:\Program Files (x86)\Git\mingw64\bin\pdftotext.exe") if os.path.exists(p)), None)
# 변환 방식: 기본 -simple (읽는 순서가 정확함). PDF에 따라 단어가 뒤섞이면 -layout 으로 지정
PDF_MODE = {"movie maze runner 2014.pdf": "-layout"}
LIGATURE = {"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi", "\ufb04": "ffl", "\ufb05": "st", "\ufb06": "st"}
# 소설 PDF의 쪽 머리글: "a long-expected party      39" / "1024     the return of the king" / "xii    note on the text"
#                    / "xxii n o t e o n t h e ..." (글자 사이를 띄운 머리글) / "      the passing of the grey company 1023"
PAGE_HEAD = re.compile(r"^\s*(?:\d+|[ivxlc]+)\s{3,}\S.*$|^.*\S\s{3,}(?:\d+|[ivxlc]+)\s*$|^\s*(?:\d+|[ivxlc]+)\s+(?:\w ){5,}"
                       r"|^\s{6,}[a-z][a-z ,'\-]* \d+\s*$")
ACCENT = {"\u00b4": "\u0301", "\u00a8": "\u0308", "\u02c6": "\u0302", "\u02dc": "\u0303"}   # 떨어진 악센트 ´ ¨ ˆ ˜ → 결합 문자
def pdf_text(path, fmt):
    t = subprocess.run([PDFTOTEXT, PDF_MODE.get(os.path.basename(path), "-simple"), "-enc", "UTF-8", "-nopgbrk", path, "-"],
                       capture_output=True, check=True).stdout.decode("utf-8", "replace")
    t = re.sub("[\ufb00-\ufb06]", lambda m: LIGATURE[m.group()], t)                         # 합자 ﬁ ﬂ ﬀ → fi fl ff
    t = re.sub(r"([A-Za-z])([\u00b4\u00a8\u02c6\u02dc]) ?",                                  # "Nu´ menor" → "Númenor", "Ea¨rendil" → "Eärendil"
               lambda m: unicodedata.normalize("NFC", m.group(1) + ACCENT[m.group(2)]), t)
    lines = ["" if re.fullmatch(r"[\s*]+", l) else re.sub(r"\s+\*+\s*$", "", l)   # 장면 구분(* * *)·오른쪽 여백의 수정 표시(*)
             for l in t.replace("\r\n", "\n").split("\n")]
    key = lambda l: re.sub(r"\s+", " ", re.sub(r"\d", "", l)).strip()
    cnt = Counter(key(l) for l in lines)
    # 쪽마다 반복되는 머리글·바닥글 ("© 2007 MARVEL STUDIOS", "Blue (mm/dd/yyyy) 5.") 제거. 인물 이름 줄은 남김
    head = lambda l: (cnt[key(l)] >= 10 and len(key(l)) >= 10 and not is_cue(l)) or (fmt == "novel" and PAGE_HEAD.match(l))
    if fmt != "novel":
        lines = [l for l in lines if not head(l)]
    else:
        # 쪽 머리글과 그 뒤 빈 줄을 함께 지워서 쪽을 넘어가는 문단이 끊기지 않게 함
        out, skip = [], False
        for l in lines:
            if head(l): skip = True; continue
            if skip and not l.strip(): continue
            skip = False; out.append(l)
        # 소설 PDF는 빈 줄 없이 들여쓰기로 문단을 나눔 → 빈 줄로 바꿈. 혼자 있는 가운데·오른쪽 정렬 줄(CHAPTER 1)은 따로,
        # 문단보다 더 들여 쓴 줄이 두 줄 이상 이어지면 시(詩) → 한 문단으로 묶음 (행마다 들여쓰기가 번갈아 바뀌는 시 포함)
        ind = Counter(indent(l) for l in out if l.strip() and 0 < indent(l) < 10)
        para = ind.most_common(1)[0][0] if ind else 1
        lines, verse = [], False
        for k, l in enumerate(out):
            n = indent(l) if l.strip() else -1
            nxt = indent(out[k + 1]) if k + 1 < len(out) and out[k + 1].strip() else -1
            if n > para + 1 and (verse or nxt > para + 1): lines.append(l if verse else "\n" + l); verse = True
            elif n >= 10: lines.append("\n" + l + "\n"); verse = False
            elif n > 0: lines.append("\n" + l); verse = False
            else: lines.append("\n" + l if verse and n == 0 else l); verse = False
    return "\n".join(lines)

def normalize(t):
    t = t.replace("\r\n", "\n").replace("\r", "\n").replace("\x85", "\n").replace("\ufeff", "")
    t = (t.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
          .replace("\u2026", "...").replace("\u2014", " - ").replace("\u2013", "-").replace("\u00a0", " ").replace("\x0c", "\n"))
    return t

def read(path, fmt):
    if path.lower().endswith(".pdf"): return normalize(pdf_text(path, fmt))
    return normalize(open(path, encoding="utf-8", errors="replace").read())

def strip_directions(s):
    s = re.sub(r"\[[^\]]*\]", " ", s)
    s = re.sub(r"\([^)]*\)", " ", s)
    s = re.sub(r"\[[^\]]*$", " ", s)      # 닫히지 않은 괄호
    s = re.sub(r"\([^)]*$", " ", s)
    return re.sub(r"\s+", " ", s).strip()

# ---------- 형식 1: "화자: 대사" ----------
SPEAKER = re.compile(r"^\[?([A-Za-z][A-Za-z0-9 .'\-#&/]{0,40}?)\]?\s*:\s*(.*)$")
def parse_colon(text):
    out, cur = [], None
    def flush():
        nonlocal cur
        if cur: out.append(" ".join(cur))
        cur = None
    for raw in text.split("\n"):
        line = raw.strip()
        if not line:
            flush(); continue
        if line[0] in "[(":
            flush(); continue
        m = SPEAKER.match(line)
        if m and len(m.group(1).split()) <= 6 and not re.match(r"^(INT|EXT)\b", m.group(1)):
            flush(); cur = [m.group(2)]
        elif cur is not None:
            cur.append(line)        # 여러 줄에 걸친 대사
    flush()
    return [strip_directions(u) for u in out]

# 빅뱅이론: "Scene: ..." 장면 설명은 빼고, "Howard (sings): ..." 같은 화자도 인식
# (parse_colon 자체를 바꾸면 기존 작품 문장이 달라져 예문 행 번호가 밀리므로 따로 둠)
def parse_drama_colon(text):
    text = re.sub(r"(?im)^(scene|credits|written by|teleplay|story|location|setting)\b[^:\n]{0,40}:.*$", "", text)
    text = re.sub(r"(?m)^([A-Za-z][A-Za-z0-9 .'\-#&/]{0,40}?)\s*\([^)\n]*\)\s*:", r"\1:", text)
    return parse_colon(text)

# ---------- 형식 4: 자막(화자 없음) ----------
def parse_subtitle(text):
    out = []
    for line in text.split("\n"):
        line = line.strip()
        if not line: continue
        for seg in re.split(r"(?:^|(?<=[.!?\"'…]))\s*-\s+", line):   # '- 대사 - 대사' 나누기
            seg = strip_directions(seg)
            if seg: out.append(seg)
    return out

# 대문자 인물 이름 + 소문자 동사로 시작하는 지문 ("SAM swallows, wanting to...", "DEAN and SAM walk in.")
CAPS_OK = "|".join(["OK", "NO", "TV", "FBI", "CIA", "ID", "DNA", "EMF", "CD", "DVD", "USA", "UK", "ER", "CPR", "ATM", "IQ",
                     "LA", "NYC", "NTSB", "SWAT", "NASA", "RV", "GPS", "ICU", "EMT", "DMV", "AA", "MIT"])
ACTION = re.compile(r"^(?!(?:%s)\b)[A-Z][A-Z.'\-]+(?: (?:and )?[A-Z][A-Z.'\-]+)* [a-z]" % CAPS_OK)
# 아래는 형식이 섞인 대본(strict)에서만 사용
HEADING = re.compile(r"^(?:INT|EXT)\b|^[A-Z][A-Z0-9.'\-;, ]* - (?:DAY|NIGHT|MORNING|EVENING|DAWN|DUSK|CONTINUOUS|LATER)\b")
NAME_VERB = re.compile(r"\b(?!(?:%s)\b)[A-Z]{3,}(?:'S)? (?:is|are|was|[a-z]+s)\b" % CAPS_OK)      # 문장 중간 "KATIE screams"
PREFIX = re.compile(r"^(?!(?:%s)\b)[A-Z][A-Z.'\-]+(?: [A-Z][A-Z.'\-]+){0,3}(?::\s*| (?=[A-Z]))" % CAPS_OK)  # 문장 앞 "SAM: " / "ANDREA "

# ---------- 형식 1-2: "화자 대사" (콜론 없이 대문자 이름 바로 뒤에 대사) ----------
# 지문("SAM opens the door.")과 구분하려고 이름 뒤 첫 글자가 대문자·괄호·따옴표인 줄만 대사로 봄
INLINE = re.compile(r"^((?:Mc)?[A-Z][A-Z.'\-]*(?: (?:Mc)?[A-Z][A-Z.'\-]*){0,3}) +([A-Z(\"'.].*)$")
def parse_inline(text):
    out, cur = [], None
    def flush():
        nonlocal cur
        if cur: out.append(" ".join(cur))
        cur = None
    for raw in text.split("\n"):
        line = raw.strip()
        if not line:
            flush(); continue
        if line[0] in "[(":
            flush(); continue
        m = INLINE.match(line)
        if (m and not NOT_CUE.match(line) and re.search(r"[a-z]", m.group(2))
              and not ACTION.match(m.group(2))):     # "KYLE'S BROTHERS walk off" 같은 지문 제외
            flush(); cur = [m.group(2)]
        elif cur is not None:
            cur.append(line)
    flush()
    return [strip_directions(u) for u in out]

# ---------- 형식 2: 시나리오 ----------
NOT_CUE = re.compile(r"^(INT|EXT|CUT|FADE|DISSOLVE|ANGLE|CLOSE|WIDE|IMAGE|SMASH|MATCH|THE END|CONTINUED|\(CONTINUED|MORE|\(MORE|FINAL|INTERCUT|BACK TO|TITLE|SUPER|OVER BLACK|END)\b")
def indent(line):
    l = line.expandtabs(8)
    return len(l) - len(l.lstrip(" "))

def is_cue(line, min_indent=0):
    s = line.strip()
    if not s or len(s) > 45 or s.endswith(":"): return False
    if indent(line) < min_indent: return False
    if "!" in s or s.endswith(("?", ",", "-", ".")) and not s.endswith(("V.O.)", "O.S.)", "O.C.)")): return False
    if re.search(r"[a-z]", re.sub(r"\([^)]*\)", "", s)): return False   # 괄호 밖에 소문자 있으면 이름 아님
    core = re.sub(r"\([^)]*\)", "", s).strip()
    if len(re.findall(r"[A-ZÀ-Ý]", core)) < 2: return False
    if NOT_CUE.match(s) or " - " in s or re.fullmatch(r"[\d. ]+", core): return False
    return True

# ---------- 형식 2-2: "화자(:)\n\n대사" (이름 줄과 대사 사이에 빈 줄이 있는 시나리오. Super-wiki 일부 화. 콜론 있어도/없어도 됨) ----------
SECTION_WORD = re.compile(r"^(?:ACT (?:ONE|TWO|THREE|FOUR|FIVE|SIX)|TEASER|PROLOGUE|EPILOGUE|NOW|THEN|LATER|COLD OPEN|TITLE CARD|DELETED SCENE)$", re.I)
def is_cue_flex(line):
    s = line.strip()
    if not s or len(s) > 45: return False
    core = re.sub(r"[\[(][^\])]*[\])]\s*$", "", s).strip().rstrip(":").strip()   # 끝의 "(V.O.)"·"[놀라며]"·콜론 제거
    if not core or re.search(r"[a-z]", core): return False        # 소문자가 있으면 대사
    if len(re.findall(r"[A-ZÀ-Ý]", core)) < 2: return False
    if NOT_CUE.match(s) or SECTION_WORD.match(core) or " - " in core or re.fullmatch(r"[\d. ]+", core): return False
    return True

def parse_screenplay_loose(text):
    out = []
    lines = [l for l in text.split("\n") if not PAGE_JUNK.match(l)]
    i = 0
    while i < len(lines):
        if lines[i].strip() and is_cue_flex(lines[i]):
            j = i + 1
            while j < len(lines) and not lines[j].strip(): j += 1   # 이름 뒤 빈 줄 건너뛰기
            buf = []
            while j < len(lines) and lines[j].strip():
                l = lines[j].strip()
                if l.startswith("[") and l.endswith("]"): break        # 온전한 지문 줄 → 대사 끝
                if l.startswith("(") and l.endswith(")"): j += 1; continue   # 괄호만 있는 연출 지시
                if is_cue_flex(lines[j]): break                        # 빈 줄 없이 바로 다음 화자로 넘어간 경우
                buf.append(l)
                j += 1
            if buf: out.append(strip_directions(" ".join(buf)))
            i = j
        else:
            i += 1
    return out

PAGE_JUNK = re.compile(r"^\s*(\d+\.?|\(?CONTINUED\)?:?.*|\(MORE\)|Final Revision.*)\s*$")
def parse_screenplay(text):
    out = []
    lines = [l for l in text.split("\n") if not PAGE_JUNK.match(l)]
    # 지문(긴 소문자 줄)의 가장 흔한 들여쓰기 → 인물 이름은 그보다 확실히 더 들여쓰기됨
    from collections import Counter
    act = Counter(indent(l) for l in lines if len(l.split()) >= 9 and re.search(r"[a-z]", l))
    action_indent = act.most_common(1)[0][0] if act else 0
    deep = sum(1 for l in lines if is_cue(l) and indent(l) >= action_indent + 8)
    min_indent = action_indent + 1 if deep > 50 else 0
    i = 0
    while i < len(lines):
        if is_cue(lines[i], min_indent):
            j, buf, d_ind = i + 1, [], None
            while j < len(lines) and lines[j].strip():
                l = lines[j].strip()
                if d_ind is None and not l.startswith("("): d_ind = indent(lines[j])
                elif d_ind is not None and indent(lines[j]) < d_ind: break   # 빈 줄 없이 지문이 이어지는 경우
                elif d_ind is not None and indent(lines[j]) > d_ind + 4 and is_cue(lines[j], min_indent): break   # 빈 줄 없이 다음 인물 이름이 오는 경우
                if not (l.startswith("(") and l.endswith(")")):
                    buf.append(l)
                j += 1
            if buf: out.append(strip_directions(" ".join(buf)))
            i = j
        else:
            i += 1
    return out

# ---------- 형식 3: 소설 ----------
def parse_novel(text):
    paras, cur = [], ""
    for raw in text.split("\n"):
        l = raw.strip()
        if not l or re.fullmatch(r"\d+", l):
            if not l and cur: paras.append(cur); cur = ""
            continue
        if cur.endswith("-") and not cur.endswith("--") and re.match(r"[a-z]", l):
            cur = cur[:-1] + l          # 줄 끝 하이픈 단어 잇기
        else:
            cur = (cur + " " + l) if cur else l
    if cur: paras.append(cur)
    fixed = []
    for p in paras:
        # 작은따옴표 대사 → 큰따옴표 (어포스트로피는 유지)
        p = re.sub(r"(^|[\s(\-])'(?=[A-Za-z])", r'\1"', p)
        p = re.sub(r"(?<=[,.!?\-])'(?=\s|$)", '"', p)
        fixed.append(p)
    return fixed

# ---------- 문장 분리 ----------
ABBR = ["Mr.", "Mrs.", "Ms.", "Dr.", "St.", "Prof.", "Jr.", "Sr.", "Lt.", "Capt.", "Gen.", "Col.", "Sgt.", "vs.", "Mt."]
SPLIT = re.compile(r"(?<=[.!?])\s+(?=[\"'(]?[A-Z])|(?<=[.!?][\"'])\s+(?=[\"'(]?[A-Z])")
def sentences(unit):
    u = unit
    for a in ABBR: u = u.replace(a, a[:-1] + "\u0001")
    for s in SPLIT.split(u):
        s = s.replace("\u0001", ".").strip()
        s = re.sub(r"\s+", " ", s).replace("--", " - ").replace("  ", " ")
        if s.count('"') % 2 == 1:
            if s.startswith('"'): s = s[1:].lstrip()
            elif s.endswith('"'): s = s[:-1].rstrip()
            if s.count('"') % 2 == 1: s = s.replace('"', "")
        yield s

def good(s):
    n = len(s.split())
    if n < 3 or n > 45: return False
    if not re.search(r"[.!?]\"?$", s): return False
    letters = re.findall(r"[A-Za-z]", s)
    if not letters or sum(c.isupper() for c in letters) / len(letters) > 0.5: return False
    return True

# 대본 폴더 아래 하위 폴더까지 모두 뒤져서 파일명 → 경로
PATHS, SKIPPED = {}, []
for root, _, fs in os.walk(SRC):
    for f in fs:
        if f.lower().endswith((".txt", ".csv")) or (f.lower().endswith(".pdf") and PDFTOTEXT): PATHS[f] = os.path.join(root, f)
        else: SKIPPED.append(f)

ENTRIES = [(f, v[0], v[1], v[2], TITLE_EN.get(v[1], v[1])) for f, v in FILES.items()]
auto = {}
for f in PATHS:
    d = doctor_who(f) or doctor_who_sub(f) or sherlock(f) or supernatural(f) or drama(f)
    if d: auto.setdefault(d[0], []).append((f,) + d)
for series in ["닥터 후", "셜록", "슈퍼내추럴", "빅뱅이론", "섹스 앤 더 시티"]:
    ENTRIES += sorted(auto.get(series, []), key=lambda e: tuple(map(int, re.search(r"S(\d+)E(\d+)", e[2]).groups())))
for f in PATHS:
    ENTRIES += game_of_thrones(f, PATHS[f])

# 예문고르기 HTML은 고른 예문을 행 번호로 저장함 → 이전 DB의 작품 순서를 그대로 두고 새 작품은 맨 뒤에 붙임
PREV = {}
if os.path.exists(OUT):
    try:
        t = open(OUT, encoding="utf-8").read()
        PREV = {s[1]: i for i, s in enumerate(json.loads(t[t.index("{"):t.rindex("}") + 1])["sources"])}
    except (ValueError, KeyError, IndexError):
        print("이전 DB를 읽지 못해 작품 순서를 새로 정함")
ENTRIES.sort(key=lambda e: PREV.get(e[2], len(PREV)))   # 정렬이 안정적이라 새 작품끼리는 위 순서 유지

def parse_lines(text):   # 한 줄 = 대사 하나 (CSV)
    return [strip_directions(l) for l in text.split("\n") if l.strip()]

PARSERS = {"novel": parse_novel, "colon": parse_colon, "inline": parse_inline, "screenplay": parse_screenplay, "lines": parse_lines,
           "drama_colon": parse_drama_colon, "subtitle": parse_subtitle, "cue": parse_screenplay_loose}
def extract(text, fmt, strict=False):
    seen, out = set(), []
    for u in PARSERS[fmt](text):
        if strict:   # {중괄호 지문} 제거 (여러 줄에 걸쳐 잘린 것 포함)
            u = re.sub(r"\{[^{}]*\}|^[^{}]*\}|\{[^{}]*$", " ", u).strip()
        for s in sentences(u):
            if strict:
                s = PREFIX.sub("", s)               # 한 줄에 이어 붙은 다음 화자 이름
                if HEADING.match(s) or ACTION.match(s) or NAME_VERB.search(s): break   # 대사 뒤에 빈 줄 없이 붙은 장면 제목·지문: 거기서부터 버림
            if good(s) and s not in seen:
                seen.add(s); out.append(s)
    return out

sources, rows, stats = [], [], []
for fname, series, label, fmt, title_en in ENTRIES:
    path = PATHS.get(fname)
    if not path:
        print("없음:", fname); continue
    text = CSV_TEXT[label] if label in CSV_TEXT else read(path, fmt)
    if fmt == "auto":   # 파일마다 형식이 섞인 시리즈: 문장이 가장 많이 나오는 형식 (지문 거르기 강화)
        fmt, got = max(((f, extract(text, f, strict=True)) for f in ("colon", "inline", "screenplay")), key=lambda x: len(x[1]))
        if len(got) < 150:   # 셋 다 실패 = 이름 줄과 대사 사이에 빈 줄이 있는 형식(Super-wiki 일부 화) → cue로 재시도
            got2 = extract(text, "cue", strict=True)
            if len(got2) > len(got): fmt, got = "cue", got2
    else:
        got = extract(text, fmt, strict=(fmt == "lines"))   # CSV 자막: 대사 줄에 섞인 지문("SNOW nods.")도 거름
    idx = len(sources); sources.append([series, label, title_en])
    rows += [[idx, s] for s in got]
    stats.append((label, fmt, len(got)))

known = {e[0] for e in ENTRIES}
missing = [f for f in PATHS if f not in known]
with open(OUT, "w", encoding="utf-8") as f:
    f.write("window.SENTENCE_DB=")
    json.dump({"sources": sources, "rows": rows}, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
for s in stats: print(f"{s[2]:7} {s[1]:10} {s[0]}" + ("  ← 새 작품" if PREV and s[0] not in PREV else ""))
print("총 문장:", len(rows), "| 파일 크기:", round(os.path.getsize(OUT)/1e6, 1), "MB")
if missing: print("매핑 안 된 파일:", missing)
if SKIPPED: print("건너뛴 파일:", SKIPPED, "" if PDFTOTEXT else "(PDF를 읽으려면 pdftotext 필요)")

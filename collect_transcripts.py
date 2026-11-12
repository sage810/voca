# -*- coding: utf-8 -*-
"""
드라마 대본 모으기 (개인 영어 공부용)
  - 빅뱅이론   : bigbangtrans.wordpress.com   (시즌 1~10, 화자: 대사 형식)
  - 섹스 앤 더 시티 : springfieldspringfield.co.uk (시즌 1~6, 자막 형식)

사용법 (voca 폴더에서)
  python collect_transcripts.py test          ← 먼저! 각 사이트에서 1화씩만 받아서 미리보기
  python collect_transcripts.py bbt           ← 빅뱅이론 전체
  python collect_transcripts.py satc          ← 섹스 앤 더 시티 전체
  python collect_transcripts.py bbt --season 1   ← 시즌 1만
  python collect_transcripts.py sntest        ← 슈퍼내추럴 미리보기 (대본 1화 + 자막 1화)
  python collect_transcripts.py sn            ← 슈퍼내추럴 4시즌~끝 (transcript/supernatural 폴더)
  python collect_transcripts.py dwtest        ← 닥터 후 미리보기 (1화)
  python collect_transcripts.py dw            ← 닥터 후 시즌 3~10 (transcript/doctor who 폴더)

  - transcript 폴더에 저장하고, 이미 받은 파일은 건너뜀 (중간에 멈춰도 다시 실행하면 이어서)
  - 사이트에 부담을 주지 않도록 요청 사이에 몇 초씩 쉼
  - 파이썬 기본 기능만 사용 (따로 설치할 것 없음)
"""
import os, re, sys, time, random, html, urllib.request, urllib.robotparser, urllib.parse, urllib.error

OUT = "transcript"
DELAY = (3.0, 6.0)                 # 요청 사이 쉬는 시간(초)
UA = "Mozilla/5.0 (personal English study; transcript collector)"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode(r.headers.get_content_charset() or "utf-8", errors="replace")

_robots = {}
def allowed(url):
    p = urllib.parse.urlparse(url); base = f"{p.scheme}://{p.netloc}"
    if base not in _robots:
        rp = urllib.robotparser.RobotFileParser(); rp.set_url(base + "/robots.txt")
        try: rp.parse(get(base + "/robots.txt").splitlines())   # rp.read()는 기본 UA라 막히는 사이트가 있어 우리 UA로 직접 읽음
        except urllib.error.HTTPError as e:
            if e.code in (401, 403): rp.disallow_all = True
            else: rp = None
        except Exception: rp = None
        _robots[base] = rp
    rp = _robots[base]
    return True if rp is None else rp.can_fetch(UA, url)

def pause(): time.sleep(random.uniform(*DELAY))

def to_text(fragment):
    t = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", fragment)
    t = re.sub(r"(?i)<br\s*/?>", "\n", t)
    t = re.sub(r"(?i)</p\s*>|</div\s*>|</h\d\s*>|</li\s*>", "\n", t)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t).replace("\xa0", " ")
    lines = [re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n")]
    return "\n".join(l for l in lines if l)

def slug(s):
    s = html.unescape(s).lower().replace("’", "'")
    s = re.sub(r"'", "_", s)
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    return s[:60] or "episode"

def save(name, text, note):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f: f.write(text)
    print(f"  저장 {name}  ({len(text):,}자) {note}")

def debug_dump(name, page):
    os.makedirs("수집_확인용", exist_ok=True)
    with open(os.path.join("수집_확인용", name), "w", encoding="utf-8") as f: f.write(page)

# ---------------- 빅뱅이론 ----------------
BBT_HOME = "https://bigbangtrans.wordpress.com/series-1-episode-1-pilot-episode/"
def bbt_list():
    page = html.unescape(get(BBT_HOME))
    eps, seen = [], set()
    for url, se, ep, title in re.findall(r'href="(https://bigbangtrans\.wordpress\.com/[^"#?]+)"[^>]*>\s*Series\s+(\d+)\s+Episode\s+(\d+)\s*[–-]\s*([^<]+?)\s*<', page):
        key = (int(se), int(ep))
        if key in seen: continue
        seen.add(key); eps.append((key[0], key[1], title.strip(), url))
    return sorted(eps)

def bbt_text(page):
    p = html.unescape(page)
    # 본문: 글 제목(h1/h2 'Series NN Episode NN') 다음부터, 공유/댓글 영역 전까지
    m = re.search(r"<h[12][^>]*>[^<]*Series\s+\d+\s+Episode\s+\d+[^<]*</h[12]>", p)
    start = m.end() if m else 0
    end_marks = [p.find(x, start) for x in ['id="jp-post-flair"', 'class="sharedaddy', "Share this:", 'id="comments"', 'class="post-navigation']]
    end_marks = [e for e in end_marks if e > start]
    if end_marks:
        cut = min(end_marks); lt = p.rfind("<", start, cut)
        body = p[start:(lt if lt > start and ">" not in p[lt:cut] else cut)]   # 표시가 태그 안에 있으면 태그 시작에서 자름
    else:
        body = p[start:]
    lines = [l for l in to_text(body).split("\n") if not re.match(r"^(Like Loading|Share this|Written by|Teleplay|Story)", l)]
    return "\n".join(lines)

def run_bbt(season=None, limit=None):
    eps = bbt_list()
    if not eps: print("빅뱅이론 에피소드 목록을 찾지 못했어요. 사이트 구조가 바뀌었을 수 있어요."); return
    print(f"빅뱅이론 에피소드 {len(eps)}개 발견")
    done = 0
    for se, ep, title, url in eps:
        if season and se != season: continue
        name = f"big_bang_theory-s{se:02d}e{ep:02d}-{slug(title)}.txt"
        if os.path.exists(os.path.join(OUT, name)): continue
        if not allowed(url): print("  robots.txt가 허용하지 않아 건너뜀:", url); continue
        pause()
        try: page = get(url)
        except Exception as e: print("  실패", url, e); continue
        text = bbt_text(page)
        if text.count(":") < 30:
            debug_dump(name.replace(".txt", ".html"), page); print("  ⚠ 대사를 거의 못 찾음 → 수집_확인용 폴더 확인", name); continue
        save(name, text, f"S{se:02d}E{ep:02d} {title}")
        done += 1
        if limit and done >= limit: break

# ---------------- 섹스 앤 더 시티 ----------------
SATC_SHOW = "sex-and-the-city"
SATC_LIST = f"https://www.springfieldspringfield.co.uk/episode_scripts.php?tv-show={SATC_SHOW}"
SATC_EP = "https://www.springfieldspringfield.co.uk/view_episode_scripts.php?tv-show={show}&episode={code}"
SATC_COUNTS = {1: 12, 2: 18, 3: 18, 4: 18, 5: 8, 6: 20}
def satc_list():
    codes = []
    try:
        page = get(SATC_LIST)
        codes = sorted(set(re.findall(r"episode=(s\d{2}e\d{2})", page)))
    except Exception as e:
        print("  목록 페이지를 못 열어서 시즌별 화수로 대신 만듦:", e)
    if not codes:
        codes = [f"s{s:02d}e{e:02d}" for s, n in SATC_COUNTS.items() for e in range(1, n + 1)]
    return codes

def satc_text(page):
    p = page
    m = re.search(r'(?is)<div[^>]*class="[^"]*scrolling-script-container[^"]*"[^>]*>(.*?)</div>', p)
    title = re.search(r"(?is)<h3[^>]*>(.*?)</h3>", p)
    title = to_text(title.group(1)).strip() if title else ""
    if not m: return title, ""
    return title, to_text(m.group(1))

def run_satc(season=None, limit=None):
    codes = satc_list()
    print(f"섹스 앤 더 시티 에피소드 {len(codes)}개")
    done = 0
    for code in codes:
        se, ep = int(code[1:3]), int(code[4:6])
        if season and se != season: continue
        if any(f.startswith(f"sex_and_the_city-{code}-") for f in (os.listdir(OUT) if os.path.isdir(OUT) else [])): continue
        url = SATC_EP.format(show=SATC_SHOW, code=code)
        if not allowed(url): print("  robots.txt가 허용하지 않아 건너뜀:", url); continue
        pause()
        try: page = get(url)
        except Exception as e: print("  실패", url, e); continue
        title, text = satc_text(page)
        name = f"sex_and_the_city-{code}-{slug(title)}.txt"
        if len(text) < 2000:
            debug_dump(name.replace(".txt", ".html"), page); print("  ⚠ 대사를 거의 못 찾음 → 수집_확인용 폴더 확인", name); continue
        save(name, text, f"{code.upper()} {title}")
        done += 1
        if limit and done >= limit: break

# ---------------- 닥터 후 (시즌 3~10, 자막) ----------------
# 기존 1~2시즌(9·10대 닥터)은 chakoteya.net에서 받은 파일인데, 그 사이트는 robots.txt에서
# ClaudeBot 등 AI 크롤러를 사이트 전체에서 명시적으로 막고 있어 더는 받지 않음.
# 대신 Springfield 자막(SATC와 같은 사이트·형식)으로 시즌 3~10을 채움.
# 파일명: "doctor who S03E01 smith and jones (subtitle).txt"
DW_SHOW = "doctor-who"
DW_SEASONS = range(3, 11)
def dw_name(se, ep, title):
    t = re.sub(r'[\\/:*?"<>|]', "", html.unescape(title)).replace("’", "'").lower().strip()
    return f"doctor who S{se:02d}E{ep:02d} {t} (subtitle).txt"

def run_dw(season=None, limit=None):
    out = os.path.join(OUT, "doctor who"); os.makedirs(out, exist_ok=True)
    page = get(SATC_LIST.replace(SATC_SHOW, DW_SHOW))
    codes = sorted(set(re.findall(r"episode=(s\d{2}e\d{2})", page)))
    codes = [c for c in codes if int(c[1:3]) in DW_SEASONS and int(c[4:6]) < 70]   # 70번대+ = 미니소드 등 정식 에피소드 아님
    print(f"닥터 후 시즌 3~10 자막 {len(codes)}화")
    done = 0
    for code in codes:
        se, ep = int(code[1:3]), int(code[4:6])
        if season and se != season: continue
        if any(f.startswith(f"doctor who S{se:02d}E{ep:02d} ") for f in os.listdir(out)): continue
        url = SATC_EP.format(show=DW_SHOW, code=code)
        if not allowed(url): print("  robots.txt가 허용하지 않아 건너뜀:", url); continue
        pause()
        try: page = get(url)
        except Exception as e: print("  실패", url, e); continue
        title, text = satc_text(page)
        name = dw_name(se, ep, title)
        if len(text) < 2000:
            debug_dump(name.replace(".txt", ".html"), page); print("  ⚠ 대사를 거의 못 찾음 → 수집_확인용 폴더 확인", name); continue
        save(os.path.join("doctor who", name), text, f"{code.upper()} {title}")
        done += 1
        if limit and done >= limit: return

# ---------------- 슈퍼내추럴 (시즌 4~) ----------------
# Super-wiki 대본(1~3시즌과 같은 출처·형식)을 받고, 대본이 없는 화만 Springfield 자막으로 채움
# 파일명: "supernatural S04E01 lazarus rising.txt" / 자막은 "... (subtitle).txt" → build_db가 형식을 구분
SN_DIR = "supernatural"
SN_WIKI = "https://www.supernaturalwiki.com"
SN_DELAY = (5.0, 8.0)              # Super-wiki robots.txt: Crawl-delay 5
def sn_name(se, ep, title, sub=False):
    t = re.sub(r'[\\/:*?"<>|]', "", html.unescape(title)).replace("’", "'").lower().strip()
    return f"supernatural S{se:02d}E{ep:02d} {t}" + (" (subtitle)" if sub else "") + ".txt"

def sn_wiki_list():
    page = get(SN_WIKI + "/Category:Transcripts")
    eps = {}
    for href, se, ep, title in re.findall(r'href="(/[^"]+)" title="(\d+)\.(\d+) ([^"]+?) \(transcript\)"', page):
        eps[(int(se), int(ep))] = (html.unescape(title), SN_WIKI + href)
    return eps

def sn_wiki_text(page):
    i = page.find('id="mw-content-text"')
    m = re.search(r'<h[23]><span class="mw-headline"', page[i:])   # 머리말·목차 다음 첫 장(TEASER)부터. 화마다 h2/h3가 섞여 있음
    i = i + m.start() if m else i
    j = page.find('class="printfooter"', i); j = page.rfind("<", i, j) if j > 0 else len(page)
    b = page[i:j]
    b = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", b)
    b = re.sub(r"\s*\n\s*", " ", b)                                      # HTML 소스의 줄바꿈은 의미 없음
    b = re.sub(r"(?i)\s*<br\s*/?>\s*", "\n", b)
    b = re.sub(r"(?i)</p\s*>|</h\d\s*>|</div\s*>|</dd\s*>|</li\s*>", "\n\n", b)   # 문단 사이는 빈 줄 (이름 줄과 대사는 붙어 있음)
    t = html.unescape(re.sub(r"<[^>]+>", "", b)).replace("\xa0", " ")
    t = "\n".join(re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n"))
    return re.sub(r"\n{3,}", "\n\n", t).strip() + "\n"

def run_sn(season=None, limit=None):
    out = os.path.join(OUT, SN_DIR); os.makedirs(out, exist_ok=True)
    have = lambda se, ep: any(f.startswith(f"supernatural S{se:02d}E{ep:02d} ") for f in os.listdir(out))
    wiki = sn_wiki_list()
    print(f"슈퍼내추럴 Super-wiki 대본 {len(wiki)}개 발견 (4시즌부터 받음)")
    done = 0
    for (se, ep), (title, url) in sorted(wiki.items()):
        if se < 4 or (season and se != season) or have(se, ep): continue
        if not allowed(url): print("  robots.txt가 허용하지 않아 건너뜀:", url); continue
        time.sleep(random.uniform(*SN_DELAY))
        try: page = get(url)
        except Exception as e: print("  실패", url, e); continue
        name = sn_name(se, ep, title); text = sn_wiki_text(page)
        if len(text) < 5000:
            debug_dump(name.replace(".txt", ".html"), page); print("  ⚠ 대사를 거의 못 찾음 → 수집_확인용 폴더 확인", name); continue
        save(os.path.join(SN_DIR, name), text, f"S{se:02d}E{ep:02d} {title} (대본)")
        done += 1
        if limit and done >= limit: return
    # 대본이 없는 화 → Springfield 자막
    codes = sorted(set(re.findall(r"episode=(s\d{2}e\d{2})", get(SATC_LIST.replace(SATC_SHOW, "supernatural")))))
    gaps = [c for c in codes if int(c[1:3]) >= 4 and (int(c[1:3]), int(c[4:6])) not in wiki]
    print(f"대본이 없는 {len(gaps)}화는 Springfield 자막으로 채움")
    for code in gaps:
        se, ep = int(code[1:3]), int(code[4:6])
        if (season and se != season) or have(se, ep): continue
        url = SATC_EP.format(show="supernatural", code=code)
        if not allowed(url): print("  robots.txt가 허용하지 않아 건너뜀:", url); continue
        pause()
        try: page = get(url)
        except Exception as e: print("  실패", url, e); continue
        title, text = satc_text(page)
        name = sn_name(se, ep, title, sub=True)
        if len(text) < 2000:
            debug_dump(name.replace(".txt", ".html"), page); print("  ⚠ 대사를 거의 못 찾음 → 수집_확인용 폴더 확인", name); continue
        save(os.path.join(SN_DIR, name), text, f"{code.upper()} {title} (자막)")
        done += 1
        if limit and done >= limit: return

# ---------------- 실행 ----------------
if __name__ == "__main__":
    args = sys.argv[1:]
    if not args: print(__doc__); sys.exit()
    season = int(args[args.index("--season") + 1]) if "--season" in args else None
    if args[0] == "test":
        OUT = "수집_테스트"
        print("── 빅뱅이론 1화 테스트"); run_bbt(season=1, limit=1)
        print("── 섹스 앤 더 시티 1화 테스트"); run_satc(season=1, limit=1)
        for f in sorted(os.listdir(OUT)) if os.path.isdir(OUT) else []:
            t = open(os.path.join(OUT, f), encoding="utf-8").read()
            print(f"\n===== {f} : 앞부분 =====\n" + t[:600] + "\n…\n===== 끝부분 =====\n" + t[-300:])
        print("\n위 미리보기가 대사로 잘 보이면 bbt / satc 로 전체 수집을 시작하세요. (테스트 파일은 '수집_테스트' 폴더)")
    elif args[0] == "bbt": run_bbt(season)
    elif args[0] == "satc": run_satc(season)
    elif args[0] == "sn": run_sn(season)
    elif args[0] == "dw": run_dw(season)
    elif args[0] == "dwtest":
        OUT = "수집_테스트"
        print("── 닥터 후 자막 1화 테스트"); run_dw(season=3, limit=1)
        d = os.path.join(OUT, "doctor who")
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            t = open(os.path.join(d, f), encoding="utf-8").read()
            print(f"\n===== {f} : 앞부분 =====\n" + t[:700] + "\n…\n===== 끝부분 =====\n" + t[-300:])
    elif args[0] == "sntest":
        OUT = "수집_테스트"
        print("── 슈퍼내추럴 대본 1화 테스트"); run_sn(season=4, limit=1)
        print("── 슈퍼내추럴 자막 1화 테스트"); run_sn(season=6, limit=1)
        d = os.path.join(OUT, SN_DIR)
        for f in sorted(os.listdir(d)):
            t = open(os.path.join(d, f), encoding="utf-8").read()
            print(f"\n===== {f} : 앞부분 =====\n" + t[:700] + "\n…\n===== 끝부분 =====\n" + t[-300:])
    else: print(__doc__)

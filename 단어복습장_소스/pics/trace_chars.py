r"""원본 레이·나나 PNG 를 색 층별로 따서 SVG 부품(JSON)으로 만든다.
사용: python -P trace_chars.py <carat_video/projects 폴더> <출력 폴더> [--orig]
  원본 폴더: C:\Users\comsc\OneDrive\바탕 화면\code\carat_video\projects
    (그 안의 rei-nana/rei-nana-final-pair.png 와 rei-nana/poses/*.png 를 읽는다)
  출력 폴더(보통 단어복습장_소스/pics)에 chars.json 을 쓴다. 매번 같은 결과가 나온다(k-means 시드 고정).
  --orig 를 주면 비교용 orig_*.png(코드 그림과 같은 범위로 자른 원본)도 출력 폴더에 쓴다. 기본은 안 쓴다.
"""
import sys, json, os
import numpy as np, cv2

cv2.setRNGSeed(0)  # k-means 가 매번 같은 결과를 내게

WRITE_ORIG = '--orig' in sys.argv[1:]
SRC, OUT = [a for a in sys.argv[1:] if a != '--orig'][:2]

def imread(p):
    return cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_COLOR)  # BGR

def path_of(mask, eps=0.9):
    """마스크 → evenodd path 문자열."""
    cs, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in cs:
        if cv2.contourArea(c) < 12:
            continue
        a = cv2.approxPolyDP(c, eps, True).reshape(-1, 2)
        if len(a) < 3:
            continue
        out.append('M' + 'L'.join(f'{x:g},{y:g}' for x, y in a) + 'Z')
    return ''.join(out)

def smooth(mask, k=5):
    m = cv2.GaussianBlur(mask.astype(np.float32), (k, k), 0)
    return m > 0.5

def trace(img, name, ncolors):
    h, w = img.shape[:2]
    rgb = img[:, :, ::-1].astype(np.int16)
    ink = rgb.max(axis=2) < 110
    # 실루엣: 테두리에서 '잉크 아닌 곳'으로 번지는 부분이 배경 (잉크를 조금 두껍게 해 틈을 막음)
    k = 9
    thick = cv2.dilate(ink.astype(np.uint8), np.ones((k, k), np.uint8))
    free = (thick == 0).astype(np.uint8)
    ff = free.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if ff[seed[1], seed[0]] == 1:
            cv2.floodFill(ff, mask, seed, 2)
    bg = ff == 2
    bg = (cv2.dilate(bg.astype(np.uint8), np.ones((k + 2, k + 2), np.uint8)) > 0) & ~ink  # 잉크 바깥 끝까지 되돌림
    sil = ~bg
    # 작은 조각(흔드는 선 등)은 실루엣에서 빼고 잉크로만 남긴다
    n, lab, st, _ = cv2.connectedComponentsWithStats(sil.astype(np.uint8))
    big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    body = lab == big
    body_fill = body.copy()
    cs, _ = cv2.findContours(body.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    body_fill = np.zeros_like(body, np.uint8)
    cv2.drawContours(body_fill, cs, -1, 1, -1)
    body_fill = body_fill > 0

    # 면 색: 실루엣 안, 잉크 아닌 픽셀을 k-means
    inner = body_fill & ~cv2.dilate(ink.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    px = rgb[inner].astype(np.float32)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    _, labels, centers = cv2.kmeans(px, ncolors, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    labels = labels.ravel()
    counts = np.bincount(labels, minlength=ncolors)
    # 비슷한 색(거리 < 30)은 많은 쪽으로 합친다
    centers = np.clip(centers, 0, 255)
    remap = np.arange(ncolors)
    kept = []
    for i in np.argsort(-counts):
        for j in kept:
            if np.linalg.norm(centers[i] - centers[j]) < 30:
                remap[i] = j
                break
        else:
            kept.append(i)
    labels = remap[labels]
    counts = np.bincount(labels, minlength=ncolors)
    base = int(np.argmax(counts))
    labmap = np.full((h, w), -1, np.int16)
    labmap[inner] = labels
    # 잉크 바로 옆(안티에일리어싱) 픽셀도 가장 가까운 색으로
    rest = body_fill & ~ink & (labmap < 0)
    if rest.any():
        d = ((rgb[rest][:, None, :] - centers[None, :, :]) ** 2).sum(2)
        labmap[rest] = d.argmin(1)

    hexs = ['#%02x%02x%02x' % tuple(int(round(v)) for v in c) for c in centers]
    layers = []
    for i in np.argsort(-counts):
        if i == base:
            continue
        m = labmap == i
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        # 작은 조각 제거
        n2, lab2, st2, _ = cv2.connectedComponentsWithStats(m)
        keep = np.zeros_like(m)
        for j in range(1, n2):
            if st2[j, cv2.CC_STAT_AREA] >= 80:
                keep[lab2 == j] = 1
        if keep.sum() == 0:
            continue
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8)) & body_fill.astype(np.uint8)  # 잉크 아래로 살짝 겹치게
        layers.append((hexs[i], smooth(keep)))

    # 잉크 부품 나누기: 눈(둥근 덩어리), 흔드는 선(몸 밖), 나머지
    inkm = smooth(ink, 3).astype(np.uint8)
    n3, lab3, st3, cen3 = cv2.connectedComponentsWithStats(inkm)
    bx, by, bw, bh = cv2.boundingRect(body_fill.astype(np.uint8))
    eyes, waves, rest_ink = [], np.zeros_like(inkm), np.zeros_like(inkm)
    for j in range(1, n3):
        x, y, ww, hh, area = st3[j]
        comp = (lab3 == j).astype(np.uint8)
        cx, cy = cen3[j]
        filled = np.zeros_like(comp)
        cc, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(filled, cc, -1, 1, -1)
        fa = filled.sum()
        circ = fa / (np.pi * (max(ww, hh) / 2) ** 2)
        solid = comp.sum() / max(1, fa)  # 눈은 속이 꽉 찬 원, 놀란 입(o)은 고리라 속이 비었다
        if 0.06 * bw < ww < 0.2 * bw and 0.75 < ww / hh < 1.33 and circ > 0.8 and solid > 0.7 and cy < by + 0.6 * bh:
            eyes.append((x, y, ww, hh, comp))
        elif not body_fill[int(cy), int(cx)] and body_fill[y:y+hh, x:x+ww].mean() < 0.3:
            waves |= comp
        else:
            rest_ink |= comp

    # 눈 안의 반사점(밝은 색 층)은 눈 부품으로 옮긴다
    eye_parts = []
    for (x, y, ww, hh, comp) in sorted(eyes, key=lambda e: e[0]):
        box = np.zeros_like(comp)
        box[y:y+hh, x:x+ww] = 1
        hl = []
        for li, (col, m) in enumerate(layers):
            inside = m & box.astype(bool)
            if inside.any():
                hl.append((col, inside))
                layers[li] = (col, m & ~box.astype(bool))
        eye_parts.append({
            'box': [int(x), int(y), int(ww), int(hh)],
            'ink': path_of(comp),
            'hl': [{'fill': c, 'd': path_of(m)} for c, m in hl],
        })
    # 선 굵기 재기: 가장 큰 잉크 덩어리(몸 외곽선)의 넓이 ÷ (둘레/2)
    main = 1 + np.argmax(st3[1:, cv2.CC_STAT_AREA])
    ink_main = (lab3 == main).astype(np.uint8)
    ink_cs, _ = cv2.findContours(ink_main, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    pad = 30
    x0, y0 = max(bx - pad, 0), max(by - pad, 0)
    x1, y1 = min(bx + bw + pad, w), min(by + bh + pad, h)
    wy, wx = np.nonzero(waves)
    if len(wx):
        x0, y0 = min(x0, wx.min() - pad), min(y0, wy.min() - pad)
    return {
        'name': name,
        'viewBox': [int(x0), int(y0), int(x1 - x0), int(y1 - y0)],
        'foot': [int(bx + bw / 2), int(by + bh)],
        'base': hexs[base],
        'body': path_of(body_fill),
        'fills': [{'fill': c, 'd': path_of(m)} for c, m in layers if m.any()],
        'ink': path_of(rest_ink),
        'eyes': eye_parts,
        'marks': path_of(waves),  # 몸 밖의 표시(흔드는 선·Zzz·놀람 선)
        'lineW': round(float(2 * ink_main.sum() / max(1, cv2.arcLength(ink_cs[0], True) + sum(
            cv2.arcLength(c, True) for c in ink_cs[1:]))), 1),
    }

pair = imread(os.path.join(SRC, 'rei-nana', 'rei-nana-final-pair.png'))
H, W = pair.shape[:2]
jobs = [
    ('rei', pair[:, :1300].copy(), 3),
    ('nana', pair[:, 1300:].copy(), 6),
] + [(f'{c}_{p}', imread(os.path.join(SRC, 'rei-nana', 'poses', f'{c}-{p}.png')), 6)
     for c in ('rei', 'nana') for p in ('wave', 'cry', 'sleep', 'surprise')]
res = {}
os.makedirs(OUT, exist_ok=True)
for name, img, nc in jobs:
    r = trace(img, name, nc)
    res[name] = r
    if WRITE_ORIG:  # 비교용: 코드 그림과 같은 범위로 자른 원본
        x, y, w, h = r['viewBox']
        crop = cv2.copyMakeBorder(img, 0, max(0, y + h - img.shape[0]), 0, max(0, x + w - img.shape[1]),
                                  cv2.BORDER_CONSTANT, value=(255, 255, 255))[y:y + h, x:x + w]
        cv2.imencode('.png', crop)[1].tofile(os.path.join(OUT, 'orig_' + name + '.png'))
    print(name, r['viewBox'], 'base', r['base'], 'fills', [f['fill'] for f in r['fills']],
          'eyes', len(r['eyes']), 'marks', len(r['marks']) > 0, 'lineW', r['lineW'],
          'bytes', len(json.dumps(r)))
with open(os.path.join(OUT, 'chars.json'), 'w', encoding='utf-8') as f:
    json.dump(res, f, ensure_ascii=False)

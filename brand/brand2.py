# MG Game Atelier brand v2 (studio identity, separate from Driftset's synthwave look)
# IDEA  an atelier's maker's stamp: a solid vermilion tile with a heavy white "MG", a small game d-pad as the maker's mark
# COLOUR vermilion #FF4A1C (lead) · ink #151312 · paper white · no gradients, no glow -> reads at 48 px
# TYPE  Lato Black (OFL) for the mark and name, Lato Bold for the tagline
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))
F_BLACK = "C:/Windows/Fonts/Lato-Black.ttf"
F_BOLD = "C:/Windows/Fonts/Lato-Bold.ttf"
RED, INK, PAPER = (255, 74, 28), (21, 19, 18), (255, 255, 255)
SS = 2  # supersample

def font(path, px): return ImageFont.truetype(path, px)

def dpad(d, cx, cy, s, fill):
    """four face buttons in a diamond (game pad), spread s, button radius s*0.42"""
    r = s * 0.42
    for dx, dy in ((0, -s), (s, 0), (0, s), (-s, 0)):
        d.ellipse([cx + dx - r, cy + dy - r, cx + dx + r, cy + dy + r], fill=fill)

def text_box(d, txt, f):
    b = d.textbbox((0, 0), txt, font=f); return b, b[2] - b[0], b[3] - b[1]

def mark(S, bg=RED, fg=PAPER, accent=INK, pad=0.0, round_=0.0):
    """square mark: tile + MG + d-pad. pad/round for a tile on another ground."""
    big = S * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    p = big * pad
    d.rounded_rectangle([p, p, big - p, big - p], big * round_, fill=bg)
    inner = big - 2 * p
    f = font(F_BLACK, int(inner * 0.50))
    b, tw, th = text_box(d, "MG", f)
    x = (big - tw) / 2 - b[0]; y = (big - th) / 2 - b[1] - inner * 0.04
    d.text((x, y), "MG", font=f, fill=fg)
    # maker's mark: d-pad under the letters, slightly right of centre (inside the avatar circle)
    dpad(d, big / 2, y + b[1] + th + inner * 0.135, inner * 0.06, accent)
    return img.resize((S, S), Image.LANCZOS)

def wordmark(height, ink=INK, tile_bg=RED):
    """horizontal lockup: tile + 'MG GAME ATELIER' on two weights"""
    H = height * SS
    tile = mark(H, bg=tile_bg, round_=0.18).resize((H, H), Image.LANCZOS)
    f1 = font(F_BLACK, int(H * 0.46)); f2 = font(F_BOLD, int(H * 0.25))
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    b1, w1, h1 = text_box(tmp, "MG GAME ATELIER", f1)
    W = H + int(H * 0.28) + w1 + 10
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    img.alpha_composite(tile, (0, 0))
    x = H + int(H * 0.28)
    d.text((x - b1[0], int(H * 0.10) - b1[1]), "MG GAME ATELIER", font=f1, fill=ink)
    d.text((x, int(H * 0.66)), "independent mobile games", font=f2, fill=tuple(int(c * 0.55 + 255 * 0.45 * (ink == INK)) for c in ink) if ink == INK else (255, 255, 255, 200))
    return img.resize((W // SS, H // SS), Image.LANCZOS)

def banner(W, H, lockup_h, tagline, safe_w=None):
    """ink ground; lockup left + game names right, both inside the strip every device shows
    (YouTube: centre 1546x423 of 2560x1440). Vermilion fields above/below the strip only show on TV / X."""
    img = Image.new("RGBA", (W, H), INK + (255,))
    d = ImageDraw.Draw(img)
    safe_w = safe_w or W
    x0 = (W - safe_w) // 2 + int(safe_w * 0.04); x1 = (W + safe_w) // 2 - int(safe_w * 0.04)
    # thin vermilion rule along the strip bottom ties the banner to the avatar colour
    d.rectangle([0, int(H * 0.5 + lockup_h * 0.78), W, int(H * 0.5 + lockup_h * 0.78) + max(4, lockup_h // 28)], fill=RED)
    lk = wordmark(lockup_h, ink=PAPER)
    img.alpha_composite(lk, (x0, H // 2 - lk.height // 2))
    f = font(F_BLACK, int(lockup_h * 0.26)); fl = font(F_BOLD, int(lockup_h * 0.17))
    b, tw, th = text_box(d, tagline, f)
    d.text((x1 - tw - b[0], H / 2 - th * 0.15 - b[1]), tagline, font=f, fill=PAPER)
    lab = "on Google Play"
    b2, tw2, th2 = text_box(d, lab, fl)
    d.text((x1 - tw2 - b2[0], H / 2 - th * 1.45 - b2[1]), lab, font=fl, fill=RED)
    return img.convert("RGB")

if __name__ == "__main__":
    mark(1024).convert("RGB").save(os.path.join(OUT, "avatar_1024.png"))
    wordmark(300).save(os.path.join(OUT, "wordmark_dark.png"))
    wordmark(300, ink=PAPER).save(os.path.join(OUT, "wordmark_light.png"))
    tag = "Retro Ball  ·  Nova-7"
    banner(2560, 1440, 165, tag, safe_w=1546).save(os.path.join(OUT, "youtube_banner_2560x1440.png"))
    banner(1500, 500, 120, tag, safe_w=1300).save(os.path.join(OUT, "x_header_1500x500.png"))
    # preview sheet: avatar large + small, circle crop, lockups
    sh = Image.new("RGB", (1500, 760), (240, 238, 235)); a = Image.open(os.path.join(OUT, "avatar_1024.png"))
    m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).ellipse([0, 0, 399, 399], fill=255)
    sh.paste(a.resize((400, 400)), (30, 30), m)
    for i, s in enumerate((96, 48, 32)): sh.paste(a.resize((s, s)), (460 + i * 120, 60))
    sh.paste(Image.open(os.path.join(OUT, "wordmark_dark.png")).resize((900, 300 * 900 // Image.open(os.path.join(OUT, "wordmark_dark.png")).width)), (460, 200), Image.open(os.path.join(OUT, "wordmark_dark.png")).resize((900, 300 * 900 // Image.open(os.path.join(OUT, "wordmark_dark.png")).width)))
    sh.paste(Image.open(os.path.join(OUT, "x_header_1500x500.png")).resize((900, 300)), (460, 440))
    sh.save(os.path.join(OUT, "preview_v2.png"))
    print("ok")

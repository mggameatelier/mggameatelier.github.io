# MG Game Atelier social kit: square avatar + YouTube banner (2560x1440, logo inside the 1546x423 safe area)
import os, sys
sys.path.insert(0, "E:/Users/Gurel/Driftset/Tools")
import logo as L
from PIL import Image, ImageDraw, ImageFont

OUT = "E:/Users/Gurel/mggameatelier-site/brand"
os.makedirs(OUT, exist_ok=True)
studio = Image.open("E:/Users/Gurel/Driftset/Assets/Driftset/Logo/studio.png").convert("RGBA")
studio = studio.crop((0, 0, studio.width, int(studio.height * 0.70)))   # drop "PRESENTS"
studio = studio.crop(studio.getbbox())

def wordmark(text, px, fillgrad, W=1400, H=700):
    from PIL import ImageFilter
    w, h, b = L.text_w(text, px)
    m = L.shear(L.text_mask((W, H), text, px, ((W - w) // 2 - b[0], (H - h) // 2 - b[1])), -0.2)
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    c = Image.alpha_composite(c, L.glow(m, (255, 60, 120), 26, 1.5))
    c = Image.alpha_composite(c, L.colorize(m.filter(ImageFilter.MaxFilter(21)), (14, 8, 30)))
    c = Image.alpha_composite(c, L.colorize(m.filter(ImageFilter.MaxFilter(9)), (255, 255, 255)))
    g = L.grad(W, H, fillgrad); g.putalpha(m); c = Image.alpha_composite(c, g)
    return c.crop(c.getbbox())

CHROME = [(0, (255, 255, 255)), (0.40, (235, 240, 255)), (0.49, (150, 170, 230)), (0.495, (30, 20, 70)), (0.57, (90, 60, 170)), (0.68, (230, 200, 255)), (1, (255, 255, 255))]
SUNSET = [(0, (255, 250, 200)), (0.40, (255, 210, 80)), (0.49, (255, 140, 40)), (0.495, (120, 20, 40)), (0.58, (255, 70, 90)), (0.70, (255, 170, 80)), (1, (255, 240, 180))]

def bg(W, H):
    img = L.grad(W, H, [(0, (40, 12, 70)), (0.55, (22, 8, 48)), (1, (6, 4, 16))])
    sun = L.sun_mask((W, H), W * 0.5, H * 0.62, min(W, H) * 0.32, bands=6)
    fill = L.grad(W, H, [(0, (255, 245, 170)), (0.35, (255, 190, 70)), (0.55, (255, 100, 70)), (0.75, (230, 40, 130)), (1, (130, 20, 140))])
    img = Image.alpha_composite(img, L.glow(sun, (255, 90, 130), int(min(W, H) * 0.05), 1.2))
    fill.putalpha(sun.point(lambda v: int(v * 0.55))); img = Image.alpha_composite(img, fill)
    return img

# avatar: "MG" monogram style crop of the studio wordmark is too wide -> stack: big logo scaled to 88% width
A = 1024
av = bg(A, A)
mg = wordmark("MG", 420, CHROME)
s = (A * 0.62) / mg.width; mg = mg.resize((int(mg.width * s), int(mg.height * s)), Image.LANCZOS)
ga = wordmark("GAME ATELIER", 150, SUNSET, W=2200, H=500)
s = (A * 0.66) / ga.width; ga = ga.resize((int(ga.width * s), int(ga.height * s)), Image.LANCZOS)
top = (A - mg.height - ga.height + 10) // 2
av.alpha_composite(mg, ((A - mg.width) // 2, top))
av.alpha_composite(ga, ((A - ga.width) // 2, top + mg.height - 10))
av.convert("RGB").save(os.path.join(OUT, "avatar_1024.png"))

# YouTube banner
W, H = 2560, 1440
bn = bg(W, H)
s = 1300 / studio.width
lg = studio.resize((1300, int(studio.height * s)), Image.LANCZOS)
bn.alpha_composite(lg, ((W - lg.width) // 2, (H - lg.height) // 2 - 20))
f = ImageFont.truetype("E:/Users/Gurel/Driftset/Assets/Driftset/Fonts/Rajdhani-Bold.ttf", 54)
tag = "INDIE MOBILE GAMES  •  RETRO BALL  •  NOVA-7"
d = ImageDraw.Draw(bn); tw = d.textlength(tag, font=f)
d.text(((W - tw) / 2, H / 2 + lg.height / 2 + 10), tag, font=f, fill=(120, 235, 255))
bn.convert("RGB").save(os.path.join(OUT, "youtube_banner_2560x1440.png"))
# X / Twitter header 1500x500
xh = bn.resize((1500, 844), Image.LANCZOS).crop((0, 172, 1500, 672))
xh.save(os.path.join(OUT, "x_header_1500x500.png"))
print("ok", os.listdir(OUT))

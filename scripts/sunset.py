# Recorta o céu da imagem do Eco Business e aplica a luz de pôr do sol.
# Uso: python -I scripts/sunset.py .raw/ref/predio.jpg
# Saída: .raw/predio-sunset.png (céu transparente) e .raw/predio-preview.jpg (com o céu do site)
import sys
import numpy as np
from PIL import Image, ImageFilter

src = sys.argv[1]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32) / 255.0
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# --- máscara de céu ----------------------------------------------------------
lum = 0.3 * r + 0.59 * g + 0.11 * b
sky_blue = (b - r > 0.30) & (g > 0.50) & (b > 0.78)
mx, mn = im.max(-1), im.min(-1)
cloudish = (mn > 0.62) & ((mx - mn) < 0.30) | ((b > 0.70) & (lum > 0.60) & (b >= g) & (b - r > 0.06))
# silhueta da torre (pontos medidos na imagem); dentro dela nada vira céu
from PIL import ImageDraw
poly = [(335,242),(430,112),(480,150),(555,56),(640,148),(688,112),(782,242),(787,380),(803,380),
        (925,1360),(930,1450),(196,1450),(200,1360),(298,392),(328,392)]
sil = Image.new("L", (W, H), 0); ImageDraw.Draw(sil).polygon(poly, fill=255)
core = np.asarray(sil.filter(ImageFilter.MinFilter(7))) > 0          # miolo, 3px para dentro
edge = (np.asarray(sil.filter(ImageFilter.MaxFilter(9))) > 0) & ~core  # faixa da borda
outside = ~(np.asarray(sil) > 0)
upper = yy < 1450
sky = np.zeros_like(sky_blue)
sky |= outside & (yy < 1120) & ~edge                                  # céu limpo: tudo vira céu
sky |= outside & (yy >= 1120) & upper & (sky_blue | cloudish)         # entre as palmeiras: só pela cor
sky |= edge & upper & sky_blue                                        # borda: só azul de céu
m = Image.fromarray((sky * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))   # fecha buracos
m = m.filter(ImageFilter.MinFilter(3))                                      # come 1px de halo azul
alpha = 1.0 - np.asarray(m.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255.0

# --- luz de pôr do sol -------------------------------------------------------
def sky_at(t):
    """cor do céu do site na altura t (0 topo, 1 base), igual ao CSS"""
    stops = [(0.0, (0.10, 0.12, 0.24)), (0.35, (0.29, 0.23, 0.42)), (0.58, (0.75, 0.38, 0.45)),
             (0.74, (0.94, 0.60, 0.36)), (0.86, (0.97, 0.79, 0.55)), (1.0, (0.98, 0.86, 0.66))]
    out = np.zeros(t.shape + (3,), np.float32)
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        k = np.clip((t - t0) / (t1 - t0), 0, 1)[..., None]
        sel = ((t >= t0) & (t <= t1))[..., None]
        out = np.where(sel, np.array(c0) * (1 - k) + np.array(c1) * k, out)
    return out

out = im.copy()
# 1) baixa a exposição e esquenta (sol baixo à esquerda)
side = np.clip((xx - 200) / 800, 0, 1)[..., None]                 # 0 esquerda (sol), 1 direita (sombra)
warm = np.array([1.10, 0.86, 0.70]); cool = np.array([0.62, 0.62, 0.86])
tint = warm * (1 - side) + cool * side
out = out * tint * 0.80
# 2) vidro azul reflete o céu do entardecer
glass = np.clip((b - r - 0.18) / 0.25, 0, 1) * (1 - np.clip((lum - 0.75) / 0.2, 0, 1))
refl = sky_at(np.clip(yy / H * 0.80 + 0.12, 0, 1))                 # o vidro espelha o céu da mesma altura
out = out * (1 - 0.6 * glass[..., None]) + refl * 0.85 * (0.6 * glass[..., None])
# 3) aresta iluminada: luz rasante quente nas faces claras voltadas ao sol
facing = np.clip((lum - 0.55) / 0.35, 0, 1) * (1 - side[..., 0])
out += facing[..., None] * np.array([0.16, 0.08, 0.0])
# 4) rua e térreo entram na sombra do fim de tarde
ground = np.clip((yy - 1300) / 500, 0, 1)[..., None]
out = out * (1 - 0.45 * ground) + np.array([0.08, 0.07, 0.12]) * 0.45 * ground
# 5) curva leve de contraste
out = np.clip(out, 0, 1)
out = out * out * (3 - 2 * out) * 0.35 + out * 0.65

rgba = np.dstack([np.clip(out, 0, 1), alpha])
Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").save(".raw/predio-sunset.png")

# prévia com o céu do site atrás
bg = sky_at(yy / H)
sun = np.exp(-(((xx - 0.12 * W) / (0.45 * W)) ** 2 + ((yy - 0.70 * H) / (0.22 * H)) ** 2))[..., None]
bg = np.clip(bg + sun * np.array([0.30, 0.18, 0.05]), 0, 1)
comp = out * alpha[..., None] + bg * (1 - alpha[..., None])
Image.fromarray((np.clip(comp, 0, 1) * 255).astype(np.uint8)).save(".raw/predio-preview.jpg", quality=88)
print("ok", W, H, "sky%", round(float(sky.mean()) * 100, 1))

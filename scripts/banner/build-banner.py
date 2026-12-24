"""Gera o banner do cartão de perfil: paisagem em camadas (pôr do sol + ondas), estilo recorte de papel.

O SVG sai em 4 grupos: #fundo (céu, 1ª onda, aro), #orbe (o disco do sol marca o lugar do orbe de
metal líquido), #frente (as ondas que cobrem a base dele) e #grao. O rasterizador troca o #orbe pelo
quadro parado do orbe e exporta o céu e a duna desse trecho para a versão animada.

uso: python3 scripts/banner/build-banner.py src/assets/profile/banner.svg [params.json]
     (o JSON opcional sobrescreve chaves de P). Depois: node scripts/banner/rasterize-banner.mjs
Cristas: bordas medidas coluna a coluna na capa de referência e ajustadas por mínimos quadrados
como Catmull-Rom de poucos nós (1 a cada ~120 px, regularização de 2ª diferença); onde a camada
some atrás da da frente, uma restrição suave a mantém ~10 px abaixo dela (mergulho liso, sem quinas).
Cores, brilho do céu, sombras e realce: ajustados contra a referência (erro médio RGB fora da foto).
"""
import json, sys
W, H = 1608, 402
P = dict(
    # brilho do céu: radial elíptico (escala horizontal sky_sx) em volta do sol
    sky_c=(1245, 235), sky_sx=1.7, sky_r=330,
    sky_stops=[(0, (226, 160, 128)), (0.36, (234, 191, 163)), (0.42, (237, 208, 187)), (0.48, (240, 217, 199)), (0.6, (242, 226, 212)), (0.73, (243, 232, 220)), (0.85, (243, 236, 226)), (1, (243, 237, 227))],
    # O sol fica 26px acima da referência (era y=172,5): com ~2/3 à mostra, o orbe lê como bola, não morro.
    sun=(1240, 146.5, 81.5), ring_r=97.75, ring_c=(226, 152, 118), ring_w=1.5, ring_op=1,
    sun_stops=[(65, (243, 181, 141)), (115, (236, 163, 123)), (228, (222, 136, 96))],   # (y, cor) do degradê vertical do disco
    # degradê vertical de cada camada (1 = pêssego ... 6 = marinho escuro, 7 = chão): (y, cor) em cima e embaixo
    grads={1: ((110, (242.2, 188.1, 150.6)), (165, (237.7, 181.6, 144.4))),
           2: ((160, (234.8, 147.9, 107.5)), (220, (225.4, 136.3, 96.5))),
           3: ((200, (208.7, 114.3, 75.9)), (255, (203.3, 108.9, 71.1))),
           4: ((280, (113.3, 123, 158.8)), (310, (106.1, 115, 150.3))),
           5: ((280, (40.9, 62.7, 115.5)), (310, (36.3, 57, 106.8))),
           6: ((300, (23.8, 41.7, 88.4)), (350, (19.4, 35.8, 78.7))),
           7: ((360, (198, 201.6, 196.1)), (400, (187.7, 190.9, 185)))},
    sh_warm=(36, 20, 12), sh_cool=(0, 6, 24),   # cor da sombra sobre camadas quentes / azuis
    sh1=(3.5, -2, 0.2), sh2=(13.5, -5, 0.22),   # (desvio, dy, opacidade): sombra curta + longa
    sh_cool_k=1.15,   # multiplica a opacidade da sombra nas camadas azuis (5, 6 e chão)
    hl_op=0.12, hl_w=1.2, crest_dy=0,   # realce branco na borda; deslocamento vertical das cristas
    grain=0.03, grain_freq=0.9,
    dots=[(1112, 79, 2.8, '#2f3f66'), (1372, 64.5, 2.1, '#e2865f'), (1409, 105, 1.7, '#1b2d5c')],
)
if len(sys.argv) > 2:
    P.update(json.load(open(sys.argv[2])))
    P["grads"] = {int(k): v for k, v in P["grads"].items()}
# Nós (x, y) de cada crista, de trás para a frente (1 = pêssego ... 7 = chão); x=-40 e 1648 passam das bordas.
CRESTS = {
    "1": [(-40, 160.7), (80.6, 157.7), (201.1, 155.3), (321.7, 154.8), (442.3, 152.2), (562.9, 144.1), (683.4, 137.4), (804, 144.5), (924.6, 145.8), (1045.1, 157.8), (1165.7, 187.3), (1286.3, 178.6), (1406.9, 139.4), (1527.4, 113.1), (1648, 111.8)],
    "2": [(-40, 199.9), (80.6, 197.7), (201.1, 193.6), (321.7, 191.2), (442.3, 193.6), (562.9, 194.2), (683.4, 194.8), (804, 208.6), (924.6, 202.3), (1045.1, 164.1), (1165.7, 163.2), (1286.3, 179.8), (1406.9, 174.2), (1527.4, 196.2), (1648, 237.5)],
    "3": [(-40, 232.6), (80.6, 232.7), (201.1, 232), (321.7, 232.6), (442.3, 236.3), (562.9, 239.8), (683.4, 237.5), (804, 235.3), (924.6, 238), (1045.1, 224.2), (1165.7, 199.1), (1286.3, 209.5), (1406.9, 251.6), (1527.4, 313), (1648, 371.1)],
    "4": [(-40, 263.5), (80.6, 265.2), (201.1, 267.4), (321.7, 269), (442.3, 268.3), (562.9, 270), (683.4, 265.1), (804, 253.4), (924.6, 268.3), (1045.1, 275.3), (1165.7, 283), (1286.3, 315.3), (1406.9, 291.6), (1527.4, 258.8), (1648, 260.1)],
    "5": [(-40, 298.6), (80.6, 297.9), (201.1, 296.7), (321.7, 294.9), (442.3, 292), (562.9, 290.9), (683.4, 293.1), (804, 290.3), (924.6, 296.2), (1045.1, 327.6), (1165.7, 315.8), (1286.3, 278.1), (1406.9, 269.7), (1527.4, 279.7), (1648, 275.7)],
    "6": [(-40, 333.4), (80.6, 331.7), (201.1, 330.8), (321.7, 330.6), (442.3, 331.4), (562.9, 330.4), (683.4, 335.5), (804, 345.2), (924.6, 336), (1045.1, 324.2), (1165.7, 330.3), (1286.3, 309.5), (1406.9, 306.4), (1527.4, 330.9), (1648, 337.6)],
    "7": [(-40, 366.4), (80.6, 366.9), (201.1, 367.6), (321.7, 368), (442.3, 367.2), (562.9, 368.2), (683.4, 363.2), (804, 358.5), (924.6, 366.1), (1045.1, 364.3), (1165.7, 379.9), (1286.3, 378.9), (1406.9, 360.5), (1527.4, 362.5), (1648, 353.9)],
}
def num(v):
    s = f"{v:.1f}".rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s
def hexc(c):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(round(v)))) for v in c)
def short(v):
    s = num(v)
    return s.replace("0.", ".", 1) if s.startswith(("0.", "-0.")) else s
def join(vals):
    out = ""
    for v in vals:
        t = short(v)
        out += t if (not out or t.startswith("-")) else " " + t
    return out
def catmull_rom(points):
    """Catmull-Rom uniforme -> cúbicas relativas (c), 1 casa decimal, sem deriva de arredondamento."""
    p = [points[0]] + points + [points[-1]]
    cx, cy = round(points[0][0], 1), round(points[0][1], 1)
    d = ["M" + join([cx, cy]) + "c"]
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        rel = [round(c1[0] - cx, 1), round(c1[1] - cy, 1), round(c2[0] - cx, 1), round(c2[1] - cy, 1),
               round(p2[0] - cx, 1), round(p2[1] - cy, 1)]
        d.append((" " if i > 1 and not join(rel).startswith("-") else "") + join(rel))
        cx, cy = round(cx + rel[4], 1), round(cy + rel[5], 1)
    return "".join(d)
def wave(points, dy):
    pts = [(x, y + dy) for x, y in points]
    return f"{catmull_rom(pts)}V{H + 40}H{num(round(pts[0][0], 1))}Z"
def lin(id_, y1, c1, y2, c2):
    return (f'<linearGradient id="{id_}" x1="0" y1="{num(y1)}" x2="0" y2="{num(y2)}" gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{hexc(c1)}"/><stop offset="1" stop-color="{hexc(c2)}"/></linearGradient>')
def shadow(id_, col, k=1.0):
    (s1, d1, o1), (s2, d2, o2) = P['sh1'], P['sh2']
    return (f'<filter id="{id_}" x="-2%" y="-40%" width="104%" height="160%" color-interpolation-filters="sRGB">'
            f'<feGaussianBlur in="SourceAlpha" stdDeviation="{num(s1)}"/><feOffset dy="{num(d1)}" result="a"/>'
            f'<feGaussianBlur in="SourceAlpha" stdDeviation="{num(s2)}"/><feOffset dy="{num(d2)}" result="b"/>'
            f'<feFlood flood-color="{hexc(col)}" flood-opacity="{o1 * k:.3f}"/><feComposite in2="a" operator="in" result="a"/>'
            f'<feFlood flood-color="{hexc(col)}" flood-opacity="{o2 * k:.3f}"/><feComposite in2="b" operator="in"/>'
            f'<feMerge><feMergeNode/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
sx, sy, sr = P['sun']
cx, cy = P['sky_c']
def layer(k):
    flt = 'cast' if k <= 4 else 'cast2'
    return (f'<path d="{wave(CRESTS[str(k)], P["crest_dy"])}" fill="url(#g{k})" stroke="#fff" '
            f'stroke-opacity="{P["hl_op"]:.2f}" stroke-width="{num(P["hl_w"])}" filter="url(#{flt})"/>')
ring = (f'<circle cx="{num(sx)}" cy="{num(sy)}" r="{num(P["ring_r"])}" fill="none" stroke="{hexc(P["ring_c"])}" '
        f'stroke-width="{num(P["ring_w"])}"' + (f' stroke-opacity="{P["ring_op"]:.2f}"' if P['ring_op'] < 1 else '') + '/>')
sun = f'<circle cx="{num(sx)}" cy="{num(sy)}" r="{num(sr)}" fill="url(#sun)"/>'
sky_stops = "".join(f'<stop offset="{o:g}" stop-color="{hexc(c)}"/>' for o, c in P['sky_stops'])
(sy0, sc0), (sy1, sc1), (sy2, sc2) = P['sun_stops']
sun_stops = (f'<stop offset="0" stop-color="{hexc(sc0)}"/><stop offset="{(sy1 - sy0) / (sy2 - sy0):.2f}" stop-color="{hexc(sc1)}"/>'
             f'<stop offset="1" stop-color="{hexc(sc2)}"/>')
dots = "".join(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(r)}" fill="{c}"/>' for x, y, r, c in P['dots'])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">
  <!--
    Banner do cartão de perfil (hero): pôr do sol sobre ondas em camadas, estilo recorte de papel,
    redesenhado em vetor a partir da capa do LinkedIn do Rui (pedido dele, dez/2026).
    Única área colorida do site. Fonte vetorial: o site usa banner.webp, rasterizado deste arquivo com
    o orbe de metal líquido no lugar do disco do sol (o nome em vidro, em hero.tsx, refrata a mesma
    imagem). Gerado por scripts/banner/build-banner.py (cristas medidas na referência e suavizadas,
    Catmull-Rom); rasterizar: scripts/banner/rasterize-banner.mjs.
  -->
  <defs>
    <radialGradient id="sky" cx="{cx}" cy="{cy}" r="{P['sky_r']}" gradientUnits="userSpaceOnUse" gradientTransform="translate({cx} {cy}) scale({P['sky_sx']} 1) translate(-{cx} -{cy})">{sky_stops}</radialGradient>
    <linearGradient id="sun" x1="0" y1="{num(sy0)}" x2="0" y2="{num(sy2)}" gradientUnits="userSpaceOnUse">{sun_stops}</linearGradient>
    {"".join(lin(f"g{k}", P['grads'][k][0][0], P['grads'][k][0][1], P['grads'][k][1][0], P['grads'][k][1][1]) for k in range(1, 8))}
    <!-- Sombra que cada camada projeta para cima, sobre a de trás (efeito papel recortado): curta + longa. -->
    {shadow('cast', P['sh_warm'])}
    {shadow('cast2', P['sh_cool'], P['sh_cool_k'])}
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="{P['grain_freq']}" numOctaves="1" seed="7" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <g id="fundo"><rect width="{W}" height="{H}" fill="url(#sky)"/>{dots}{layer(1)}{ring}</g>
  <g id="orbe">{sun}</g>
  <g id="frente">{"".join(layer(k) for k in range(2, 8))}</g>
  <rect id="grao" width="{W}" height="{H}" filter="url(#grain)" opacity="{P['grain']:.3f}" style="mix-blend-mode:multiply"/>
</svg>
'''
open(sys.argv[1], 'w').write(svg)
print(len(svg.encode()), 'bytes')

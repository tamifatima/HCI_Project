"""Generate FasalDoc SVG illustrations (crops, hero leaf, disease reference leaves).
These are simplified educational illustrations, not photographs."""
import math, os, random
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'images')
os.makedirs(os.path.join(OUT, 'crops'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'cases'), exist_ok=True)

def write(path, body, vb='0 0 200 200', bg=None):
    bgrect = f'<rect width="100%" height="100%" rx="24" fill="{bg}"/>' if bg else ''
    with open(os.path.join(OUT, path), 'w') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{bgrect}{body}</svg>')

# ---------------- crops ----------------
def wheat():
    g = []
    g.append('<path d="M100 190 C100 150 100 110 100 62" stroke="#8D6E1F" stroke-width="4" fill="none" stroke-linecap="round"/>')
    g.append('<path d="M100 150 C80 140 66 120 60 98 C82 108 96 124 100 150Z" fill="#7CB342"/>')
    g.append('<path d="M100 165 C122 156 138 136 144 114 C120 124 106 142 100 165Z" fill="#8BC34A"/>')
    for i in range(7):
        y = 70 + i * 13
        for side in (-1, 1):
            cx = 100 + side * 11
            g.append(f'<ellipse cx="{cx}" cy="{y}" rx="9" ry="13" transform="rotate({side*-28} {cx} {y})" fill="#F2B33D" stroke="#C88A12" stroke-width="1.5"/>')
            g.append(f'<line x1="{cx+side*4}" y1="{y-10}" x2="{cx+side*18}" y2="{y-36}" stroke="#D9A23A" stroke-width="1.4" stroke-linecap="round"/>')
    g.append('<ellipse cx="100" cy="58" rx="8" ry="13" fill="#F2B33D" stroke="#C88A12" stroke-width="1.5"/>')
    g.append('<line x1="100" y1="46" x2="100" y2="16" stroke="#D9A23A" stroke-width="1.4" stroke-linecap="round"/>')
    return ''.join(g)

def rice():
    g = ['<path d="M70 190 C74 140 86 90 112 40" stroke="#558B2F" stroke-width="4" fill="none" stroke-linecap="round"/>']
    g.append('<path d="M74 170 C56 130 46 100 44 70 C62 98 72 128 74 170Z" fill="#7CB342"/>')
    g.append('<path d="M78 160 C100 130 126 116 160 108 C132 130 106 146 78 160Z" fill="#8BC34A"/>')
    # drooping panicle
    pts = []
    for i in range(16):
        t = i / 15
        x = 112 + 50 * t
        y = 40 + 95 * t * t
        pts.append((x, y))
    g.append('<path d="M112 40 Q150 50 162 135" stroke="#9E8B3A" stroke-width="2.5" fill="none"/>')
    for i, (x, y) in enumerate(pts[1:]):
        for side in (-1, 1):
            gx, gy = x + side * 7, y + 2
            g.append(f'<ellipse cx="{gx:.1f}" cy="{gy:.1f}" rx="4.2" ry="7" transform="rotate({20+side*25} {gx:.1f} {gy:.1f})" fill="#E8C35A" stroke="#B8902A" stroke-width="1"/>')
    return ''.join(g)

def cotton():
    g = ['<path d="M100 190 L100 120" stroke="#6D4C41" stroke-width="5" stroke-linecap="round"/>']
    g.append('<path d="M100 160 C78 150 62 156 50 170 C70 176 88 172 100 160Z" fill="#7CB342"/>')
    g.append('<path d="M100 150 C122 140 140 146 152 160 C132 166 114 162 100 150Z" fill="#8BC34A"/>')
    # boll bracts
    g.append('<path d="M60 112 L100 128 L140 112 L128 136 L100 142 L72 136Z" fill="#6D4C41"/>')
    for cx, cy, r in [(72, 92, 26), (128, 92, 26), (100, 70, 30), (84, 112, 22), (116, 112, 22)]:
        g.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#FFFFFF" stroke="#D7DCD5" stroke-width="2"/>')
    g.append('<path d="M100 44 C96 70 100 96 100 118 M70 70 C86 86 94 100 100 118 M130 70 C114 86 106 100 100 118" stroke="#E5E8E3" stroke-width="2" fill="none"/>')
    return ''.join(g)

def sugarcane():
    g = []
    for x, h, c in [(70, 150, '#9CCC65'), (100, 170, '#7CB342'), (130, 140, '#8BC34A')]:
        top = 190 - h
        g.append(f'<rect x="{x-9}" y="{top}" width="18" height="{h}" rx="7" fill="{c}" stroke="#558B2F" stroke-width="2"/>')
        for y in range(top + 25, 190, 28):
            g.append(f'<rect x="{x-10}" y="{y}" width="20" height="5" rx="2" fill="#C5A350"/>')
        g.append(f'<path d="M{x} {top+4} C{x-30} {top-16} {x-50} {top-6} {x-62} {top+16}" stroke="#558B2F" stroke-width="5" fill="none" stroke-linecap="round"/>')
        g.append(f'<path d="M{x} {top+4} C{x+28} {top-20} {x+48} {top-10} {x+60} {top+12}" stroke="#689F38" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return ''.join(g)

write('crops/wheat.svg', wheat())
write('crops/rice.svg', rice())
write('crops/cotton.svg', cotton())
write('crops/sugarcane.svg', sugarcane())

# ---------------- leaves ----------------
LEAF = 'M100 12 C150 40 172 100 150 150 C134 182 112 192 100 194 C88 192 66 182 50 150 C28 100 50 40 100 12Z'
def broad_leaf(fill='#4CAF50', vein='#2E7D32', extra=''):
    veins = [f'<path d="M100 18 L100 190" stroke="{vein}" stroke-width="3" fill="none"/>']
    for i in range(6):
        y = 50 + i * 22
        veins.append(f'<path d="M100 {y} Q{122} {y+4} {140-i*2} {y+18}" stroke="{vein}" stroke-width="1.6" fill="none" opacity=".8"/>')
        veins.append(f'<path d="M100 {y} Q{78} {y+4} {60+i*2} {y+18}" stroke="{vein}" stroke-width="1.6" fill="none" opacity=".8"/>')
    return f'<defs><clipPath id="lc"><path d="{LEAF}"/></clipPath><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#66BB6A"/><stop offset="1" stop-color="{fill}"/></linearGradient></defs><path d="{LEAF}" fill="url(#lg)" stroke="#2E7D32" stroke-width="2"/>' + ''.join(veins) + f'<g clip-path="url(#lc)">{extra}</g>'

# hero leaf with dew drops (for scan card)
random.seed(4)
drops = ''.join(f'<circle cx="{random.randint(65,135)}" cy="{random.randint(40,170)}" r="{random.choice([2,2.5,3])}" fill="#fff" opacity=".55"/>' for _ in range(28))
write('hero-leaf.svg', broad_leaf(extra=drops))

# strap leaf (grass family) helper: long narrow vertical leaf
STRAP = 'M100 6 C116 40 120 120 116 196 L84 196 C80 120 84 40 100 6Z'
def strap(extra, base='#66BB6A'):
    veins = ''.join(f'<line x1="{x}" y1="20" x2="{x}" y2="196" stroke="#388E3C" stroke-width="1" opacity=".55"/>' for x in (92, 100, 108))
    return f'<defs><clipPath id="sc"><path d="{STRAP}"/></clipPath></defs><path d="{STRAP}" fill="{base}" stroke="#2E7D32" stroke-width="2"/>{veins}<g clip-path="url(#sc)">{extra}</g>'

def strap_scene(leaves):
    # three strap leaves rotated for a natural look
    out = []
    for i, (rot, dx, extra, base) in enumerate(leaves):
        out.append(f'<g transform="translate({dx} 0) rotate({rot} 100 196)">' + strap(extra, base).replace('id="sc"', f'id="sc{i}"').replace('url(#sc)', f'url(#sc{i})') + '</g>')
    return ''.join(out)

random.seed(1)
def stripes():
    s = []
    for x in (90, 96, 103, 109):
        y = random.randint(20, 50)
        while y < 185:
            ln = random.randint(5, 10)
            s.append(f'<rect x="{x-1.6}" y="{y}" width="3.2" height="{ln}" rx="1.6" fill="#F9A825"/>')
            y += ln + random.randint(3, 7)
    return '<rect x="80" y="0" width="40" height="200" fill="#DCE775" opacity=".45"/>' + ''.join(s)
write('cases/wheat-yellow-rust.svg', strap_scene([(-14, -30, stripes(), '#7CB342'), (0, 0, stripes(), '#7CB342'), (12, 28, stripes(), '#8BC34A')]), bg='#F1F8E9')

random.seed(2)
def pustules():
    return ''.join(f'<ellipse cx="{random.uniform(88,112):.1f}" cy="{random.uniform(20,190):.1f}" rx="2.6" ry="3.4" fill="#A0522D" stroke="#E07B39" stroke-width="1"/>' for _ in range(40))
write('cases/wheat-leaf-rust.svg', strap_scene([(-12, -26, pustules(), '#66BB6A'), (2, 4, pustules(), '#66BB6A')]), bg='#F1F8E9')

def blb():
    return ('<path d="M80 0 L120 0 L120 95 C112 88 108 104 100 96 C92 108 88 90 80 100Z" fill="#E6D27A"/>'
            '<path d="M80 0 L120 0 L120 45 C112 40 106 52 100 46 C94 54 88 42 80 50Z" fill="#D7C38A"/>'
            '<path d="M120 95 C112 88 108 104 100 96 C92 108 88 90 80 100" stroke="#C0A848" stroke-width="2" fill="none"/>')
write('cases/rice-blb.svg', strap_scene([(-10, -20, blb(), '#66BB6A'), (8, 22, blb(), '#7CB342')]), bg='#F1F8E9')

def blast():
    s = []
    for y in (50, 95, 140):
        s.append(f'<ellipse cx="100" cy="{y}" rx="7" ry="16" fill="#8D6E63"/><ellipse cx="100" cy="{y}" rx="3.5" ry="11" fill="#CFD8DC"/>')
    return ''.join(s)
write('cases/rice-blast.svg', strap_scene([(-6, -10, blast(), '#66BB6A'), (12, 30, blast(), '#7CB342')]), bg='#F1F8E9')

# cotton leaf curl: cupped leaf with thick dark veins
def cotton_leaf(curl=True, extra=''):
    lobe = 'M100 30 C120 10 150 20 150 46 C175 50 186 80 166 98 C184 118 168 146 144 140 C140 166 116 176 100 160 C84 176 60 166 56 140 C32 146 16 118 34 98 C14 80 25 50 50 46 C50 20 80 10 100 30Z'
    veins = ''.join(f'<path d="M100 168 L{x} {y}" stroke="#1B5E20" stroke-width="{6 if curl else 2}" stroke-linecap="round" fill="none"/>' for x, y in [(100, 36), (150, 50), (168, 104), (50, 50), (32, 104)])
    tf = 'transform="translate(100 100) scale(1 0.72) rotate(0) translate(-100 -100)"' if curl else ''
    shade = '<path d="M30 110 C70 150 130 150 170 110 C150 160 50 160 30 110Z" fill="#2E7D32" opacity=".45"/>' if curl else ''
    stem = f'<path d="M100 {148 if curl else 166} L100 196" stroke="#6D4C41" stroke-width="5"/>'
    return f'<g {tf}><path d="{lobe}" fill="#6FAE4F" stroke="#2E7D32" stroke-width="2"/>{veins}{shade}{extra}</g>{stem}'
curl_edges = '<path d="M34 98 C60 70 140 70 166 98" stroke="#33691E" stroke-width="4" fill="none" opacity=".6"/>'
write('cases/cotton-clcud.svg', cotton_leaf(True, curl_edges), bg='#F1F8E9')

random.seed(5)
flies = ''.join(f'<g transform="translate({random.randint(45,150)} {random.randint(50,150)})"><ellipse cx="-3" cy="0" rx="4" ry="2.4" fill="#fff" stroke="#BDBDBD" stroke-width=".6"/><ellipse cx="3" cy="0" rx="4" ry="2.4" fill="#fff" stroke="#BDBDBD" stroke-width=".6"/></g>' for _ in range(22))
soot = ''.join(f'<circle cx="{random.randint(50,150)}" cy="{random.randint(60,150)}" r="{random.randint(4,9)}" fill="#37474F" opacity=".35"/>' for _ in range(8))
write('cases/cotton-whitefly.svg', cotton_leaf(False, soot + flies), bg='#F1F8E9')

# sugarcane red rot: long leaf with red midrib lesion and grey centre
def cane_leaf(extra):
    path = 'M10 120 C60 96 140 80 196 60 C150 92 70 116 10 132Z'
    return (f'<path d="{path}" fill="#7CB342" stroke="#33691E" stroke-width="2"/>'
            '<path d="M12 126 C70 106 140 88 194 62" stroke="#C5E1A5" stroke-width="3" fill="none"/>' + extra)
redrot = ('<path d="M50 113 C80 104 110 96 140 86" stroke="#C62828" stroke-width="9" stroke-linecap="round" fill="none"/>'
          '<path d="M62 109 C86 102 108 96 128 90" stroke="#B0BEC5" stroke-width="3.5" stroke-linecap="round" fill="none"/>')
stalk = ('<rect x="138" y="128" width="40" height="64" rx="8" fill="#8D6E63"/><rect x="142" y="132" width="32" height="56" rx="6" fill="#E57373"/>'
         + ''.join(f'<rect x="146" y="{y}" width="24" height="4" rx="2" fill="#FFFFFF" opacity=".9"/>' for y in (142, 156, 170)))
write('cases/sugarcane-red-rot.svg', '<rect width="200" height="200" fill="#F1F8E9"/><g transform="translate(-10 -40) scale(1.1)">' + cane_leaf(redrot) + '</g>' + stalk.replace('y="128"','y="124"'), vb='0 0 200 200')

random.seed(7)
rust_spots = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="4" ry="1.8" transform="rotate(-18 {x} {y})" fill="#BF6A1F"/>' for x, y in [(random.randint(40, 170), 0) for _ in range(30)] for y in [int(126 - (x - 10) * 0.33 + random.randint(-6, 4))])
write('cases/sugarcane-rust.svg', '<rect width="200" height="200" fill="#F1F8E9"/><g transform="translate(-12 -70) scale(1.15)">' + cane_leaf(rust_spots) + '</g>')
print('art written')

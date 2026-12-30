# Motor 20 (29/12): transforma uma figura (webp/png com transparência) em SVG de manchas de cor,
# copiando a própria imagem: tira a borda de adesivo e a sombra, reduz a 18 cores, contorna cada
# mancha e suaviza com curvas. Depois o motor 19 (build/svg-ui.js --figuras) põe tamanho e borda.
# Uso: python3 -I build/tracar-figura.py entrada.webp saida.svg [cores=18] [escala=4]
#      python3 -I build/tracar-figura.py --lote nome1 nome2 ...   (lê icones/figuras/<nome>.webp ou,
#      se já apagado, a última versão no git; grava build/pedidos/svg-figuras/<nome>.svg)
import os
import sys
import numpy as np
from PIL import Image, ImageFilter


def tracar(ent, sai, K=18, ESC=4):
    im = Image.open(ent).convert('RGBA')
    W0 = im.size[0]
    im = im.resize((W0 * ESC, W0 * ESC), Image.LANCZOS)
    a = np.array(im)
    opaco = a[:, :, 3] >= 200
    # a borda de adesivo e a sombra da imagem são quase transparentes: ficam fora pelo limite de opacidade (200);
    # enfeites claros (fumaça, brilhos) são opacos e ficam (30/12)
    from collections import deque
    rgbf = a[:, :, :3].astype(int)
    lum = rgbf.mean(2); sat = rgbf.max(2) - rgbf.min(2)
    fundo = ~opaco
    fora = np.zeros_like(opaco); H0, W0b = opaco.shape
    fila = deque((y, x) for y in range(H0) for x in (0, W0b - 1)); fila.extend((y, x) for x in range(W0b) for y in (0, H0 - 1))
    while fila:
        y, x = fila.popleft()
        if fora[y, x] or not fundo[y, x]: continue
        fora[y, x] = True
        if y: fila.append((y - 1, x))
        if y < H0 - 1: fila.append((y + 1, x))
        if x: fila.append((y, x - 1))
        if x < W0b - 1: fila.append((y, x + 1))
    opaco = opaco & ~fora
    # tira só sujeirinhas soltas (menos de 0,3% do desenho; brilhos pequenos ficam)
    rot = np.zeros(opaco.shape, int); n = 0; tam = {}
    for y0, x0 in zip(*np.nonzero(opaco)):
        if rot[y0, x0]: continue
        n += 1; rot[y0, x0] = n; pilha = [(y0, x0)]; c = 0
        while pilha:
            y, x = pilha.pop(); c += 1
            for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= yy < H0 and 0 <= xx < W0b and opaco[yy, xx] and not rot[yy, xx]:
                    rot[yy, xx] = n; pilha.append((yy, xx))
        tam[n] = c
    total = sum(tam.values())
    # pedaço de figura vizinha cortado na beira da imagem (menos de 5% do desenho) também sai
    m = 3 * ESC; beira = set(np.unique(np.concatenate([rot[:m].ravel(), rot[-m:].ravel(), rot[:, :m].ravel(), rot[:, -m:].ravel()])))
    opaco = opaco & np.isin(rot, [k for k, v in tam.items() if v >= .003 * total and not (k in beira and v < .05 * total)])
    rgb = Image.fromarray(a[:, :, :3])
    amostra = Image.fromarray(a[:, :, :3][opaco & ~fora][None, :, :]) if (opaco & ~fora).any() else rgb
    pq = amostra.quantize(colors=K, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE)
    q = rgb.quantize(palette=pq, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:K * 3]).reshape(-1, 3)
    q = q.filter(ImageFilter.ModeFilter(7))
    idx = np.array(q).astype(int)
    idx[~opaco] = -1
    H, W = idx.shape

    # ordem: maior área primeiro; cada camada cobre a si mesma e tudo que vem depois (sem frestas)
    areas = [(int((idx == c).sum()), c) for c in range(K)]
    ordem = [c for n, c in sorted(areas, reverse=True) if n > 0]


    def contornos(m):
        """Segue as bordas dos pixels (dentro à esquerda) e devolve laços de pontos."""
        p = np.pad(m, 1)
        prox = {}
        # bordas horizontais: entre linha y-1 e y
        dif = p[1:, 1:-1].astype(int) - p[:-1, 1:-1].astype(int)  # (H+1, W)
        ys, xs = np.nonzero(dif == 1)   # de fora (cima) para dentro (baixo): borda superior, vai para a direita? -> dentro à esquerda andando para a esquerda
        for y, x in zip(ys, xs): prox.setdefault((x + 1, y), []).append((x, y))
        ys, xs = np.nonzero(dif == -1)
        for y, x in zip(ys, xs): prox.setdefault((x, y), []).append((x + 1, y))
        dif = p[1:-1, 1:].astype(int) - p[1:-1, :-1].astype(int)  # (H, W+1)
        ys, xs = np.nonzero(dif == 1)   # fora à esquerda, dentro à direita: vai para baixo
        for y, x in zip(ys, xs): prox.setdefault((x, y), []).append((x, y + 1))
        ys, xs = np.nonzero(dif == -1)
        for y, x in zip(ys, xs): prox.setdefault((x, y + 1), []).append((x, y))
        lacos = []
        while prox:
            ini = next(iter(prox))
            laco = [ini]; cur = ini
            while True:
                lst = prox.get(cur)
                if not lst: break
                nx = lst.pop()
                if not lst: del prox[cur]
                if nx == ini: break
                laco.append(nx); cur = nx
            if len(laco) > 2: lacos.append(laco)
        return lacos


    def area(pt):
        x = np.array([p[0] for p in pt], float); y = np.array([p[1] for p in pt], float)
        return 0.5 * abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1)))


    def suavizar(pt, n=3):
        pt = np.array(pt, float)
        for _ in range(n):  # média com vizinhos (tira a escadinha dos pixels)
            pt = (np.roll(pt, 1, 0) + 2 * pt + np.roll(pt, -1, 0)) / 4
        return pt


    def dp(pt, eps):
        """Douglas-Peucker num laço fechado."""
        def rec(s):
            if len(s) < 3: return list(s)
            a, b = s[0], s[-1]; ab = b - a; L = np.hypot(*ab) or 1e-9
            v = s - a; d = np.abs(ab[0] * v[:, 1] - ab[1] * v[:, 0]) / L
            i = int(np.argmax(d))
            if d[i] > eps: return rec(s[:i + 1])[:-1] + rec(s[i:])
            return [a, b]
        m = len(pt) // 2
        return rec(pt[:m + 1])[:-1] + rec(np.vstack([pt[m:], pt[:1]]))[:-1]


    def caminho(pt, f):
        """Curva suave (Catmull-Rom → Bézier) pelos pontos."""
        n = len(pt); P = [(round(x * f * 10), round(y * f * 10)) for x, y in pt]
        num = lambda v: str(v)
        s = f'M{P[0][0]} {P[0][1]}c'
        for i in range(n):
            p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
            c1 = (round((p2[0] - p0[0]) / 6), round((p2[1] - p0[1]) / 6))
            c2 = (p2[0] - p1[0] - round((p3[0] - p1[0]) / 6), p2[1] - p1[1] - round((p3[1] - p1[1]) / 6))
            e = (p2[0] - p1[0], p2[1] - p1[1])
            for v in (*c1, *c2, *e): s += (' ' if s[-1] not in 'c' and v >= 0 else '') + num(v)
        return s + 'z'


    f = 64 / W
    camadas = []
    for i, c in enumerate(ordem):
        m = idx == c
        for _ in range(max(1, ESC // 2)):
            g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g & opaco
        d = []
        for laco in contornos(m):
            if area(laco) < 3 * ESC * ESC: continue
            pt = dp(suavizar(laco, 7), 0.5 * ESC)
            if len(pt) >= 3: d.append(caminho(pt, f))
        if d:
            r, g, b = pal[c]
            camadas.append(f'<path fill="#{r:02x}{g:02x}{b:02x}" fill-rule="evenodd" d="{"".join(d)}"/>')
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">\n<g transform="scale(.1)">\n' + '\n'.join(camadas) + '\n</g>\n</svg>\n'
    open(sai, 'w').write(svg)
    print(os.path.basename(sai), len(svg) // 1024, 'KB')

def original(nome):
    """Bytes do webp da figura: o arquivo atual ou, se já foi apagado, a última versão no git."""
    import os, subprocess
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    arq = os.path.join(raiz, 'icones', 'figuras', nome + '.webp')
    if os.path.exists(arq): return open(arq, 'rb').read()
    rel = 'icones/figuras/' + nome + '.webp'
    rev = subprocess.run(['git', '-C', raiz, 'log', '-1', '--format=%H', '--', rel], capture_output=True, text=True).stdout.strip()
    if not rev: raise SystemExit('sem original: ' + nome)
    return subprocess.run(['git', '-C', raiz, 'show', rev + '^:' + rel], capture_output=True, check=True).stdout


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--lote']:
        import io, os
        raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        pasta = os.environ.get('TRACAR_SAIDA') or os.path.join(raiz, 'build', 'pedidos', 'svg-figuras')
        for nome in a[1:]: tracar(io.BytesIO(original(nome)), os.path.join(pasta, nome + '.svg'))
    elif len(a) >= 2:
        tracar(a[0], a[1], *(int(x) for x in a[2:4]))
    else:
        raise SystemExit(__doc__ or 'uso: tracar-figura.py entrada saida | --lote nomes...')

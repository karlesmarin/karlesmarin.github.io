# encaje: dibujo de bosques planares con raíz, común a los laboratorios de connes-kreimer-foissy y eulerian-idempotent. Miré labrelieve (esferas y tubos: se
# usa), labkit (puntos y curvas 3D sueltos: se usan), grafos_caminos (grafos en círculo) y blueprints_web.mapas (visor de grafos de la web, no de árboles
# dentro de un lab): ninguno coloca un árbol con la raíz abajo y los hijos en orden.
"""A forest (tuples, as in arboles_hopf) with every root at the bottom and the children from left to right.

    coloca    [(x, height, parent)] for each node, in preorder, and the width
    pinta     the forest inside a box of a Lienzo: spheres and tubes; colour by node, and some edges cut
    piezas3   the same drawing as 3D points and curves, on a vertical plane"""
import labkit


def coloca(F, hueco=1.):
    """Los nudos en preorden: (x, altura, número del padre o None). Las hojas van a distancia 1."""
    nudos, x = [], 0.

    def uno(t, h, padre):
        nonlocal x
        yo = len(nudos)
        nudos.append(None)
        if t:
            xs = [uno(u, h + 1, yo) for u in t]
            mio = (xs[0] + xs[-1]) / 2
        else:
            mio = x
            x += hueco
        nudos[yo] = (mio, h, padre)
        return mio
    for t in F:
        uno(t, 0, None)
    return nudos, max(x - hueco, 0.)


def pinta(z, F, x, y, w, h, color='nudo', bola=7., paso=26., arista='rama', cortadas=(), corte='corte'):
    """El bosque F centrado en la caja (x, y, w, h). `color`: un nombre, o uno por nudo; `cortadas`: nudos cuya arista hacia abajo se ha cortado."""
    if not F:
        z.texto(x + w / 2, y + h / 2 + 6, '1', 18, 'secundario', fuerte=True)
        return
    N, ancho = coloca(F)
    alto = max(q[1] for q in N)
    paso = min(paso, (w - 2 * bola) / max(ancho, 1), (h - 2 * bola) / max(alto, 1))
    bola = min(bola, .36 * paso)
    x0, y0 = x + (w - ancho * paso) / 2, y + (h + alto * paso) / 2
    P = [(x0 + a * paso, y0 - b * paso) for a, b, _ in N]
    for i, (_, _, padre) in enumerate(N):
        if padre is not None:
            if i in cortadas:
                z.linea(*P[padre], *P[i], corte, 1.5)
            else:
                z.tubo(*P[padre], *P[i], arista, max(2.4, bola * .55))
    for i, p in enumerate(P):
        z.disco(*p, bola, color if isinstance(color, str) else color[i])


def piezas3(F, centro, escala, tinta, linea, grande=5, gorda=2.2, cortadas=(), corte=None, losa=None):
    """El bosque en el plano vertical que pasa por `centro`; colores ya resueltos (hex). Con `corte`, las aristas cortadas se dibujan a trazos; con `losa`,
    una lámina de ese color detrás."""
    N, ancho = coloca(F)
    alto = max(q[1] for q in N)
    cx, cy, cz = centro
    P = [[round(cx + (a - ancho / 2) * escala, 4), round(cy, 4), round(cz + (b - alto / 2) * escala, 4)] for a, b, _ in N]
    out = [labkit.curve3([P[padre], P[i]], '', linea, gorda) for i, (_, _, padre) in enumerate(N) if padre is not None and i not in cortadas]
    if corte:
        out += [labkit.curve3([P[padre], P[i]], '', corte, 1.3, True) for i, (_, _, padre) in enumerate(N) if i in cortadas]
    if losa:
        a, b, y = round((ancho / 2 + .5) * escala, 4), round((alto / 2 + .5) * escala, 4), round(cy + .02, 4)
        x0, x1, z0, z1 = (round(q, 4) for q in (cx - a, cx + a, cz - b, cz + b))
        out.append(dict(type='surface', grid=[[[x0, y, z0], [x0, y, z1]], [[x1, y, z0], [x1, y, z1]]], name='', color=losa, opacity=.16))
    return out + [labkit.points3(P, '', tinta, grande, opacity=1)]

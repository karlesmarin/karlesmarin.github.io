# encaje: web de blueprints: cuerpos sólidos de los laboratorios, una sola copia (corre en Pyodide y en local). Miré labrelieve (piezas 2D fijas: esfera,
# prisma recto visto desde arriba, tubo, aro), labkit.surface3 (superficies translúcidas sin luz) y excovery.figuras_3d (matplotlib, para PDF): faltaba
# describir UN cuerpo cualquiera y poder pintarlo igual en 2D (Lienzo.cuerpo) y en la escena 3D (solido).
"""Un cuerpo es {'V': [[x, y, z], …], 'F': [[i, j, k, …], …]}: vértices y caras, con z hacia arriba. De dónde salen:

    extruir(poligono, alto)            cualquier polígono convexo o estrellado, con volumen
    prisma(lados, r, alto)             triángulo, cuadrado, hexágono… ; con muchos lados, un cilindro
    piramide(lados, r, alto, corte)    con muchos lados, un cono; con corte (0 a 1), truncada
    esfera(r) · elipsoide(a, b, c)
    toro(R, r)                         u recorre la vuelta grande, v la pequeña
    parametrica(f, n, m, …)            la superficie cerrada que se quiera: f(u, v) → [x, y, z], con u, v en [0, 1)
    revolucion(perfil)                 gira un perfil [(radio, z), …] alrededor del eje
    tubo_de(curva, r, cerrada)         un tubo alrededor de cualquier curva: hélice, nudo, órbita
    poliedro(puntos)                   el casco convexo de unos puntos (cubo, octaedro, cualquier politopo pequeño)

    mover(c, x, y, z, escala, giro) y juntar(c1, c2, …) los combinan.
    solido(c, nombre, color, colores)  lo hace pieza de labkit.three_d;  colores: uno por cara (colores_uv los reparte en parametrica y toro)
    z.cuerpo(x, y, c, color, …)        lo pinta en un Lienzo 2D

Las caras se orientan solas hacia fuera. La forma, la altura y el color tienen que decir un dato: aquí no se decide nada de eso."""
from itertools import combinations
from math import cos, hypot, pi, sin


def _resta(a, b):
    return [x - y for x, y in zip(a, b)]


def _cruz(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def _punto(a, b):
    return sum(x * y for x, y in zip(a, b))


def _unidad(a):
    n = hypot(*a)
    return [x / n for x in a] if n else a


def normal(P):
    """La normal de una cara por el método de Newell (vale aunque dos vértices coincidan)."""
    n = [0, 0, 0]
    for a, b in zip(P, P[1:] + P[:1]):
        for i, (j, k) in enumerate(((1, 2), (2, 0), (0, 1))):
            n[i] += (a[j] - b[j]) * (a[k] + b[k])
    return _unidad(n)


def cuerpo(V, F):
    """Cierra un cuerpo: si su volumen con signo es negativo, da la vuelta a todas las caras."""
    vol = sum(_punto(V[f[0]], _cruz(V[f[i]], V[f[i + 1]])) for f in F for i in range(1, len(f) - 1))
    return {'V': [[float(x) for x in v] for v in V], 'F': [list(f)[::-1] for f in F] if vol < 0 else [list(f) for f in F]}


def poligono(lados, r=1, giro=0):
    return [(r * cos(giro + 2 * pi * k / lados), r * sin(giro + 2 * pi * k / lados)) for k in range(lados)]


def extruir(base, alto, techo=None):
    """La base con su altura; techo: otro polígono con el mismo número de vértices."""
    n, techo = len(base), techo or base
    V = [[x, y, 0] for x, y in base] + [[x, y, alto] for x, y in techo]
    return cuerpo(V, [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)])


def prisma(lados, r=1, alto=1, giro=0):
    return extruir(poligono(lados, r, giro), alto)


def piramide(lados, r=1, alto=1, giro=0, corte=0):
    b = poligono(lados, r, giro)
    if corte:
        return extruir(b, alto * (1 - corte), [(x * corte, y * corte) for x, y in b])
    return cuerpo([[x, y, 0] for x, y in b] + [[0, 0, alto]], [list(range(lados))[::-1]] + [[i, (i + 1) % lados, lados] for i in range(lados)])


def parametrica(f, n=36, m=14, polos=False):
    """La malla de f sobre [0, 1) × [0, 1), cerrada en u. En v también es cerrada; con polos, v va de un polo al otro."""
    filas = m + 1 if polos else m
    V = [list(f(i / n, j / m)) for i in range(n) for j in range(filas)]
    return cuerpo(V, [[i * filas + j, (i + 1) % n * filas + j, (i + 1) % n * filas + (j + 1) % filas, i * filas + (j + 1) % filas] for i in range(n) for j in range(m)])


def colores_uv(color, n=36, m=14):
    """Un color por cara de parametrica(…, n, m): color(u, v) en el centro de cada una."""
    return [color((i + .5) / n, (j + .5) / m) for i in range(n) for j in range(m)]


def toro(R=2, r=.7, n=36, m=14):
    return parametrica(lambda u, v: [(R + r * cos(2 * pi * v)) * cos(2 * pi * u), (R + r * cos(2 * pi * v)) * sin(2 * pi * u), r * sin(2 * pi * v)], n, m)


def elipsoide(a=1, b=1, c=1, n=36, m=18):
    return parametrica(lambda u, v: [a * sin(pi * v) * cos(2 * pi * u), b * sin(pi * v) * sin(2 * pi * u), c * cos(pi * v)], n, m, polos=True)


def esfera(r=1, n=36, m=18):
    return elipsoide(r, r, r, n, m)


def revolucion(perfil, n=32):
    """perfil: [(radio, z), …] de un extremo a otro. Si no empieza o acaba en radio 0, se tapa."""
    perfil = [(0, perfil[0][1])] * (perfil[0][0] > 0) + list(perfil) + [(0, perfil[-1][1])] * (perfil[-1][0] > 0)
    return parametrica(lambda u, v: [(p := perfil[round(v * (len(perfil) - 1))])[0] * cos(2 * pi * u), p[0] * sin(2 * pi * u), p[1]], n, len(perfil) - 1, polos=True)


def tubo_de(curva, r=.1, cerrada=False, m=10):
    """Un tubo de radio r (número, o uno por punto) alrededor de una poligonal."""
    n = len(curva)
    radios = list(r) if isinstance(r, (list, tuple)) else [r] * n
    T = [_unidad(_resta(curva[(i + 1) % n if cerrada else min(i + 1, n - 1)], curva[i - 1 if cerrada else max(i - 1, 0)])) for i in range(n)]
    eje = min(([1, 0, 0], [0, 1, 0], [0, 0, 1]), key=lambda e: abs(_punto(e, T[0])))
    N = [_unidad(_cruz(T[0], eje))]
    for t in T[1:] + T[:1] * cerrada:                            # el marco se transporta: el tubo no se retuerce
        N.append(_unidad(_resta(N[-1], [_punto(N[-1], t) * x for x in t])))
    giro = 0
    if cerrada:
        from math import atan2
        giro = atan2(_punto(N[-1], _cruz(T[0], N[0])), _punto(N[-1], N[0])) / n
    V = []
    for i, (p, t, w) in enumerate(zip(curva, T, N)):
        b = _cruz(t, w)
        V += [[p[k] + radios[i] * (cos(a) * w[k] + sin(a) * b[k]) for k in range(3)] for a in (2 * pi * j / m - giro * i for j in range(m))]
    F = [[i * m + j, i * m + (j + 1) % m, (i + 1) % n * m + (j + 1) % m, (i + 1) % n * m + j] for i in range(n if cerrada else n - 1) for j in range(m)]
    return cuerpo(V, F if cerrada else F + [list(range(m))[::-1], list(range((n - 1) * m, n * m))])


def poliedro(puntos, tol=1e-9):
    """El casco convexo, con sus caras enteras (no en triángulos). Para pocos puntos: prueba todas las ternas."""
    if len(puntos) > 60:
        raise ValueError('poliedro: como mucho 60 puntos')
    F = {}
    for t in combinations(range(len(puntos)), 3):
        a, b, c = (puntos[i] for i in t)
        n = _cruz(_resta(b, a), _resta(c, a))
        if hypot(*n) < tol:
            continue
        n = _unidad(n)
        d = [_punto(n, _resta(p, a)) for p in puntos]
        if max(d) > tol and min(d) < -tol:
            continue
        if max(d) > tol:
            n = [-x for x in n]
        cara = [i for i, x in enumerate(d) if abs(x) <= tol]
        if tuple(cara) not in F:
            from math import atan2
            centro = [sum(puntos[i][k] for i in cara) / len(cara) for k in range(3)]
            e = _unidad(_resta(puntos[cara[0]], centro))
            g = _cruz(n, e)
            F[tuple(cara)] = sorted(cara, key=lambda i: atan2(_punto(_resta(puntos[i], centro), g), _punto(_resta(puntos[i], centro), e)))
    return {'V': [[float(x) for x in p] for p in puntos], 'F': list(F.values())}


def mover(c, x=0, y=0, z=0, escala=1, giro=0):
    a, b = cos(giro), sin(giro)
    return {'V': [[x + escala * (a * u - b * v), y + escala * (b * u + a * v), z + escala * w] for u, v, w in c['V']], 'F': c['F']}


def juntar(*cs):
    """Varios cuerpos en uno (los colores por cara van seguidos, en el mismo orden)."""
    V, F = [], []
    for c in cs:
        F += [[i + len(V) for i in f] for f in c['F']]
        V += c['V']
    return {'V': V, 'F': F}


def solido(c, nombre='', color=None, colores=None, brillo=.45):
    """El cuerpo como pieza de labkit.three_d, opaco, con luz y sombra. brillo 0: mate."""
    if colores is not None and len(colores) != len(c['F']):
        raise ValueError(f'{len(colores)} colores para {len(c["F"])} caras')
    return {'type': 'solid', 'verts': [[round(x, 4) for x in v] for v in c['V']], 'faces': c['F'], 'name': nombre, 'color': color or '#1B6F8C', 'shine': brillo,
            **({'colors': list(colores)} if colores is not None else {})}

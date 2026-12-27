# encaje: piezas de forma comunes a los laboratorios de godsil-moment y walks-remember-cycles. Miré raices_piezas (caras, escena, sí/no: se usan), labkit
# (piezas 3D sueltas), y ptw_vistas y mt_vistas, cuyo prisma y cuyo grafo en círculo son privados; el taller de piezas de Excovery trata de resultados.
"""No calculan nada del artículo.

    bloque      un prisma recto en 3D, hacia arriba o hacia abajo        en_circulo   los vértices de un grafo sobre una circunferencia
    tonos       un color por vértice: v0, v1, …                          grafo        el grafo dibujado en un Lienzo
    lista       números o nombres separados por comas"""
from math import cos, pi, sin

from grafos_caminos import aristas
from labmarco import numero
from raices_piezas import _cara


def bloque(x0, y0, x1, y1, z0, z1, caras, tapa=None, opaca=1.):
    """Base [x0, x1] × [y0, y1], entre z0 y z1; `tapa` cierra el extremo z1."""
    x0, y0, x1, y1, z0, z1 = (round(t, 4) for t in (x0, y0, x1, y1, z0, z1))
    e = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    lados = [_cara([[*a, z0], [*a, z1]], [[*b, z0], [*b, z1]], caras, opaca) for a, b in zip(e, e[1:] + e[:1])]
    return lados + ([_cara([[x0, y0, z1], [x0, y1, z1]], [[x1, y0, z1], [x1, y1, z1]], tapa, opaca)] if tapa else [])


def tonos(G):
    return {x: f'v{i % 10}' for i, x in enumerate(G)}


def en_circulo(G, cx, cy, R):
    n = len(G)
    giro = 0 if n == 2 else -pi / 2
    return {x: (cx + R * cos(2 * pi * i / n + giro), cy + R * sin(2 * pi * i / n + giro)) for i, x in enumerate(G)}


def grafo(z, G, cx, cy, R, letra, radio=14, marcado=None, arista='linea', grueso=4):
    pos, tono = en_circulo(G, cx, cy, R), tonos(G)
    for a, b in aristas(G):
        z.tubo(*pos[a], *pos[b], arista, grueso)
    for x in G:
        z.disco(*pos[x], radio, tono[x], 'marco' if x == marcado else None, 4)
        z.texto(pos[x][0], pos[x][1] + letra * .36, x, letra, 'sobre', fuerte=True)
    return pos


def lista(xs, cifras=6):
    return ', '.join(x if isinstance(x, str) else numero(x, cifras).replace('-', '−') for x in xs)

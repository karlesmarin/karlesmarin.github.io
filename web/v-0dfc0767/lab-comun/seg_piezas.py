# encaje: piezas de forma que comparten los laboratorios de character-ring-segment y conductor-rho-line. Miré raices_piezas y bsr_ejes (escena y leyenda, que se
# usan aquí debajo) y grafos_piezas: ninguna da una caja, una bola o un tubo 3D sueltos ni un lienzo ya con su leyenda.
"""_factores 2⁵·3 · _lista y _capas  escribir listas · _caja  bloque 3D · _bola, _tubo  piezas 3D · _con_leyenda  un Lienzo con la leyenda al pie"""
import labkit
from bsr_ejes import alto_leyenda, leyenda
from labrelieve import Lienzo
from labsolidos import extruir, mover

ALTO = str.maketrans('0123456789', '⁰¹²³⁴⁵⁶⁷⁸⁹')


def _factores(n):
    """2⁵·3 en vez de 96."""
    if n == 1:
        return '1'
    s, p = [], 2
    while n > 1:
        k = 0
        while n % p == 0:
            n, k = n // p, k + 1
        if k:
            s.append(f'{p}' + (str(k).translate(ALTO) if k > 1 else ''))
        p += 1
    return '·'.join(s)


def _lista(xs):
    return ', '.join(map(str, xs))


def _capas(W):
    return '(' + _lista(W) + ')'


def _caja(x0, y0, x1, y1, z0, z1):
    a, b = sorted((z0, z1))
    return mover(extruir([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], b - a), z=a)


def _bola(p, color, talla=9, nombre=''):
    return dict(labkit.points3([p], nombre, color, talla, opacity=1), marker='sphere')


def _tubo(pts, color, grueso=6, nombre=''):
    return dict(labkit.curve3(pts, nombre, color, grueso), tube=True)


def _con_leyenda(lab, m, alto, piezas):
    z = Lienzo(lab, m['ancho'], alto + alto_leyenda(lab, piezas, m['ancho'] - 32, m['letra'] - 1) + 8)
    leyenda(z, 18, alto + 14, piezas, m['ancho'] - 32, m['letra'] - 1)
    return z

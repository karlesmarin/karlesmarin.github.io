# encaje: ejes con marcas propias (decimales y logarítmicas) y piezas de forma comunes a los laboratorios de relay-floors y robust-offset. Se apoya
# en bsr_ejes.py (cohete-sat/z2/bp_comun), que solo pone marcas decimales, y en labrelieve.Lienzo. Miré memfl_vistas y qsldiag_vistas: las
# llevan dentro de su vista. excovery.figuras_3d hace PDF con matplotlib y no corre en el navegador.
"""Solo forma: ninguna pieza calcula nada de los artículos.

    n, fijo, veces   números como se escriben          marcas, decadas, marcas_log   [(valor, rótulo)] de un eje
    Escala           un rectángulo de un Lienzo         ejes      Lienzo con su Escala y, debajo, la leyenda
    manto            superficie para labkit.three_d     holgura   intervalo con margen"""
import math

from bsr_ejes import Ejes, alto_leyenda, leyenda
from labmarco import numero
from labrelieve import Lienzo

SUPER = str.maketrans('-0123456789', '⁻⁰¹²³⁴⁵⁶⁷⁸⁹')


def n(x, cifras=6):
    """Con signo menos de verdad y potencias de diez con superíndice."""
    s = numero(float(x), cifras) if isinstance(x, float) else str(x)
    if 'e' in s:
        m, e = s.split('e')
        s = f'{m} × 10{str(int(e)).translate(SUPER)}'
    return s.replace('-', '−')


def fijo(x, decimales):
    s = f'{x:.{decimales}f}'
    return (s[1:] if s.startswith('-') and not float(s) else s).replace('-', '−')


def marcas(a, b, cuantas=7):
    """Paso 1, 2 o 5 por una potencia de diez."""
    paso = 10.0 ** math.floor(math.log10((b - a) / cuantas))
    paso *= next(k for k in (1, 2, 5, 10) if (b - a) / (paso * k) <= cuantas)
    dec = max(0, -math.floor(math.log10(paso) + 1e-9))
    return [(k * paso, fijo(k * paso, dec) if k else '0') for k in range(math.ceil(a / paso - 1e-9), math.floor(b / paso + 1e-9) + 1)]


def marcas_log(a, b, cuantas=9):
    """Un eje que ya recibe el logaritmo decimal: potencias de diez y, si son pocas, también 2 y 5."""
    def lista(js):
        return [(k + math.log10(j), n(float(f'{j}e{k}'), 3) if -3 < k < 3 else f'{"" if j == 1 else f"{j} × "}10{str(k).translate(SUPER)}')
                for k in range(math.floor(a), math.ceil(b) + 1) for j in js if a - 1e-9 <= k + math.log10(j) <= b + 1e-9]
    unos = lista((1,))
    if len(unos) > cuantas:
        return unos[::math.ceil(len(unos) / cuantas)]
    for js in (range(1, 10), (1, 2, 3, 5, 7), (1, 2, 5), (1, 3)):
        if len(v := lista(js)) <= cuantas:
            return v
    return unos


class Escala(Ejes):
    def marco(self, nombre_x, nombre_y, mx, my):
        z, abajo = self.z, self.y + self.alto
        for v, s in my:
            z.linea(self.x, self.Y(v), self.x + self.ancho, self.Y(v), 'rejilla', 1)
            z.texto(self.x - 9, self.Y(v) + 5, s, self.letra - 1, 'secundario', 'end')
        for v, s in mx:
            z.linea(self.X(v), abajo, self.X(v), abajo + 5, 'linea', 1.5)
            z.texto(self.X(v), abajo + 21, s, self.letra - 1, 'secundario')
        z.linea(self.x, abajo, self.x + self.ancho, abajo, 'linea', 1.5)
        z.texto(self.x + self.ancho, abajo + 40, nombre_x, self.letra, 'texto', 'end', True)
        z.texto(self.x - 46, self.y - 14, nombre_y, self.letra, 'texto', 'start', True)

    def dentro(self, x, y, margen=1):
        return self.x - margen <= x <= self.x + self.ancho + margen and self.y - margen <= y <= self.y + self.alto + margen

    def curva(self, puntos, color, grueso=4):
        """Un tubo continuo: la poligonal repartida en puntos seguidos. Lo que se sale del marco no se dibuja."""
        s, sale = [(self.X(a), self.Y(b)) for a, b in puntos], []
        for (a, b), (c, d) in zip(s, s[1:]):
            k = max(1, math.ceil(math.hypot(c - a, d - b) / (.25 * grueso)))
            sale += [(a + (c - a) * i / k, b + (d - b) * i / k) for i in range(k)]
        limpio = []
        for p in [*sale, s[-1]]:
            if self.dentro(*p) and (not limpio or math.hypot(p[0] - limpio[-1][0], p[1] - limpio[-1][1]) >= .2 * grueso):
                limpio.append(p)
        self.z.nube(limpio, color, grueso)

    def nivel(self, v, color, grueso=3):
        self.z.tubo(self.x, self.Y(v), self.x + self.ancho, self.Y(v), color, grueso)

    def vertical(self, v, color, grueso=2.5):
        self.z.tubo(self.X(v), self.y, self.X(v), self.y + self.alto, color, grueso)

    def bajo(self, puntos, color, trozos=110):
        """La zona entre el borde inferior y la curva, en columnas planas (sin relieve: es fondo)."""
        xs, w = [p[0] for p in puntos], self.ancho / trozos
        for i in range(trozos):
            v = self.rx[0] + (i + .5) / trozos * (self.rx[1] - self.rx[0])
            if not xs[0] <= v <= xs[-1]:
                continue
            k = next(j for j in range(1, len(xs)) if v <= xs[j])
            (a, p), (b, q) = puntos[k - 1], puntos[k]
            y = max(self.y, self.Y(p + (q - p) * (v - a) / ((b - a) or 1)))
            if y < self.y + self.alto:
                self.z.caja(self.x + i * w, y, w + .4, self.y + self.alto - y, color, redondo=0)

    def punto(self, x, y, color, radio=7, borde='papel'):
        self.z.disco(self.X(x), self.Y(y), radio, color, borde, 2)


def ejes(lab, m, piezas, rx, ry):
    """m['alto'] es el de los ejes con sus rótulos; la leyenda se suma debajo."""
    z = Lienzo(lab, m['ancho'], m['alto'] + alto_leyenda(lab, piezas, m['ancho'] - 24, m['letra']))
    leyenda(z, 16, m['alto'] + 14, piezas, m['ancho'] - 24, m['letra'])
    return z, Escala(z, 62, 40, m['ancho'] - 84, m['alto'] - 92, rx, ry, m['letra'])


def holgura(vs, f=.06):
    a, b = min(vs), max(vs)
    h = f * (b - a) or max(abs(a), 1e-9) * f
    return a - h, b + h


def manto(malla, nombre, color, opacidad, colores=None):
    s = {'type': 'surface', 'grid': [[[round(c, 5) for c in p] for p in fila] for fila in malla], 'name': nombre, 'color': color, 'opacity': opacidad}
    if colores:
        s['colors'] = colores
    return s


def tamano(lab, cual):
    return lab.vista['tamanos'][cual]

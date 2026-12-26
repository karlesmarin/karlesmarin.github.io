# encaje: ejes con escala y leyenda sobre labrelieve.Lienzo, comunes a los laboratorios de bsr-width-three y segre-persistence-bsr. Miré
# labrelieve (piezas sueltas, sin ejes) y bsrm4_vistas (los tiene dentro de su vista): aquí, los mismos en un fichero que comparten dos labs.
"""Piezas de forma que usan las vistas de los dos laboratorios. No calculan nada.

    Ejes       un rectángulo de un Lienzo con su escala        con_ejes   Lienzo con ejes y su leyenda debajo
    leyenda    filas de muestras de color con su nombre        caja3d     margen para que nada se corte al girar una escena"""
from math import ceil, floor

import labkit
from labmarco import numero
from labrelieve import Lienzo


def si(lab, b):
    return lab.t('comun_si' if b else 'comun_no')


def lista(xs):
    return ', '.join(map(str, xs))


def tramos(ms):
    """21, 23 … 40: los enteros seguidos, resumidos."""
    grupos = []
    for m in ms:
        if grupos and m == grupos[-1][-1] + 1:
            grupos[-1].append(m)
        else:
            grupos.append([m])
    return ', '.join(f'{g[0]} … {g[-1]}' if len(g) > 2 else lista(g) for g in grupos)


def con_signo(v):
    return numero(v).replace('-', '−')


def figuras(lab, cual, hechas):
    """Los paneles que pide el fichero de la vista, en su orden."""
    return [hechas[k] for k in lab.vista['paneles'][cual]]


class Ejes:
    def __init__(self, z, x, y, ancho, alto, rx, ry, letra):
        self.z, self.x, self.y, self.ancho, self.alto, self.rx, self.ry, self.letra = z, x, y, ancho, alto, rx, ry, letra

    def X(self, v):
        return self.x + self.ancho * (v - self.rx[0]) / (self.rx[1] - self.rx[0])

    def Y(self, v):
        return self.y + self.alto * (1 - (v - self.ry[0]) / (self.ry[1] - self.ry[0]))

    @staticmethod
    def marcas(a, b, cuantas, entero=True):
        pasos = (1, 2, 5, 10, 20, 25, 50, 100, 200, 500) if entero else (.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100)
        paso = next(p for p in pasos if (b - a) / p <= cuantas)
        return [round(k * paso, 6) for k in range(ceil(a / paso - 1e-9), floor(b / paso + 1e-9) + 1)]

    def marco(self, nombre_x, nombre_y, enteros=(True, True), en_x=16, en_y=8):
        z = self.z
        for v in self.marcas(*self.ry, en_y, enteros[1]):
            z.linea(self.x, self.Y(v), self.x + self.ancho, self.Y(v), 'rejilla', 1)
            z.texto(self.x - 9, self.Y(v) + 5, con_signo(v), self.letra - 1, 'secundario', 'end')
        for v in self.marcas(*self.rx, en_x, enteros[0]):
            z.texto(self.X(v), self.y + self.alto + 20, con_signo(v), self.letra - 1, 'secundario')
        z.linea(self.x, self.y + self.alto, self.x + self.ancho, self.y + self.alto, 'linea', 1.5)
        z.texto(self.x + self.ancho, self.y + self.alto + 38, nombre_x, self.letra, 'texto', 'end', True)
        z.texto(self.x - 40, self.y - 14, nombre_y, self.letra, 'texto', 'start', True)

    def curva(self, puntos, color, grueso=3.5):
        s = [(self.X(a), self.Y(b)) for a, b in puntos]
        for (a, b), (c, d) in zip(s, s[1:]):
            self.z.tubo(a, b, c, d, color, grueso)

    def columna(self, v, desde, hasta, ancho, color, alto=0, borde=None):
        """Un prisma entre dos valores del eje vertical, centrado en v."""
        a, b = sorted((self.Y(desde), self.Y(hasta)))
        self.z.caja(self.X(v) - ancho / 2, a, ancho, b - a, color, borde, redondo=2, alto=alto)


def _repartir(lab, piezas, ancho, letra):
    """La leyenda en filas que caben. Cada rótulo cuenta en el idioma en que es más largo: la web lo traduce sin volver a colocarlo."""
    filas, x = [[]], 0
    for color, clave, h in piezas:
        w = 36 + max(len(v.format(**h)) for v in lab.textos[clave].values()) * letra * .5
        if filas[-1] and x + w > ancho:
            filas.append([])
            x = 0
        filas[-1].append((x, color, clave, h))
        x += w
    return filas


def alto_leyenda(lab, piezas, ancho, letra):
    return 24 * len(_repartir(lab, piezas, ancho, letra)) + 4


def leyenda(z, x0, y, piezas, ancho, letra):
    for f, fila in enumerate(_repartir(z.lab, piezas, ancho, letra)):
        for x, color, clave, h in fila:
            z.caja(x0 + x, y + 24 * f - 11, 14, 14, color, 'linea' if color in ('papel', 'hoja') else None, 1, alto=2)
            z.texto(x0 + x + 21, y + 24 * f + 1, z.lab.t(clave, **h), letra, 'secundario', 'start')


def con_ejes(lab, m, piezas, rx, ry):
    """m['alto'] es el de los ejes con sus rótulos; la leyenda se suma debajo."""
    z = Lienzo(lab, m['ancho'], m['alto'] + alto_leyenda(lab, piezas, m['ancho'] - 24, m['letra']))
    leyenda(z, 16, m['alto'] + 14, piezas, m['ancho'] - 24, m['letra'])
    return z, Ejes(z, 54, 40, m['ancho'] - 70, m['alto'] - 88, rx, ry, m['letra'])


def caja3d(lab, objetos, f=.1):
    """Con dos esquinas transparentes más anchas que la figura."""
    ps = [v for o in objetos for v in ([w for fila in o['grid'] for w in fila] if o['type'] == 'surface' else o['points'])]
    bajo, alto = ([g(v[i] for v in ps) for i in range(3)] for g in (min, max))
    esquinas = [[a - f * (b - a) for a, b in zip(bajo, alto)], [b + f * (b - a) for a, b in zip(bajo, alto)]]
    return [*objetos, labkit.points3(esquinas, '', lab.color('papel'), 1, opacity=0.0)]

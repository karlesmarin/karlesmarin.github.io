# encaje: web de blueprints: el lienzo con relieve de los laboratorios, una sola copia (corre en Pyodide y en local). Miré labkit (svg_plot, clock y
# three_d: ejes, reloj y escena 3D), excovery.figuras_3d y figuras_relieve (matplotlib, que no corre en el navegador del lector: hacen los PDF),
# lemmario.lab3d (escenas WebGL de un lab entero) y labweb (los prueba): ninguno dibuja SVG con volumen en el navegador.
"""Un SVG al que se añaden piezas con volumen y sombra; los colores se piden por nombre y las medidas del relieve están en labrelieve.json.

    z = Lienzo(lab, 960, 380);  z.disco(x, y, r, 'altura2');  z.caja(x, y, w, h, 'altura1', alto=3);  z.figura('título')

    disco   esfera          caja    plana, prisma (alto > 0) o hueco (hundida=True)
    tubo    línea redonda   aro     anillo macizo         nube   muchas bolitas iguales
    cuerpo  cualquier sólido de labsolidos.py: pirámide, prisma hexagonal, toro, cono, nudo, casco de unos puntos…

La luz viene de arriba a la izquierda. Todo son capas de color liso: ni degradados ni filtros con id, que se pierden cuando la página
copia la figura (galería, impresión) o la esconde."""
from html import escape
from math import ceil, cos, hypot, radians, sin

from labmarco import _json


def mezcla(a, b, f):
    """El color a, con una parte f (0 a 1) del color b."""
    return '#' + ''.join(f'{round(int(a[i:i + 2], 16) * (1 - f) + int(b[i:i + 2], 16) * f):02X}' for i in (1, 3, 5))


class Lienzo:
    def __init__(self, lab, ancho, alto):
        self.lab, self.ancho, self.alto, self.o, self.m = lab, ancho, alto, [], _json('labrelieve.json')

    # ---------- colores ----------
    def _oscuro(self, color, f):
        return mezcla(self.lab.color(color), self.m['sombra'], f)

    def _claro(self, color, f):
        return mezcla(self.lab.color(color), self.m['luz'], f)

    def _borde(self, borde, grueso):
        return f' stroke="{self.lab.color(borde)}" stroke-width="{grueso}"' if borde else ''

    # ---------- piezas planas ----------
    def texto(self, x, y, s, letra=14, color='texto', ancla='middle', fuerte=False, halo=False):
        peso = (' font-weight="600"' if fuerte else '') + (f' paint-order="stroke" stroke-width="5" stroke="{self.lab.color("papel")}"' if halo else '')
        self.o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{letra}" text-anchor="{ancla}" fill="{self.lab.color(color)}"{peso}>{escape(str(s))}</text>')

    def _raya(self, x1, y1, x2, y2, tinta, grueso, opaca=1):
        velo = f' stroke-opacity="{opaca}"' if opaca < 1 else ''
        self.o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{tinta}" stroke-width="{grueso:.1f}"{velo} stroke-linecap="round"/>')

    def linea(self, x1, y1, x2, y2, color='linea', grueso=1.5):
        self._raya(x1, y1, x2, y2, self.lab.color(color), grueso)

    def _rect(self, x, y, w, h, redondo, tinta, resto=''):
        self.o.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{redondo}" fill="{tinta}"{resto}/>')

    def _circulo(self, x, y, r, tinta, resto=''):
        self.o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{tinta}"{resto}/>')

    # ---------- piezas con volumen ----------
    def tubo(self, x1, y1, x2, y2, color='linea', grueso=4):
        t, (dx, dy, velo) = self.m['tubo'], self.m['proyecta'][0]
        self._raya(x1 + dx, y1 + dy, x2 + dx, y2 + dy, self.m['sombra'], grueso, velo)
        self._raya(x1, y1, x2, y2, self._oscuro(color, t['lado']), grueso)
        self._raya(x1 - .1 * grueso, y1 - .12 * grueso, x2 - .1 * grueso, y2 - .12 * grueso, self.lab.color(color), .7 * grueso)
        self._raya(x1 - .18 * grueso, y1 - .2 * grueso, x2 - .18 * grueso, y2 - .2 * grueso, self._claro(color, t['brillo']), .25 * grueso)

    def flecha(self, x1, y1, x2, y2, color='linea', grueso=4):
        """Un tubo con la punta a tres quintos, para que no la tape el nodo de llegada."""
        self.tubo(x1, y1, x2, y2, color, grueso)
        d = hypot(x2 - x1, y2 - y1)
        a, b, r = (x2 - x1) / d, (y2 - y1) / d, 7 + 1.5 * grueso
        x, y = x1 + .62 * (x2 - x1), y1 + .62 * (y2 - y1)

        def punta(k, tinta, velo=''):
            c = [(x + k, y + k), (x - r * a - r * b * .55 + k, y - r * b + r * a * .55 + k), (x - r * a + r * b * .55 + k, y - r * b - r * a * .55 + k)]
            self.o.append(f'<polygon points="{" ".join(f"{u:.1f},{v:.1f}" for u, v in c)}" fill="{tinta}"{velo}/>')
        punta(2, self.m['sombra'], ' fill-opacity=".18"')
        punta(.8, self._oscuro(color, .5))
        punta(0, self._oscuro(color, .12))

    def disco(self, x, y, r, fondo='papel', borde=None, grueso=1):
        """Una esfera; con borde, engastada en un aro de ese color."""
        e = self.m['esfera']
        fuera = r + (grueso / 2 if borde else 0)
        for dx, dy, velo in self.m['proyecta']:
            f = min(1, fuera / 12)                                  # una bolita proyecta una sombra pequeña
            self._circulo(x + dx * f, y + dy * f, fuera + .5 * f, self.m['sombra'], f' fill-opacity="{velo}"')
        if borde:
            self._circulo(x, y, fuera, self.lab.color(borde))
            r -= grueso / 2
        capas = max(3, min(e['capas'], ceil(r / 1.8)))
        for k in range(capas):
            f = k / (capas - 1)
            tinta = self._oscuro(fondo, e['borde'] * (1 - f / .35)) if f < .35 else self._claro(fondo, e['brillo'] * ((f - .35) / .65) ** 2)
            self._circulo(x - r * e['corre'] * f, y - r * e['corre'] * f, r * (1 - e['encoge'] * f), tinta)

    def caja(self, x, y, w, h, fondo='papel', borde=None, grueso=1, redondo=4, alto=0, hundida=False):
        if hundida:
            q, g = self.m['hundida'], self.m['hundida']['grueso']
            self._rect(x, y, w, h, redondo, self.lab.color(fondo), self._borde(borde, grueso))
            for k, velo in ((g / 2, q['sombra']), (g * 1.4, q['sombra'] / 2)):
                self.o.append(f'<path d="M{x + k:.1f} {y + h - redondo:.1f}V{y + k:.1f}H{x + w - redondo:.1f}" fill="none" stroke="{self.m["sombra"]}" '
                              f'stroke-opacity="{velo}" stroke-width="{g:.1f}" stroke-linejoin="round"/>')
            return
        p = self.m['prisma']
        if alto:
            for dx, dy, velo in self.m['proyecta']:
                self._rect(x + alto + dx / 2, y + alto + dy / 2, w, h, redondo, self.m['sombra'], f' fill-opacity="{velo}"')
            for k in range(ceil(alto / p['paso']), 0, -1):
                d = min(alto, k * p['paso'])
                self._rect(x + d, y + d, w, h, redondo, self._oscuro(borde or fondo, p['lado']))
        self._rect(x, y, w, h, redondo, self.lab.color(fondo), self._borde(borde, grueso))
        if alto:
            m = grueso / 2 + 1 if borde else 1
            self._rect(x + m, y + m, w - 2 * m, h * .42, max(1, redondo - 1), self.m['luz'], f' fill-opacity="{p["reflejo"]}"')

    def alto_de(self, k):
        """Lo que sobresale una casilla que vale k: más valor, más altura."""
        return self.m['prisma']['por_altura'] * (k + 1)

    def aro(self, cx, cy, r, ancho, color='linea'):
        a = self.m['aro']

        def vuelta(dx, dy, g, tinta, velo=''):
            self.o.append(f'<circle cx="{cx + dx:.1f}" cy="{cy + dy:.1f}" r="{r:.1f}" fill="none" stroke="{tinta}" stroke-width="{g:.1f}"{velo}/>')
        for dx, dy, velo in self.m['proyecta']:
            vuelta(1.6 * dx, 1.6 * dy, ancho, self.m['sombra'], f' stroke-opacity="{velo}"')
        for f, tinta in ((1, self._oscuro(color, a['lado'])), (.82, self._oscuro(color, a['lado'] / 3)), (.62, self.lab.color(color)),
                         (.4, self._claro(color, a['brillo'] / 2)), (.18, self._claro(color, a['brillo']))):
            vuelta(-.08 * ancho * (1 - f), -.12 * ancho * (1 - f), ancho * f, tinta)

    def nube(self, puntos, color, grueso, relieve=True):
        """Muchos puntos iguales, en un trazo por capa."""
        puntos = list(puntos)
        capas = [(0, 0, self.lab.color(color), grueso, '')]
        if relieve:
            capas = [(.16 * grueso, .3 * grueso, self.m['sombra'], grueso, ' stroke-opacity=".28"'), (0, 0, self._oscuro(color, .22), grueso, ''),
                     (-.06 * grueso, -.08 * grueso, self.lab.color(color), .8 * grueso, ''), (-.16 * grueso, -.2 * grueso, self._claro(color, .7), .3 * grueso, '')]
        for dx, dy, tinta, g, velo in capas:
            d = ''.join(f'M{x + dx:.1f} {y + dy:.1f}h0' for x, y in puntos)
            self.o.append(f'<path d="{d}" stroke="{tinta}" stroke-width="{g:.1f}"{velo} stroke-linecap="round" fill="none"/>')

    def cuerpo(self, x, y, c, color='linea', colores=None, escala=1, gira=-25, alza=30, brillo=None):
        """Un sólido visto desde arriba (alza grados) y girado (gira grados), con su sombra en el suelo. (x, y) es donde cae el origen del cuerpo.
        colores: un nombre por cara. Devuelve lo que ocupa: (izquierda, arriba, derecha, abajo), para poner los rótulos."""
        from labsolidos import normal                                # solo lo llevan los labs que pintan cuerpos (`comunes`)
        m = self.m['cuerpo']
        brillo = m['brillo'] if brillo is None else brillo
        a, b, L = radians(gira), radians(alza), m['luz']
        medio = [p + (k == 2) for k, p in enumerate(L)]
        medio = [p / hypot(*medio) for p in medio]

        def ver(p):
            u, v = p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)
            return [escala * u, escala * (v * sin(b) + p[2] * cos(b)), escala * (v * cos(b) - p[2] * sin(b))]          # derecha, arriba, fondo
        V, suelo = [ver(p) for p in c['V']], min(p[2] for p in c['V'])

        def trazo(ps):
            return 'M' + 'L'.join(f'{x + p[0]:.1f} {y - p[1]:.1f}' for p in ps) + 'Z'

        def sombra(p):                                               # cae hacia la derecha y un poco hacia el fondo, según la altura
            h, q = escala * (p[2] - suelo), ver([p[0], p[1], suelo])
            return [q[0] + m['cae'][0] * h, q[1] + m['cae'][1] * h]
        S = [sombra(p) for p in c['V']]
        d = ''.join(trazo([S[i] for i in f]) for f in c['F'] if sum(S[i][0] * S[j][1] - S[j][0] * S[i][1] for i, j in zip(f, f[1:] + f[:1])) > 0)
        for ancho, velo in m['penumbra']:
            self.o.append(f'<path d="{d}" fill="{self.m["sombra"]}" stroke="{self.m["sombra"]}" opacity="{velo}" '
                          f'stroke-width="{ancho}" stroke-linejoin="round"/>')
        caras = []
        for k, f in enumerate(c['F']):
            P = [V[i] for i in f]
            n = normal([[p[0], p[1], -p[2]] for p in P])
            if n[2] <= 0:
                continue
            da, gloria = max(0, sum(p * q for p, q in zip(n, L))), max(0, sum(p * q for p, q in zip(n, medio)))
            f1, base = m['ambiente'] + m['difusa'] * da, colores[k] if colores else color
            tinta = self._oscuro(base, m['oscuro'] * (1 - f1)) if f1 < 1 else self._claro(base, f1 - 1)
            caras.append((-sum(p[2] for p in P) / len(P), trazo(P), mezcla(tinta, self.m['luz'], min(1, brillo * gloria ** 28))))
        for _, d, tinta in sorted(caras):
            self.o.append(f'<path d="{d}" fill="{tinta}" stroke="{tinta}" stroke-width=".7" stroke-linejoin="round"/>')
        return x + min(p[0] for p in V), y - max(p[1] for p in V), x + max(p[0] for p in V), y - min(p[1] for p in V)

    def figura(self, titulo=''):
        return dict(kind='svg', title=titulo, svg=f'<svg viewBox="0 0 {self.ancho:.0f} {self.alto:.0f}" style="max-width:100%;background:'
                    f'{self.lab.color("papel")}" xmlns="http://www.w3.org/2000/svg">{"".join(self.o)}</svg>')

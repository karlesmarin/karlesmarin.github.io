# encaje: aritmética común de los laboratorios de s-matrix-orders-I y -II, una sola copia. Sale de release_tool/P3a.py (momento, semigrupo,
# s_exacto), que mezcla cuentas, autotest y línea de órdenes y no se puede servir al navegador; la enumeración es nueva, sin barrer todos los
# subconjuntos. Miré excovery (blueprints_web.mapas, python-flint, sos_ansatz): nada calcula el semigrupo de una columna. Sin forma.
"""Espectros centrados T de F_p, sus sumas de potencias y su semigrupo numérico.

    momentos(T, p)          [M_1, …, M_{p−2}] en F_p
    estabilizador(T, p)     h = |{a : aT = T}|, por la definición
    semigrupo(gens)         huecos, conductor, simetría y generadores mínimos
    gamma(M, p)             (h, e, generadores de Γ_T) a partir de los momentos
    exacto(T, p, h)         generadores de S_T = ⟨e, j + e·b_j⟩, con levantamientos de Teichmüller módulo p^K
    columna(T, p)           todo lo anterior de un espectro
    arbol(g)                los semigrupos numéricos hasta el género g, cada uno con su padre
    Censo(p)              los espectros centrados de n elementos, uno a uno, con sus momentos ya sumados
    centrados(p, n)         cuántos son: C(p,n)/p"""
from functools import lru_cache
from math import comb, gcd

from labmarco import es_primo

K_TEICH = 12                                               # la misma precisión p-ádica que P3a.py


def primos(a, b):
    return [n for n in range(a, b + 1) if es_primo(n)]


def phi(m):
    return sum(gcd(a, m) == 1 for a in range(1, m + 1))


def momentos(T, p):
    pot, M = [1] * len(T), []
    for _ in range(p - 2):
        pot = [a * t % p for a, t in zip(pot, T)]
        M.append(sum(pot) % p)
    return M


def estabilizador(T, p):
    s = {t % p for t in T}
    return sum({a * t % p for t in s} == s for a in range(1, p))


@lru_cache(maxsize=None)
def _semigrupo(gens):
    dentro, x, seguidos, huecos = {0}, 0, 1, []
    while seguidos < gens[0]:                              # con tantos seguidos como el menor generador, ya están todos los siguientes
        x += 1
        if any(x - a in dentro for a in gens if a <= x):
            dentro.add(x)
            seguidos += 1
        else:
            huecos.append(x)
            seguidos = 0
    fuera = set(huecos)
    c = huecos[-1] + 1 if huecos else 0
    minimos = [a for a in gens if all(b in fuera or a - b in fuera for b in range(1, a))]
    return dict(huecos=tuple(huecos), genero=len(huecos), conductor=c, simetrico=c == 2 * len(huecos), minimos=tuple(minimos))


def semigrupo(gens):
    gens = tuple(sorted({g for g in gens if g > 0}))
    if not gens or gcd(*gens) != 1:
        raise ValueError(f'generadores sin máximo común divisor 1: {gens}')
    return _semigrupo(gens)


def gamma(M, p):
    """h es el máximo común divisor de p − 1 y de los índices r con M_r ≠ 0: los momentos determinan T ∖ {0}, y es estable por el subgrupo
    de orden g cuando y solo cuando M_r = 0 para todo r que g no divide."""
    h = gcd(p - 1, *(r for r, v in enumerate(M, 1) if v))
    e = (p - 1) // h
    return h, e, [e, *(j for j in range(1, e) if M[h * j - 1])]


def exacto(T, p, h):
    e, mod = (p - 1) // h, p ** K_TEICH
    w = [pow(pow(t, p ** (K_TEICH - 1), mod), h, mod) for t in T if t % p]
    pot, gens, sin = [1] * len(w), [e], []
    for j in range(1, e):
        pot = [a * b % mod for a, b in zip(pot, w)]
        B, b = sum(pot) % mod, 0
        if not B:
            sin.append(j)
            continue
        while B % p == 0:
            B, b = B // p, b + 1
        gens.append(j + e * b)
    if sin and min(sin) + e * K_TEICH < semigrupo(gens)['conductor']:
        raise ValueError('un b_j mayor que la precisión podría cambiar S_T')
    return gens


def columna(T, p):
    M = momentos(T, p)
    h, e, g = gamma(M, p)
    return dict(p=p, n=len(T), T=sorted(T), M=M, h=h, e=e, gamma=semigrupo(g), S=semigrupo(exacto(T, p, h)))


def arbol(genero):
    """Los semigrupos numéricos hasta ese género. Hijo de S: S sin un generador mínimo mayor que su número de Frobenius; padre: S con su número de
    Frobenius. Cada nodo lleva el índice de su padre y una fila para dibujarlo: las puntas en orden y cada padre en el medio de sus hijos."""
    nodos, puntas = [], [0]

    def poner(S, padre):
        i, frobenius = len(nodos), S['conductor'] - 1
        nodos.append(dict(S, padre=padre))
        filas = []
        if S['genero'] < genero:
            for a in S['minimos']:
                if a > frobenius:
                    huecos = {*S['huecos'], a}
                    filas.append(poner(semigrupo(x for x in range(1, 2 * a + 2) if x not in huecos), i))
        if not filas:
            filas = [puntas[0]]
            puntas[0] += 1
        nodos[i]['fila'] = (filas[0] + filas[-1]) / 2
        return nodos[i]['fila']
    poner(semigrupo([1]), None)
    return nodos


def cubre(p, n):
    """La hipótesis del teorema del semigrupo de momentos: p > (n−1)(n−2), o n ≤ 12."""
    return p > (n - 1) * (n - 2) or n <= 12


def centrados(p, n):
    return comb(p, n) // p


class Censo:
    """Los espectros centrados de n elementos de F_p. F_p se parte en dos mitades y se unen los trozos cuyas sumas se cancelan: el coste es el
    número de espectros, no el de subconjuntos. Cada uno es un solo entero: p bits con los elementos y, encima, un campo por momento."""

    def __init__(self, p):
        self.p, self.ancho = p, (p * (p - 1)).bit_length()
        self.tope = (1 << self.ancho) - 1
        self.voz = [(1 << t) + sum(pow(t, r, p) << (p + self.ancho * (r - 1)) for r in range(1, p - 1)) for t in range(p)]

    def _mitad(self, elementos, n):
        """{(tamaño, suma): [enteros]} de los trozos de como mucho n elementos."""
        p, por = self.p, [[] for _ in range(n + 1)]
        por[0].append((0, 0))
        for t in elementos:
            for k in range(n, 0, -1):
                por[k] += [((s + t) % p, x + self.voz[t]) for s, x in por[k - 1]]
        d = {}
        for k, xs in enumerate(por):
            for s, x in xs:
                d.setdefault((k, s), []).append(x)
        return d

    def todos(self, n):
        a, b = self._mitad(range(self.p // 2), n), self._mitad(range(self.p // 2, self.p), n)
        for (k, s), xs in a.items():
            ys = b.get((n - k, -s % self.p), ())
            for x in xs:
                for y in ys:
                    yield x + y

    def momentos(self, x):
        x >>= self.p
        M = []
        for _ in range(self.p - 2):
            M.append((x & self.tope) % self.p)
            x >>= self.ancho
        return M

    def conjunto(self, x):
        return [t for t in range(self.p) if x >> t & 1]

    def semigrupo(self, x):
        """(h, S_T). Con c(Γ_T) ≤ e + 1 los generadores p-ádicos no añaden nada y S_T = Γ_T; si no, se calcula el exacto."""
        h, e, g = gamma(self.momentos(x), self.p)
        S = semigrupo(g)
        return (h, S) if S['conductor'] <= e + 1 else (h, semigrupo(exacto(self.conjunto(x), self.p, h)))

    def clases(self, n):
        """({(h, huecos): (cuántos, un ejemplo)}, los que tienen M_2·M_3 = 0). Si M_2 y M_3 no son cero, h divide a 2 y a 3 y S_T = ⟨2,3⟩."""
        p, tope = self.p, self.tope
        d2 = p + self.ancho
        d3 = d2 + self.ancho
        raros, normales, uno = [], 0, None
        for x in self.todos(n):
            if (x >> d2 & tope) % p and (x >> d3 & tope) % p:
                normales += 1
                uno = uno or x
            else:
                raros.append(x)
        r = {(1, (1,)): [normales, uno]} if normales else {}
        for x in raros:
            h, S = self.semigrupo(x)
            r.setdefault((h, S['huecos']), [0, x])[0] += 1
        return {k: (v[0], self.conjunto(v[1])) for k, v in r.items()}, raros

# encaje: cuentas de los laboratorios de su7-certified-gap; corren en el navegador (Pyodide), donde ni excovery ni los programas de part_viii se
# pueden importar. Miré inverse_design.py, rung_census.py y what_the_observables_miss.py (dan los recibos con que se coteja en pruebas/),
# lab-comun (nada de SU(7)) y excovery.recibos, ghu_matched_response y ghu_lab_certificate (certifican otras cosas: ninguno enumera contenidos).
"""El retículo de contenidos de SU(7) de la Parte VIII y sus dos identidades sin logaritmos. Solo números: ni textos, ni colores, ni medidas.

    celda     todos los contenidos de una celda (A₄, 8D) y la recursión en 8D        ventana   una caja de observables, llevada a un intervalo de G
    hueco     los valores alcanzados en los peldaños 8D = 1, 3, 5, 7                  fibra     dos contenidos: invariantes y potencial a un lazo"""
from fractions import Fraction
from functools import lru_cache
from itertools import combinations
from math import cos, factorial, log, pi, sin, sqrt

NOMBRES = ('7(+,+)', '7(+,−)', '28(+,+)', '28(+,−)', '48(+,+)', '48(+,−)', '84(+,+)', '84(+,−)')
A4 = (0, 1, 17, 4, 18, 8, 68, 109)
K8 = (-6, 8, 16, 2, 0, 28, 10, 80)                          # 8D
U2 = (2, 0, 40, 34, 48, 36, 346, 168)                       # 2U
V1 = (0, 0, 0, 0, 0, 0, 0, 81)
W2 = (2, -2, 6, -6, 12, -12, 18, -18)                       # 2W
A40, K80, U20, V10, W20 = -18, -27, -39, 0, -3              # el sector gauge solo
MW, G4 = 80.4, 0.63                                         # GeV; acoplo en cuatro dimensiones
ZETA3, ZETA5 = 1.2020569031595942854, 1.0369277551433699263
KA = sqrt(3) / (2 * pi ** 3) * MW * G4
LN2, LN3 = log(2), log(3)
ORDEN = sorted(range(1, 8), key=lambda j: -A4[j])           # los siete generadores acotados, el más pesado primero


def mu_de(mh):
    return (mh / (KA * pi ** 2)) ** 2


def mh_de(mu):
    return KA * pi ** 2 * sqrt(mu)


def escala(x):
    """1/R₅ en GeV desde x; la misma función pasa de 1/R₅ a x."""
    return 2 * pi * MW / x


def legal(t, k):
    return (k - 2 * t - 3) % 6 == 0


def g_de(t, u2, v):
    return 25 / 12 * t - u2 / 2 * LN2 - v * LN3


def invariantes(n):
    """(A₄, 8D, 2U, V, 2W) de un contenido, enteros."""
    return tuple(b + sum(c * m for c, m in zip(v, n)) for b, v in ((A40, A4), (K80, K8), (U20, U2), (V10, V1), (W20, W2)))


# ---------------------------------------------------------------- 1. una celda
@lru_cache(maxsize=4)
def acotados(T):
    """Todos los contenidos de los siete generadores con A₄ ≥ 1 que suman T, con el 8D que aportan: [(s, n)]."""
    if T < 0:
        return []
    hecho, n = [], [0] * 8

    def baja(i, resto, s):
        j = ORDEN[i]
        if i == 6:                                           # el último es 7(+,−), con A₄ = 1: lo que quede
            n[j] = resto
            hecho.append((s + resto * K8[j], tuple(n)))
            n[j] = 0
            return
        for m in range(resto // A4[j] + 1):
            n[j] = m
            baja(i + 1, resto - m * A4[j], s + m * K8[j])
        n[j] = 0
    baja(0, T, 0)
    return hecho


def contenidos(t, k):
    """Los contenidos de la celda (A₄, 8D) = (t, k), del menor número de multipletes al mayor. La multiplicidad de 7(+,+) la fija 8D."""
    Q = k - K80
    if not legal(t, k):
        return []
    return sorted((((s - Q) // 6, *n[1:]) for s, n in acotados(t - A40) if s >= Q), key=lambda n: (sum(n), n))


def tabla_conteo(T):
    """{s: cuántos contenidos de los siete generadores llegan a (T, s)}. Programa dinámico: no construye ninguno."""
    filas = [{0: 1}] + [{} for _ in range(T)]
    for j in range(1, 8):
        for a in range(A4[j], T + 1):
            for s, c in filas[a - A4[j]].items():
                filas[a][s + K8[j]] = filas[a].get(s + K8[j], 0) + c
    return filas[T]


def celda(t, k, izquierda=6, columnas=22):
    """La celda y sus vecinas en 8D. N por enumeración y por programa dinámico; P, los que no llevan ningún 7(+,+)."""
    T, Q = t - A40, k - K80
    hechos, dp = contenidos(t, k), tabla_conteo(T)
    siete = sorted(s for s, _ in acotados(T))
    vecinas, listas = [], []
    for kk in range(k - 6 * izquierda, k + 6 * (columnas - izquierda), 6):
        q = kk - K80
        vecinas.append(dict(k=kk, N=sum(c for s, c in dp.items() if s >= q), P=dp.get(q, 0)))
        listas.append(dict(k=kk, N=sum(s >= q for s in siete), P=siete.count(q)))
    aqui = next(f for f in vecinas if f['k'] == k)
    return dict(t=t, k=k, T=T, Q=Q, contenidos=hechos, N=len(hechos), N_dp=aqui['N'], P=sum(n[0] == 0 for n in hechos), N_mas=len(contenidos(t, k + 6)),
                vecinas=vecinas, recursion=all(a['N'] - a['P'] == b['N'] for a, b in zip(listas, listas[1:])),
                dos_cuentas=vecinas == listas and aqui['N'] == len(hechos), correctos=all(invariantes(n)[:2] == (t, k) for n in hechos),
                dentro=Q <= 8 * T, total=len(siete), clases=len({invariantes(n) for n in hechos}))


# ---------------------------------------------------------------- 2. las dos identidades y la ventana de G
def mu_en(t, k, x):
    return ZETA3 * k / (4 * x * x) - t / 6


def g_en(t, k, x):
    return t * (log(x) + .75) + 3 * mu_en(t, k, x)


def x_en(t, k, mu):
    """x con μ(x) = mu, de la identidad (II)."""
    d = 6 * mu + t
    return sqrt(1.5 * ZETA3 * k / d) if d > 0 else None


def observables(t, k, g):
    """El par (1/R₅, m_h) de un contenido, por bisección en (I): G decrece con x mientras μ > 0. None si no hay mínimo con 0 < α < 1."""
    if k <= 0:
        return None
    alto = pi if t <= 0 else min(pi, sqrt(1.5 * ZETA3 * k / t))
    bajo, alto = alto * 1e-6, alto * (1 - 1e-12)
    if not g_en(t, k, alto) < g < g_en(t, k, bajo):
        return None
    for _ in range(80):
        x = (bajo + alto) / 2
        bajo, alto = (x, alto) if g_en(t, k, x) > g else (bajo, x)
    return dict(x=x, R=escala(x), mh=mh_de(mu_en(t, k, x)))


def ventana_g(t, k, R, mh):
    """El intervalo de x de la caja en esta celda y el de G que le corresponde; None si la caja no corta la curva."""
    a, b = x_en(t, k, mu_de(mh[1])), x_en(t, k, mu_de(mh[0]))
    if a is None or b is None:
        return None
    a, b = max(a, escala(R[1])), min(b, escala(R[0]))
    return None if a > b else dict(x=(a, b), g=(g_en(t, k, b), g_en(t, k, a)))


# ---------- la relajación real: cotas de G con multiplicadores racionales ----------
_D = 10 ** 30                                               # encierros racionales de ln 2 y ln 3: el número y el siguiente
L2 = (Fraction(693147180559945309417232121458, _D), Fraction(693147180559945309417232121459, _D))
L3 = (Fraction(1098612288668109691395245236922, _D), Fraction(1098612288668109691395245236923, _D))


def _cota(t, u2, v, arriba):
    lado = 0 if arriba else 1                                # 2U y V van restando; en el sector gauge 2U < 0
    return Fraction(25, 12) * t - Fraction(u2, 2) * L2[lado if u2 >= 0 else 1 - lado] - v * L3[lado]


@lru_cache(maxsize=2)
def vertices(arriba):
    """Los (λ, ν) con λA₄ + ν8D ≥ g en los ocho generadores (arriba) o ≤ (abajo), con igualdad en dos de ellos."""
    g, sale = [_cota(A4[j], U2[j], V1[j], arriba) for j in range(8)], []
    for i, j in combinations(range(8), 2):
        det = A4[i] * K8[j] - A4[j] * K8[i]
        if det:
            la, nu = (g[i] * K8[j] - g[j] * K8[i]) / det, (A4[i] * g[j] - A4[j] * g[i]) / det
            if (la, nu) not in sale and all((la * A4[m] + nu * K8[m] - g[m]) * (1 if arriba else -1) >= 0 for m in range(8)):
                sale.append((la, nu))
    return sale


def relajacion(t, k):
    """(mínimo, máximo) de G con multiplicidades reales ≥ 0, acotados en racionales; None fuera del cono."""
    T, Q = t - A40, k - K80
    if T < 0 or Q > 8 * T:
        return None
    return (_cota(A40, U20, V10, False) + max(la * T + nu * Q for la, nu in vertices(False)),
            _cota(A40, U20, V10, True) + min(la * T + nu * Q for la, nu in vertices(True)))


def ventana(t, k, R, mh, muestras=90):
    """La caja en la celda (t, k): el intervalo de G, los contenidos que caen dentro y, si no cae ninguno, por qué."""
    v, rel, hechos = ventana_g(t, k, R, mh), relajacion(t, k), contenidos(t, k)
    puntos = {}
    for n in hechos:
        i = invariantes(n)
        puntos.setdefault((i[2], i[3]), []).append((n, i[4]))
    filas = []
    for (u2, w), ns in puntos.items():
        g = g_de(t, u2, w)
        o = observables(t, k, g)
        filas.append(dict(u2=u2, v=w, g=g, cuantos=len(ns), obs=o, menor=ns[0][0], w2=sorted({y for _, y in ns}), por_g=bool(v) and v['g'][0] <= g <= v['g'][1],
                          por_caja=bool(o) and R[0] <= o['R'] <= R[1] and mh[0] <= o['mh'] <= mh[1]))
    filas.sort(key=lambda f: f['g'])
    dentro = [f for f in filas if f['por_g']]
    if dentro:
        razon = 'hay'
    elif rel is None:
        razon = 'cono'
    elif v is None:
        razon = 'corta'
    elif float(rel[1]) < v['g'][0] or float(rel[0]) > v['g'][1]:
        razon = 'dual'
    else:
        razon = 'agotada'
    a, b = escala(1.35 * R[1]), min(pi, escala(.74 * R[0]))
    curva = [(escala(x), mu_en(t, k, x)) for x in (a * (b / a) ** (i / muestras) for i in range(muestras + 1))]
    return dict(t=t, k=k, R=R, mh=mh, N=len(hechos), filas=filas, dentro=dentro, ventana=v, razon=razon, iguales=all(f['por_g'] == f['por_caja'] for f in filas),
                relajacion=rel and tuple(map(float, rel)), encierra=rel is None or all(float(rel[0]) - 1e-9 <= f['g'] <= float(rel[1]) + 1e-9 for f in filas),
                curva=[(r, mh_de(m)) for r, m in curva if m > 0])


# ---------------------------------------------------------------- 3. los peldaños enteros
PELDANOS = (1, 3, 5, 7)


def tope(k, mh, hasta=700):
    """El mayor A₄ legal en que la relajación real llega aún a la ventana del Higgs, y el techo de 1/R₅ que esa relajación deja en el peldaño."""
    ultimo, techo = None, 0.0
    for t in range(1, hasta + 1):
        if not legal(t, k) or k - K80 > 8 * (t - A40):
            continue
        a, b = x_en(t, k, mu_de(mh[1])), x_en(t, k, mu_de(mh[0]))
        menor, g = map(float, relajacion(t, k))
        if g < g_en(t, k, b) or menor > g_en(t, k, a):       # todo contenido real queda fuera de la ventana de G
            continue
        ultimo = t
        if g < g_en(t, k, a):                                # el x más pequeño con G(x) ≤ g
            for _ in range(60):
                x = (a + b) / 2
                a, b = (x, b) if g_en(t, k, x) > g else (a, x)
        techo = max(techo, escala(a))
    return ultimo, techo


def alcanzados(topes, mh):
    """Los puntos (A₄, 2U, V) de cada peldaño con m_h en la ventana, sin construir los contenidos.

    Z = (3·2U + 8D)/8 no cambia al añadir un 7(+,+). Para cada (A₄, Z) se guarda el mayor 8D que suman los siete acotados: el punto existe
    si ese 8D llega a lo que pide el peldaño, y lo que sobra lo quitan los 7(+,+)."""
    import numpy as np
    z = [(3 * u + q) // 8 for u, q in zip(U2, K8)]
    T = max(t - A40 for t in topes.values())
    largo = 4 * T + 8
    base = np.full((T + 1, largo), -10 ** 9)
    base[0, 0] = 0
    for j in range(1, 7):
        for a in range(A4[j], T + 1):
            np.maximum(base[a, z[j]:], base[a - A4[j], :largo - z[j]] + K8[j], out=base[a, z[j]:])
    sale = {}
    for k, ultimo in topes.items():
        Q, sale[k] = k - K80, []
        for t in range(1, ultimo + 1):
            if not legal(t, k):
                continue
            g0, g1 = (g_en(t, k, x_en(t, k, mu_de(m))) for m in mh)
            for v in range((t - A40) // A4[7] + 1):          # cuántos 84(+,−): los únicos con V
                s = base[t - A40 - v * A4[7]] + v * K8[7]
                for q in np.nonzero(s >= Q)[0]:
                    resto = 8 * (int(q) + v * z[7]) - Q      # 8Z = 3(2U + 39) + (8D + 27)
                    if resto % 3:
                        continue
                    u2 = U20 + resto // 3
                    g = g_de(t, u2, v * V1[7])
                    if g0 - 1e-9 <= g <= g1 + 1e-9:
                        sale[k].append(dict(k=k, t=t, u2=u2, v=v * V1[7], g=g, **observables(t, k, g)))
        sale[k] = sorted((f for f in sale[k] if mh[0] <= f['mh'] <= mh[1]), key=lambda f: f['R'])
    return sale


@lru_cache(maxsize=4)
def _peldanos(mh):
    tt = {k: tope(k, mh) for k in PELDANOS}
    return tt, alcanzados({k: v[0] for k, v in tt.items()}, mh)


def hueco(mh, busca):
    """Los valores alcanzados de 1/R₅ en los cuatro primeros peldaños, el tramo vacío entre los dos primeros y dónde cae una escala."""
    tt, puntos = _peldanos(mh)
    filas = []
    for k in PELDANOS:
        R = [f['R'] for f in puntos[k]]
        filas.append(dict(k=k, tope=tt[k][0], techo=tt[k][1], puntos=puntos[k], cuantos=len(R), menor=R[0] if R else None, mayor=R[-1] if R else None,
                          salto=max((b - a for a, b in zip(R, R[1:])), default=0.0)))
    uno, tres, *otros = filas
    vacio = None
    if uno['cuantos'] and tres['cuantos'] and uno['menor'] > tres['mayor']:
        a, b = tres['mayor'], uno['menor']
        vacio = dict(desde=a, hasta=b, ancho=b - a, salto=max(uno['salto'], tres['salto']), cierra=all(f['techo'] < a for f in otros))
    todos = [f for x in puntos.values() for f in x]
    return dict(mh=mh, filas=filas, vacio=vacio, busca=busca, debajo=max((f for f in todos if f['R'] <= busca), key=lambda f: f['R'], default=None),
                encima=min((f for f in todos if f['R'] > busca), key=lambda f: f['R'], default=None),
                en_vacio=bool(vacio) and vacio['desde'] < busca < vacio['hasta'], bajo_techos=all(f['mayor'] <= f['techo'] + 1e-6 for f in filas if f['cuantos']),
                fuera=busca > filas[0]['techo'])


# ---------------------------------------------------------------- 4. dos contenidos y su potencial
SUMANDOS = 600
GAUGE = ((-1.0, 1, 2), (-2.0, 1, 1), (-3.5, -1, 1))         # (m, s, c): m Σ sⁿ cos(cπnα)/n⁵


def _bloques(rep, s):
    return {'7': ((1, -s, 1),), '28': ((1, s, 2), (4, -s, 1), (1, s, 1)), '48': ((1, s, 2), (8, -s, 1), (2, s, 1)),
            '84': ((1, -s, 3), (1, -s, 2), (4, s, 2), (11, -s, 1), (4, s, 1), (1, -s, 1))}[rep]


def terminos(n):
    """Los (m, s, c) del potencial, sumados: a lo más seis."""
    junto = {}
    for m, s, c in GAUGE:
        junto[s, c] = junto.get((s, c), 0) + m
    for nombre, veces in zip(NOMBRES, n):
        for m, s, c in _bloques(nombre.split('(')[0], 1 if nombre.endswith('(+,+)') else -1):
            junto[s, c] = junto.get((s, c), 0) + m * veces
    return [(m, s, c) for (s, c), m in junto.items() if m]


ZETAS = {5: ZETA5, 3: ZETA3, -1: -1 / 12, -3: 1 / 120, -5: -1 / 252, -7: 1 / 240, -9: -1 / 132, -11: 691 / 32760}


def _serie(s, y, orden):
    """Σ sⁿ cos(ny)/n⁵ sin truncar en n, por su desarrollo en y (|y| < 1): el único logaritmo está en y⁴. orden: derivadas en y."""
    total = 0.0
    for k in range(9):
        e, d = 2 * k, 5 - 2 * k
        if e < orden:
            continue
        baja = 1
        for i in range(orden):
            baja *= e - i
        q = (-1) ** k * y ** (e - orden) / factorial(e)
        if d == 1:
            if s < 0:
                total -= LN2 * q * baja
            else:                                            # y⁴/24 (25/12 − ln y) y sus derivadas
                total += q * (baja * (25 / 12 - log(y)) - (0, 1, 7)[orden]) if y else 0
        else:
            total += q * baja * ZETAS[d] * (1 if s > 0 else 2 ** (1 - d) - 1)
    return total


def potencial(ts, a, orden=0):
    """F(α) (orden 0), o su derivada primera o segunda en α. Cerca de 0, por la serie; lejos, con 600 sumandos."""
    if a < .1:
        return sum(m * (c * pi) ** orden * _serie(s, c * pi * a, orden) for m, s, c in ts)
    total = 0.0
    for m, s, c in ts:
        w, suma = c * pi, 0.0
        for n in range(1, SUMANDOS + 1):
            signo = -1 if s < 0 and n % 2 else 1
            suma += signo * (cos(w * n * a) / n ** 5 if orden == 0 else -w * sin(w * n * a) / n ** 4 if orden == 1 else -w * w * cos(w * n * a) / n ** 3)
        total += m * suma
    return total


@lru_cache(maxsize=1)
def _malla(pasos):
    """Σ sⁿ cos(cπnα)/n⁵ para los seis pares (s, c), en α = i/pasos: una tabla de cosenos sirve para todos."""
    co, n5 = [cos(pi * i / pasos) for i in range(2 * pasos)], [1 / n ** 5 for n in range(1, SUMANDOS + 1)]
    return {(s, c): [sum((-q if s < 0 and n % 2 else q) * co[c * n * i % (2 * pasos)] for n, q in enumerate(n5, 1)) for i in range(pasos + 1)]
            for s in (1, -1) for c in (1, 2, 3)}


def _uno(n, pasos):
    inv, ts = invariantes(n), terminos(n)
    t, k, u2, v, w2 = inv
    malla = _malla(pasos)
    F = [sum(m * malla[s, c][i] for m, s, c in ts) for i in range(pasos + 1)]
    F = [f - F[0] for f in F]
    r = dict(n=n, inv=inv, multipletes=sum(n), cerrada=observables(t, k, g_de(t, u2, v)), F=F, salto=F[-1], salto_w=31 / 16 * ZETA5 * w2 / 2, exacta=None, vacio=False)
    a = r['cerrada'] and r['cerrada']['x'] / pi
    if a and a < .6:
        bajo, alto = .7 * a, 1.3 * a
        if potencial(ts, bajo, 1) < 0 < potencial(ts, alto, 1):
            for _ in range(34):
                a = (bajo + alto) / 2
                bajo, alto = (a, alto) if potencial(ts, a, 1) < 0 else (bajo, a)
            x, valor = pi * a, potencial(ts, a) - potencial(ts, 0.0)
            r['exacta'] = dict(alfa=a, R=escala(x), mh=mh_de(max(0.0, potencial(ts, a, 2) / (pi * x) ** 2)), valor=valor)
            r['vacio'] = valor < min(F) + 1e-12
    r['minimo'] = r['exacta']['alfa'] if r['vacio'] else min(range(pasos + 1), key=F.__getitem__) / pasos
    return r, ts


def fibra(uno, dos, pasos=100, cerca=40):
    """Los cinco invariantes, los dos observables y el potencial de dos contenidos."""
    (a, ta), (b, tb) = _uno(uno, pasos), _uno(dos, pasos)
    ref = a['exacta'] or b['exacta']
    borde = min(1.0, 1.9 * ref['alfa']) if ref else .1
    for r, ts in ((a, ta), (b, tb)):
        cero = potencial(ts, 0.0)
        r['cerca'] = [potencial(ts, borde * i / cerca) - cero for i in range(cerca + 1)]
    comunes = [x == y for x, y in zip(a['inv'], b['inv'])]
    p, q = a['cerrada'], b['cerrada']
    return dict(uno=a, dos=b, borde=borde, comunes=comunes, cuatro=all(comunes[:4]), cinco=all(comunes), distintos=uno != dos,
                iguales=bool(p and q) and abs(p['R'] - q['R']) < 1e-6 and abs(p['mh'] - q['mh']) < 1e-9,
                salto_bien=all(abs(r['salto'] - r['salto_w']) < 1e-6 for r in (a, b)))

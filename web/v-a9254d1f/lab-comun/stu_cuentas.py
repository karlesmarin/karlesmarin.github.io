# encaje: cuentas de los laboratorios de «The Staircase of Signs» (Sturm). Miré figures/sturm_fig1_staircase.py (con sympy, un solo ejemplo fijo, y dibuja),
# research/frisos-sturm (cambios de signo en frisos, otra cosa) y excovery.charpoly_psd (alternancia de signos de un charpoly, no la sucesión de Sturm): aquí hace
# falta cualquier polinomio, sin sympy y en el navegador. Aritmética exacta (Fraction).
"""Polinomios como listas de coeficientes de menor a mayor grado, siempre exactos.

    sucesion(p)        p, p', −(p mod p'), …
    V(cadena, x)       cambios de signo en x, sin contar ceros
    raices(p)          intervalos con una raíz cada uno, por la regla de Descartes y bisección: NO usa la sucesión de Sturm
    escalera(p, a, b)  todo lo del Teorema 1; microscopio(…) lo de la Proposición 1; poda(signos) lo de la Observación 1"""
from fractions import Fraction as F
from math import gcd

from labmarco import Aviso


# ---------------------------------------------------------------- polinomios
def limpio(p):
    p = [F(c) for c in p]
    while p and p[-1] == 0:
        p.pop()
    return p


def valor(p, x):
    s = F(0)
    for c in reversed(p):
        s = s * x + c
    return s


def signo(v):
    return (v > 0) - (v < 0)


def derivada(p):
    return [k * c for k, c in enumerate(p)][1:]


def division(p, q):
    r, c = list(p), [F(0)] * max(len(p) - len(q) + 1, 0)
    for k in range(len(p) - len(q), -1, -1):
        c[k] = r[k + len(q) - 1] / q[-1]
        for j, u in enumerate(q):
            r[k + j] -= c[k] * u
    return limpio(c), limpio(r)


def producto(p, q):
    s = [F(0)] * (len(p) + len(q) - 1)
    for i, u in enumerate(p):
        for j, v in enumerate(q):
            s[i + j] += u * v
    return s


def mcd(p, q):
    while q:
        p, q = q, division(p, q)[1]
    return [c / p[-1] for c in p]


def radical(p):
    """La parte libre de cuadrados: las mismas raíces, todas simples."""
    return division(p, mcd(p, derivada(p)))[0] if len(p) > 1 else p


def enteros(p):
    """Un múltiplo positivo con coeficientes enteros y sin factor común: mismos signos y mismas raíces, números más cortos."""
    d = 1
    for c in p:
        d = d * c.denominator // gcd(d, c.denominator)
    n = [int(c * d) for c in p]
    return [F(c, gcd(*n)) for c in n]


def sucesion(p):
    s = [p, derivada(p)]
    while r := division(s[-2], s[-1])[1]:
        s.append([-c for c in r])
    return s


# ---------------------------------------------------------------- signos
def cambios(signos_):
    s = [x for x in signos_ if x]
    return sum(x != y for x, y in zip(s, s[1:]))


def signos(cadena, x):
    return [signo(valor(p, x)) for p in cadena]


def V(cadena, x):
    return cambios(signos(cadena, x))


# ---------------------------------------------------------------- raíces, sin Sturm: Descartes y bisección (Vincent–Collins–Akritas)
def _descartes(p, a, b):
    """Cambios de signo de los coeficientes de (1+x)^n p((a+bx)/(1+x)): cota de las raíces de p en (a, b), exacta si es 0 o 1."""
    n = len(p) - 1
    q, potencia, lineal = [F(0)] * (n + 1), [[F(1)]], [F(1)]
    for _ in range(n):
        potencia.append(producto(potencia[-1], [F(1), F(1)]))
    for k, c in enumerate(p):                                 # c (a+bx)^k (1+x)^(n−k)
        for j, u in enumerate(producto(lineal, potencia[n - k])):
            q[j] += c * u
        lineal = producto(lineal, [a, b])
    return cambios([signo(c) for c in q])


def raices(p):
    """Intervalos (a, b) en orden, con una sola raíz de p dentro y extremos que no son raíces; (r, r) si la raíz salió exacta. p, libre de cuadrados."""
    if len(p) < 2:
        return []
    p, B = enteros(p), F(1)
    while B <= 1 + max(abs(c / p[-1]) for c in p[:-1]):
        B *= 2
    hechas, cola = [], [(-B, B)]
    while cola:
        a, b = cola.pop()
        k = _descartes(p, a, b)
        if k == 0:
            continue
        if k == 1 and valor(p, a) != 0 and valor(p, b) != 0:
            hechas.append((a, b))
            continue
        m = (a + b) / 2
        if valor(p, m) == 0:
            hechas.append((m, m))
        cola += [(a, m), (m, b)]
    return sorted(hechas)


def afina(p, a, b, ancho):
    """El mismo intervalo, más estrecho que `ancho`."""
    sa = signo(valor(p, a))
    while a != b and b - a > ancho:
        m = (a + b) / 2
        s = signo(valor(p, m))
        if s == 0:
            return m, m
        a, b = (m, b) if s == sa else (a, m)
    return a, b


def _misma(g, x, y):
    """¿Es la misma raíz la de los intervalos x e y? g = mcd de sus polinomios; si lo es, está en la intersección y g cambia de signo en ella."""
    a, b = max(x[0], y[0]), min(x[1], y[1])
    return a <= b and len(g) > 1 and (valor(g, a) == 0 if a == b else valor(g, a) * valor(g, b) < 0)


def criticos(cadena, ancho=F(1, 2 ** 26)):
    """(puntos donde se anula algún miembro, en orden; separadores no críticos a los dos lados de cada uno)."""
    radicales = [enteros(radical(q)) for q in cadena[:-1]]    # el último miembro es una constante
    puntos = []                                               # [intervalo, polinomio, miembros que se anulan]
    for k, r in enumerate(radicales):
        comunes, nuevos = {}, []
        for x in (afina(r, a, b, ancho) for a, b in raices(r)):
            for z in puntos:
                j = z[2][0]
                if j not in comunes:
                    comunes[j] = mcd(radicales[j], r)
                if _misma(comunes[j], z[0], x):
                    z[2].append(k)
                    break
            else:
                nuevos.append([x, r, [k]])
        puntos += nuevos
    puntos.sort(key=lambda z: z[0])
    for i in range(len(puntos) - 1):                          # dos vecinos no se tocan
        while puntos[i][0][1] >= puntos[i + 1][0][0]:
            for z in puntos[i:i + 2]:
                z[0] = afina(z[1], *z[0], (z[0][1] - z[0][0]) / 2)
            if puntos[i][0] > puntos[i + 1][0]:
                puntos[i:i + 2] = puntos[i + 1], puntos[i]
    if not puntos:
        return [], [F(0)]
    lados = [puntos[0][0][0] - 1] + [(x[0][1] + y[0][0]) / 2 for x, y in zip(puntos, puntos[1:])] + [puntos[-1][0][1] + 1]
    salida = []
    for i, ((a, b), _, nulos) in enumerate(puntos):
        izq, der = signos(cadena, lados[i]), signos(cadena, lados[i + 1])
        en = [0 if k in nulos else s for k, s in enumerate(izq)]
        salida.append(dict(intervalo=(a, b), x=(a + b) / 2, exacto=a == b, nulos=nulos, antes=izq, en=en, despues=der,
                           V=(cambios(izq), cambios(en), cambios(der))))
    return salida, lados


# ---------------------------------------------------------------- lo que pide cada laboratorio
def leer_polinomio(coeficientes):
    """De mayor a menor grado, como se escribe."""
    p = limpio(reversed(coeficientes))
    if len(p) < 2:
        raise Aviso('err_constante')
    if len(p) > 8:
        raise Aviso('err_grado')
    g = mcd(p, derivada(p))
    if len(g) > 1:
        raise Aviso('err_cuadrado', mcd=escrito(g), cociente=escrito(division(p, g)[0]))
    return p


def _exacto(c, x, en_x):
    """El punto crítico c es x mismo: x cae en su intervalo y ahí se anula uno de sus miembros."""
    return c['intervalo'][0] <= x <= c['intervalo'][1] and any(en_x[k] == 0 for k in c['nulos'])


def escalera(coeficientes, a, b):
    p = leer_polinomio(coeficientes)
    if a >= b:
        raise Aviso('err_orden')
    for x in (a, b):
        if valor(p, x) == 0:
            raise Aviso('err_extremo', x=x)
    cadena = sucesion(p)
    en_a, en_b = signos(cadena, a), signos(cadena, b)
    todos, _ = criticos(cadena)
    dentro = [c for c in todos if a < c['x'] < b and not _exacto(c, a, en_a) and not _exacto(c, b, en_b)]
    tramos, x = [], a                                         # abiertos entre críticos, recortados a [a, b]
    for c in dentro:
        tramos.append(dict(de=x, a=c['x'], signos=c['antes'], V=c['V'][0]))
        x = c['x']
    ultimo = dentro[-1]['despues'] if dentro else signos(cadena, (a + b) / 2)
    tramos.append(dict(de=x, a=b, signos=ultimo, V=cambios(ultimo)))
    suyas = []
    for u, v in raices(p):                                    # el segundo recuento: Descartes y bisección
        while u != v and (u <= a < v or u < b <= v):
            u, v = afina(p, u, v, (v - u) / 2)
        if a <= u <= v <= b:
            suyas.append((u, v))
    return dict(p=p, a=a, b=b, cadena=cadena, criticos=dentro, tramos=tramos, Va=cambios(en_a), Vb=cambios(en_b), en_a=en_a, en_b=en_b,
                raices=len(suyas), escalon=all(c['V'][0] - c['V'][2] == (0 in c['nulos']) for c in dentro))


def microscopio(coeficientes, cual):
    """El punto crítico número `cual` (desde 1): los miembros en él y a los lados, y lo que dicen el Lema 1 y la Proposición 1."""
    p = leer_polinomio(coeficientes)
    cadena = sucesion(p)
    todos, lados = criticos(cadena)
    if not todos:
        raise Aviso('err_sin_criticos')
    if not 1 <= cual <= len(todos):
        raise Aviso('err_cual', hay=len(todos), cual=cual)
    c = todos[cual - 1]
    interiores = [k for k in c['nulos'] if k > 0]
    fijas = [k for k in range(len(cadena)) if k not in interiores]
    podadas = [poda(s, fijas)[-1] for s in (c['antes'], c['despues'])]
    return dict(p=p, cadena=cadena, todos=todos, cual=cual, punto=c, izq=lados[cual - 1], der=lados[cual], interiores=interiores,
                opuestos=all(c['en'][k - 1] * c['en'][k + 1] == -1 for k in interiores), raiz=0 in c['nulos'], baja=c['V'][0] - c['V'][2],
                podadas=[x['lista'] for x in podadas], conserva=[x['V'] for x in podadas] == [c['V'][0], c['V'][2]],
                misma_cola=podadas[0]['lista'][1:] == podadas[1]['lista'][1:])


def borrables(lista):
    """Posiciones que la reducción deja borrar: entre dos signos no nulos y opuestos."""
    return [i for i in range(1, len(lista) - 1) if lista[i - 1][1] * lista[i + 1][1] == -1]


def poda(signos_, fijas=()):
    """Borra, de izquierda a derecha, una entrada cada vez mientras quede alguna. Cada paso: la lista [(posición, signo)], su recuento y la que se va."""
    lista, pasos = list(enumerate(signos_)), []
    while True:
        ahora = [i for i in borrables(lista) if lista[i][0] not in fijas]
        pasos.append(dict(lista=list(lista), V=cambios([s for _, s in lista]), quita=lista[ahora[0]][0] if ahora else None))
        if not ahora:
            return pasos
        lista.pop(ahora[0])


def podar(signos_):
    pasos = poda(signos_)
    return dict(pasos=pasos, V=pasos[0]['V'], conserva=all(x['V'] == pasos[0]['V'] for x in pasos))


def escrito(p, letra='x'):
    """x³ − (1/2)x + 1 como texto."""
    alto, partes = str.maketrans('0123456789', '⁰¹²³⁴⁵⁶⁷⁸⁹'), []
    for k in range(len(p) - 1, -1, -1):
        c = p[k]
        if c == 0:
            continue
        m = abs(c)
        n = '' if m == 1 and k else str(m) if m.denominator == 1 or not k else f'({m})'
        partes.append((' − ' if c < 0 else ' + ') + n + ('' if k == 0 else letra if k == 1 else letra + str(k).translate(alto)))
    s = ''.join(partes) or ' + 0'
    return ('−' if s.startswith(' −') else '') + s[3:]

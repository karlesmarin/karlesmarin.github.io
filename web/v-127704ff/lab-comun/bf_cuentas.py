# encaje: cuentas de los laboratorios de «Counting with the Derivative Tower» (Budan–Fourier). La aritmética exacta de polinomios (división, mcd, raíces por
# Descartes y bisección, puntos críticos de una lista de polinomios) es la de stu_cuentas.py del lab de Sturm: se importa, no se copia. Miré también
# figures/budan_fig1_tower.py y budan_fig2_critical.py (sympy, ejemplos fijos, dibujan) y excovery.bernstein_caja (certificados sobre cajas, no corre en el
# navegador ni cuenta signos de derivadas). Aquí: la torre de derivadas, Rseq/Lseq y la multiplicidad sin la torre.
"""Polinomios como listas de coeficientes de menor a mayor grado, exactos (Fraction).

    torre(p)             p, p', p'', …, p^(grado)
    criticos(t)          puntos donde se anula algún miembro, con los signos a los lados, la bajada de V y la multiplicidad como raíz de p
    rseq(s), lseq(s)     las dos operaciones sobre listas de signos de la Sección 4
    cuenta(p, a, b)      todo lo del Teorema 1 en (a, b];  anatomia(p, cual)  un punto crítico (Sección 3 y Observación 1)"""
import random
from fractions import Fraction

import stu_cuentas as pol
from labmarco import Aviso

GRADO = 6
FACTORES = ([1, 1], [-1, 1], [0, 1], [2, 1], [-2, 1], [1, 2], [-1, 2], [1, 0, 1], [2, 0, 1], [1, 1, 1], [2, -2, 1])     # de menor a mayor grado


def racional(nombre, texto):
    """Lector de una entrada: un entero o una fracción."""
    try:
        v = Fraction(''.join(str(texto).split()).replace('−', '-'))
    except (ValueError, ZeroDivisionError):
        raise Aviso('err_racional', nombre=nombre, valor=str(texto))
    if abs(v) > 200 or v.denominator > 1000:
        raise Aviso('err_racional_grande', nombre=nombre)
    return v


def al_azar():
    """Un polinomio para «al azar»: producto de factores lineales (alguno repetido, para que haya raíces múltiples) y cuadráticos sin raíces reales."""
    while True:
        p = [Fraction(1)]
        for _ in range(random.randint(2, 4)):
            f = random.choice(FACTORES)
            for _ in range(random.choice((1, 1, 2))):
                p = pol.producto(p, [Fraction(c) for c in f])
        if len(p) <= GRADO + 1 and max(map(abs, p)) <= 99:
            return p


def escribir(p):
    """Los coeficientes como los escribe el lector: de mayor a menor grado."""
    return ', '.join(str(c) for c in reversed(p))


def leer(coeficientes):
    """De mayor a menor grado, como se escribe."""
    p = pol.limpio(reversed(coeficientes))
    if len(p) < 2:
        raise Aviso('err_constante')
    if len(p) > GRADO + 1:
        raise Aviso('err_grado', maximo=GRADO)
    return p


def torre(p):
    t = [p]
    while len(t[-1]) > 1:
        t.append(pol.derivada(t[-1]))
    return t


# ---------------------------------------------------------------- las dos operaciones sobre listas de signos
def rseq(s):
    """Cada 0, sustituido por el siguiente signo no nulo: la lista justo a la derecha del punto."""
    r = list(s)
    for k in range(len(r) - 2, -1, -1):
        if r[k] == 0:
            r[k] = r[k + 1]
    return r


def lseq(s):
    """Cada 0, sustituido por el opuesto de la entrada que le sigue (ya sustituida): la lista justo a la izquierda."""
    r = list(s)
    for k in range(len(r) - 2, -1, -1):
        if r[k] == 0:
            r[k] = -r[k + 1]
    return r


def racha(s):
    """Cuántos ceros seguidos hay al principio."""
    n = 0
    while n < len(s) and s[n] == 0:
        n += 1
    return n


def bloques(s):
    """Las rachas de ceros: (primera posición, última)."""
    hechos, k = [], 0
    while k < len(s):
        if s[k] == 0:
            j = k
            while j + 1 < len(s) and s[j + 1] == 0:
                j += 1
            hechos.append((k, j))
            k = j
        k += 1
    return hechos


# ---------------------------------------------------------------- puntos críticos de la torre
def _factores(p):
    """p, mcd(p, p'), mcd de ese con su derivada, …: una raíz de multiplicidad m lo es de los m primeros. No usa signos de la torre."""
    g = [p]
    while len(g[-1]) > 1:
        h = pol.mcd(g[-1], pol.derivada(g[-1]))
        if len(h) == 1:
            break
        g.append(h)
    return [pol.enteros(pol.radical(q)) for q in g]


def _anula(q, c):
    """¿Se anula q (libre de cuadrados) en el punto crítico c? Su mcd con el polinomio de c tiene entonces una raíz en el intervalo de c."""
    g = pol.mcd(q, c['r'])
    a, b = c['intervalo']
    return len(g) > 1 and (pol.valor(g, a) == 0 if a == b else pol.valor(g, a) * pol.valor(g, b) < 0)


def criticos(t):
    """Los de stu_cuentas.criticos, y además: el polinomio que aísla cada uno, su multiplicidad en p, la bajada de V y lo que sobra."""
    todos, lados = pol.criticos(t)
    radicales, factores = {}, _factores(t[0])
    for c in todos:
        k = c['nulos'][0]
        if k not in radicales:
            radicales[k] = pol.enteros(pol.radical(t[k]))
        c['r'] = radicales[k]
        c['m'] = sum(_anula(q, c) for q in factores)
        c['baja'] = c['V'][0] - c['V'][2]
        c['sobra'] = c['baja'] - c['m']
    return todos, lados


def compara(c, x):
    """El signo de c − x, exacto, para un punto crítico c y un racional x."""
    a, b = c['intervalo']
    if a == b:
        return pol.signo(a - x)
    if x <= a:
        return 1
    if x >= b:
        return -1
    s = pol.signo(pol.valor(c['r'], x))                       # a < x < b, y c es la única raíz de r en (a, b)
    if s == 0:
        return 0
    return -1 if s == pol.signo(pol.valor(c['r'], a)) else 1


# ---------------------------------------------------------------- lo que pide cada laboratorio
def cuenta(coeficientes, a, b):
    """El Teorema 1 en (a, b]: la bajada de V, las raíces con multiplicidad contadas sin la torre, la cota, la paridad y la ley local."""
    p = leer(coeficientes)
    if a >= b:
        raise Aviso('err_orden')
    for x in (a, b):
        if pol.valor(p, x) == 0:
            raise Aviso('err_extremo', x=x)
    t = torre(p)
    todos, _ = criticos(t)
    dentro = [c for c in todos if compara(c, a) > 0 and compara(c, b) <= 0]
    en_a, en_b = pol.signos(t, a), pol.signos(t, b)
    Va, Vb = pol.cambios(en_a), pol.cambios(en_b)
    raices = sum(c['m'] for c in dentro)
    return dict(p=p, a=a, b=b, torre=t, todos=todos, dentro=dentro, en_a=en_a, en_b=en_b, Va=Va, Vb=Vb, raices=raices, sobra=Va - Vb - raices,
                cota=raices <= Va - Vb, par=(Va - Vb - raices) % 2 == 0,
                local=all(c['sobra'] >= 0 and c['sobra'] % 2 == 0 for c in dentro) and sum(c['baja'] for c in dentro) == Va - Vb,
                coeficientes=pol.cambios([pol.signo(x) for x in p]) if a == 0 else None)


def anatomia(coeficientes, cual):
    """El punto crítico número `cual` (desde 1): la lista en c, Rseq y Lseq frente a los signos evaluados a los lados, y la cuenta V(c⁻) = V(c⁺) + m + 2e."""
    p = leer(coeficientes)
    t = torre(p)
    todos, lados = criticos(t)
    if not 1 <= cual <= len(todos):
        raise Aviso('err_cual', hay=len(todos), cual=cual)
    c = todos[cual - 1]
    en, R, L = c['en'], rseq(c['en']), lseq(c['en'])
    m, n = racha(en), len(t) - 1
    resto = pol.cambios(L) - pol.cambios(en) - m
    rotos = [k for k in c['nulos'] if 1 <= k < n and en[k - 1] * en[k + 1] != -1]
    return dict(p=p, torre=t, todos=todos, lados=lados, cual=cual, punto=c, R=R, L=L, m=m, resto=resto, bloques=bloques(en),
                derecha=R == c['despues'], izquierda=L == c['antes'], colapsa=pol.cambios(R) == pol.cambios(en) == c['V'][2],
                alterna=resto >= 0 and resto % 2 == 0 and pol.cambios(L) == c['V'][0], multiplicidad=c['m'], coincide=m == c['m'],
                rotos=rotos, multiple=c['m'] >= 2, falla_multiple=c['m'] >= 2 and 1 in rotos)

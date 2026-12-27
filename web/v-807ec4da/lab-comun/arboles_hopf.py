# encaje: árboles planares con raíz y su álgebra de Hopf (cortes, antípoda, convolución), comunes a los laboratorios de connes-kreimer-foissy y
# eulerian-idempotent. Miré grafos_caminos, dyck_celdas y mt_cuentas (grafos, caminos de Dyck, árboles generadores: ninguno corta un árbol en corona y
# tronco) y el catálogo de Excovery (motor extremal de grafos y métricas en árboles estrella, otros problemas): faltaba entero. Cálculo exacto.
"""A planar rooted tree is the tuple of its subtrees, () being the single node; a forest is a tuple of trees, () being the empty forest 1.
An element of the algebra is a dict {forest: coefficient} without zeros.

    leer, escribir, nombre, suma_texto     text of forests and of elements
    cortes, cortes_marcados                the coproduct as a list of pairs (crown, trunk), by the grafting recursion
    antipoda, antipoda_espejo              the two recursions, S and its mirror
    foissy                                 every set of edges, not only admissible cuts, with its sign and its forest
    convolucion, potencia_j, adams, euler  convolution, J^k, the Adams operators and the first Eulerian idempotent
    clase, proyecta                        the quotient by ab − ba: forests up to the order of their trees"""
import re
from fractions import Fraction
from functools import lru_cache
from itertools import combinations

from labmarco import Aviso

SUB = str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')
PIEZA = re.compile(r'[lLℓ]\s*([0-9₀-₉])|([()•oO.])|[\s,]+|(.)')
PUNTO = ()


# ---------------------------------------------------------------- texto
def escalera(n):
    t = PUNTO
    for _ in range(n - 1):
        t = (t,)
    return t


def leer(nombre, texto):
    """«() (()())», «• l2» o «l3»: cada paréntesis es un nudo con sus hijos dentro; • un nudo; l3 la escalera de tres nudos."""
    pila = [[]]
    for m in PIEZA.finditer(str(texto)):
        if m[3]:
            raise Aviso('err_signo', nombre=nombre, valor=m[3])
        if m[1]:
            n = '0123456789₀₁₂₃₄₅₆₇₈₉'.index(m[1]) % 10
            if not n:
                raise Aviso('err_signo', nombre=nombre, valor=m[0])
            pila[-1].append(escalera(n))
        elif m[2] == '(':
            pila.append([])
        elif m[2] == ')':
            if len(pila) == 1:
                raise Aviso('err_parentesis', nombre=nombre)
            t = tuple(pila.pop())
            pila[-1].append(t)
        elif m[2]:
            pila[-1].append(PUNTO)
    if len(pila) > 1:
        raise Aviso('err_parentesis', nombre=nombre)
    if not pila[0]:
        raise Aviso('err_vacio', nombre=nombre)
    return tuple(pila[0])


def escribir(F):
    return ' '.join('(' + escribir(t).replace(' ', '') + ')' for t in F)


def nombre(F):
    """• el nudo, ℓₙ la escalera de n nudos, B₊[…] lo demás, 1 el bosque vacío."""
    if not F:
        return '1'
    s = ''
    for t in F:
        n, u = 1, t
        while len(u) == 1:
            n, u = n + 1, u[0]
        s += ('•' if n == 1 else 'ℓ' + str(n).translate(SUB)) if u == () else f'B₊[{nombre(t)}]'
    return s


def coeficiente(c, solo=False):
    """El valor absoluto, y nada si es 1 (salvo que vaya solo)."""
    c = abs(c)
    return '' if c == 1 and not solo else str(c)


def suma_texto(x, escribe=nombre):
    if not x:
        return '0'
    trozos = []
    for F in sorted(x, key=orden):
        c = x[F]
        trozos.append(('− ' if c < 0 else '+ ') + (coeficiente(c, True) if not F else coeficiente(c) + (' ' if abs(c) != 1 else '') + escribe(F)))
    s = ' '.join(trozos)
    return s[2:] if s[0] == '+' else '−' + s[2:]


# ---------------------------------------------------------------- bosques
@lru_cache(None)
def nudos(F):
    return sum(1 + nudos(t) for t in F)


def orden(F):
    """Para enseñarlos: primero los bosques de menos árboles."""
    return len(F), [-nudos(t) for t in F], F


@lru_cache(None)
def clase(F):
    """El bosque salvo el orden de sus árboles; dentro de cada árbol, el orden de los hijos no cambia."""
    return tuple(sorted(F, key=lambda t: (nudos(t), t)))


def ordenaciones(F):
    """Los bosques planares distintos con los mismos árboles."""
    if not F:
        return [()]
    return [(t, *resto) for t in sorted(set(F), key=lambda t: (nudos(t), t)) for resto in ordenaciones(tuple(_sin(F, t)))]


def _sin(F, t):
    F = list(F)
    F.remove(t)
    return F


def marcar(F):
    """Cada nudo, con su número en preorden: (número, hijos)."""
    n = -1

    def uno(t):
        nonlocal n
        n += 1
        return n, tuple(uno(u) for u in t)
    return tuple(uno(t) for t in F)


def pelar(F):
    return tuple(pelar(t[1]) for t in F)


def numeros(F):
    return [x for t in F for x in (t[0], *numeros(t[1]))]


# ---------------------------------------------------------------- cortes
def _cortes(F, hijos, injerta):
    """Δ(B₊F) = B₊F ⊗ 1 + (id ⊗ B₊)ΔF, y el producto de los cortes para un bosque."""
    total = [((), ())]
    for t in F:
        de_t = [((t,), ())] + [(p, (injerta(t, r),)) for p, r in _cortes(hijos(t), hijos, injerta)]
        total = [(p + q, r + s) for p, r in total for q, s in de_t]
    return total


@lru_cache(None)
def cortes(F):
    return tuple(_cortes(F, lambda t: t, lambda t, r: r))


def cortes_marcados(F):
    return _cortes(F, lambda t: t[1], lambda t, r: (t[0], r))


def foissy(F):
    """Todos los conjuntos C de aristas de F (cada arista, por el número de su nudo de arriba), con su signo y el bosque de los trozos: el trozo de la raíz
    va el último y lo que cuelga por encima de los cortes se trata igual, de derecha a izquierda. Devuelve [(C, signo, bosque)]."""
    M = marcar(F)
    raices = {t[0] for t in M}
    aristas = [x for x in numeros(M) if x not in raices]

    def trozo(t, C):
        """(el trozo que contiene la raíz de t, los subárboles que se han soltado de él, de izquierda a derecha)"""
        dentro, sueltos = [], []
        for u in t[1]:
            if u[0] in C:
                sueltos.append(u)
            else:
                r, s = trozo(u, C)
                dentro.append(r)
                sueltos += s
        return tuple(dentro), sueltos

    def palabra(G, C):
        w = ()
        for t in reversed(G):
            r, sueltos = trozo(t, C)
            w += palabra(sueltos, C) + (r,)
        return w
    return [(frozenset(C), (-1) ** (len(F) + k), palabra(M, frozenset(C))) for k in range(len(aristas) + 1) for C in combinations(aristas, k)]


# ---------------------------------------------------------------- elementos
def suma(*partes):
    """Σ c·x, de parejas (c, x), sin ceros."""
    s = {}
    for c, x in partes:
        for F, a in x.items():
            s[F] = s.get(F, 0) + c * a
    return {F: a for F, a in s.items() if a}


def producto(x, y):
    s = {}
    for F, a in x.items():
        for G, b in y.items():
            s[F + G] = s.get(F + G, 0) + a * b
    return {F: a for F, a in s.items() if a}


def aplica(op, x):
    return suma(*((c, op(F)) for F, c in x.items()))


def proyecta(x):
    """La imagen en el cociente por ab − ba."""
    s = {}
    for F, a in x.items():
        s[clase(F)] = s.get(clase(F), 0) + a
    return {F: a for F, a in s.items() if a}


def identidad(F):
    return {F: 1}


def unidad(F):
    """u∘ε: 1 en el bosque vacío y 0 en los demás."""
    return {} if F else {(): 1}


def convolucion(f, g):
    return lambda F: suma(*((1, producto(f(p), g(r))) for p, r in cortes(F)))


# ---------------------------------------------------------------- antípoda, operadores de Adams, idempotente
@lru_cache(None)
def antipoda(F):
    """S(1) = 1 y S(f) = −Σ S(p)·r sobre los cortes con r no vacío."""
    return {(): 1} if not F else suma(*((-1, producto(antipoda(p), {r: 1})) for p, r in cortes(F) if r))


@lru_cache(None)
def antipoda_espejo(F):
    """S′(f) = −Σ p·S′(r) sobre los cortes con p no vacío."""
    return {(): 1} if not F else suma(*((-1, producto({p: 1}, antipoda_espejo(r))) for p, r in cortes(F) if p))


@lru_cache(None)
def potencia_j(k, F):
    """La potencia de convolución k-ésima de J = id − u∘ε."""
    return unidad(F) if k == 0 else suma(*((1, producto({p: 1}, potencia_j(k - 1, r))) for p, r in cortes(F) if p))


@lru_cache(None)
def adams(n, F):
    """Ψₙ = id⋆…⋆id, n veces."""
    return unidad(F) if n == 0 else suma(*((1, producto({p: 1}, adams(n - 1, r))) for p, r in cortes(F)))


@lru_cache(None)
def euler(F):
    """e⁽¹⁾ = Σ (−1)ᵏ⁺¹/k · J^⋆k, que en F acaba en k = número de nudos."""
    return suma(*((Fraction((-1) ** (k + 1), k), potencia_j(k, F)) for k in range(1, nudos(F) + 1)))


def primitivo(x, a=lambda F: F):
    """¿Δx = x⊗1 + 1⊗x? Con a = clase, en el cociente."""
    s = {}
    for F, c in x.items():
        for p, r in cortes(F):
            s[a(p), a(r)] = s.get((a(p), a(r)), 0) + c
        s[a(F), ()] = s.get((a(F), ()), 0) - c
        s[(), a(F)] = s.get(((), a(F)), 0) - c
    return not any(s.values())


# ---------------------------------------------------------------- todos y al azar
@lru_cache(None)
def bosques(n):
    """Todos los bosques planares de n nudos (son los números de Catalan)."""
    if n == 0:
        return ((),)
    return tuple((t, *F) for k in range(1, n + 1) for t in bosques(k - 1) for F in bosques(n - k))


def al_azar(azar, menor, mayor, vale=lambda F: True):
    while True:
        F = azar.choice(bosques(azar.randint(menor, mayor)))
        if vale(F):
            return F

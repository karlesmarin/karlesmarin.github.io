# encaje: el anillo que generan los coeficientes de ∏(T − ζ^a), a en un segmento: lo comparten los laboratorios de character-ring-segment y conductor-rho-line.
# La aritmética de polinomios sale de segmento.py, el programa publicado con el primero, sin su línea de órdenes. Miré smatriz_semigrupo (semigrupos), sos_ansatz
# (Gram en Sage) y python-flint (no corre en el navegador): ninguno cierra un orden bajo el producto. Sin forma.
"""Todo con enteros, exacto.

    anillo(signo, exps, M), indice(base)    el anillo como retículo, en base de Hermite, dentro de ℤ[2cos(2π/M)]
    coeficientes(exps, M, p, K)             los del polinomio, en ℤ[ζ_M]/(p, Φ_{q'}^K)
    perfil(exps, M, p, K)                   las capas W_0, W_1, … del anillo en p
    rango(filas, p)                         rango módulo p"""
from functools import lru_cache
from math import gcd, prod


# ---------------------------------------------------------------- aritmética
def factoriza(n):
    f, d = {}, 2
    while d * d <= n:
        while n % d == 0:
            f[d] = f.get(d, 0) + 1
            n //= d
        d += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


def phi(n):
    return n if n == 1 else prod((p - 1) * p ** (a - 1) for p, a in factoriza(n).items())


def valuacion(n, p):
    v = 0
    while n and n % p == 0:
        n, v = n // p, v + 1
    return v


def unidades(m):
    return [u for u in range(1, m) if gcd(u, m) == 1] or [1]


@lru_cache(maxsize=None)
def ciclotomico(n):
    """Φ_n, de menor a mayor grado."""
    a = [-1] + [0] * (n - 1) + [1]
    for d in range(1, n):
        if n % d == 0:
            b, q = ciclotomico(d), []
            for k in range(len(a) - len(b), -1, -1):
                c = a[k + len(b) - 1]
                q.append(c)
                for i, y in enumerate(b):
                    a[i + k] -= c * y
            a = q[::-1]
    return tuple(a)


@lru_cache(maxsize=None)
def minimo_real(m):
    """El polinomio mínimo de y = 2cos(2π/m), de menor a mayor grado, para m ≥ 3: Φ_m(x) = x^d ψ(x + 1/x)."""
    F = list(ciclotomico(m))
    d = (len(F) - 1) // 2
    psi, binomio = [0] * (d + 1), [[1]]                        # x^d · y^k = Σ C(k, i) x^(d + k − 2i): se quita el término de mayor grado, d veces
    for _ in range(d):
        f = binomio[-1]
        binomio.append([a + b for a, b in zip(f + [0], [0] + f)])
    for k in range(d, -1, -1):
        c = psi[k] = F[d + k]
        for i in range(k + 1):
            F[d + k - 2 * i] -= c * binomio[k][i]
    if any(F):
        raise ValueError(f'el polinomio ciclotómico de {m} no es recíproco')
    return tuple(psi)


# ---------------------------------------------------------------- el segmento
def segmento(n, q):
    """(exponentes, M) de g_q en SU(n), como en el artículo: {m, …, −m} módulo q si n = 2m + 1; {n − 1, n − 3, …, 1 − n} módulo 2q si n es par."""
    return ([(n - 1) // 2 - j for j in range(n)], q) if n % 2 else ([n - 1 - 2 * j for j in range(n)], 2 * q)


def en_un_cuerpo(n, q):
    """El mismo segmento para comparar retículos en un solo cuerpo: (signo, exponentes, M). Con q impar y n par, ζ_{2q}^a = −ζ_q^{a(q+1)/2} si a es impar."""
    e, M = segmento(n, q)
    return (-1, [a * (q + 1) // 2 % q for a in e], q) if n % 2 == 0 and q % 2 else (1, e, M)


# ---------------------------------------------------------------- el anillo como retículo de enteros
def _hermite(filas, d, N=0):
    """Forma normal de Hermite (por filas, triangular superior) del retículo que generan. Con N, un entero tal que N·O está dentro, se trabaja módulo N y los
    números no crecen."""
    base = [[0] * i + [N] + [0] * (d - 1 - i) for i in range(d)] if N else [None] * d
    pila = [list(f) for f in filas]
    while pila:
        v = pila.pop()
        for i in range(d):
            if N:
                v = v[:i] + [x % N for x in v[i:]]
            if not v[i]:
                continue
            b = base[i]
            if b is None:
                base[i] = v if v[i] > 0 else [-x for x in v]
                break
            if b[i] == 1:
                k = v[i]
                v = [x - k * y for x, y in zip(v, b)]
                continue
            while v[i]:                                        # Euclides entre el pivote y v
                k = b[i] // v[i]
                b, v = v, [x - k * y for x, y in zip(b, v)]
            b = b if b[i] > 0 else [-x for x in b]
            base[i] = b[:i + 1] + [x % N for x in b[i + 1:]] if N else b
    for i in range(d):                                         # reducir por encima de cada pivote
        if base[i] is None:
            continue
        for j in range(i):
            if base[j] is not None and (k := base[j][i] // base[i][i]):
                base[j] = [x - k * y for x, y in zip(base[j], base[i])]
    return base


def _determinante(filas, d):
    """|det| de d filas independientes (Bareiss, sin fracciones), o 0 si no las hay: con ese N, N·O está en el retículo."""
    P, elegidas, vistas = 2 ** 61 - 1, [], []
    for f in filas:                                            # independientes módulo un primo grande: lo son sobre ℤ
        v = [x % P for x in f]
        for i, w in vistas:
            if v[i]:
                k = v[i]
                v = [(x - k * y) % P for x, y in zip(v, w)]
        i = next((i for i, x in enumerate(v) if x), None)
        if i is not None:
            inv = pow(v[i], -1, P)
            vistas.append((i, [x * inv % P for x in v]))
            elegidas.append(f[:])
            if len(elegidas) == d:
                break
    if len(elegidas) < d:
        return 0
    A, antes = elegidas, 1
    for k in range(d - 1):
        j = next(i for i in range(k, d) if A[i][k])
        A[k], A[j] = A[j], A[k]
        for i in range(k + 1, d):
            A[i] = [0] * (k + 1) + [(A[i][j] * A[k][k] - A[i][k] * A[k][j]) // antes for j in range(k + 1, d)]
        antes = A[k][k]
    return abs(A[-1][-1])


def anillo(signo, exps, M):
    """El anillo que generan los coeficientes de ∏(T − x), x = signo·ζ_M^a con el segmento simétrico, dentro de O = ℤ[2cos(2π/M)]. Devuelve la base de Hermite en
    1, y, y², …, y^{d−1}; con filas None si el rango es menor que d. Exacto."""
    f = minimo_real(M)
    d = len(f) - 1

    def por(a, b):
        r = [0] * (2 * d - 1)
        for i, x in enumerate(a):
            if x:
                for j, y in enumerate(b):
                    r[i + j] += x * y
        for k in range(2 * d - 2, d - 1, -1):
            if c := r[k]:
                for i in range(d):
                    r[k - d + i] -= c * f[i]
        return r[:d]
    uno = [1] + [0] * (d - 1)
    y = [0, 1] + [0] * (d - 2) if d > 1 else [-f[0]]
    eta = [[2 * x for x in uno], y]                            # η_a = ζ^a + ζ^{−a}, por η_{a+1} = y η_a − η_{a−1}
    while len(eta) <= M // 2:
        eta.append([a - b for a, b in zip(por(y, eta[-1]), eta[-2])])
    polinomio, cuenta = [uno], {}
    for a in exps:
        a = min(a % M, -a % M)
        cuenta[a] = cuenta.get(a, 0) + 1
    for a, veces in sorted(cuenta.items()):
        if 2 * a % M == 0:                                     # un valor propio ±1, que es su propio inverso
            r, factor = veces, [[signo * (1 if a else -1)] + [0] * (d - 1), uno]
        else:
            r, factor = veces // 2, [uno, [-signo * x for x in eta[a]], uno]
        for _ in range(r):
            nuevo = [[0] * d for _ in range(len(polinomio) + len(factor) - 1)]
            for i, u in enumerate(polinomio):
                for j, v in enumerate(factor):
                    w = u if v is uno else por(u, v)
                    nuevo[i + j] = [s + t for s, t in zip(nuevo[i + j], w)]
            polinomio = nuevo
    gens = [list(g) for g in {tuple(g) for g in polinomio} if any(g[1:])]
    filas = [uno] + gens
    filas += [por(a, b) for i, a in enumerate(gens) for b in gens[i:]] if len(gens) < 2 * d else []
    base = _hermite(filas, d, _determinante(filas, d))
    while True:
        filas = [b for b in base if b]
        N = indice(base) or 0
        if N == 1:
            return base
        nueva = _hermite(filas + [por(b, g) for b in filas for g in gens], d, N)
        if nueva == base:
            return base
        base = nueva


def indice(base):
    """[O : A], o None si A no tiene rango completo."""
    return prod(b[i] for i, b in enumerate(base)) if all(base) else None


@lru_cache(maxsize=4096)
def anillo_su(n, q):
    return anillo(*en_un_cuerpo(n, q))


# ---------------------------------------------------------------- las capas, sobre F_p (de segmento.py)
def _recorta(a):
    while len(a) > 1 and a[-1] == 0:
        a.pop()
    return a


def _mul(a, b, p):
    r = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b):
                r[i + j] += x * y
    return _recorta([x % p for x in r])


def _resto(a, m, p):
    """El resto de a entre m, mónico."""
    a, g = a[:], len(m) - 1
    for k in range(len(a) - 1, g - 1, -1):
        c = a[k] % p
        if c:
            for i in range(g):
                a[k - g + i] = (a[k - g + i] - c * m[i]) % p
    return _recorta(a[:g] or [0])


def escalona(filas, p):
    M = [f[:] for f in filas]
    r = 0
    for c in range(len(M[0]) if M else 0):
        piv = next((i for i in range(r, len(M)) if M[i][c] % p), None)
        if piv is None:
            continue
        M[r], M[piv] = M[piv], M[r]
        inv = pow(M[r][c], -1, p)
        M[r] = fila = [x * inv % p for x in M[r]]
        for i in range(len(M)):
            if i != r and (f := M[i][c]):
                M[i] = [(x - f * y) % p for x, y in zip(M[i], fila)]
        r += 1
    return M[:r]


def rango(filas, p):
    return len(escalona([[x % p for x in f] for f in filas], p))


HUECO = 24                                                     # bits por coeficiente: grado · (p − 1)² < 2²⁴ mientras φ(M) ≤ 140 y p < 300


def _junta(a):
    """Un polinomio como un solo entero, un coeficiente cada 24 bits: el producto y las combinaciones los hace la aritmética de enteros grandes."""
    return int.from_bytes(b''.join(x.to_bytes(3, 'little') for x in a), 'little')


def _separa(n, k, p):
    b = n.to_bytes(3 * k, 'little')
    return [(b[i] | b[i + 1] << 8 | b[i + 2] << 16) % p for i in range(0, 3 * k, 3)]


def _ancho(a, k):
    return (a + [0] * (k - len(a)))[:k]


def _ambiente(exps, M, p, K):
    """ℤ[ζ_M]/(p, Φ_{q'}^K), con q' la parte de M prima con p: (coeficientes de ∏(T − ζ^a), producto, grado, potencias de Φ_{q'})."""
    r = M // p ** valuacion(M, p)
    ciclo = [c % p for c in ciclotomico(r)]
    potencias = [[1]]
    for _ in range(K):
        potencias.append(_mul(potencias[-1], ciclo, p))
    mod = potencias[-1]
    D = len(mod) - 1
    altos = [_junta(_ancho(_resto([0] * (D + j) + [1], mod, p), D)) for j in range(D)]          # x^{D+j} reducido
    bajo = (1 << HUECO * D) - 1

    def por(a, b):
        c = a * b
        s, alto = c & bajo, _separa(c >> HUECO * D, D, p)
        for x, w in zip(alto, altos):
            if x:
                s += x * w
        return _junta(_separa(s, D, p))
    x = {a: _junta(_ancho([-y % p for y in _resto([0] * a + [1], mod, p)], D)) for a in {a % M for a in exps}}
    pol = [1]
    for a in exps:                                             # de grado en grado: multiplicar por (T − ζ^a)
        q = x[a % M]
        pol = [_junta(_separa(s + t, D, p)) for s, t in zip([por(c, q) for c in pol] + [0], [0] + pol)]
    return pol, por, D, potencias


def coeficientes(exps, M, p, K):
    """[(constante, orden), …]: cada coeficiente de ∏(T − ζ^a) es un entero módulo p hasta el orden del radical que se dice, como mucho K. None si no es constante
    ni en el cuerpo residual."""
    pol, _, D, potencias = _ambiente(exps, M, p, K)
    salida = []
    for c in pol:
        c = _separa(c, D, p)
        r = _resto(c[:], potencias[1], p)
        if any(r[1:]):
            salida.append(None)
            continue
        c[0] = (c[0] - r[0]) % p
        salida.append((r[0], next((k - 1 for k in range(1, K + 1) if any(_resto(c[:], potencias[k], p))), K)))
    return salida


def perfil(exps, M, p, K=None):
    """W_0, W_1, …: las dimensiones de las capas de la imagen del orden en O/(p, rad^K), con K ≤ E = φ(p^v)."""
    E = phi(p ** valuacion(M, p))
    K = E if K is None else min(K, E)
    pol, por, D, potencias = _ambiente(exps, M, p, K)
    gens, tapa = [g for g in set(pol) if g >> HUECO], (1 << HUECO) - 1
    base, cola = {}, [1] + gens

    def nuevo(w):
        """w reducido por la base; si queda algo, entra en ella."""
        for i in sorted(base):
            if c := (w >> HUECO * i & tapa) % p:
                w += (p - c) * base[i]
        a = _separa(w, D, p)
        i = next((i for i, c in enumerate(a) if c), None)
        if i is None:
            return False
        inv = pow(a[i], -1, p)
        base[i] = _junta([c * inv % p for c in a])
        return True
    while cola:                                                # cada vector que entra se multiplica por todos los generadores
        w = cola.pop()
        if nuevo(w):
            cola += [por(w, g) for g in gens]
    dims, filas = [0], [_recorta(_separa(b, D, p)) for b in base.values()]
    for k in range(1, K + 1):
        dims.append(rango([_ancho(_resto(b[:], potencias[k], p), len(potencias[k]) - 1) for b in filas], p))
    return [b - a for a, b in zip(dims, dims[1:])]

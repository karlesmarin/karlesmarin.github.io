# encaje: iteración directa de Ducci para los laboratorios de Ducci I y II, una sola copia. Sale del lab viejo (segunda/blueprint/lab/ducci_lab.py,
# que mezclaba cuentas y dibujo). Miré excovery.dinamica_finita (misma cuenta, pero no corre en el navegador) y ducci_cuentas.py (índices I_n(p)
# de IV y V, solo primos que no dividen a 2n; aquí el módulo es cualquiera).
"""Sucesiones de Ducci en Z_m^n por iteración exacta. D(x)_i = x_i + x_{i+1}, H = giro cíclico, K = parte periódica.

    orbita(v, m)            (transitorio, ciclo)
    relaciones(n, m)        el ciclo del vector básico, que genera K, y {β: primer α ≥ 1 con D^α = H^β en K}
    operadores(ciclo)       los órdenes h de H, w de W = D²H^{-1} y P de D en K
    factores, orden, con_signo

Si una órbita pasa de LIMITE pasos lanza Aviso('err_orbita', limite): el lab que lo use tiene esa clave en sus textos."""
from labmarco import Aviso

LIMITE = 150_000


def ducci(v, m):
    return tuple((a + b) % m for a, b in zip(v, v[1:] + v[:1]))


def giro(v, b):
    b %= len(v)
    return v[b:] + v[:b]


def orbita(v, m):
    vistos, camino = {}, []
    while v not in vistos:
        if len(camino) == LIMITE:
            raise Aviso('err_orbita', limite=LIMITE)
        vistos[v] = len(camino)
        camino.append(v)
        v = ducci(v, m)
    k = vistos[v]
    return camino[:k], camino[k:]


def basico(n):
    return (0,) * (n - 1) + (1,)


def giros_en(ciclo):
    """{β: primer α ≥ 1 con D^α v = H^β v}, v = ciclo[0]."""
    primero = {v: i or len(ciclo) for i, v in enumerate(ciclo)}
    return {b: primero[u] for b in range(len(ciclo[0])) if (u := giro(ciclo[0], b)) in primero}


def relaciones(n, m):
    """La imagen periódica g del vector básico genera K por giros y combinaciones: D^α = H^β en K si y solo si vale en g."""
    cola, ciclo = orbita(basico(n), m)
    return cola, ciclo, giros_en(ciclo)


def potencia_w(ciclo, e):
    """W^e g, con W = D²H^{-1}."""
    return giro(ciclo[2 * e % len(ciclo)], -e)


def operadores(ciclo):
    g, n, P = ciclo[0], len(ciclo[0]), len(ciclo)
    h = next(j for j in range(1, n + 1) if giro(g, j) == g)
    w = next(e for e in range(1, n * P + 1) if potencia_w(ciclo, e) == g)
    return dict(h=h, w=w, P=P)


def factores(m):
    salida, p = {}, 2
    while p * p <= m:
        while m % p == 0:
            salida[p] = salida.get(p, 0) + 1
            m //= p
        p += 1
    if m > 1:
        salida[m] = 1
    return salida


def con_signo(b, n):
    return b if b <= n // 2 else b - n


def orden(base, modulo, signos=False):
    """El orden de base módulo `modulo`; con signos, en el grupo de unidades módulo ±1. Vale 1 si el módulo es 1."""
    if modulo == 1:
        return 1
    x, e = base % modulo, 1
    while x != 1 and not (signos and x == modulo - 1):
        x, e = x * base % modulo, e + 1
    return e

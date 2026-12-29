# encaje: cuentas sobre grafos pequeños comunes a los laboratorios de godsil-moment y walks-remember-cycles. Miré stu_cuentas (polinomios exactos: se
# usa para las raíces), las cuentas de los laboratorios de heilmann-lieb y path-tree-walks (copias propias y más lentas: enumeran camino a camino),
# excovery.charpoly_psd (signos de un polinomio característico, no sus sumas de potencias) y la búsqueda por cintura de Excovery (grafos mínimos, otra cosa).
"""Sin numpy ni sympy. Un grafo es {vértice: conjunto de vecinos}; los vértices son nombres de una o dos letras o cifras, ordenados por (longitud, nombre).
Un polinomio es la lista de sus coeficientes, del término independiente al de mayor grado.

    leer_grafo escrito_grafo grafo_azar     de texto a grafo, de grafo a texto, uno al azar
    aristas vecinos quitar                  la lista de aristas; los vecinos en orden; el grafo con un vértice aislado
    emparejamientos mu                      m_j y el polinomio de emparejamientos
    potencias_companera(p, K)               Σ θᵏ, k = 0..K, como traza de las potencias de la matriz compañera: enteros exactos
    raices_reales(p)                        las raíces de un polinomio con todas reales, repetidas según su multiplicidad
    desde_pila(G, pila, K)                  caminos que siguen la regla de la pila desde `pila` y acaban en la base, por número de pasos
    trazas(G, K) cintura(G)                 tr(Aᵏ); (longitud, número de ciclos más cortos)"""
import random
from fractions import Fraction

from labmarco import Aviso
from stu_cuentas import afina, derivada, division, limpio, mcd, raices

GASTO = 300000                                                 # pilas distintas que se admiten en una cuenta


def orden(x):
    return (len(x), x)


def leer_grafo(texto, vertices, tope_aristas):
    G = {}
    for t in str(texto).replace('–', '-').replace('−', '-').replace(',', ' ').replace(';', ' ').split():
        partes = t.split('-')
        if len(partes) != 2 or not all(x.isalnum() and len(x) <= 2 for x in partes):
            raise Aviso('err_arista', valor=t)
        a, b = partes
        if a == b:
            raise Aviso('err_lazo', valor=t)
        G.setdefault(a, set()).add(b)
        G.setdefault(b, set()).add(a)
    m = sum(map(len, G.values())) // 2
    if not G:
        raise Aviso('err_vacio')
    if len(G) > vertices or m > tope_aristas:
        raise Aviso('err_grande', n=len(G), m=m, vertices=vertices, aristas=tope_aristas)
    return {x: G[x] for x in sorted(G, key=orden)}


def vecinos(G, x):
    return sorted(G[x], key=orden)


def aristas(G):
    return [(a, b) for a in G for b in vecinos(G, a) if orden(a) < orden(b)]


def quitar(G, v):
    """El mismo conjunto de vértices, sin las aristas de v."""
    return {x: set() if x == v else G[x] - {v} for x in G}


def escrito_grafo(G):
    return ' '.join(f'{a}-{b}' for a, b in aristas(G))


def grafo_azar(n, mas, tope=3):
    """Un árbol al azar y hasta `mas` aristas más; ningún vértice pasa de `tope` vecinos."""
    G = {'1': set()}
    for v in map(str, range(2, n + 1)):
        u = random.choice([x for x in G if len(G[x]) < tope])
        G[v] = {u}
        G[u].add(v)
    for _ in range(mas):
        a, b = random.sample(list(G), 2)
        if len(G[a]) < tope and len(G[b]) < tope:
            G[a].add(b)
            G[b].add(a)
    return G


# ---------------------------------------------------------------- el polinomio de emparejamientos y sus raíces
def emparejamientos(G):
    """m_j: conjuntos de j aristas sin vértice común."""
    E, m = aristas(G), [0] * (len(G) // 2 + 1)

    def sigue(i, usados, j):
        m[j] += 1
        for t in range(i, len(E)):
            if E[t][0] not in usados and E[t][1] not in usados:
                sigue(t + 1, usados | set(E[t]), j + 1)
    sigue(0, frozenset(), 0)
    return m


def mu(G):
    p = [0] * (len(G) + 1)
    for j, mj in enumerate(emparejamientos(G)):
        p[len(G) - 2 * j] = (-1) ** j * mj
    return p


def potencias_companera(p, K):
    """p, mónico con coeficientes enteros. La matriz compañera C tiene a p por polinomio característico, de modo que tr(Cᵏ) = Σ θᵏ."""
    n = len(p) - 1
    filas, salida = [[int(i == j) for j in range(n)] for i in range(n)], []
    for _ in range(K + 1):
        salida.append(sum(filas[i][i] for i in range(n)))
        # C lleva e_j a e_(j+1) y e_(n−1) a −Σ p_i e_i; por la derecha: la columna j de Cᵏ·C es la j+1, y la última, la combinación
        filas = [f[1:] + [-sum(a * c for a, c in zip(f, p))] for f in filas]
    return salida


def raices_reales(p):
    """En orden creciente. Cada pasada quita una vez cada raíz distinta; una de multiplicidad m sale en m pasadas."""
    p, salida = limpio(p), []
    while len(p) > 1:
        r = division(p, mcd(p, derivada(p)))[0]
        for a, b in raices(r):
            a, b = afina(r, a, b, Fraction(1, 2 ** 60))
            salida.append(float((a + b) / 2))
        p = division(p, r)[0]
    return sorted(salida)


# ---------------------------------------------------------------- caminos cerrados
def desde_pila(G, pila, K):
    """La pila es un camino simple desde la base. Cada paso apila un vecino que no está en ella o desapila. Salida[k]: maneras de quedar en la base tras k pasos."""
    cuenta, salida, gasto = {tuple(pila): 1}, [], 0
    for k in range(K + 1):
        salida.append(cuenta.get(tuple(pila[:1]), 0))
        nueva = {}
        for s, c in cuenta.items():
            for x in G[s[-1]]:
                if x not in s:
                    q = s + (x,)
                elif len(s) > 1 and s[-2] == x:
                    q = s[:-1]
                else:
                    continue
                if len(q) - 1 <= K - k - 1:                    # si no, ya no da tiempo a volver a la base
                    nueva[q] = nueva.get(q, 0) + c
        cuenta, gasto = nueva, gasto + len(nueva)
        if gasto > GASTO:
            raise Aviso('err_trabajo', tope=GASTO)
    return salida


def por_adyacencia(filas, G, V):
    """El producto de una matriz, dada por filas sobre V, por la matriz de adyacencia."""
    lugar = {x: i for i, x in enumerate(V)}
    return [[sum(f[lugar[y]] for y in G[x]) for x in V] for f in filas]


def trazas(G, K):
    """tr(Aᵏ), k = 0..K: todos los caminos cerrados de longitud k."""
    V = list(G)
    P, salida = [[int(a == b) for b in V] for a in V], []
    for _ in range(K + 1):
        salida.append(sum(P[i][i] for i in range(len(V))))
        P = por_adyacencia(P, G, V)
    return salida


def cintura(G):
    """(longitud del ciclo más corto, cuántos hay), o (None, 0) si no hay ciclos. Cada ciclo se cuenta desde su vértice menor y en los dos sentidos."""
    sitio = {x: i for i, x in enumerate(G)}
    for g in range(3, len(G) + 1):
        total, abiertos = 0, [(v,) for v in G]
        while abiertos:
            s = abiertos.pop()
            if len(s) == g:
                total += s[0] in G[s[-1]]
                continue
            abiertos += [s + (x,) for x in G[s[-1]] if sitio[x] > sitio[s[0]] and x not in s]
        if total:
            return g, total // 2
    return None, 0

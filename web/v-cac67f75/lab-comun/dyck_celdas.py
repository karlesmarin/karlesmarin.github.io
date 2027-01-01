# encaje: aritmética exacta de las palabras de Dyck de los divisores, común a los laboratorios de la serie de Caballero.
# Miré app/lab-comun (labmarco, labrelieve, bsr_ejes: marco y dibujo; ducci12_cuentas: otro problema) y fila_a_c.py del artículo (numpy: no
# corre en el navegador sin paquetes): ninguno sirve en Pyodide. Portado de labjs/nucleo.js de dyck-divisors-rigidity, -profile y -general-a.
"""Todo con enteros. El vector c = (c_−a, …, c_a) es una tupla; c_h está en la posición a + h.

    vectores(a, b)       los vectores realizables, uno por celda         clave(a, b, c)      el multiconjunto Z(c), ordenado
    fibras(a, b, cs)     las celdas agrupadas por palabra                palabra(z)          la palabra, desde Z(c)
    trozos(a, b, P, Q)   la sección θ = P/Q cortada en sus celdas        seccion(...)        la parte ambigua, como par (num, den)"""
from math import gcd, lcm


def recorta(v, b):
    return min(b, max(-b - 1, v))


def clave(a, b, c):
    """Z(c): los valores H_i(j) = Σ_l f(c_{i−l} + j), con f(v) = min(b+1, max(0, v+1)), ordenados."""
    f = [[min(b + 1, max(0, v + j + 1)) for j in range(b + 1)] for v in c]
    return tuple(sorted(x for i in range(a + 1) for x in map(sum, zip(*f[i:i + a + 1]))))


def abscisas(a, b):
    """Los θ = p/q de los vértices (q ≤ 2a, p ≤ 2b), en unidades 1/lcm(1..2a)."""
    m = lcm(*range(1, 2 * a + 1))
    return sorted({p * (m // q) for q in range(1, 2 * a + 1) for p in range(1, 2 * b + 1)}), m


def vectores(a, b):
    """En cada franja vertical entre dos vértices, una recta vertical corta todas las celdas de la franja (prueba de la Proposición 3.5 del II)."""
    T, m = abscisas(a, b)
    cortes, S, vistos = [0, *T], 2 * m, {}
    for t in [x + y for x, y in zip(cortes, T)] + [2 * T[-1] + 2]:                    # θ = t/S, fuera de todo vértice
        c = [recorta(h * t // S, b) for h in range(-a, a + 1)]                          # Λ → 0+
        vistos.setdefault(tuple(c))
        for _, h, r in sorted((r * S - h * t, h, r) for h in range(-a, a + 1) for r in range(-b, b + 1) if r * S > h * t):
            c[a + h] = r
            vistos.setdefault(tuple(c))
    return list(vistos)


def fibras(a, b, cs):
    """{Z: [vectores]} en el orden en que aparecen."""
    d = {}
    for c in cs:
        d.setdefault(clave(a, b, c), []).append(c)
    return d


def palabra(z):
    """El k-ésimo cierre va precedido de tantas aperturas como el k-ésimo menor elemento de Z."""
    s, abiertas = [], 0
    for v in z:
        s.append('(' * (v - abiertas) + ')')
        abiertas = max(abiertas, v)
    return ''.join(s)


def trozos(a, b, P, Q):
    """La sección {P/Q} × (0, b + aP/Q): [(principio, fin, vector)], longitudes en unidades 1/Q."""
    techo, paredes = b * Q + a * P, {}
    for h in range(-a, a + 1):
        for r in range(-b, b + 1):
            if 0 <= (v := r * Q - h * P) < techo:
                paredes.setdefault(v, []).append((h, r))
    c, sale = [recorta((h * P - 1) // Q, b) for h in range(-a, a + 1)], []                # justo debajo de Λ = 0
    alturas = sorted(paredes.keys() | {0})
    for v, w in zip(alturas, [*alturas[1:], techo]):
        for h, r in paredes.get(v, ()):
            c[a + h] = r
        sale.append((v, w, tuple(c)))
    return sale


def seccion(a, b, P, Q, ambigua):
    """La longitud de la sección que está en celdas con la palabra compartida, y la total, en unidades 1/Q."""
    ts = trozos(a, b, P, Q)
    return sum(w - v for v, w, c in ts if ambigua(c)), b * Q + a * P


def coprimos(q, x):
    return sum(gcd(p, q) == 1 for p in range(1, x + 1))

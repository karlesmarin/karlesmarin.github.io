// encaje: motor de cálculo del lab de la criba de Legendre (R0098), en el navegador y en node (control JS↔Python con
//   referencia.py). Enteros exactos: Number mientras quepa (x ≤ 10^6), BigInt para el primorial y 2^k. Miré los labs
//   de Lemmario (lab.js: controles y UI, no motor) y el de HRV (motor propio de polinomios): ninguno criba; motor nuevo.
'use strict';

function isqrt(x) {                      // ⌊√x⌋ exacto (Nat.sqrt)
  if (x < 2) return x;
  let r = Math.floor(Math.sqrt(x));
  while (r * r > x) r--;
  while ((r + 1) * (r + 1) <= x) r++;
  return r;
}

function primosHasta(n) {                // criba de Eratóstenes, primos ≤ n
  if (n < 2) return [];
  const c = new Uint8Array(n + 1), p = [];
  for (let i = 2; i <= n; i++) {
    if (!c[i]) { p.push(i); for (let j = i * i; j <= n; j += i) c[j] = 1; }
  }
  return p;
}

function primorial(z) {                  // z# = ∏ primos ≤ z (BigInt); primorial 0 = primorial 1 = 1
  return primosHasta(z).reduce((a, p) => a * BigInt(p), 1n);
}

// Σ_{d | z#} μ(d)⌊x/d⌋: los divisores de z# son los productos de subconjuntos de primos ≤ z (todos libres de
// cuadrados), μ(d) = (−1)^(nº de primos). Se poda cuando d > x (⌊x/d⌋ = 0 y lo mismo para sus múltiplos).
function sumaMoebius(x, z) {
  const ps = primosHasta(z), terminos = [];
  let suma = 0;
  (function rec(i, d, signo, fac) {
    const q = Math.floor(x / d);
    terminos.push({ d, mu: signo, q, fac: fac.slice() });
    suma += signo * q;
    for (let j = i; j < ps.length; j++) {
      if (d * ps[j] > x) break;           // ps crecientes: los siguientes también se pasan
      fac.push(ps[j]); rec(j + 1, d * ps[j], -signo, fac); fac.pop();
    }
  })(0, 1, 1, []);
  terminos.sort((a, b) => a.d - b.d);
  return { suma, terminos, totalDivisores: 1n << BigInt(ps.length) };
}

function pi(n) { return primosHasta(n).length; }

// La criba hasta un corte c (por defecto c = ⌊√x⌋): para cada n ≤ x, el menor primo ≤ c que lo divide (0 si ninguno).
function cribar(x, c) {
  const ps = primosHasta(c), marca = new Int32Array(x + 1);
  for (const p of ps) for (let m = p; m <= x; m += p) if (!marca[m]) marca[m] = p;
  const sobreviven = [];
  for (let n = 1; n <= x; n++) if (!marca[n]) sobreviven.push(n);
  return { marca, sobreviven, primosCorte: ps };
}

function esPrimo(n) {
  if (n < 2) return false;
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false;
  return true;
}

// Todo lo que enseña la página para un x y un corte (corte = ⌊√x⌋ es el teorema; otro corte = contraste).
function calcular(x, corte) {
  const z = isqrt(x), c = corte === undefined ? z : corte;
  const m = sumaMoebius(x, c), cr = cribar(x, c);
  const piX = pi(x), piZ = pi(z);
  const compuestosSupervivientes = cr.sobreviven.filter(n => n > 1 && !esPrimo(n));
  return {
    x, z, corte: c, primorial: primorial(c), piX, piZ,
    lhs: (piX >= piZ ? piX - piZ : 0) + 1,          // resta truncada de ℕ, como en Lean (aquí nunca trunca)
    suma: m.suma, terminos: m.terminos, totalDivisores: m.totalDivisores,
    sobreviven: cr.sobreviven, marca: cr.marca, primosCorte: cr.primosCorte,
    compuestosSupervivientes,
    primosEntre: cr.sobreviven.filter(n => n > 1 && esPrimo(n)),
  };
}

const Motor = { isqrt, primosHasta, primorial, sumaMoebius, pi, cribar, esPrimo, calcular };
if (typeof module !== 'undefined') module.exports = Motor;
if (typeof window !== 'undefined') window.Motor = Motor;

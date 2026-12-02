(function (raiz) {
  'use strict';
  const B0 = 0n, B1 = 1n;
  function L(lo, c) { return { lo, c }; }
  function lmul(a, b) {
    const c = new Array(a.c.length + b.c.length - 1).fill(B0);
    for (let i = 0; i < a.c.length; i++) if (a.c[i] !== B0) for (let j = 0; j < b.c.length; j++) c[i + j] += a.c[i] * b.c[j];
    return L(a.lo + b.lo, c);
  }
  function ladd(a, b, s) { // a + s*b, s BigInt
    const lo = Math.min(a.lo, b.lo), hi = Math.max(a.lo + a.c.length, b.lo + b.c.length);
    const c = new Array(hi - lo).fill(B0);
    a.c.forEach((v, i) => { c[a.lo + i - lo] += v; });
    b.c.forEach((v, i) => { c[b.lo + i - lo] += s * v; });
    return L(lo, c);
  }
  function lsubs(a, d) { // q -> q^d
    const c = new Array((a.c.length - 1) * d + 1).fill(B0);
    a.c.forEach((v, i) => { c[i * d] = v; });
    return L(a.lo * d, c);
  }
  function lpow(a, e) { let r = L(0, [B1]); for (let i = 0; i < e; i++) r = lmul(r, a); return r; }
  function recortar(a) { let i = 0, j = a.c.length; while (i < j && a.c[i] === B0) i++; while (j > i && a.c[j - 1] === B0) j--; return L(a.lo + i, a.c.slice(i, j)); }
  function particiones(n, max) {
    max = max === undefined ? n : max;
    if (n === 0) return [[]];
    const r = [];
    for (let k = Math.min(n, max); k >= 1; k--) for (const p of particiones(n - k, k)) r.push([k].concat(p));
    return r;
  }
  function conj(l) { const c = []; for (let j = 0; j < (l[0] || 0); j++) c.push(l.filter(p => p > j).length); return c; }
  function ganchos(l) { const c = conj(l), h = []; for (let i = 0; i < l.length; i++) for (let j = 0; j < l[i]; j++) h.push((l[i] - j - 1) + (c[j] - i - 1) + 1); return h; }
  function Hpot(l, g) { // H_l(q)^{2g-2} = q^{-(g-1)<l,l>} prod (1-q^h)^{2g-2}   (2.4.7)
    let r = L(-(g - 1) * conj(l).reduce((s, x) => s + x * x, 0), [B1]);
    for (const h of ganchos(l)) { const f = new Array(h + 1).fill(B0); f[0] = B1; f[h] = -B1; r = lmul(r, lpow(L(0, f), 2 * g - 2)); }
    return r;
  }
  function mobius(n) { let m = 1; for (let p = 2; p * p <= n; p++) if (n % p === 0) { n /= p; if (n % p === 0) return 0; m = -m; } return n > 1 ? -m : m; }
  const cache = {};
  function Etilde(n, g) {
    const k0 = n + ',' + g; if (cache[k0]) return cache[k0];
    const a = [L(0, [B1])];
    for (let k = 1; k <= n; k++) { let s = L(0, [B0]); for (const p of particiones(k)) s = ladd(s, Hpot(p, g), B1); a.push(s); }
    const U = [null];
    for (let k = 1; k <= n; k++) { // U_k = k a_k - sum_{j<k} U_j a_{k-j}  (derivada logaritmica de (3.5.8))
      let u = ladd(L(0, [B0]), a[k], BigInt(k));
      for (let j = 1; j < k; j++) u = ladd(u, lmul(U[j], a[k - j]), -B1);
      U.push(u);
    }
    let V = L(0, [B0]); // (3.5.11)
    for (let d = 1; d <= n; d++) if (n % d === 0 && mobius(d) !== 0) V = ladd(V, lsubs(U[n / d], d), BigInt(mobius(d)));
    V = L(V.lo, V.c.map(v => { if (v % BigInt(n) !== B0) throw new Error('V_n no entero'); return v / BigInt(n); }));
    const dn = (2 * g - 2) * n * n + 2;
    let E = recortar(lmul(L(dn / 2 - 1, [B1]), lmul(L(0, [B1, -2n, B1]), V))); // q^{dn/2} (q-1)^2/q V   (3.5.6),(3.5.3)
    if (E.lo !== 0) throw new Error('E_n con potencias negativas');
    let c = E.c.slice(); // dividir por (q-1) 2g veces (division sintetica, resto exacto 0)
    for (let t = 0; t < 2 * g; t++) {
      const m = c.length - 1, qq = new Array(m).fill(B0); let r = B0;
      for (let i = m; i >= 1; i--) { r = c[i] + r; qq[i - 1] = r; }
      if (c[0] + r !== B0) throw new Error('no divisible por (q-1)^{2g}');
      c = qq;
    }
    cache[k0] = c; return c;
  }
  function E2formula(g) { // 2·(1.1.3) de HRV, para el control (se devuelve ya dividido por 2)
    const r = 2 * g - 2, A = lpow(L(0, [-B1, B0, B1]), r);
    let P = ladd(L(0, [B0]), A, 2n);
    P = ladd(P, lmul(L(r, [B1]), A), 2n);
    P = ladd(P, lmul(L(r, [B1]), lpow(L(0, [-B1, B1]), r)), -B1);
    P = ladd(P, lmul(L(r, [B1]), lpow(L(0, [B1, B1]), r)), -B1);
    P = recortar(P);
    return P.c.map(v => v / 2n);
  }
  function joukowski(c) {
    const m = (c.length - 1) / 2, D = [[2n], [B0, B1]];
    while (D.length <= m) {
      const a = D[D.length - 1], b = D[D.length - 2], n2 = new Array(a.length + 1).fill(B0);
      a.forEach((v, i) => { n2[i + 1] += v; }); b.forEach((v, i) => { n2[i] -= v; }); D.push(n2);
    }
    const R = new Array(m + 1).fill(B0); R[0] = c[m];
    for (let k = 1; k <= m; k++) D[k].forEach((v, i) => { R[i] += c[m + k] * v; });
    return R;
  }
  function aberth(coef, it, z0) { // coef ascendente (Number); z0 opcional: arranque [[re,im]...]
    const n = coef.length - 1; if (n < 1) return [];
    const an = coef[n], a = coef.map(v => v / an);
    const zr = [], zi = [];
    if (z0 && z0.length === n) z0.forEach(([r, i]) => { zr.push(r); zi.push(i); });
    else {
      let R = 0; for (let i = 0; i < n; i++) R = Math.max(R, Math.pow(Math.abs(a[i]), 1 / (n - i)));
      R = Math.max(R / 2, 1e-3);
      for (let k = 0; k < n; k++) { const th = 2 * Math.PI * (k + 0.37) / n; zr.push(R * Math.cos(th)); zi.push(R * Math.sin(th)); }
    }
    for (let iter = 0; iter < (it || 800); iter++) {
      let mov = 0;
      for (let k = 0; k < n; k++) {
        let pr = 1, pi = 0, dr = 0, di = 0; // Horner de p y p'
        for (let i = n - 1; i >= 0; i--) {
          const ndr = dr * zr[k] - di * zi[k] + pr, ndi = dr * zi[k] + di * zr[k] + pi; dr = ndr; di = ndi;
          const npr = pr * zr[k] - pi * zi[k] + a[i], npi = pr * zi[k] + pi * zr[k]; pr = npr; pi = npi;
        }
        const den = dr * dr + di * di; if (!(den > 0)) continue;
        const wr = (pr * dr + pi * di) / den, wi = (pi * dr - pr * di) / den; // p/p'
        let sr = 0, si = 0;
        for (let j = 0; j < n; j++) if (j !== k) { const ur = zr[k] - zr[j], ui = zi[k] - zi[j], m2 = ur * ur + ui * ui; if (m2 > 0) { sr += ur / m2; si -= ui / m2; } }
        const tr = 1 - (wr * sr - wi * si), ti = -(wr * si + wi * sr), t2 = tr * tr + ti * ti;
        const cr = (wr * tr + wi * ti) / t2, ci = (wi * tr - wr * ti) / t2;
        if (!isFinite(cr) || !isFinite(ci)) continue;
        zr[k] -= cr; zi[k] -= ci; mov = Math.max(mov, Math.hypot(cr, ci) / (1 + Math.hypot(zr[k], zi[k])));
      }
      if (mov < 1e-15) break;
    }
    return zr.map((v, k) => [v, zi[k]]);
  }
  function csqrt(r, i) { const m = Math.hypot(r, i), a = Math.sqrt(Math.max(0, (m + r) / 2)), b = (i < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (m - r) / 2)); return [a, b]; }
  function aNumero(R) { // BigInt -> Number con escala comun 2^-sh (evita desbordes)
    let mx = 0n; for (const v of R) { const a = v < 0n ? -v : v; if (a > mx) mx = a; }
    const sh = Math.max(0, mx.toString(2).length - 1000);
    return R.map(v => Number(v / (1n << BigInt(sh))));
  }
  const raicesCache = {};
  function raicesE(n, g, soloJS) { // por defecto, ceros de mpmath (ceros.js); Aberth en doble solo si faltan
    const k0 = n + ',' + g;
    if (!soloJS && typeof CEROS !== 'undefined' && CEROS[k0]) return CEROS[k0];
    if (raicesCache[k0]) return raicesCache[k0];
    const c = Etilde(n, g);
    if (c.length === 1) return (raicesCache[k0] = []);
    const xs = aberth(aNumero(joukowski(c)));
    const zs = [];
    for (const [xr, xi] of xs) {
      const [sr, si] = csqrt(xr * xr - xi * xi - 4, 2 * xr * xi);
      zs.push([(xr + sr) / 2, (xi + si) / 2], [(xr - sr) / 2, (xi - si) / 2]);
    }
    return (raicesCache[k0] = zs);
  }
  function restos(c, m) { const b = new Array(m).fill(B0); c.forEach((v, k) => { b[k % m] += v; }); return b; }
  function evalRaiz(c, m, j) { // Ẽ(e^{2πi j/m}) en flotante a partir de los restos exactos b_r
    const b = restos(c, m); let re = 0, im = 0;
    b.forEach((v, r) => { const th = 2 * Math.PI * j * r / m; re += Number(v) * Math.cos(th); im += Number(v) * Math.sin(th); });
    return [re, im];
  }
  function divExacta(a, b) { // b monico; cociente y si hay resto
    a = a.slice(); const db = b.length - 1, q = new Array(Math.max(1, a.length - db)).fill(B0);
    for (let i = a.length - 1; i >= db; i--) { const f = a[i]; if (f === B0) continue; q[i - db] = f; for (let j = 0; j <= db; j++) a[i - db + j] -= f * b[j]; }
    return { q, resto: a.slice(0, db).some(v => v !== B0) };
  }
  const ciclo = {};
  function Phi(m) { // polinomio ciclotomico, BigInt ascendente
    if (ciclo[m]) return ciclo[m];
    let p = new Array(m + 1).fill(B0); p[0] = -B1; p[m] = B1;
    for (let d = 1; d < m; d++) if (m % d === 0) p = divExacta(p, Phi(d)).q;
    return (ciclo[m] = p);
  }
  function multCiclo(c, m) { let k = 0, p = c; while (p.length > Phi(m).length - 1) { const d = divExacta(p, Phi(m)); if (d.resto) break; k++; p = d.q; } return k; }
  function orbitas(c, m) { // prueba de tamizado ciclico: N_d = (1/d) sum_{e|d} mu(d/e) F(ζ_m^{m/e})
    const out = [];
    for (let d = 1; d <= m; d++) if (m % d === 0) {
      let s = 0; for (let e = 1; e <= d; e++) if (d % e === 0) s += mobius(d / e) * evalRaiz(c, m, (m / e) % m)[0];
      out.push([d, s / d]);
    }
    return out;
  }
  const api = { Etilde, E2formula, joukowski, aberth, raicesE, restos, evalRaiz, Phi, multCiclo, orbitas, mobius, particiones, aNumero };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.HRV = api;
})(this);

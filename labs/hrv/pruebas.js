(function () {
  'use strict';
  const T = window.T || (e => e);
  const reg = { estados: {}, orden: [], demos: [], inicio: new Date() };
  window.HRVSILLAS = { 2: [[0, 0]], 3: [[0, 0], [-0.5, Math.sqrt(15) / 10], [-0.5, -Math.sqrt(15) / 10]] };
  const pm = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0n); a.forEach((x, i) => { if (x) b.forEach((y, j) => { r[i + j] += x * y; }); }); return r; };
  const pp = (a, e) => { let r = [1n]; for (let k = 0; k < e; k++) r = pm(r, a); return r; };
  const pa = (a, b, k) => { const r = a.slice(); b.forEach((y, i) => { r[i] = (r[i] || 0n) + k * y; }); return r; };
  const Q = [0n, 1n], Q1 = [-1n, 1n], QP = [1n, 1n], Q3 = [1n, 1n, 1n];
  const prod = fs => fs.reduce((a, f) => pm(a, f), [1n]);
  const B3 = [[prod([Q, Q, Q, Q1, Q1, QP, Q3]), 3n], [prod([Q, Q, Q1, Q1, Q3]), 3n], [prod([Q1, Q1, QP, Q3]), 3n],
              [prod([Q, Q, Q, Q1, Q1, QP]), -3n], [prod([Q, Q, Q1, Q1, QP]), -3n], [prod([Q, Q, Q, Q1, Q1]), 1n], [prod([Q, Q, Q, Q3]), -1n]];
  function identidad3(g) { // 3·Ẽ_3 == Σ 3c_τ b_τ^r ?
    const r = 2 * g - 2; let s = [0n]; for (const [b, c] of B3) s = pa(s, pp(b, r), c);
    const e = HRV.Etilde(3, g).map(v => 3n * v); while (s.length > 1 && s[s.length - 1] === 0n) s.pop();
    return s.length === e.length && s.every((v, i) => v === e[i]);
  }
  function logs(n, a, b) {
    const lq = Math.log(Math.hypot(a, b)), l1 = Math.log(Math.hypot(a - 1, b)), lp = Math.log(Math.hypot(a + 1, b));
    if (n === 2) { const l2 = Math.log(Math.hypot(a * a - b * b - 1, 2 * a * b)); return [l2, lq + l2, lq + l1, lq + lp]; }
    const l3 = Math.log(Math.hypot(a * a - b * b + a + 1, 2 * a * b + b));
    return [3 * lq + 2 * l1 + lp + l3, 2 * lq + 2 * l1 + l3, 2 * l1 + lp + l3, 3 * lq + 2 * l1 + lp, 2 * lq + 2 * l1 + lp, 3 * lq + 2 * l1, 3 * lq + l3];
  }
  function peorHueco(n, g, zs) { let m = 0; for (const [a, b] of zs) { const l = logs(n, a, b).sort((x, y) => y - x); m = Math.max(m, l[0] - l[1]); } return (2 * g - 2) * m; }
  const f4 = v => (Math.round(v * 1e4) / 1e4).toString();
  function bateria(n, g) {
    const c = HRV.Etilde(n, g), zs = HRV.raicesE(n, g), out = [];
    const add = (id, que, est, ok, valor, esperado) => out.push({ id, que, est, ok, valor: valor === undefined ? '' : String(valor), esperado: esperado === undefined ? '' : String(esperado) });
    const chi = c.reduce((s, v) => s + v, 0n), chiT = BigInt(HRV.mobius(n)) * BigInt(n) ** BigInt(2 * g - 3);
    add('euler', T('Ẽ(1) = μ(n)·n^(2g−3), the Euler characteristic (HRV Cor. 1.1.1)', 'Ẽ(1) = μ(n)·n^(2g−3), la característica de Euler (HRV Cor. 1.1.1)'), 'THEOREM', chi === chiT, chi, chiT);
    add('palindromo', T('palindromic: curious Poincaré duality (HRV (3.5.12))', 'palindrómico: dualidad de Poincaré curiosa (HRV (3.5.12))'), 'THEOREM', c.every((v, k) => v === c[c.length - 1 - k]));
    add('nceros', T('number of zeros found = degree', 'número de ceros hallados = grado'), 'CERTIFIED', zs.length === c.length - 1, zs.length, c.length - 1);
    const enC = zs.filter(([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-8), reales = zs.filter(([, b]) => Math.abs(b) < 1e-9).length;
    if (n === 2 || n === 3) { // sillas visibles del paisaje: ceros de b_St' donde domina Steinberg (sillas3.py)
      const S = window.HRVSILLAS[n], iSt = n === 2 ? 0 : 2;
      const bp = ([a, b]) => n === 2 ? Math.hypot(2 * a, 2 * b) : (() => { // b_St' = 5q⁴ − 3q² − 2q
        let re = 1, im = 0, pr = [], k; for (k = 0; k <= 4; k++) { pr.push([re, im]); [re, im] = [re * a - im * b, re * b + im * a]; }
        return Math.hypot(5 * pr[4][0] - 3 * pr[2][0] - 2 * pr[1][0], 5 * pr[4][1] - 3 * pr[2][1] - 2 * pr[1][1]); })();
      const ok = S.every(z => bp(z) < 1e-12 && (() => { const l = logs(n, z[0], z[1]); return l.every((v, i) => i === iSt || v < l[iSt]); })());
      add('sillas', T(`the ${S.length} X-shaped crossings of the level bands are saddles of the Steinberg term (b′ = 0) inside its own region`, `los ${S.length} cruces en X de las bandas son sillas del término de Steinberg (b′ = 0) dentro de su propia región`), 'THEOREM', ok, S.length, S.length);
    }
    if (n === 2) {
      const f = HRV.E2formula(g);
      add('113', T('Ẽ₂ equals the four-term formula (1.1.3), coefficient by coefficient', 'Ẽ₂ coincide con la fórmula de cuatro términos (1.1.3), coeficiente a coeficiente'), 'THEOREM', f.length === c.length && f.every((v, i) => v === c[i]));
      const h = peorHueco(2, g, zs);
      add('hueco', T('every zero is near a border: r·gap ≤ log 5', 'cada cero está junto a una frontera: r·hueco ≤ log 5'), 'THEOREM', h <= Math.log(5) + 1e-9, f4(h), '≤ ' + f4(Math.log(5)));
      add('reales', T('exactly 4 real zeros', 'exactamente 4 ceros reales'), 'THEOREM', reales === 4, reales, 4);
      let re = 0n, im = 0n; c.forEach((v, k) => { const r = k % 4; if (r === 0) re += v; else if (r === 1) im += v; else if (r === 2) re -= v; else im -= v; });
      const ceroI = re === 0n && im === 0n;
      add('qi', T('Ẽ(i) = 0 exactly when g is even', 'Ẽ(i) = 0 exactamente cuando g es par'), 'THEOREM', ceroI === (g % 2 === 0), ceroI ? 'Ẽ(i) = 0' : `Ẽ(i) = ${re}${im ? ' + ' + im + 'i' : ''}`, g % 2 ? '≠ 0' : '= 0');
      const pred = g % 3 === 1 ? (2 * g + 10) / 3 : g % 3 === 2 ? (2 * g + 2) / 3 : (2 * g - 6) / 3;
      add('periodo3', T('zeros on |q| = 1 follow the period-3 rule', 'los ceros en |q| = 1 siguen la regla de período 3'), 'CERTIFIED' , enC.length === pred, enC.length, pred);
      const ang = ([a, b]) => { let t = Math.atan2(b, a); if (t < 0) t += 2 * Math.PI; return t; }, e = 1e-9;
      const fuera = enC.filter(z => { const t = ang(z); return !((t >= Math.PI / 3 - e && t <= 2 * Math.PI / 3 + e) || (t >= 4 * Math.PI / 3 - e && t <= 5 * Math.PI / 3 + e)); }).length;
      add('arcos', T('zeros past the predicted arcs only when g ≡ 1 (mod 3), and then 4', 'ceros fuera de los arcos solo si g ≡ 1 (mod 3), y entonces 4'), 'OBSERVED', fuera === (g % 3 === 1 ? 4 : 0), fuera, g % 3 === 1 ? 4 : 0);
    }
    if (n === 3) {
      add('identidad3', T('Ẽ₃ = Σ c_τ b_τ^(2g−2) over 7 character types of GL₃, HRV (3.2.4) + (3.4.2) (recomputed exactly)', 'Ẽ₃ = Σ c_τ b_τ^(2g−2) sobre 7 tipos de carácter de GL₃, HRV (3.2.4) + (3.4.2) (recalculado exactamente)'), 'THEOREM', identidad3(g));
      const h = peorHueco(3, g, zs);
      add('hueco3', T('every zero is near a border between GL₃ types: r·gap ≤ log 16', 'cada cero está junto a una frontera entre tipos de GL₃: r·hueco ≤ log 16'), 'THEOREM', h <= Math.log(16) + 1e-9, f4(h), '≤ ' + f4(Math.log(16)));
    }
    if (n % 2 === 1) {
      let em1 = 0n; c.forEach((v, k) => { em1 += k % 2 ? -v : v; });
      const mu = m => { let s = 1, x = m; for (let p = 2; p * p <= x; p++) if (x % p === 0) { x /= p; if (x % p === 0) return 0; s = -s; } return x > 1 ? -s : s; };
      const s1 = m => { let s = 0; for (let a = 1; a <= m; a++) if (m % a === 0) s += a; return s; };
      let sm = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) sm += BigInt(mu(d) * s1(n / d)) * 4n ** BigInt((n / d - 1) * (g - 1));
      const conj = sm / BigInt(n);
      add('qmenos1', T('Ẽ(−1) = (1/n) Σ_{d|n} μ(d)σ₁(n/d)·4^((n/d−1)(g−1)) for odd n (= ((n+1)·4^((n−1)(g−1)) − 1)/n for n prime)', 'Ẽ(−1) = (1/n) Σ_{d|n} μ(d)σ₁(n/d)·4^((n/d−1)(g−1)) para n impar (= ((n+1)·4^((n−1)(g−1)) − 1)/n para n primo)'), n === 3 ? 'THEOREM' : 'OBSERVED', em1 === conj, em1, conj);
    }
    if (n === 4) {
      const ord = HRV.multCiclo(c, 1); let co = 0n;
      for (let k = ord; k < c.length; k++) { let b = 1n; for (let i = 0; i < ord; i++) b = b * BigInt(k - i) / BigInt(i + 1); co += c[k] * b; }
      const r = 2 * g - 2, esp = -(2n ** BigInt(2 * r)) * (2n ** BigInt(2 * g) - 1n) / 4n;
      add('orden1', T('q = 1 is a zero of order 2(g − 1) = (2g−2)(n/rad n − 1)', 'q = 1 es un cero de orden 2(g − 1) = (2g−2)(n/rad n − 1)'), 'THEOREM', ord === 2 * (g - 1), ord, 2 * (g - 1));
      add('coef1', T('leading coefficient at q = 1 = μ(rad n)·rad(n)^{r·n/rad n}·s_{n/rad n}(Γ_g)/n, with s_2 = 2^{2g} − 1 subgroups of index 2', 'coeficiente dominante en q = 1 = μ(rad n)·rad(n)^{r·n/rad n}·s_{n/rad n}(Γ_g)/n, con s_2 = 2^{2g} − 1 subgrupos de índice 2'), 'THEOREM', co === esp, co, esp);
    }
    return out;
  }
  function correr(P) {
    const k = P.n + ',' + P.g; let e = reg.estados[k];
    if (!e) { e = reg.estados[k] = { n: P.n, g: P.g, pruebas: bateria(P.n, P.g), veces: 0, primera: new Date() }; reg.orden.push(k); }
    e.veces++; e.ultima = new Date();
    pintar(e); return e;
  }
  function obtener(n, g) { const k = n + ',' + g; return reg.estados[k] || correr({ n, g }); }
  function apuntarDemo(info) { reg.demos.push(Object.assign({ cuando: new Date() }, info)); pintar(); }
  function resumen() {
    const es = reg.orden.map(k => reg.estados[k]), todas = es.flatMap(e => e.pruebas.map(p => Object.assign({ n: e.n, g: e.g }, p)));
    const por = est => todas.filter(p => p.est === est), mal = todas.filter(p => !p.ok);
    return { estados: es.length, pruebas: todas.length, fallos: mal, teoremas: por('THEOREM'), certificadas: por('CERTIFIED'), observadas: por('OBSERVED'), demos: reg.demos.length };
  }
  const ET = { THEOREM: ['th', T('THEOREM', 'TEOREMA')], CERTIFIED: ['ce', T('CERTIFIED', 'CERTIFICADO')], OBSERVED: ['ob', T('OBSERVED', 'OBSERVADO')] };
  const insignia = est => `<span class="b ${ET[est][0]}">${ET[est][1]}</span>`;
  function pintar(e) {
    const s = resumen(), linea = document.getElementById('linea-pruebas');
    if (linea && e) {
      const ok = e.pruebas.filter(p => p.ok).length, mal = e.pruebas.filter(p => !p.ok);
      linea.innerHTML = `🧪 <b>${ok}/${e.pruebas.length}</b> ${T(`checks passed for n = ${e.n}, g = ${e.g}`, `comprobaciones correctas para n = ${e.n}, g = ${e.g}`)}` +
        (mal.length ? ` · <b style="color:#c92a2a">❌ ${mal.map(p => p.que).join('; ')}</b>${mal.some(p => p.est === 'OBSERVED') ? ' — ' + T('an observed pattern FAILS here: this is a counterexample worth recording', 'un patrón observado FALLA aquí: es un contraejemplo que merece registrarse') : ''}` : '') +
        ` · ${T('session', 'sesión')}: ${s.estados} ${T('states', 'estados')}, ${s.pruebas} ${T('checks', 'comprobaciones')}, ${s.fallos.length} ${T('failed', 'fallidas')} · <a href="#" id="ver-pruebas">${T('see all', 'ver todas')}</a>`;
      linea.innerHTML += resumenEstado(e);
      const v = document.getElementById('ver-pruebas'); if (v) v.onclick = ev => { ev.preventDefault(); abrir(); };
    }
    const lista = document.getElementById('lista-pruebas');
    if (lista) lista.innerHTML = tabla();
  }
  function resumenEstado(e) {
    const cu = est => e.pruebas.filter(p => p.est === est), mal = e.pruebas.filter(p => !p.ok);
    const fr = T(`With n = ${e.n}, g = ${e.g} the lab ran <b>${e.pruebas.length}</b> checks: ${cu('THEOREM').length} of proved statements, ${cu('CERTIFIED').length} exact computations and ${cu('OBSERVED').length} patterns only observed in the data. `,
      `Con n = ${e.n}, g = ${e.g} el lab ha corrido <b>${e.pruebas.length}</b> comprobaciones: ${cu('THEOREM').length} de enunciados probados, ${cu('CERTIFIED').length} cálculos exactos y ${cu('OBSERVED').length} patrones solo observados en los datos. `) +
      (mal.length ? T(`<b style="color:#c92a2a">${mal.length} failed.</b> A failed THEOREM would mean a bug in the lab; a failed OBSERVED pattern is a counterexample to it.`, `<b style="color:#c92a2a">${mal.length} han fallado.</b> Un TEOREMA que falla indicaría un error del lab; un patrón OBSERVADO que falla es un contraejemplo.`)
        : T('<b>All passed.</b> The observed ones still hold here, which is evidence, not proof.', '<b>Todas correctas.</b> Las observadas siguen valiendo aquí, lo cual es evidencia, no prueba.'));
    return `<details class="res-pruebas" open><summary>${T('Summary of the checks for these parameters', 'Resumen de las pruebas con estos parámetros')}</summary><p>${fr}</p><table>` +
      `<tr><th></th><th>${T('status', 'estado')}</th><th>${T('check', 'comprobación')}</th><th>${T('value', 'valor')}</th><th>${T('expected', 'esperado')}</th></tr>` +
      e.pruebas.map(p => `<tr><td>${p.ok ? '✅' : '❌'}</td><td>${insignia(p.est)}</td><td>${p.que}</td><td class="mono">${p.valor}</td><td class="mono">${p.esperado}</td></tr>`).join('') + '</table></details>';
  }
  function tabla() {
    let h = '';
    for (const k of reg.orden.slice().reverse()) {
      const e = reg.estados[k];
      h += `<div class="pr-estado"><b>n = ${e.n}, g = ${e.g}</b> <span class="nota">×${e.veces}</span><ul>` +
        e.pruebas.map(p => `<li>${p.ok ? '✅' : '❌'} ${insignia(p.est)} ${p.que}${p.valor ? ` <span class="mono">(${p.valor}${p.esperado ? ' · ' + T('expected', 'esperado') + ' ' + p.esperado : ''})</span>` : ''}</li>`).join('') + '</ul></div>';
    }
    for (const d of reg.demos.slice().reverse()) h += `<div class="pr-estado"><b>▶ ${T('Demo', 'Demo')}: ${d.demo}</b><ul>${d.resultado.map(l => '<li>' + l + '</li>').join('')}</ul></div>`;
    return h || `<p class="nota">${T('Nothing computed yet.', 'Aún no se ha calculado nada.')}</p>`;
  }
  function abrir() { if (window.HRVDEMO) HRVDEMO.abrirMenu(); const l = document.getElementById('lista-pruebas'); if (l) setTimeout(() => l.scrollIntoView({ behavior: 'smooth' }), 350); }
  window.HRVPRUEBAS = { correr, obtener, apuntarDemo, resumen, tabla, registro: reg, bateria, insignia };
})();

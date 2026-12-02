(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const TH = `<span class="b th">${T('THEOREM', 'TEOREMA')}</span>`, CE = `<span class="b ce">${T('CERTIFIED', 'CERTIFICADO')}</span>`, OB = `<span class="b ob">${T('OBSERVED', 'OBSERVADO')}</span>`;
  const f3 = v => (Math.round(v * 1000) / 1000).toString();
  function enI(n, g) { const c = HRV.Etilde(n, g); let re = 0n, im = 0n; c.forEach((v, k) => { const r = k % 4; if (r === 0) re += v; else if (r === 1) im += v; else if (r === 2) re -= v; else im -= v; }); return [re, im]; }

  const DEMOS = {
    bordes: { t: 'Zeros find the borders', t_es: 'Los ceros encuentran las fronteras',
      d: 'Watch the genus grow from 2 to 24 and the zeros settle on the borders between character types.',
      d_es: 'Mira cómo el género crece de 2 a 24 y los ceros se asientan en las fronteras entre tipos de carácter.',
      pasos: [
        { say: 'Rank 2, genus 2: six zeros. The four colours are the four kinds of characters of GL₂; each wins where it is largest.',
          say_es: 'Rango 2, género 2: seis ceros. Los cuatro colores son los cuatro tipos de caracteres de GL₂; cada uno gana donde es mayor.',
          set: { n: 2, g: 2, w: 2.4, color: 'tipos', tienda: false, atr: true }, go: 'paisaje', foco: '#c3-paisaje', wait: 4200 },
        { say: 'Now the genus grows. Each step is a new polynomial with 6 more zeros.',
          say_es: 'Ahora el género crece. Cada paso es un polinomio nuevo con 6 ceros más.',
          sweep: { k: 'g', a: 3, b: 24, ms: 520 }, foco: '#c2-paisaje' },
        { say: 'At g = 24 the zeros sit along the white borders. The white wire is the limit surface as g → ∞.',
          say_es: 'Con g = 24 los ceros quedan a lo largo de las fronteras blancas. El alambre blanco es la superficie límite cuando g → ∞.',
          set: { tienda: true }, foco: '#c3-paisaje', wait: 4500, run: c => { c.d24 = HRVEX.datos(2, 24); } },
        { say: 'The tower stacks every genus: the layers converge onto the black border curves at the top.',
          say_es: 'La torre apila todos los géneros: las capas convergen hacia las curvas negras de frontera de arriba.',
          set: { G: 30 }, go: 'torre', foco: '#c3-torre', wait: 4500 },
        { say: 'Red curve: r × the gap between the two leading terms at the worst zero. It can never cross the green line log 5.',
          say_es: 'Curva roja: r × el hueco entre los dos términos principales en el peor cero. Nunca puede cruzar la línea verde log 5.',
          foco: '#c2-torre', wait: 5000,
          run: c => { let p = 0, gp = 2; for (let g = 2; g <= 30; g++) { const h = HRVEX.datos(2, g).gap; if (h > p) { p = h; gp = g; } } c.peor = p; c.gp = gp; } }],
      fin: c => [
        T(`At a zero the largest of the four terms cannot exceed the sum of the other three, so r·gap ≤ log 5 ≈ 1.609 for every g. ${TH}`,
          `En un cero el mayor de los cuatro términos no puede superar la suma de los otros tres, así que r·hueco ≤ log 5 ≈ 1.609 para todo g. ${TH}`),
        T(`Largest value actually seen for g ≤ 30: <b>${f3(c.peor)}</b>, at g = ${c.gp}.`,
          `Mayor valor visto realmente para g ≤ 30: <b>${f3(c.peor)}</b>, en g = ${c.gp}.`),
        T(`Consequence: every zero is within a gap of order 1/g of a border, so the borders are where the zeros accumulate. ${TH}`,
          `Consecuencia: todo cero está a una distancia de orden 1/g de una frontera, así que las fronteras son donde se acumulan los ceros. ${TH}`),
        T(`At g = 24: ${c.d24.D} zeros, ${c.d24.R} real, ${c.d24.C} on |q| = 1 ${CE}.`,
          `Con g = 24: ${c.d24.D} ceros, ${c.d24.R} reales, ${c.d24.C} en |q| = 1 ${CE}.`)] },

    interruptor: { t: 'The q = i switch', t_es: 'El interruptor q = i',
      d: 'Step g = 5, 6, 7, 8 and watch q = i turn into a zero and back.',
      d_es: 'Recorre g = 5, 6, 7, 8 y mira cómo q = i se convierte en un cero y vuelve a dejar de serlo.',
      pasos: [
        { say: 'Look at the roots of unity of order 4: q = ±1, ±i.',
          say_es: 'Mira las raíces de la unidad de orden 4: q = ±1, ±i.',
          set: { n: 2, g: 5, m: 4 }, go: 'arit', foco: '#tabla-arit', wait: 4000, run: c => { c.v = []; } },
        ...[5, 6, 7, 8].map(g => ({ say: `g = ${g} (${g % 2 ? 'odd' : 'even'}): Ẽ(i) ${g % 2 ? '≠ 0' : '= 0'}. Watch the row Ẽ(i) in the table.`,
          say_es: `g = ${g} (${g % 2 ? 'impar' : 'par'}): Ẽ(i) ${g % 2 ? '≠ 0' : '= 0'}. Mira la fila Ẽ(i) de la tabla.`,
          set: { g }, foco: '#tabla-arit', wait: 2600, run: c => { c.v.push([g, enI(2, g)]); } })),
        { say: 'The cyclotomic map shows the same thing for every genus: Φ₄ = q² + 1 divides Ẽ₂ exactly in the even rows.',
          say_es: 'El mapa ciclotómico muestra lo mismo para todos los géneros: Φ₄ = q² + 1 divide a Ẽ₂ exactamente en las filas pares.',
          set: { g: 8 }, foco: '#c2-ciclo', wait: 4500 }],
      fin: c => [
        T('Exact values computed now: ', 'Valores exactos calculados ahora: ') + c.v.map(([g, [re, im]]) => `g = ${g}: Ẽ(i) = ${re}${im ? ' + ' + im + 'i' : ''}`).join(' · '),
        T(`Reason: at q = i, i<sup>2g−2</sup> = (−1)<sup>g−1</sup>, and both parts of (1.1.3) vanish exactly when g is even. ${TH}`,
          `Razón: en q = i, i<sup>2g−2</sup> = (−1)<sup>g−1</sup>, y las dos partes de (1.1.3) se anulan exactamente cuando g es par. ${TH}`),
        T(`So the fourth roots of unity “see” the variety only in even genus; Φ₄ is the only cyclotomic factor of Ẽ₂. ${TH}`,
          `Así, las raíces cuartas de la unidad «ven» la variedad solo en género par; Φ₄ es el único factor ciclotómico de Ẽ₂. ${TH}`)] },

    espejo: { t: 'Mirror symmetry and exact counts', t_es: 'Simetría especular y recuentos exactos',
      d: 'Turn the Riemann sphere, then fold it: circle questions become real-root questions.',
      d_es: 'Gira la esfera de Riemann y luego pliégala: las preguntas sobre la circunferencia pasan a ser preguntas sobre raíces reales.',
      pasos: [
        { say: 'Genus 12: 66 zeros on the Riemann sphere. 0 is the south pole, ∞ the north pole, |q| = 1 the equator.',
          say_es: 'Género 12: 66 ceros sobre la esfera de Riemann. 0 es el polo sur, ∞ el polo norte, |q| = 1 el ecuador.',
          set: { n: 2, g: 12 }, go: 'esfera', foco: '#c3-esfera', wait: 4500, run: () => HRVLAB.girar(true) },
        { say: 'q ↦ 1/q is a half-turn about the gold axis. Every zero has its twin on the other side.',
          say_es: 'q ↦ 1/q es un giro de media vuelta alrededor del eje dorado. Cada cero tiene su gemelo al otro lado.',
          foco: '#c3-esfera', wait: 5000, run: c => { c.d = HRVEX.datos(2, 12); } },
        { say: 'Fold by the symmetry: x = q + 1/q. The unit circle becomes the segment [−2, 2] (black).',
          say_es: 'Pliega por la simetría: x = q + 1/q. La circunferencia unidad se convierte en el segmento [−2, 2] (negro).',
          foco: '#c2-esfera', wait: 5000 },
        { say: 'Same for rank 3: the symmetry holds in every rank.',
          say_es: 'Lo mismo para rango 3: la simetría se cumple en todos los rangos.',
          set: { n: 3, g: 4 }, foco: '#c3-esfera', wait: 4500, run: c => { c.d3 = HRVEX.datos(3, 4); } }],
      fin: c => [
        T(`Curious Poincaré duality Ẽ(1/q) = q<sup>−deg</sup>Ẽ(q) (HRV (3.5.12)): zeros come in pairs z, 1/z. ${TH}`,
          `Dualidad de Poincaré curiosa Ẽ(1/q) = q<sup>−deg</sup>Ẽ(q) (HRV (3.5.12)): los ceros vienen en pares z, 1/z. ${TH}`),
        T(`Rank 2, g = 12: <b>${c.d.C}</b> zeros on |q| = 1 and <b>${c.d.R}</b> real, counted as real roots of R(x) by Sturm sequences. ${CE}`,
          `Rango 2, g = 12: <b>${c.d.C}</b> ceros en |q| = 1 y <b>${c.d.R}</b> reales, contados como raíces reales de R(x) con sucesiones de Sturm. ${CE}`),
        T(`Rank 3, g = 4: <b>${c.d3.C}</b> on |q| = 1, <b>${c.d3.R}</b> real. ${CE}`,
          `Rango 3, g = 4: <b>${c.d3.C}</b> en |q| = 1, <b>${c.d3.R}</b> reales. ${CE}`)] },

    anomalia: { t: 'The g ≡ 1 (mod 3) anomaly', t_es: 'La anomalía g ≡ 1 (mod 3)',
      d: 'Zoom on ζ₃ and step through the genera: every third genus, 4 zeros escape the predicted arc.',
      d_es: 'Haz zoom en ζ₃ y recorre los géneros: cada tres géneros, 4 ceros se escapan del arco predicho.',
      pasos: [
        { say: 'Zoom on ζ₃ = e^{2πi/3}, where three character types tie. Green: the arc where circle zeros are predicted.',
          say_es: 'Zoom en ζ₃ = e^{2πi/3}, donde empatan tres tipos de carácter. Verde: el arco donde se predicen ceros sobre la circunferencia.',
          set: { n: 2, g: 6, G: 3 }, go: 'torre', foco: '#c2-zeta3', wait: 4500 },
        { say: 'Add one genus at a time. Watch for red rings: zeros on the circle past the arc.',
          say_es: 'Añade un género cada vez. Atento a los anillos rojos: ceros sobre la circunferencia más allá del arco.',
          sweep: { k: 'G', a: 4, b: 30, ms: 650 }, foco: '#c2-zeta3' },
        { say: 'Rings only at g = 4, 7, 10, …, 28. On the right, g × offset stays flat: they close in on ζ₃ like 1/g.',
          say_es: 'Anillos solo en g = 4, 7, 10, …, 28. A la derecha, g × desplazamiento se mantiene plano: se acercan a ζ₃ como 1/g.',
          foco: '#c2-zeta3', wait: 6000,
          run: c => { c.g = []; for (let g = 2; g <= 30; g++) if (HRVZOOM.anomalos(g).length) c.g.push(g); c.pts = (HRVZOOM.ultimo || []).map(([g, v]) => v); } }],
      fin: c => [
        T(`Genera with zeros on |q| = 1 past the predicted arc near ζ₃ (g ≤ 30): <b>${c.g.join(', ')}</b>, exactly those with g ≡ 1 (mod 3). ${OB}`,
          `Géneros con ceros en |q| = 1 más allá del arco predicho cerca de ζ₃ (g ≤ 30): <b>${c.g.join(', ')}</b>, exactamente los que cumplen g ≡ 1 (mod 3). ${OB}`),
        T(`g × offset / π ranges over <b>${f3(Math.min(...c.pts))} – ${f3(Math.max(...c.pts))}</b>: the extra zeros approach ζ₃ like 1/g. ${OB}`,
          `g × desplazamiento / π recorre <b>${f3(Math.min(...c.pts))} – ${f3(Math.max(...c.pts))}</b>: los ceros extra se acercan a ζ₃ como 1/g. ${OB}`),
        T(`Exact: A<sup>r</sup> + B<sup>r</sup> = A<sup>r</sup>(1 + q<sup>r</sup>), and |1 + ζ₃<sup>r</sup>| = 2 exactly when g ≡ 1 (mod 3), 1 otherwise. ${TH} That this causes the escape is a plausible cause, not checked.`,
          `Exacto: A<sup>r</sup> + B<sup>r</sup> = A<sup>r</sup>(1 + q<sup>r</sup>), y |1 + ζ₃<sup>r</sup>| = 2 exactamente cuando g ≡ 1 (mod 3), y 1 en los demás casos. ${TH} Que esto cause la fuga es una causa plausible, sin comprobar.`)] },

    pureza: { t: 'How impure is the cohomology?', t_es: '¿Cuán impura es la cohomología?',
      d: 'Deform t away from −1 and compare the zeros with where a pure space would put them.',
      d_es: 'Deforma t alejándolo de −1 y compara los ceros con dónde los pondría un espacio puro.',
      pasos: [
        { say: 'At t = −1 the mixed Hodge polynomial is the E-polynomial: the threads start at its zeros.',
          say_es: 'En t = −1 el polinomio de Hodge mixto es el polinomio E: los hilos parten de sus ceros.',
          set: { n: 2, g: 6, bg: 4, camino: 'real', tend: -0.35, s: 0 }, go: 'trenzas', foco: '#c3-trenzas', wait: 4200 },
        { say: 'Now t moves. Coloured threads: the true zeros. Grey: the prediction if the cohomology were pure.',
          say_es: 'Ahora t se mueve. Hilos de color: los ceros verdaderos. Gris: la predicción si la cohomología fuera pura.',
          foco: '#c3-trenzas', wait: 6500, run: () => HRVLAB.animar() },
        { say: 'The slice at the end: hollow circles are the pure prediction. The distance is the impurity.',
          say_es: 'El corte al final: los círculos huecos son la predicción pura. La distancia es la impureza.',
          foco: '#c2-trenzas', wait: 4500, run: c => { const m = (document.getElementById('lect-trenzas').textContent.match(/(?:prediction|predicción): ([0-9.]+)/) || [])[1]; c.desv = m; } },
        { say: 'The same impurity in the coefficients: everything off the red diagonal is mixed.',
          say_es: 'La misma impureza en los coeficientes: todo lo que queda fuera de la diagonal roja es mixto.',
          foco: '#c2-pesos', wait: 4500 }],
      fin: c => [
        T(`H̃(M̃₂; q, t) at t = −1 equals Ẽ₂ (checked exactly, g ≤ 8). ${TH}`,
          `H̃(M̃₂; q, t) en t = −1 es igual a Ẽ₂ (comprobado exactamente, g ≤ 8). ${TH}`),
        T(`Genus 4, t from −1 to −0.35: the zeros end <b>${c.desv || '?'}</b> away from the pure prediction u = −u₀/t (largest distance, in u = qt).`,
          `Género 4, t de −1 a −0.35: los ceros acaban a <b>${c.desv || '?'}</b> de la predicción pura u = −u₀/t (mayor distancia, en u = qt).`),
        T(`A pure cohomology would give 0. The weights of M̃₂ are mixed ${TH} (HRV); this is how that looks in the zeros.`,
          `Una cohomología pura daría 0. Los pesos de M̃₂ son mixtos ${TH} (HRV); así se ve eso en los ceros.`)] },
  };

  let D = null, k = 0, pausa = false, tmr = null, ctx = {}, vivo = 0;
  const caja = () => $('#demo');
  function narrar(txt) {
    const p = D.pasos.length;
    caja().dataset.mini = `▶ ${T('demo', 'demo')} ${Math.min(k + 1, p)}/${p}`;
    caja().innerHTML = `<div class="demo-cab"><b>▶ ${T(D.t, D.t_es)}</b><span>${Math.min(k + 1, p)} / ${p} <button class="plegar" title="${T('fold to the side', 'plegar al lado')}">⇥</button></span></div><div class="demo-say">${txt}</div>
      <div class="tour-prog"><span style="width:${100 * Math.min(k + 1, p) / p}%"></span></div>
      <div class="tour-bar"><button id="demo-p">${pausa ? '▶ ' + T('Resume', 'Seguir') : '⏸ ' + T('Pause', 'Pausa')}</button><button id="demo-s">${T('Skip', 'Saltar')} ⏭</button><button id="demo-x" title="${T('stop', 'parar')}">■ ${T('Stop', 'Parar')}</button></div>`;
    $('#demo-p').onclick = () => { pausa = !pausa; if (!pausa) seguir(); narrar(txt); };
    $('#demo-s').onclick = () => { clearTimeout(tmr); vivo++; pendiente = null; k++; paso(); };
    $('#demo-x').onclick = parar;
  }
  function foco(sel) {
    document.querySelectorAll('.foco').forEach(e => e.classList.remove('foco'));
    const el = $(sel); if (!el) return; const c = el.closest('.lienzo') || el;
    c.classList.add('foco'); setTimeout(() => c.classList.remove('foco'), 4000);
    window.HRVSCROLL ? HRVSCROLL(c) : c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  let pendiente = null;
  function esperar(ms, f) { const id = vivo; pendiente = () => { if (id === vivo) f(); }; tmr = setTimeout(() => { if (!pausa) seguir(); }, ms); }
  function seguir() { if (pendiente) { const g = pendiente; pendiente = null; g(); } }
  function paso() {
    if (!D) return;
    if (k >= D.pasos.length) return resultado();
    const s = D.pasos[k], say = T(s.say, s.say_es);
    narrar(say);
    if (s.go) HRVLAB.vista(s.go, true);
    if (s.set) HRVLAB.aplicar(s.set);
    if (s.run) s.run(ctx);
    setTimeout(() => s.foco && foco(s.foco), 250);
    if (s.sweep) {
      let v = s.sweep.a;
      const tick = () => { HRVLAB.aplicar({ [s.sweep.k]: v }); narrar(say + ` <b>${s.sweep.k} = ${v}</b>`); if (v < s.sweep.b) { v++; esperar(s.sweep.ms, tick); } else esperar(1500, () => { k++; paso(); }); };
      esperar(400, tick);
    } else esperar(s.wait || 3500, () => { k++; paso(); });
  }
  function resultado() {
    let lineas; try { lineas = D.fin(ctx); } catch (e) { lineas = [T('(result not available: ', '(resultado no disponible: ') + e.message + ')']; }
    caja().dataset.mini = '✅ ' + T('result', 'resultado');
    caja().innerHTML = `<div class="demo-cab"><b>✅ ${T('Result', 'Resultado')} · ${T(D.t, D.t_es)}</b><span>${T('computed now', 'calculado ahora')} <button class="plegar" title="${T('fold to the side', 'plegar al lado')}">⇥</button></span></div>
      <ul class="demo-res">${lineas.map(l => '<li>' + l + '</li>').join('')}</ul>
      <button id="demo-d" class="primario" style="width:100%;margin:2px 0 4px">⬇ ${T('Report .md (data + conclusions)', 'Informe .md (datos + conclusiones)')}</button>
      <button id="demo-pdf" class="primario" style="width:100%;margin:0 0 8px">🖨 ${T('PDF with figures', 'PDF con figuras')}</button>
      <div class="tour-bar"><button id="demo-r">↻ ${T('Replay', 'Repetir')}</button><button id="demo-o">${T('Other demos', 'Otras demos')}</button><button id="demo-x" title="${T('close', 'cerrar')}">✕</button></div>`;
    const id = D.id, info = { id, demo: T(D.t, D.t_es), pasos: D.pasos.map(s => T(s.say, s.say_es)), resultado: lineas };
    if (window.HRVPRUEBAS) HRVPRUEBAS.apuntarDemo(info);
    $('#demo-d').onclick = () => HRVREPORTE.descargar(info);
    $('#demo-pdf').onclick = () => HRVPDF.imprimir(info);
    $('#demo-r').onclick = () => lanzar(id);
    $('#demo-o').onclick = () => { parar(); abrirMenu(); };
    $('#demo-x').onclick = parar;
  }
  function lanzar(id) {
    cerrarMenu(); clearTimeout(tmr); vivo++; pendiente = null;
    D = Object.assign({ id }, DEMOS[id]); k = 0; pausa = false; ctx = {};
    document.body.classList.add('carril'); caja().classList.add('on'); paso();
  }
  function parar() { clearTimeout(tmr); vivo++; pendiente = null; D = null; caja().classList.remove('on'); if (document.body.classList.contains('carril')) { document.body.classList.remove('carril'); HRVLAB.calcular(); } }
  function abrirMenu() { const l = $('#lista-pruebas'); if (l && window.HRVPRUEBAS) l.innerHTML = HRVPRUEBAS.tabla(); $('#demo-menu').classList.add('on'); $('#velo-guia').classList.add('on'); }
  function cerrarMenu() { $('#demo-menu').classList.remove('on'); }
  window.addEventListener('DOMContentLoaded', () => {
    if (location.search.includes('nostart')) return;
    const c = document.createElement('div'); c.id = 'demo'; document.body.appendChild(c);
    const m = document.createElement('div'); m.id = 'demo-menu';
    m.innerHTML = `<div class="guia-cab"><b>🧰 ${T('Tools', 'Herramientas')}</b><button id="dm-x">✕</button></div>
      <div class="caja-acc"><button id="dm-tour">🧭 ${T('Guided tour', 'Recorrido guiado')}</button><button id="dm-guia">❓ ${T('How to use', 'Cómo se usa')}</button></div>
      <button id="dm-rep" class="primario" style="width:100%;margin:6px 0 2px">⬇ ${T('Report .md: data + conclusions', 'Informe .md: datos + conclusiones')}</button>
      <button id="dm-pdf" class="primario" style="width:100%;margin:4px 0 2px">🖨 ${T('PDF: figures + conclusions', 'PDF: figuras + conclusiones')}</button>
      <p class="guia-int" style="font-size:.8rem">${T('One .md file: the conclusions with their status, the link and parameters to reproduce them, and the exact data they were checked on.', 'Un fichero .md: las conclusiones con su estado, el enlace y los parámetros para reproducirlas, y los datos exactos con que se comprobaron.')}</p>
      <div class="guia-sec">${T('Checks run in this session', 'Pruebas realizadas en esta sesión')}</div>
      <p class="guia-int" style="font-size:.8rem">${T('Every state you compute runs its own checks (which ones depend on n and g); every demo is logged too. Reports and the PDF are built from this list.', 'Cada estado que calculas corre sus propias comprobaciones (cuáles, depende de n y g); cada demo también queda apuntada. Los informes y el PDF se construyen desde esta lista.')}</p>
      <div id="lista-pruebas" class="lista-pruebas"></div>
      <div class="guia-sec">${T('Demos: watch the lab work by itself', 'Demos: mira cómo el lab trabaja solo')}</div>
      <p class="guia-int">${T('Each demo moves the parameters for you, narrates what happens, and ends with a <b>result card</b> computed live, each line with its status. You can pause, skip or stop at any time.',
        'Cada demo mueve los parámetros por ti, narra lo que ocurre y termina con una <b>tarjeta de resultado</b> calculada en vivo, cada línea con su estado. Puedes pausar, saltar o parar en cualquier momento.')}</p>` +
      Object.entries(DEMOS).map(([id, d], i) => `<div class="guia-item"><div class="guia-t">${i + 1}. ${T(d.t, d.t_es)}</div><div class="guia-x">${T(d.d, d.d_es)} <i>(${d.pasos.length} ${T('steps', 'pasos')})</i></div><button class="primario" data-d="${id}">▶ ${T('Play', 'Reproducir')}</button></div>`).join('');
    document.body.appendChild(m);
    m.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { $('#velo-guia').classList.remove('on'); lanzar(b.dataset.d); }; });
    $('#dm-rep').onclick = () => HRVREPORTE.descargar();
    $('#dm-pdf').onclick = () => { cerrarMenu(); $('#velo-guia').classList.remove('on'); HRVPDF.imprimir(); };
    $('#dm-tour').onclick =() => { cerrarMenu(); $('#velo-guia').classList.remove('on'); HRVGUIA.abrirTour(0); };
    $('#dm-guia').onclick = () => { cerrarMenu(); HRVGUIA.abrirGuia(); };
    $('#dm-x').onclick = () => { cerrarMenu(); $('#velo-guia').classList.remove('on'); };
    setTimeout(() => { const v = $('#velo-guia'); if (v) v.addEventListener('click', cerrarMenu); }, 0);
    document.querySelectorAll('.btn-demo').forEach(b => { b.onclick = abrirMenu; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { parar(); cerrarMenu(); } });
  });
  window.HRVDEMO = { DEMOS, lanzar, parar, abrirMenu };
})();

(function () {
  'use strict';
  const T = window.T || (e => e);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LEE = [
    [T('1 · Landscape', '1 · Paisaje'), T('Height = log|Ẽ(q)| per degree over the q-plane; colour = dominant character type (n = 2, 3) or phase. Zeros are the pits; the borders between colours are where they gather.', 'Altura = log|Ẽ(q)| por grado sobre el plano q; color = tipo de carácter dominante (n = 2, 3) o fase. Los ceros son los pozos; las fronteras entre colores es donde se juntan.')],
    [T('2 · Genus tower', '2 · Torre de géneros'), T('One layer of zeros per genus g; the convergence plot shows r·gap per genus against the proved ceiling. The zoom shows the zeros near ζ₃.', 'Una capa de ceros por género g; la gráfica de convergencia muestra r·hueco por género frente al techo probado. El zoom muestra los ceros cerca de ζ₃.')],
    [T('3 · Riemann sphere', '3 · Esfera de Riemann'), T('The whole plane on a sphere: the symmetry q ↦ 1/q is the reflection through the equator (|q| = 1). The x-plane: green = real zeros, red = zeros on the circle.', 'Todo el plano sobre una esfera: la simetría q ↦ 1/q es la reflexión por el ecuador (|q| = 1). El plano x: verde = ceros reales, rojo = ceros del círculo.')],
    [T('4 · Hodge braids', '4 · Trenzas de Hodge'), T('Zeros of H̃(M̃₂; q, t) as t moves away from −1 (rank 2 only). If the cohomology were pure they would follow u = −u₀/t; the distance measures the mixing.', 'Ceros de H̃(M̃₂; q, t) cuando t se aleja de −1 (solo rango 2). Si la cohomología fuera pura seguirían u = −u₀/t; la distancia mide la mezcla.')],
    [T('5 · Roots of unity', '5 · Raíces de la unidad'), T('Exact values at q = ±1, i, ζ₃, ζ_m via residues mod q^m − 1, and the orbit counts of the cyclic sieving test.', 'Valores exactos en q = ±1, i, ζ₃, ζ_m por restos módulo q^m − 1, y los recuentos de órbitas de la prueba de tamizado cíclico.')]];
  const fmt = v => Array.isArray(v) ? (Math.abs(v[1]) < 1e-9 ? String(v[0]) : `${v[0]} ${v[1] < 0 ? '−' : '+'} ${Math.abs(v[1])}i`) : String(v);
  function resumenDatos(P) {
    const D = HRVREPORTE.datos(P), zs = HRV.raicesE(P.n, P.g), c = D.polinomio.coeficientes_q0_en_adelante;
    const mods = zs.map(([a, b]) => Math.hypot(a, b)), dentro = mods.filter(m => m < 1 - 1e-8).length, fuera = mods.filter(m => m > 1 + 1e-8).length;
    const big = c.reduce((m, s) => (s.replace('-', '').length > m.replace('-', '').length ? s : m), '0');
    const E = window.HRVPRUEBAS ? HRVPRUEBAS.obtener(P.n, P.g) : null;
    const ok = E ? E.pruebas.filter(p => p.ok).length : 0, et = { THEOREM: ['th', T('THEOREM', 'TEOREMA')], CERTIFIED: ['ce', T('CERTIFIED', 'CERTIFICADO')], OBSERVED: ['ob', T('OBSERVED', 'OBSERVADO')] };
    let h = `<h2 style="margin-top:12px">${T('Results in brief', 'Resultados en resumen')}</h2><ol>
<li>${T(`<b>The object.</b> Ẽ<sub>${P.n}</sub>(q) for genus ${P.g}: a palindromic polynomial of degree <b>${D.polinomio.grado}</b> = dim M̃<sub>${P.n}</sub>, with integer coefficients up to <b>${big.replace('-', '').length} digits</b>. Its value at q = 1 is the Euler characteristic, <b>${D.valores['E~(1)']}</b>.`,
      `<b>El objeto.</b> Ẽ<sub>${P.n}</sub>(q) en género ${P.g}: un polinomio palindrómico de grado <b>${D.polinomio.grado}</b> = dim M̃<sub>${P.n}</sub>, con coeficientes enteros de hasta <b>${big.replace('-', '').length} cifras</b>. Su valor en q = 1 es la característica de Euler, <b>${D.valores['E~(1)']}</b>.`)}</li>
<li>${T(`<b>Where its zeros are.</b> ${zs.length} zeros: <b>${D.ceros.reales}</b> real, <b>${D.ceros.en_circulo_unidad}</b> on |q| = 1, ${dentro} inside and ${fuera} outside the unit circle (paired by q ↦ 1/q). Moduli from ${Math.min(...mods).toFixed(4)} to ${Math.max(...mods).toFixed(4)}.`,
      `<b>Dónde están sus ceros.</b> ${zs.length} ceros: <b>${D.ceros.reales}</b> reales, <b>${D.ceros.en_circulo_unidad}</b> en |q| = 1, ${dentro} dentro y ${fuera} fuera del círculo unidad (emparejados por q ↦ 1/q). Módulos de ${Math.min(...mods).toFixed(4)} a ${Math.max(...mods).toFixed(4)}.`)}</li>
<li>${T(`<b>What was checked.</b> ${ok} of ${E ? E.pruebas.length : 0} checks for this state passed (table below). Each carries its status: proved, exact computation, or only observed in the data.`,
      `<b>Qué se ha comprobado.</b> ${ok} de ${E ? E.pruebas.length : 0} comprobaciones de este estado son correctas (tabla abajo). Cada una lleva su estado: probada, cálculo exacto, o solo observada en los datos.`)}</li>
<li>${T('<b>Why it looks like this.</b> See «The whole picture» and the explanation under each figure; the zero data are in the appendix.', '<b>Por qué se ve así.</b> Ver «Visión de conjunto» y la explicación bajo cada figura; los datos de los ceros están en el apéndice.')}</li></ol>`;
    if (E) h += `<table><tr><th></th><th>${T('status', 'estado')}</th><th>${T('check', 'comprobación')}</th><th>${T('value', 'valor')}</th><th>${T('expected', 'esperado')}</th></tr>` +
      E.pruebas.map(p => `<tr><td>${p.ok ? '✅' : '❌'}</td><td><span class="b ${et[p.est][0]}">${et[p.est][1]}</span></td><td>${p.que}</td><td class="mono">${esc(p.valor)}</td><td class="mono">${esc(p.esperado)}</td></tr>`).join('') + '</table>';
    h += `<h3>${T('Exact values', 'Valores exactos')}</h3><table>` + Object.entries(D.valores).filter(([k]) => !k.startsWith('residuos')).map(([k, v]) => `<tr><td class="mono">${esc(k.replace('E~', 'Ẽ'))}</td><td class="mono">${esc(fmt(v))}</td></tr>`).join('') + '</table>';
    h += `<h3>${T('How to read the figures', 'Cómo leer las figuras')}</h3><table>` + LEE.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('') + '</table>';
    return h;
  }
  function apendice(P) {
    const D = HRVREPORTE.datos(P), zs = D.ceros.lista_re_im;
    let h = `<section class="vista"><h2>${T('Appendix: data', 'Apéndice: datos')}</h2><p class="nota">${T('Zeros source', 'Fuente de los ceros')}: ${esc(D.ceros.fuente)}. ${T('Coefficients: exact (BigInt) from HRV (3.5.8)–(3.5.11).', 'Coeficientes: exactos (BigInt) de HRV (3.5.8)–(3.5.11).')}</p>`;
    h += `<h3>${T('Coefficients of', 'Coeficientes de')} Ẽ<sub>${P.n}</sub>, q<sup>0</sup> … q<sup>${D.polinomio.grado}</sup></h3><p class="mono" style="word-break:break-all">${D.polinomio.coeficientes_q0_en_adelante.join(', ')}</p>`;
    h += `<h3>${T('Zeros', 'Ceros')} (${zs.length})</h3><table class="ceros"><tr><th>#</th><th>Re q</th><th>Im q</th><th>|q|</th></tr>` +
      zs.map(([a, b], i) => `<tr><td>${i + 1}</td><td class="mono">${a.toFixed(10)}</td><td class="mono">${b.toFixed(10)}</td><td class="mono">${Math.hypot(a, b).toFixed(10)}</td></tr>`).join('') + '</table></section>';
    return h;
  }
  const CSS = `*{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:A4;margin:14mm}body{font:10.5pt/1.45 system-ui,Segoe UI,sans-serif;color:#111;margin:0}
h1{font-size:18pt;margin:0 0 4px}h2{font-size:13.5pt;margin:0 0 4px;border-bottom:2px solid #333;padding-bottom:2px}
h3{font-size:11.5pt;margin:10px 0 4px}.nota{color:#555;font-size:9pt}.mono{font-family:Consolas,monospace;font-size:8.5pt;color:#444}
.vista{break-before:page}.figs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.figs img{max-width:100%;max-height:105mm;border:1px solid #ccc}
.figs.dos img{max-width:49%}ul{margin:4px 0 6px 18px;padding:0}li{margin:1px 0}
.b{display:inline-block;font-size:7.5pt;font-weight:700;padding:0 4px;border-radius:3px;color:#fff;vertical-align:1px}
.b.th{background:#2b8a3e}.b.ce{background:#1971c2}.b.ob{background:#e8590c}.pr-estado{break-inside:avoid;margin:4px 0}
.caja{border:1px solid #bbb;border-radius:6px;padding:6px 10px;margin:6px 0}.mal{color:#c92a2a;font-weight:700}
button,.prueba,.pruebas{display:none!important}.v5{border:1px solid #ddd;padding:4px;margin:3px 0}
table{border-collapse:collapse;font-size:9pt}td,th{border:1px solid #ccc;padding:2px 5px}`;
  function vistas() {
    const out = [];
    document.querySelectorAll('main section').forEach(s => {
      const h = s.querySelector('.cab h2'); if (!h) return;
      const imgs = [...s.querySelectorAll('canvas')].filter(c => c.width > 10 && c.offsetParent !== null).map(c => {
        try { return c.toDataURL('image/png'); } catch (e) { return null; } }).filter(Boolean);
      const lema = s.querySelector('.cab .lema'), ex = s.querySelector('.explica [id^="ex-"]');
      out.push({ titulo: h.innerText.trim(), lema: lema ? lema.innerText.trim() : '', imgs, texto: ex ? ex.innerHTML : '' });
    });
    return out;
  }
  function html(extra) {
    const P = HRVLAB.P, ahora = new Date();
    if (window.HRVPRUEBAS) HRVPRUEBAS.correr(P);
    const enlace = location.origin + location.pathname + '?lang=' + (window.LANG || 'en') + '#' + Object.entries(P).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    const s = window.HRVPRUEBAS ? HRVPRUEBAS.resumen() : null;
    let b = `<h1>${T('HRV lab — report', 'Lab HRV — informe')}: Ẽ<sub>${P.n}</sub>, g = ${P.g}</h1>
<p class="nota">${T('Generated', 'Generado')} ${esc(ahora.toLocaleString())} · Hausel–Rodriguez-Villegas, Invent. Math. 174 (2008), arXiv:math/0612668</p>
<p class="nota">${T('Status labels', 'Etiquetas')}: <span class="b th">${T('THEOREM', 'TEOREMA')}</span> ${T('proved', 'probado')} · <span class="b ce">${T('CERTIFIED', 'CERTIFICADO')}</span> ${T('exact computation', 'cálculo exacto')} · <span class="b ob">${T('OBSERVED', 'OBSERVADO')}</span> ${T('seen in the data, not proved', 'visto en los datos, no probado')}</p>
<div class="caja"><b>${T('Parameters', 'Parámetros')}</b> <span class="mono">${esc(JSON.stringify(P))}</span><br><b>${T('Reproduce', 'Reproducir')}:</b> <span class="mono">${esc(enlace)}</span></div>`;
    if (s) b += `<div class="caja"><b>🧪 ${T('Checks run in this session', 'Pruebas realizadas en esta sesión')}:</b> ${s.estados} ${T('states', 'estados')}, ${s.pruebas} ${T('checks', 'comprobaciones')} (${s.teoremas.length} ${T('theorem', 'teorema')}, ${s.certificadas.length} ${T('certified', 'certificadas')}, ${s.observadas.length} ${T('observed', 'observadas')}) — <span class="${s.fallos.length ? 'mal' : ''}">${s.fallos.length} ${T('failed', 'fallidas')}</span>, ${s.demos} demos.</div>`;
    if (extra && extra.demo) b += `<h3>▶ ${T('Demo', 'Demo')}: ${esc(extra.demo)}</h3><ul>${extra.resultado.map(l => '<li>' + l + '</li>').join('')}</ul>`;
    try { b += resumenDatos(P); } catch (e) { b += `<p class="mal">${T('Results summary failed', 'Falló el resumen de resultados')}: ${esc(e.message)}</p>`; }
    const res = document.getElementById('ex-resumen');
    if (res) b += `<h2 style="margin-top:12px">${T('The whole picture', 'Visión de conjunto')}</h2>${res.innerHTML}`;
    for (const v of vistas()) {
      b += `<section class="vista"><h2>${esc(v.titulo)}</h2>${v.lema ? `<p class="nota">${esc(v.lema)}</p>` : ''}` +
        `<div class="figs${v.imgs.length > 1 ? ' dos' : ''}">${v.imgs.map(u => `<img src="${u}">`).join('')}</div>` +
        (v.texto ? `<h3>💡 ${T('What you see, and why', 'Qué se ve y por qué')}</h3>${v.texto}` : '') + '</section>';
    }
    if (window.HRVPRUEBAS) b += `<section class="vista"><h2>🧪 ${T('All checks of this session', 'Todas las pruebas de esta sesión')}</h2>${HRVPRUEBAS.tabla()}</section>`;
    try { b += apendice(P); } catch (e) { b += `<p class="mal">${T('Data appendix failed', 'Falló el apéndice de datos')}: ${esc(e.message)}</p>`; }
    return `<!DOCTYPE html><html lang="${window.LANG || 'en'}"><head><meta charset="utf-8"><title>hrv_lab_n${P.n}_g${P.g}</title><style>${CSS}</style></head><body>${b}</body></html>`;
  }
  function imprimir(extra) {
    let f = document.getElementById('marco-pdf');
    if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'marco-pdf';
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.onload = () => { setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { throw new Error(T('could not open the print dialog: ', 'no se pudo abrir el diálogo de impresión: ') + e.message); } }, 300); };
    f.srcdoc = html(extra);
  }
  window.HRVPDF = { html, imprimir };
})();

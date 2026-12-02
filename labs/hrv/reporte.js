(function () {
  'use strict';
  const T = window.T || (e => e);
  function aMd(html) {
    const d = document.createElement('div'); d.innerHTML = html;
    d.querySelectorAll('.b').forEach(b => { b.textContent = '[' + b.textContent.trim() + ']'; });
    d.querySelectorAll('sup').forEach(s => { s.textContent = '^' + s.textContent; });
    d.querySelectorAll('sub').forEach(s => { s.textContent = '_' + s.textContent; });
    d.querySelectorAll('b').forEach(s => { s.textContent = '**' + s.textContent + '**'; });
    d.querySelectorAll('li li').forEach(l => { l.insertAdjacentText('afterbegin', '\n    - '); });
    d.querySelectorAll('li').forEach(l => { if (!l.parentElement.closest('li')) l.insertAdjacentText('afterbegin', '\n- '); });
    d.querySelectorAll('p, .v5, .titular, .hilo').forEach(p => { p.insertAdjacentText('afterbegin', '\n\n'); });
    d.querySelectorAll('button').forEach(b => b.remove());
    return d.textContent.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  }
  const sec = id => { const e = document.getElementById(id); return e ? aMd(e.innerHTML) : ''; };
  function datos(P) {
    const n = P.n, g = P.g, c = HRV.Etilde(n, g), zs = HRV.raicesE(n, g);
    const mu = HRV.mobius(n), chi = c.reduce((a, v) => a + v, 0n), chiT = BigInt(mu) * BigInt(n) ** BigInt(2 * g - 3);
    let em1 = 0n; c.forEach((v, k) => { em1 += k % 2 ? -v : v; });
    const pal = c.every((v, k) => v === c[c.length - 1 - k]);
    const val = m => HRV.evalRaiz(c, m, 1).map(x => +x.toPrecision(12));
    const enC = zs.filter(([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-8).length, re = zs.filter(([, b]) => Math.abs(b) < 1e-9).length;
    const fuente = (typeof CEROS !== 'undefined' && CEROS[n + ',' + g]) ? 'mpmath polyroots, 60 digits (precomputed, ceros.js)' : 'Aberth–Ehrlich in double precision (JS)';
    return {
      parametros: Object.assign({}, P),
      polinomio: { nombre: `E~_${n}(q), g = ${g}`, grado: c.length - 1, coeficientes_q0_en_adelante: c.map(String) },
      comprobaciones: [
        { que: 'E~(1) = mu(n) n^(2g-3)  (HRV Cor. 1.1.1)', valor: String(chi), esperado: String(chiT), ok: chi === chiT },
        { que: 'palindromy (curious Poincaré duality, HRV (3.5.12))', ok: pal },
        { que: 'number of zeros = degree', valor: zs.length, esperado: c.length - 1, ok: zs.length === c.length - 1 }],
      valores: { 'E~(1)': String(chi), 'E~(-1)': String(em1), 'E~(i)': val(4), 'E~(zeta_3)': val(3), [`E~(zeta_${P.m})`]: val(P.m),
        [`residuos mod q^${P.m}-1`]: HRV.restos(c, P.m).map(String) },
      ceros: { fuente, total: zs.length, en_circulo_unidad: enC, reales: re, lista_re_im: zs.map(([a, b]) => [+a.toPrecision(15), +b.toPrecision(15)]) }
    };
  }
  function sesionMd() {
    if (!window.HRVPRUEBAS) return '';
    HRVPRUEBAS.correr(HRVLAB.P);
    const R = HRVPRUEBAS.registro, s = HRVPRUEBAS.resumen(), et = { THEOREM: T('THEOREM', 'TEOREMA'), CERTIFIED: T('CERTIFIED', 'CERTIFICADO'), OBSERVED: T('OBSERVED', 'OBSERVADO') };
    let md = `## ${T('Checks run in this session', 'Pruebas realizadas en esta sesión')}\n\n`;
    md += `${s.estados} ${T('states computed', 'estados calculados')}, ${s.pruebas} ${T('checks', 'comprobaciones')} (${s.teoremas.length} ${et.THEOREM}, ${s.certificadas.length} ${et.CERTIFIED}, ${s.observadas.length} ${et.OBSERVED}), **${s.fallos.length} ${T('failed', 'fallidas')}**, ${s.demos} ${T('demos', 'demos')}.\n\n`;
    if (s.fallos.length) md += `**${T('Failures', 'Fallos')}:**\n\n` + s.fallos.map(p => `- ❌ n = ${p.n}, g = ${p.g}: [${et[p.est]}] ${p.que} — ${p.valor} (${T('expected', 'esperado')} ${p.esperado})`).join('\n') + '\n\n';
    for (const k of R.orden) {
      const e = R.estados[k];
      md += `### n = ${e.n}, g = ${e.g}\n\n` + e.pruebas.map(p => `- ${p.ok ? '✅' : '❌'} [${et[p.est]}] ${p.que}${p.valor ? ` — ${p.valor}${p.esperado ? ` (${T('expected', 'esperado')} ${p.esperado})` : ''}` : ''}`).join('\n') + '\n\n';
    }
    for (const d of R.demos) md += `### ▶ ${T('Demo', 'Demo')}: ${d.demo}\n\n` + d.resultado.map(l => '- ' + aMd(l)).join('\n') + '\n\n';
    return md;
  }
  function descargar(extra) {
    const P = HRVLAB.P, D = datos(P), ahora = new Date();
    const enlace = location.origin + location.pathname + '?lang=' + (window.LANG || 'en') + '#' + Object.entries(P).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    const ok = D.comprobaciones.every(c => c.ok);
    let md = `# ${T('HRV lab — report', 'Lab HRV — informe')}: Ẽ_${P.n}, g = ${P.g}\n\n`;
    md += `${T('Generated', 'Generado')}: ${ahora.toISOString()} · ${T('source', 'fuente')}: Hausel–Rodriguez-Villegas, Invent. Math. 174 (2008), arXiv:math/0612668\n\n`;
    md += `${T('Status labels', 'Etiquetas de estado')}: [${T('THEOREM', 'TEOREMA')}] ${T('proved', 'probado')} · [${T('CERTIFIED', 'CERTIFICADO')}] ${T('exact computation', 'cálculo exacto')} · [${T('OBSERVED', 'OBSERVADO')}] ${T('seen in the data, not proved', 'visto en los datos, no probado')}.\n\n`;
    md += `## ${T('How to reproduce', 'Cómo reproducirlo')}\n\n${T('Open this link (it restores every parameter):', 'Abre este enlace (restaura todos los parámetros):')}\n\n${enlace}\n\n`;
    md += '```json\n' + JSON.stringify(D.parametros) + '\n```\n\n';
    md += `${T('Checks run when this report was made', 'Comprobaciones hechas al generar este informe')}: **${ok ? T('all passed', 'todas correctas') : T('SOME FAILED', 'ALGUNA HA FALLADO')}**\n\n`;
    md += D.comprobaciones.map(c => `- ${c.ok ? '✅' : '❌'} ${c.que}${c.valor !== undefined ? `: ${c.valor} (${T('expected', 'esperado')} ${c.esperado})` : ''}`).join('\n') + '\n\n';
    md += sesionMd();
    if (extra && extra.demo) {
      md += `## ${T('Demo', 'Demo')}: ${extra.demo}\n\n### ${T('Steps', 'Pasos')}\n\n` + extra.pasos.map((s, i) => `${i + 1}. ${aMd(s)}`).join('\n') + '\n\n';
      md += `### ${T('Result', 'Resultado')}\n\n` + extra.resultado.map(l => '- ' + aMd(l)).join('\n') + '\n\n';
    }
    md += `## ${T('Conclusions (what the lab says for these parameters)', 'Conclusiones (lo que dice el lab con estos parámetros)')}\n\n`;
    md += `### ${T('The whole picture', 'Visión de conjunto')}\n\n${sec('ex-resumen')}\n\n`;
    for (const [id, t] of [['ex-paisaje', T('1 · Landscape', '1 · Paisaje')], ['ex-torre', T('2 · Genus tower', '2 · Torre de géneros')], ['ex-esfera', T('3 · Riemann sphere', '3 · Esfera de Riemann')], ['ex-trenzas', T('4 · Hodge braids', '4 · Trenzas de Hodge')], ['ex-arit', T('5 · Roots of unity', '5 · Raíces de la unidad')]])
      md += `### ${t}\n\n${sec(id)}\n\n`;
    md += `## ${T('Data', 'Datos')}\n\n${T('Exact coefficients (BigInt, from HRV (3.5.8)–(3.5.11)), values at roots of unity (exact via residues), and the zeros used for every count above.', 'Coeficientes exactos (BigInt, de HRV (3.5.8)–(3.5.11)), valores en raíces de la unidad (exactos por restos) y los ceros usados en todos los recuentos de arriba.')}\n\n`;
    md += '```json\n' + JSON.stringify({ polinomio: D.polinomio, valores: D.valores, ceros: D.ceros }, null, 1) + '\n```\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
    a.download = `hrv_lab_${extra && extra.id ? extra.id + '_' : ''}n${P.n}_g${P.g}_${ahora.toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a); a.click(); a.remove();
    return md;
  }
  window.HRVREPORTE = { descargar, datos, aMd, sesionMd };
})();

// encaje: controlador GENÉRICO de una página de pieza de la vitrina (plantilla estándar): lee el bloque JSON #datos
//   (nodos y aristas de la prueba, rótulos del idioma, enlace base al fichero Lean) y monta el mapa (comun/mapa.js), su
//   panel, el resaltado desde el esbozo (elementos con data-nodos) y, si la pieza trae window.Calc, la comprobación
//   numérica. Nada de esta hoja es de Legendre: lo propio de la pieza va en #datos y en calc.js.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const D = JSON.parse($('datos').textContent), R = D.rotulos;
  const nodos = D.nodos.map(n => ({ ...n, sub: n.clase === 'propio' ? n.lean : null }));
  const porId = new Map(nodos.map(n => [n.id, n]));
  const svg = $('mapa');

  function panel(id) {
    const n = porId.get(id);
    const usa = D.aristas.filter(a => a[1] === id).map(a => a[0]), usan = D.aristas.filter(a => a[0] === id).map(a => a[1]);
    const chip = i => `<button class="enl" data-n="${i}">${porId.get(i).etiqueta}</button>`;
    const enlace = n.linea ? `<a href="${D.fuente}#L${n.linea}">${R.linea} ${n.linea} ↗</a>`
      : `<a href="https://leanprover-community.github.io/mathlib4_docs/find/?pattern=${encodeURIComponent(n.lean)}#doc">${R.doc} ↗</a>`;
    $('panel').innerHTML = `<p class="pn-clase ${n.clase}">${n.clase === 'mathlib' ? R.mathlib : R.propio}</p>
      <h3>${n.etiqueta}</h3><code class="pn-lean">${n.lean}</code><p>${n.texto}</p>
      ${usa.length ? `<p class="pn-rel"><span>${R.usa}</span>${usa.map(chip).join('')}</p>` : ''}
      ${usan.length ? `<p class="pn-rel"><span>${R.loUsan}</span>${usan.map(chip).join('')}</p>` : ''}
      <p class="pn-enl">${enlace}</p>`;
    $('panel').querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => elegir(b.dataset.n)));
    document.querySelectorAll('[data-nodos]').forEach(p => p.classList.toggle('activo', p.dataset.nodos.split(' ').includes(id)));
  }
  function elegir(id) { Mapa.elegir(svg, id); panel(id); }
  Mapa.dibujar(svg, nodos, D.aristas, { alElegir: panel });
  document.querySelectorAll('[data-nodos]').forEach(p => {
    const ids = p.dataset.nodos.split(' ');
    p.addEventListener('click', () => elegir(ids[0]));
    p.addEventListener('pointerenter', () => { svg.classList.add('foco'); svg.querySelectorAll('.mapa-nodo').forEach(g => g.classList.toggle('vecino', ids.includes(g.dataset.id))); });
    p.addEventListener('pointerleave', () => elegir(svg.dataset.elegido));
  });
  elegir(D.inicial);

  // comprobación numérica (si la pieza la trae)
  if (window.Calc && $('calc-x')) {
    const tagL = `<span class="tag tag-lean">✔ Lean</span>`, tagN = `<span class="tag tag-calc">${R.navegador}</span>`;
    const pinta = () => {
      const x = Math.max(D.calc.min, Math.min(D.calc.max, Math.floor(+$('calc-x').value || D.calc.min)));
      const r = Calc(x, R);
      $('calc-out').innerHTML = r.filas.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('') +
        `<span class="${r.ok ? 'ok' : 'mal'}">${r.ok ? '= ✓' : '≠'}</span>` + (D.calc.lean.includes(x) ? tagL : tagN);
      $('calc-det').innerHTML = r.detalle || '';
    };
    $('calc-x').addEventListener('input', pinta);
    pinta();
  }

  // abierta como fichero, un enlace a carpeta («es/», «../») muestra la carpeta: apuntar a su index.html
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (!/^[a-z]+:/i.test(h) && h.endsWith('/')) a.setAttribute('href', h + 'index.html');
    });
  }
})();

(function () {
  'use strict';
  const PASOS = [
    { sec: 'Start', sec_es: 'Inicio', t: 'The question', t_es: 'La pregunta', obj: '.heroe',
      x: 'Point counts of character varieties over 𝔽<sub>q</sub> are polynomials in q. This lab evaluates them at any complex q and draws them. The six cards sum up what the pictures show, each with its status.',
      x_es: 'El número de puntos de las variedades de caracteres sobre 𝔽<sub>q</sub> son polinomios en q. Este lab los evalúa en cualquier q complejo y los dibuja. Las seis tarjetas resumen lo que muestran las figuras, cada una con su estado.' },
    { sec: 'Start', sec_es: 'Inicio', t: 'The controls', t_es: 'Los controles', obj: '.mando',
      x: 'This bar stays on top while you scroll. <b>rank n</b> and <b>genus g</b> choose the polynomial (each n has a maximum g). <b>window</b> zooms the plane, and <b>order m</b> marks the m-th roots of unity. The tabs jump to the five views.',
      x_es: 'Esta barra se queda arriba mientras te desplazas. <b>rango n</b> y <b>género g</b> eligen el polinomio (cada n tiene un g máximo). <b>ventana</b> hace zoom en el plano, y <b>orden m</b> marca las raíces m-ésimas de la unidad. Las pestañas saltan a las cinco vistas.' },
    { sec: 'Start', sec_es: 'Inicio', t: 'Read the explanations', t_es: 'Lee las explicaciones', obj: '#ex-paisaje',
      x: 'Each view has a box <b>What you see, and why</b>. It rewrites itself when you change a parameter: the numbers for your choice, the reason in one or two lines, its status, and how it connects to the other views.',
      x_es: 'Cada vista tiene un cuadro <b>Qué ves y por qué</b>. Se reescribe solo cuando cambias un parámetro: las cifras de tu elección, la razón en una o dos líneas, su estado y cómo se conecta con las otras vistas.' },
    { sec: '1 · Landscape', sec_es: '1 · Paisaje', t: 'Rotate the 3D picture', t_es: 'Gira la figura en 3D', obj: '#c3-paisaje', estado: { n: 2, g: 6, w: 2.4, color: 'tipos', atr: true, tienda: false },
      x: 'Drag to rotate, use the wheel to zoom, double-click to switch auto-rotation. The height is log|Ẽ| per degree, so each zero is a well. The colours are the four character types of GL<sub>2</sub>(𝔽<sub>q</sub>).',
      x_es: 'Arrastra para girar, usa la rueda para hacer zoom y haz doble clic para activar o parar el giro automático. La altura es log|Ẽ| por grado, así que cada cero es un pozo. Los colores son los cuatro tipos de carácter de GL<sub>2</sub>(𝔽<sub>q</sub>).' },
    { sec: '1 · Landscape', sec_es: '1 · Paisaje', t: 'g = 2: the golden ratio', t_es: 'g = 2: la razón áurea', obj: '#c2-paisaje', estado: { n: 2, g: 2, w: 2.2 },
      x: 'Six zeros: ±φ and ±1/φ on the real axis, ±i on the unit circle. Move the pointer over the 2D picture to read q, |Ẽ|, the dominant type and the nearest zero.',
      x_es: 'Seis ceros: ±φ y ±1/φ sobre el eje real, ±i sobre la circunferencia unidad. Mueve el puntero sobre la figura 2D para leer q, |Ẽ|, el tipo dominante y el cero más cercano.' },
    { sec: '1 · Landscape', sec_es: '1 · Paisaje', t: 'Raise the genus', t_es: 'Sube el género', obj: '#c3-paisaje', estado: { n: 2, g: 24, w: 2.4, tienda: true },
      x: 'At g = 24 the zeros line up along the white borders, and the relief approaches the white wire «tent», the limit as g → ∞. The creases of the tent are where two character types tie.',
      x_es: 'Con g = 24 los ceros se alinean a lo largo de las fronteras blancas, y el relieve se acerca a la «tienda» de alambre blanco, el límite cuando g → ∞. Los pliegues de la tienda son donde dos tipos de carácter empatan.' },
    { sec: '1 · Landscape', sec_es: '1 · Paisaje', t: 'Other ranks', t_es: 'Otros rangos', obj: '#c2-paisaje', estado: { n: 3, g: 4, color: 'arg', tienda: false },
      x: 'For n = 3 the four-term picture is not available, so the colour is the argument of Ẽ: one turn of the colour wheel around each simple zero. Whether other ranks also have limit curves is open.',
      x_es: 'Para n = 3 no está disponible la figura de cuatro términos, así que el color es el argumento de Ẽ: una vuelta de la rueda de color alrededor de cada cero simple. Si los otros rangos también tienen curvas límite es una pregunta abierta.' },
    { sec: '2 · Genus tower', sec_es: '2 · Torre de géneros', t: 'Zeros flowing to the borders', t_es: 'Ceros que fluyen hacia las fronteras', obj: '#c3-torre', estado: { n: 2, G: 30, color: 'tipos' },
      x: 'One layer per genus, from g = 2 (blue, bottom) to g = 30 (red, top). The black curves at the top are the borders. Rotate it to see the layers converge.',
      x_es: 'Una capa por género, de g = 2 (azul, abajo) a g = 30 (rojo, arriba). Las curvas negras de arriba son las fronteras. Gírala para ver cómo convergen las capas.' },
    { sec: '2 · Genus tower', sec_es: '2 · Torre de géneros', t: 'How close, and why', t_es: 'Cuánto se acercan, y por qué', obj: '#c2-torre',
      x: 'Red: r × (gap between the two largest terms) at the worst zero. The dashed line log 5 is a proved ceiling: at a zero, the largest term cannot exceed the sum of the other three.',
      x_es: 'Rojo: r × (hueco entre los dos términos mayores) en el peor cero. La línea discontinua log 5 es un techo probado: en un cero, el término mayor no puede superar la suma de los otros tres.' },
    { sec: '3 · Riemann sphere', sec_es: '3 · Esfera de Riemann', t: 'The whole plane at once', t_es: 'Todo el plano de una vez', obj: '#c3-esfera', estado: { n: 2, g: 12 },
      x: '0 at the south pole, ∞ at the north pole, |q| = 1 on the equator. The duality q ↦ 1/q is a half-turn about the gold axis. Rotate it and check that the zeros come in symmetric pairs.',
      x_es: '0 en el polo sur, ∞ en el polo norte, |q| = 1 en el ecuador. La dualidad q ↦ 1/q es un giro de media vuelta alrededor del eje dorado. Gírala y comprueba que los ceros vienen en pares simétricos.' },
    { sec: '3 · Riemann sphere', sec_es: '3 · Esfera de Riemann', t: 'Quotient by the symmetry', t_es: 'Cociente por la simetría', obj: '#c2-esfera',
      x: 'With x = q + 1/q the unit circle becomes the black segment [−2, 2]. A circle question becomes a real-root question, and that is how the counts are certified.',
      x_es: 'Con x = q + 1/q la circunferencia unidad se convierte en el segmento negro [−2, 2]. Una pregunta sobre la circunferencia pasa a ser una pregunta sobre raíces reales, y así se certifican los recuentos.' },
    { sec: '4 · Hodge braids', sec_es: '4 · Trenzas de Hodge', t: 'Watch the zeros move with t', t_es: 'Mira cómo se mueven los ceros con t', obj: '#c3-trenzas', estado: { bg: 4, camino: 'real', tend: -0.35, s: 0 }, animar: true,
      x: 'Each thread is a zero of the mixed Hodge polynomial H(q, t), starting from the E-polynomial at t = −1. Grey: where a <i>pure</i> cohomology would send them. The gap between colour and grey is the impurity.',
      x_es: 'Cada hilo es un cero del polinomio de Hodge mixto H(q, t), que parte del polinomio E en t = −1. Gris: adónde los enviaría una cohomología <i>pura</i>. El hueco entre el color y el gris es la impureza.' },
    { sec: '4 · Hodge braids', sec_es: '4 · Trenzas de Hodge', t: 'Around the circle t = −e^{iφ}', t_es: 'Alrededor de la circunferencia t = −e^{iφ}', obj: '#c2-trenzas', estado: { bg: 3, camino: 'circulo', phi: 1, s: 1 },
      x: 'Now t runs from −1 to +1 along the unit circle. Under purity the zeros would only rotate (hollow circles). Use the <b>position</b> slider to scrub.',
      x_es: 'Ahora t va de −1 a +1 por la circunferencia unidad. Con pureza, los ceros solo girarían (círculos huecos). Usa el deslizador <b>posición</b> para recorrerlo.' },
    { sec: '4 · Hodge braids', sec_es: '4 · Trenzas de Hodge', t: 'Weight versus degree', t_es: 'Peso frente a grado', obj: '#c2-pesos',
      x: 'Each dot is a monomial h·q<sup>p</sup>t<sup>k</sup>. The diagonal k = 2p is the pure part (red); everything else is mixed.',
      x_es: 'Cada punto es un monomio h·q<sup>p</sup>t<sup>k</sup>. La diagonal k = 2p es la parte pura (roja); todo lo demás es mixto.' },
    { sec: '5 · Roots of unity', sec_es: '5 · Raíces de la unidad', t: 'Ẽ(i) = 0 in even genus', t_es: 'Ẽ(i) = 0 en género par', obj: '#tabla-arit', estado: { n: 2, g: 4, m: 4 },
      x: 'Exact values at q = 1, −1, i, ζ<sub>3</sub> and ζ<sub>m</sub>, the residues mod q<sup>m</sup> − 1, and the cyclic-sieving orbit test.',
      x_es: 'Valores exactos en q = 1, −1, i, ζ<sub>3</sub> y ζ<sub>m</sub>, los restos módulo q<sup>m</sup> − 1 y la prueba de órbitas de la criba cíclica.' },
    { sec: '5 · Roots of unity', sec_es: '5 · Raíces de la unidad', t: 'The value at q = −1', t_es: 'El valor en q = −1', obj: '#tabla-q1',
      x: 'For odd n the values fit ((n+1)·4<sup>(n−1)(g−1)</sup> − 1)/n. This is OBSERVED, not proved, and not in HRV.',
      x_es: 'Para n impar los valores encajan con ((n+1)·4<sup>(n−1)(g−1)</sup> − 1)/n. Esto es OBSERVADO, no probado, y no está en HRV.' },
    { sec: '5 · Roots of unity', sec_es: '5 · Raíces de la unidad', t: 'Cyclotomic fingerprint', t_es: 'Huella ciclotómica', obj: '#c2-ciclo', estado: { n: 4, g: 3 },
      x: 'Which Φ<sub>m</sub> divide Ẽ<sub>n</sub>, genus by genus. For n = 4 the column m = 1 lights up: Ẽ<sub>4</sub> has the factor (q − 1)<sup>2(g−1)</sup>, OBSERVED for g ≤ 5.',
      x_es: 'Qué Φ<sub>m</sub> dividen a Ẽ<sub>n</sub>, género a género. Para n = 4 se ilumina la columna m = 1: Ẽ<sub>4</sub> tiene el factor (q − 1)<sup>2(g−1)</sup>, OBSERVADO para g ≤ 5.' },
    { sec: 'Tools', sec_es: 'Herramientas', t: 'Enlarge any figure', t_es: 'Amplía cualquier figura', obj: '#c3-paisaje', estado: { n: 2, g: 10 }, boton: true,
      x: 'Every picture has a ⤢ button in its corner that opens it in a large window. Close it with Esc or ✕.',
      x_es: 'Cada figura tiene un botón ⤢ en la esquina que la abre en una ventana grande. Ciérrala con Esc o ✕.' },
    { sec: 'Tools', sec_es: 'Herramientas', t: 'Share and export', t_es: 'Comparte y exporta', obj: '.acc',
      x: '🔗 copies a link that restores exactly these values. ⬇ downloads the zeros as CSV. The example buttons set up interesting cases, and 🎲 picks one at random.',
      x_es: '🔗 copia un enlace que restaura exactamente estos valores. ⬇ descarga los ceros en CSV. Los botones de ejemplo preparan casos interesantes, y 🎲 elige uno al azar.' }];

  const $ = s => document.querySelector(s);
  let i = 0, enTour = false;
  function desplazar(el) {
    const barra = $('.mando'), alto = barra ? 47 + barra.offsetHeight : 150; // la barra se pega a top: 47px
    const panel = el.closest('.panel'), ctl = panel && panel.querySelector('.ctl');
    let arriba = el.getBoundingClientRect().top;
    if (ctl) { const c = ctl.getBoundingClientRect().top; if (c < arriba && arriba - c < 260) arriba = c; }
    window.scrollTo({ top: window.scrollY + arriba - alto - 12, behavior: 'smooth' });
  }
  window.HRVSCROLL = desplazar;
  function foco(sel) {
    document.querySelectorAll('.foco').forEach(e => e.classList.remove('foco'));
    const el = $(sel); if (!el) return;
    const caja = el.closest('.lienzo') || el;
    caja.classList.add('foco');
    desplazar(caja);
    setTimeout(() => caja.classList.remove('foco'), 4200);
  }
  function mostrar(k) {
    const p = PASOS[k];
    if (p.estado) HRVLAB.aplicar(p.estado);
    if (p.animar) setTimeout(HRVLAB.animar, 600);
    foco(p.obj);
    if (p.boton) { const b = ($(p.obj).closest('.lienzo') || document).querySelector('.abrir'); if (b) { b.classList.add('foco'); setTimeout(() => b.classList.remove('foco'), 4200); } }
  }
  function tarjeta() {
    const p = PASOS[i], c = $('#tour');
    c.dataset.mini = `🧭 ${T('tour', 'recorrido')} ${i + 1}/${PASOS.length}`;
    c.innerHTML = `<div class="tour-sec">${T(p.sec, p.sec_es)} · ${i + 1} / ${PASOS.length} <button class="plegar" title="${T('fold to the side', 'plegar al lado')}">⇥</button></div><div class="tour-t">${T(p.t, p.t_es)}</div><div class="tour-x">${T(p.x, p.x_es)}</div>
      <div class="tour-prog"><span style="width:${100 * (i + 1) / PASOS.length}%"></span></div>
      <div class="tour-bar"><button id="tour-ant" ${i ? '' : 'disabled'}>← ${T('Back', 'Atrás')}</button><button id="tour-sig" class="primario">${i + 1 < PASOS.length ? T('Next', 'Siguiente') + ' →' : T('Finish', 'Terminar') + ' ✓'}</button><button id="tour-fin" title="${T('close', 'cerrar')}">✕</button></div>`;
    c.classList.add('on');
    $('#tour-ant').onclick = () => { if (i) { i--; tarjeta(); mostrar(i); } };
    $('#tour-sig').onclick = () => { if (i + 1 < PASOS.length) { i++; tarjeta(); mostrar(i); } else cerrarTour(); };
    $('#tour-fin').onclick = cerrarTour;
  }
  function abrirTour(k) { enTour = true; document.body.classList.add('carril'); HRVLAB.calcular(); i = k || 0; cerrarGuia(); tarjeta(); mostrar(i); }
  function cerrarTour() { enTour = false; $('#tour').classList.remove('on'); if (document.body.classList.contains('carril')) { document.body.classList.remove('carril'); HRVLAB.calcular(); } }
  function abrirGuia() { $('#guia').classList.add('on'); $('#velo-guia').classList.add('on'); }
  function cerrarGuia() { $('#guia').classList.remove('on'); $('#velo-guia').classList.remove('on'); }
  window.addEventListener('DOMContentLoaded', () => {
    if (location.search.includes('nostart')) return;
    const g = document.createElement('aside'); g.id = 'guia';
    let h = `<div class="guia-cab"><b>❓ ${T('How to use this lab', 'Cómo se usa este lab')}</b><button id="guia-x" title="${T('close', 'cerrar')}">✕</button></div>
      <p class="guia-int">${T(`Each item has a <b>▶ Show me</b> button: it sets the lab to a demo, takes you to the picture and highlights it. Or follow the guided tour (${PASOS.length} short steps, ← → keys).`,
        `Cada apartado tiene un botón <b>▶ Muéstramelo</b>: pone el lab en una demo, te lleva a la figura y la resalta. O sigue el recorrido guiado (${PASOS.length} pasos cortos, teclas ← →).`)}</p>
      <button class="primario guia-tour" id="guia-tour">▶ ${T('Start the guided tour', 'Empezar el recorrido guiado')}</button>`;
    let sec = '';
    PASOS.forEach((p, k) => {
      if (p.sec !== sec) { sec = p.sec; h += `<div class="guia-sec">${T(p.sec, p.sec_es)}</div>`; }
      h += `<div class="guia-item"><div class="guia-t">${T(p.t, p.t_es)}</div><div class="guia-x">${T(p.x, p.x_es)}</div><button data-k="${k}" class="guia-ver">▶ ${T('Show me', 'Muéstramelo')}</button></div>`;
    });
    g.innerHTML = h; document.body.appendChild(g);
    const v = document.createElement('div'); v.id = 'velo-guia'; v.onclick = cerrarGuia; document.body.appendChild(v);
    const t = document.createElement('div'); t.id = 'tour'; document.body.appendChild(t);
    $('#guia-x').onclick = cerrarGuia; $('#guia-tour').onclick = () => abrirTour(0);
    g.querySelectorAll('.guia-ver').forEach(b => { b.onclick = () => { cerrarGuia(); mostrar(+b.dataset.k); }; });
    document.querySelectorAll('.btn-guia').forEach(b => { b.onclick = abrirGuia; });
    document.querySelectorAll('.btn-tour').forEach(b => { b.onclick = () => abrirTour(0); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { cerrarGuia(); cerrarTour(); }
      if (enTour && e.key === 'ArrowRight') $('#tour-sig').click();
      if (enTour && e.key === 'ArrowLeft') $('#tour-ant').click();
    });
  });
  window.HRVGUIA = { PASOS, abrirTour, abrirGuia };
})();

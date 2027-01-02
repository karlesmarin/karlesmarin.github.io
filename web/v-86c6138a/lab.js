// encaje: web de blueprints (no investigación). El motor de los laboratorios es el de excovery.lemmario, ya publicado (lemmario-assets/):
// no se copia. La disposición es la del blueprint (pantalla.html) y el índice, el título y la cabecera los ponen sus mismos programas.
import {ajustar, ajustes} from './programas/rutas.js';
import {HOJAS, hoja} from './blueprint.js';

const PUBLICADO = 'https://karlesmarin.github.io/blueprints/';
const MOTOR = ['lablevels.js', 'lab.js'];
const MOTOR_3D = new URL('./lab-comun/lab3d.js', import.meta.url).href;      // sale con el programa: los sólidos no dependen de la web vieja

const cargar = src => new Promise((si, no) => {
  const s = Object.assign(document.createElement('script'), {src, onload: si, onerror: () => no(new Error(`Not found: ${src}`))});
  document.head.append(s);
});

// el motor escribe sus rótulos en inglés: se traducen los que son suyos, sin tocar lo que sale del cálculo (.lm-data p, td)
const DEL_MOTOR = '.lm-busy, .lm-netnote, .lm-state, .lm-form button, .lm-ex, .lm-tools, .lm-data button, .lm-figs span';
function rotularMotor(zona, t) {
  for (const e of zona.querySelectorAll(DEL_MOTOR))
    for (const n of e.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent.trim()) continue;
      const s = n.textContent, limpio = s.trim().replace(/\s+/g, ' ');
      const hecho = /computed in ([\d.]+) s/.test(limpio) ? s.replace(/computed in/, t('computed in')) : s.replace(s.trim(), t(limpio));
      if (hecho !== s) n.textContent = hecho;
    }
}

// el motor busca sus piezas dentro de su caja: las que se van al panel se le siguen dando (el motor publicado no se toca)
function sacarMandos({motor, mandos, barra}, i, enBloques, juzgar) {
  barra.append(...motor.querySelectorAll(':scope > .lm-form'));         // las variables, pegadas sobre las figuras; no se van al desplazar
  mandos.append(...motor.querySelectorAll(':scope > :is(.lm-ex, .lm-netnote)'));
  const uno = motor.querySelector.bind(motor), todos = motor.querySelectorAll.bind(motor);
  motor.querySelector = s => uno(s) || barra.querySelector(s) || mandos.querySelector(s);
  motor.querySelectorAll = s => [...todos(s), ...barra.querySelectorAll(s), ...mandos.querySelectorAll(s)];
  // cada cálculo vuelve a escribir la salida: su texto y sus tablas van al panel, la figura se queda
  const salida = uno('.lm-out');
  const llevar = () => {
    enBloques(i, salida.querySelector('.lm-figs'));
    const datos = salida.querySelector('.lm-data'), error = salida.querySelector('.lm-err');
    if (!datos && !error) return;
    juzgar(i, datos?.textContent || '');
    mandos.querySelector('.lm-data')?.remove();
    if (datos) mandos.append(datos);
  };
  new MutationObserver(llevar).observe(salida, {childList: true, subtree: true});
  llevar();
}

function bajar(nombre, tipo, texto) {
  const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob([texto], {type: tipo})), download: nombre});
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function montarLab(opciones = {}) {
  try {
    await montar(opciones);
  } catch (e) {
    console.error(e);
    await sinLab(e);
  }
}

// no hay lab que montar aquí: si el paper tiene el suyo en otra página, se abre; si no, se dice y se enlaza
async function sinLab(error) {
  const slug = quePaper();
  const {paper: leerPaper, lista} = await import('./programas/datos.js');
  const {t} = await import('./programas/idioma.js');
  if (slug) {
    try {
      await lista();
      const otro = (await leerPaper(slug)).laboratorio;
      if (otro && !otro.startsWith('lab.html')) return location.replace(otro);
    } catch (e) {
      console.error(e);
    }
  }
  const aviso = Object.assign(document.createElement('p'), {textContent: slug
    ? `${t('The laboratory could not be opened')}: ${error.message}. ${t('Reload with Ctrl+F5.')} `
    : `${t('Choose a paper in the blueprint and press its Lab button.')} `});
  aviso.style.cssText = 'font: 18px/1.5 system-ui; margin: 40px auto; max-width: 640px; padding: 0 16px';
  aviso.append(Object.assign(document.createElement('a'), {textContent: `📘 ${t('Open the blueprint')}`,
    href: new URL(`../index.html${slug ? `?p=${slug}` : ''}`, ajustes.datos).href}));
  document.body.replaceChildren(aviso);
}

// el paper de la dirección: ?paper=… en un enlace con valores (ahí ?p=… puede ser una entrada del lab); ?p=… en los demás
function quePaper() {
  const q = new URLSearchParams(location.search);
  return ajustes.paper || q.get('paper') || q.get('p');
}

async function montar(opciones) {
  ajustar(opciones);
  const slug = quePaper();
  if (!slug) throw new Error('no paper');
  const {idioma, t} = await import('./programas/idioma.js');
  const {cargarPlantillas, pieza, hueco} = await import('./programas/plantilla.js');
  const {paper: leerPaper, lista, laboratorios, calculos, signos: leerSignos, pagina} = await import('./programas/datos.js');
  const {pintarCabecera, botonIndice} = await import('./programas/cabecera.js');
  const {pintarIndice, cuidarIndice} = await import('./programas/indice.js');
  const {traer} = await import('./programas/traer.js');
  const {componer, usarMacros} = await import('./programas/formulas.js');
  // en el PC el sitio publicado se sirve en /sitio/; publicado, es el mismo origen
  const sitio = location.origin === new URL(PUBLICADO).origin ? '/blueprints/' : '/sitio/';

  const {montarPanel} = await import('./programas/panel.js');
  const {pintarVeredicto} = await import('./programas/veredicto.js');
  const {ponerPasos} = await import('./programas/pasos.js');
  const {traductorDeCalculos} = await import('./programas/calculos.js');
  const {cargarBarras} = await import('./programas/barra.js');
  const {resultadosDe} = await import('./programas/resultado.js');
  const {paperEntero} = await import('./programas/panel-paper.js');
  await Promise.all([...HOJAS, 'lab'].map(hoja));                  // las hojas del blueprint y, encima, la colocación
  await Promise.all(['lab', 'pantalla', 'cabecera', 'panel-izquierdo', 'portada', 'panel', 'bloques', 'pdf', 'lectura', 'ayuda'].map(n => cargarPlantillas(`vistas/${n}.html`)).concat(cargarBarras()));
  const todos = await lista();                                // dice en qué repositorio están los datos de cada paper
  const [paper, labs, signos] = await Promise.all([leerPaper(slug), laboratorios(slug), leerSignos()]);
  document.title = `${paper.titulo} · ${t('Laboratory')}`;
  document.documentElement.lang = idioma;
  usarMacros(paper.macros);

  // el Python de cada lab: el publicado, una sola copia
  const fuentes = Object.assign({}, ...labs.map(x => x.propios));      // los que ya vienen en los datos
  const generales = new Set(labs.flatMap(x => x.comunes || []));       // los de todos los labs: una sola copia, con el programa
  const direccion = f => generales.has(f) ? new URL(`./lab-comun/${f}`, import.meta.url).href : new URL(`${sitio}${slug}/lab/${f}`, location.href).href;
  await Promise.all([...new Set(labs.flatMap(x => x.files))].filter(f => !(f in fuentes)).map(async f => {
    const r = await traer(direccion(f.split('/').pop()));
    if (!r.ok) throw new Error(`Missing lab file: ${f}`);
    fuentes[f.split('/').pop()] = await r.text();
  }));
  // el Python entrega su resultado a esta función antes de que el motor lo pinte (z2mw_pruebas._decir)
  const traductor = traductorDeCalculos(generales.size ? null : await calculos(slug));      // con marco común, el Python ya escribe en los dos idiomas
  window.traducirCalculo = (json, funcion) => JSON.stringify(traductor.resultado(JSON.parse(json), funcion));
  for (const x of labs) {
    x.sources = fuentes;
    if (x.precomputed) x.precomputed = traductor.resultado(x.precomputed, x.function);
    if (idioma !== 'es' || !x.es) continue;                       // la traducción de fichas: los cálculos siguen igual
    Object.assign(x, {titulo: x.es.titulo, explica: x.es.explica});
    if (x.es.precomputed) x.precomputed = x.es.precomputed;        // los labs con marco común ya vienen escritos en los dos idiomas
    x.inputs.forEach((e, i) => { e.label = x.es.entradas[i]; });
    x.examples.forEach((e, i) => { e.label = x.es.ejemplos[i]; });
  }

  // la pantalla del blueprint; los mandos van dentro de la columna central, así que su panel no hace falta
  document.querySelector('.previo')?.remove();                    // la pantalla de espera de abrir.css: sin esto, su franja azul tapaba la figura
  document.body.append(pieza('pantalla'));
  const raiz = document.body, zona = hueco(raiz, 'contenido'), nav = hueco(raiz, 'indice');
  raiz.querySelector('.cuerpo').classList.add('lab-cuerpo');
  zona.classList.add('lab');
  (await import('./programas/lectura.js')).montarLectura(raiz, zona).ver(false);   // solo el botón de ir arriba
  const {direccionVisor} = await import('./programas/visor-paper.js');
  pintarCabecera(raiz, {...paper, laboratorio: location.href}, todos);
  const vistas = pagina(slug) || new URL('../', ajustes.datos).pathname;            // las demás vistas, en la página del blueprint
  for (const e of raiz.querySelectorAll('.cabecera a.boton')) {
    const h = e.getAttribute('href');
    if (e.dataset.vista !== 'idioma' && h?.startsWith('?p=')) e.setAttribute('href', vistas + h);
    if (h === location.href) { e.removeAttribute('target'); e.setAttribute('aria-current', 'page'); }
  }
  raiz.querySelector('.prueba').hidden = true;                                 // no todos los papers tienen lab
  botonIndice(raiz);
  if (!raiz.classList.contains('sin-indice')) raiz.querySelector('.menu').click();      // en el lab, el índice sale solo si se pide con ☰
  const galeria = pieza('lab-galeria').firstElementChild;
  const desplegar = Object.assign(document.createElement('button'), {type: 'button'});
  const asa = Object.assign(document.createElement('div'), {className: 'lab-asa'});    // la pestaña va al pie de la cabecera y baja con la galería
  asa.append(desplegar);
  raiz.querySelector('.cuerpo').before(galeria, asa);
  const abrir = si => {
    galeria.hidden = !si;
    desplegar.setAttribute('aria-expanded', String(si));
    desplegar.textContent = `▦ ${t('Gallery')} ${si ? '▴' : '▾'}`;
  };
  abrir(false);
  desplegar.addEventListener('click', () => abrir(galeria.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });

  const traducir = e => idioma !== 'en' && e.querySelectorAll('span, b').forEach(n => { n.textContent = t(n.textContent); });
  // a la impresora (o a PDF) va una copia: la figura, su nombre, los valores con que está dibujada y de qué paper es
  function imprimir(i, bloque) {
    const {barra} = partes[i];
    const hoja = Object.assign(document.createElement('div'), {className: 'lab-impresion'});
    const valores = labs[i].inputs.map(c => `${c.label || c.name}: ${barra.querySelector(`[data-name="${c.name}"]`)?.value ?? ''}`).join('   ·   ');
    const copia = bloque.cloneNode(true), lienzos = bloque.querySelectorAll('canvas');
    copia.querySelectorAll('canvas').forEach((c, k) => c.replaceWith(Object.assign(new Image(), {src: lienzos[k].toDataURL()})));
    copia.querySelectorAll('button, input, .l3-bar').forEach(e => e.remove());
    hoja.append(Object.assign(document.createElement('h1'), {textContent: labs[i].titulo}), copia,
      Object.assign(document.createElement('p'), {textContent: valores}),
      Object.assign(document.createElement('p'), {textContent: `${paper.titulo} · ${paper.autores} · ${paper.pdf || ''}`}));
    document.body.append(hoja);
    document.body.classList.add('imprimiendo-figura');
    addEventListener('afterprint', () => { hoja.remove(); document.body.classList.remove('imprimiendo-figura'); }, {once: true});
    Promise.all([...hoja.querySelectorAll('img')].map(x => x.decode().catch(() => {}))).then(() => print());
  }
  // cada dibujo que escribe el motor, en su bloque con su botón (tras cada cálculo los vuelve a escribir)
  function enBloques(i, figs) {
    for (const dibujo of [...(figs?.children || [])]) {
      if (dibujo.classList.contains('lab-fig')) continue;
      const bloque = Object.assign(document.createElement('div'), {className: 'lab-fig'});
      const b = Object.assign(document.createElement('button'), {type: 'button', className: 'boton-casa lab-imprimir', textContent: `🖨️ ${t('Print figure')}`});
      dibujo.replaceWith(bloque);
      bloque.append(dibujo, b);
      b.addEventListener('click', () => imprimir(i, bloque));
    }
  }
  const rotulos = {'--t-figura': 'Figure', '--t-resultado': 'Result', '--t-mandos': 'Parameters'};
  const partes = labs.map((x, i) => {
    const escena = pieza('lab-escena', {...x, numero: i + 1}).firstElementChild, ficha = pieza('lab-ficha', {numero: i + 1, titulo: x.titulo}).firstElementChild;
    const motor = hueco(escena, 'motor'), argumento = hueco(escena, 'argumento');
    if (x.argumento?.[idioma]) {                                          // el PDF puede ser de otra obra que la del blueprint
      const [pdf, pagina] = x.argumento[idioma].split('#page=');
      argumento.href = direccionVisor(pdf, +pagina);
    } else argumento.remove();
    motor.setAttribute('data-lemmario-lab', x.id);
    for (const [v, texto] of Object.entries(rotulos)) motor.style.setProperty(v, JSON.stringify(t(texto)));
    ficha.addEventListener('click', () => { elegir(i); abrir(false); });
    zona.append(escena);
    galeria.append(ficha);
    const mandos = Object.assign(document.createElement('div'), {className: 'lab-mandos'});
    mandos.append(pieza('lab-explica', x));
    return {escena, ficha, motor, mandos, barra: hueco(escena, 'variables')};
  });
  // el índice de la izquierda: los laboratorios y, dentro de cada uno, sus ejemplos
  let actual = 0;
  const indice = () => pintarIndice(nav, labs.map((x, i) => ({num: String(i + 1), titulo: x.titulo, enlace: `#lab-${i}`, actual: i === actual,
    hijos: (x.examples || []).map((e, k) => ({texto: e.label || Object.values(e).join(', '), enlace: `#lab-${i}-${k}`}))})));
  cuidarIndice(nav, zona);
  nav.addEventListener('click', e => {
    const m = /^#lab-(\d+)(?:-(\d+))?$/.exec(e.target.closest('a')?.getAttribute('href') || '');
    if (!m) return;
    e.preventDefault();
    elegir(+m[1]);
    if (m[2] !== undefined) partes[+m[1]].mandos.querySelector(`.lm-ex [data-ex="${m[2]}"]`)?.click();
  });
  // el panel desplegable del blueprint: los mandos de la figura y lo que dice el paper de ella
  let pestana = 'parametros';
  // la segunda pestaña: el PDF del paper, abierto y marcado donde dice lo que la figura dibuja
  const delPaper = {...paperEntero, titulo: t('In the paper'), pintar(c) {
    pestana = 'paper';
    const r = resultadosDe(paper).find(x => x.id === labs[actual].node);
    return paperEntero.pintar({...c, dato: c.dato || (r?.pagina ? {pagina: r.pagina, y: r.y || 0} : undefined)});
  }};
  // lo necesario para rehacer la figura fuera de aquí: valores, programa, resultado y el propio dibujo
  function comprobar(i) {
    const x = labs[i], {mandos, barra} = partes[i], e = pieza('lab-comprobar').firstElementChild;
    const enlaces = x.files.map(f => [f.split('/').pop(), labs.some(y => y.propios?.[f]) ? URL.createObjectURL(new Blob([fuentes[f]], {type: 'text/plain;charset=utf-8'}))
      : direccion(f.split('/').pop())]);
    const programas = enlaces.map(([n, u]) => u.startsWith('blob:') ? n : u);
    for (const [n, u] of enlaces)
      hueco(e, 'programas').append(Object.assign(document.createElement('a'), {href: u, target: '_blank', rel: 'noopener', textContent: n}), ' ');
    const nombre = `${paper.slug}_${x.node.replace(':', '-')}`;
    hueco(e, 'datos').addEventListener('click', () => bajar(`${nombre}.json`, 'application/json', JSON.stringify({
      paper: paper.titulo, pdf: paper.pdf, result: x.node, programs: programas,
      inputs: Object.fromEntries(x.inputs.map(c => [c.label || c.name, barra.querySelector(`[data-name="${c.name}"]`)?.value ?? ''])),
      text: [...mandos.querySelectorAll('.lm-data p')].map(p => p.textContent),
      tables: [...mandos.querySelectorAll('.lm-data table')].map(tb => [...tb.rows].map(r => [...r.cells].map(c => c.textContent)))}, null, 1)));
    traducir(e);
    return e;
  }
  const parametros = {clave: 'parametros', titulo: t('Result'), hay: () => true,          // las variables están sobre las figuras; aquí, lo que sale
    async pintar() {
      pestana = 'parametros';
      const {mandos} = partes[actual];
      if (!mandos.querySelector('.lab-comprobar')) mandos.append(comprobar(actual));
      return {nodo: mandos};
    }};
  const abrirPanel = montarPanel(raiz, paper, signos, null, {pestanas: [parametros, delPaper]});

  // los botones que crea el motor toman la forma de los de la casa, ahora y tras cada cálculo
  const vestir = () => {
    raiz.querySelectorAll('[data-lemmario-lab] button:not(.boton-casa), .lab-mandos button:not(.boton-casa), .lab-variables button:not(.boton-casa)').forEach(e => e.classList.add('boton-casa'));
    if (idioma !== 'en') rotularMotor(raiz, t);
  };
  new MutationObserver(vestir).observe(raiz.querySelector('.cuerpo'), {childList: true, subtree: true, characterData: true});

  function elegir(i) {
    const cambia = i !== actual || !nav.firstChild;
    actual = i;
    if (cambia && nav.firstChild) {                                      // la dirección dice qué lab se ve (idioma, recargar, compartir)
      const u = new URL(location.href);
      u.searchParams.set('lab', labs[i].node);
      history.replaceState(history.state, '', u);
    }
    partes.forEach(({escena, ficha}, k) => {
      escena.hidden = k !== i;
      ficha.classList.toggle('actual', k === i);
    });
    if (cambia) { indice(); componer(nav); zona.scrollTop = 0; }
    partes[i].escena.querySelector('.lab-caja').open = true;            // al abrirse, el motor calcula ese lab
    if (cambia && !hueco(raiz, 'panel').hidden) abrirPanel(pestana);
    setTimeout(() => dispatchEvent(new Event('resize')), 50);
  }

  let ancho = 0;
  new ResizeObserver(([e]) => {
    if (Math.abs(e.contentRect.width - ancho) < 3) return;
    ancho = e.contentRect.width;
    requestAnimationFrame(() => dispatchEvent(new Event('resize')));
  }).observe(zona);
  window.LEMMARIO_LABS = labs;
  // el motor toma de la dirección las entradas que se llamen igual: mientras la lee, el ?p=<paper> no está
  const entera = location.href, sinPaper = new URL(entera);
  if (sinPaper.searchParams.get('p') === slug && !sinPaper.searchParams.has('paper')) {
    sinPaper.searchParams.delete('p');
    history.replaceState(history.state, '', sinPaper);
  }
  await cargar(MOTOR_3D);
  for (const f of MOTOR) await cargar(`${sitio}lemmario-assets/${f}`);
  const hash = location.hash;
  history.replaceState(history.state, '', entera.split('#')[0] + hash);
  const pedido = labs.findIndex(x => x.node === new URLSearchParams(location.search).get('lab'));
  // el enlace con los valores puestos: el del motor no dice de qué paper es
  raiz.addEventListener('click', async e => {
    const b = e.target.closest('.lm-link');
    if (!b) return;
    e.stopImmediatePropagation();
    const {barra} = partes[actual], u = new URL(location.pathname, location.origin);
    u.search = new URLSearchParams({paper: slug, lab: labs[actual].node, ...(idioma === 'en' ? {} : {lang: idioma}),
      ...Object.fromEntries(labs[actual].inputs.map(c => [c.name, barra.querySelector(`[data-name="${c.name}"]`)?.value ?? '']))});
    try {
      await navigator.clipboard.writeText(u.href);
      const antes = b.textContent;
      b.textContent = t('✓ copied');
      setTimeout(() => { b.textContent = antes; }, 1500);
    } catch { prompt('', u.href); }
  }, true);
  // las pruebas al azar viajan como una entrada escondida del propio cálculo: el motor no se toca
  const pedir = (i, valores) => {
    const {barra} = partes[i];
    for (const [k, v] of Object.entries(valores)) { const c = barra.querySelector(`[data-name="${k}"]`); if (c) c.value = v; }
    barra.querySelector('.lm-run').click();
  };
  const escondida = i => {
    const forma = partes[i].barra.querySelector('.lm-form');
    let c = forma.querySelector('[data-name=pruebas]');
    if (!c) {
      c = forma.appendChild(Object.assign(document.createElement('input'), {type: 'hidden'}));
      c.dataset.name = 'pruebas';
    }
    return c;
  };
  const juzgar = (i, texto) => {
    const pr = labs[i].veredictos?.prueba;
    const original = texto && (traductor.original(labs[i].function) || texto);      // se juzga lo que dijo el programa, no su traducción
    pintarVeredicto(hueco(partes[i].escena, 'veredicto'), labs[i].veredictos, original, {idioma, t,
      intentar: pr && (() => { escondida(i).value = `${pr.casos}:${1 + Math.floor(Math.random() * 1e6)}`; pedir(i, {}); }),
      cargar: caso => pedir(i, caso)});
    const c = partes[i].barra.querySelector('[data-name=pruebas]');
    if (c) c.value = '';                      // cada petición de pruebas vale para un solo cálculo
  };
  partes.forEach((p, i) => sacarMandos(p, i, enBloques, juzgar));
  partes.forEach((p, i) => ponerPasos(p.barra, () => pedir(i, {}), {t}));
  elegir(Math.max(pedido, 0));
  if (innerWidth > 900) abrirPanel('parametros');
  // las miniaturas: el primer dibujo de cada lab, tal como salió (no se guarda ninguna imagen)
  setTimeout(() => partes.forEach(({escena, ficha}) => {
    const dibujo = escena.querySelector('.lm-figs svg');
    if (dibujo) {
      const copia = dibujo.cloneNode(true);
      copia.removeAttribute('style');
      hueco(ficha, 'dibujo').replaceChildren(copia);
    }
  }), 400);
}

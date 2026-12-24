// encaje: web de blueprints (no investigación). El motor de los laboratorios es el de excovery.lemmario, ya publicado (lemmario-assets/):
// no se copia. La disposición es la del blueprint (pantalla.html) y el índice, el título y la cabecera los ponen sus mismos programas.
import {ajustar, ajustes} from './programas/rutas.js';

const PUBLICADO = 'https://karlesmarin.github.io/blueprints/';
const MOTOR = ['lab3d.js', 'lablevels.js', 'lab.js'];
const HOJAS = ['estilo', 'centro', 'botones', 'forma', 'lab'];

const cargar = src => new Promise((si, no) => {
  const s = Object.assign(document.createElement('script'), {src, onload: si, onerror: () => no(new Error(`Not found: ${src}`))});
  document.head.append(s);
});

// el motor escribe sus rótulos en inglés: se traducen los que son suyos, sin tocar lo que sale del cálculo (.lm-data p, td)
const DEL_MOTOR = '.lm-netnote, .lm-state, .lm-form button, .lm-ex, .lm-tools, .lm-figs span';
function rotularMotor(zona, t) {
  for (const e of zona.querySelectorAll(DEL_MOTOR))
    for (const n of e.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent.trim()) continue;
      const s = n.textContent, limpio = s.trim().replace(/\s+/g, ' ');
      const hecho = /computed in ([\d.]+) s/.test(limpio) ? s.replace(/computed in/, t('computed in')) : s.replace(s.trim(), t(limpio));
      if (hecho !== s) n.textContent = hecho;
    }
}

export async function montarLab(opciones = {}) {
  ajustar(opciones);
  const slug = ajustes.paper || new URLSearchParams(location.search).get('p');
  const {idioma, t} = await import('./programas/idioma.js');
  const {cargarPlantillas, pieza, hueco} = await import('./programas/plantilla.js');
  const {paper: leerPaper, lista, laboratorios, signos: leerSignos} = await import('./programas/datos.js');
  const {pintarCabecera, botonIndice} = await import('./programas/cabecera.js');
  const {pintarIndice, cuidarIndice} = await import('./programas/indice.js');
  const {traer} = await import('./programas/traer.js');
  const {componer, usarMacros} = await import('./programas/formulas.js');
  // en el PC el sitio publicado se sirve en /sitio/; publicado, es el mismo origen
  const sitio = location.origin === new URL(PUBLICADO).origin ? '/blueprints/' : '/sitio/';

  for (const n of HOJAS)
    document.head.append(Object.assign(document.createElement('link'), {rel: 'stylesheet', href: new URL(`vistas/${n}.css`, import.meta.url).href}));
  await Promise.all([cargarPlantillas('vistas/lab.html'), cargarPlantillas('vistas/pantalla.html')]);
  const todos = await lista();                                // dice en qué repositorio están los datos de cada paper
  const [paper, labs, signos] = await Promise.all([leerPaper(slug), laboratorios(slug), leerSignos()]);
  document.title = `${paper.titulo} · ${t('Laboratory')}`;
  document.documentElement.lang = idioma;
  usarMacros(paper.macros);

  // el Python de cada lab: el publicado, una sola copia
  const fuentes = {};
  await Promise.all([...new Set(labs.flatMap(x => x.files))].map(async f => {
    const r = await traer(`${sitio}${slug}/lab/${f.split('/').pop()}`);
    if (!r.ok) throw new Error(`Missing lab file: ${f}`);
    fuentes[f.split('/').pop()] = await r.text();
  }));
  for (const x of labs) {
    x.sources = fuentes;
    if (idioma !== 'es' || !x.es) continue;                       // la traducción de fichas: los cálculos siguen igual
    Object.assign(x, {titulo: x.es.titulo, explica: x.es.explica});
    x.inputs.forEach((e, i) => { e.label = x.es.entradas[i]; });
    x.examples.forEach((e, i) => { e.label = x.es.ejemplos[i]; });
  }

  // la pantalla del blueprint; los mandos van dentro de la columna central, así que su panel no hace falta
  document.body.append(pieza('pantalla'));
  const raiz = document.body, zona = hueco(raiz, 'contenido'), nav = hueco(raiz, 'indice');
  hueco(raiz, 'panel').remove();
  zona.classList.add('lab');
  pintarCabecera(raiz, {...paper, laboratorio: location.href}, todos, signos);
  const vistas = new URL('../index.html', ajustes.datos).pathname;            // las demás vistas, en la página del blueprint
  for (const e of raiz.querySelectorAll('.cabecera a.boton')) {
    const h = e.getAttribute('href');
    if (e.dataset.vista !== 'idioma' && h?.startsWith('?p=')) e.setAttribute('href', vistas + h);
    if (h === location.href) { e.removeAttribute('target'); e.setAttribute('aria-current', 'page'); }
  }
  raiz.querySelector('.prueba').hidden = true;                                 // no todos los papers tienen lab
  botonIndice(raiz);
  const galeria = pieza('lab-galeria').firstElementChild;
  const desplegar = Object.assign(document.createElement('button'), {type: 'button', className: 'boton'});
  raiz.querySelector('.marca').after(desplegar);
  raiz.querySelector('.cuerpo').before(galeria);
  const abrir = si => {
    galeria.hidden = !si;
    desplegar.setAttribute('aria-expanded', String(si));
    desplegar.textContent = `▦ ${t('Gallery')} ${si ? '▴' : '▾'}`;
  };
  abrir(false);
  desplegar.addEventListener('click', () => abrir(galeria.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });

  const portada = pieza('titulo', paper);
  hueco(portada, 'temas')?.append(...paper.temas.map(x => pieza('tema', {texto: x})));
  zona.append(portada);
  const rotulos = {'--t-figura': 'Figure', '--t-resultado': 'Result', '--t-mandos': 'Parameters'};
  const partes = labs.map((x, i) => {
    const escena = pieza('lab-escena', {...x, numero: i + 1}).firstElementChild, ficha = pieza('lab-ficha', {numero: i + 1, titulo: x.titulo}).firstElementChild;
    const motor = hueco(escena, 'motor');
    motor.setAttribute('data-lemmario-lab', x.id);
    for (const [v, texto] of Object.entries(rotulos)) motor.style.setProperty(v, JSON.stringify(t(texto)));
    ficha.addEventListener('click', () => { elegir(i); abrir(false); });
    zona.append(escena);
    galeria.append(ficha);
    return {escena, ficha};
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
    if (m[2] !== undefined) partes[+m[1]].escena.querySelector(`.lm-ex [data-ex="${m[2]}"]`)?.click();
  });
  // los botones que crea el motor toman la forma de los de la casa, ahora y tras cada cálculo
  const vestir = () => {
    zona.querySelectorAll('[data-lemmario-lab] button:not(.boton-casa)').forEach(e => e.classList.add('boton-casa'));
    if (idioma !== 'en') rotularMotor(zona, t);
  };
  new MutationObserver(vestir).observe(zona, {childList: true, subtree: true, characterData: true});

  function elegir(i) {
    const cambia = i !== actual || !nav.firstChild;
    actual = i;
    partes.forEach(({escena, ficha}, k) => {
      escena.hidden = k !== i;
      ficha.classList.toggle('actual', k === i);
    });
    if (cambia) { indice(); componer(nav); zona.scrollTop = 0; }
    partes[i].escena.querySelector('.lab-caja').open = true;            // al abrirse, el motor calcula ese lab
    componer(partes[i].escena.querySelector('.lab-que'));
    setTimeout(() => dispatchEvent(new Event('resize')), 50);
  }

  window.LEMMARIO_LABS = labs;
  for (const f of MOTOR) await cargar(`${sitio}lemmario-assets/${f}`);
  const pedido = labs.findIndex(x => x.node === new URLSearchParams(location.search).get('lab'));
  elegir(Math.max(pedido, 0));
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

// encaje: web de blueprints (no investigación). El motor de los laboratorios es el de excovery.lemmario, ya publicado (lemmario-assets/):
// no se copia. Aquí solo se montan la galería y la escena con las plantillas y los programas comunes de la web.
import {ajustar, ajustes} from './programas/rutas.js';

const PUBLICADO = 'https://karlesmarin.github.io/blueprints/';
const MOTOR = ['lab3d.js', 'lablevels.js', 'lab.js'];

const cargar = src => new Promise((si, no) => {
  const s = Object.assign(document.createElement('script'), {src, onload: si, onerror: () => no(new Error(`Not found: ${src}`))});
  document.head.append(s);
});

export async function montarLab(opciones = {}) {
  ajustar(opciones);
  const slug = ajustes.paper || new URLSearchParams(location.search).get('p');
  const {idioma, enIdioma, t} = await import('./programas/idioma.js');
  const {cargarPlantillas, pieza, hueco} = await import('./programas/plantilla.js');
  const {paper: leerPaper, lista, laboratorios} = await import('./programas/datos.js');
  const {traer} = await import('./programas/traer.js');
  const {componer, usarMacros} = await import('./programas/formulas.js');
  // en el PC el sitio publicado se sirve en /sitio/; publicado, es el mismo origen
  const sitio = location.origin === new URL(PUBLICADO).origin ? '/blueprints/' : '/sitio/';

  document.head.append(Object.assign(document.createElement('link'), {rel: 'stylesheet', href: new URL('vistas/lab.css', import.meta.url).href}));
  await cargarPlantillas('vistas/lab.html');
  await lista();                                             // dice en qué repositorio están los datos de cada paper
  const [paper, labs] = await Promise.all([leerPaper(slug), laboratorios(slug)]);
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
  for (const x of labs) x.sources = fuentes;

  document.body.append(pieza('lab-marco', {paper: paper.titulo, blueprint: `${sitio}${slug}/index.html`, pdf: paper.pdf}));
  const galeria = hueco(document.body, 'galeria'), boton = hueco(document.body, 'galeria-boton'), escenas = hueco(document.body, 'escenas');
  const partes = labs.map((x, i) => {
    const escena = pieza('lab-escena', x).firstElementChild, ficha = pieza('lab-ficha', {numero: i + 1, titulo: x.titulo}).firstElementChild;
    hueco(escena, 'motor').setAttribute('data-lemmario-lab', x.id);
    ficha.addEventListener('click', () => { elegir(i); abrir(false); });
    escenas.append(escena);
    galeria.append(ficha);
    return {escena, ficha};
  });

  const abrir = si => { galeria.hidden = !si; boton.setAttribute('aria-expanded', String(si)); };
  boton.addEventListener('click', () => abrir(galeria.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
  function elegir(i) {
    partes.forEach(({escena, ficha}, k) => {
      escena.hidden = k !== i;
      ficha.classList.toggle('actual', k === i);
    });
    partes[i].escena.querySelector('.lab-caja').open = true;            // al abrirse, el motor calcula ese lab
    componer(partes[i].escena.querySelector('.lab-titulo'));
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
  return {elegir, abrir, enIdioma};
}

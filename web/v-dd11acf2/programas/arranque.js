import {t} from './idioma.js';
// El único programa que conoce a los demás: pide los datos, monta la pantalla y cambia de vista sin recargar
// (el panel sigue abierto mientras se pasa de Blueprint a Complete o de una sección a otra).
import * as datos from './datos.js';
import {ajustes, delPrograma} from './rutas.js';
import {aqui} from './ventana-lab.js';
import {cargarPlantillas, pieza, hueco} from './plantilla.js';
import {pintarCabecera, marcarVista, botonIndice, direccion} from './cabecera.js';
import {pintarIndice, cuidarIndice} from './indice.js';
import {pintarContenido, indiceDe} from './contenido.js';
import {pintarCompleto} from './completo.js';
import {pintarMapa, pintarGrafo} from './vista-dibujo.js';
import {pintarCinco} from './vista-cinco.js';
import {pintarReferee} from './vista-referee.js';
import {pintarInvestigacion} from './vista-investigacion.js';
import {pintarHistoria} from './vista-historia.js';
import {pintarRamas} from './vista-ramas.js';
import {pintarGuia} from './vista-guia.js';
import {pintarPdf} from './visor-paper.js';
import {pintarPaginas, enApp} from './vista-paginas.js';
import {componer, usarMacros} from './formulas.js';
import {usarPaginas} from './bloques.js';
import {montarPanel} from './panel.js';
import {cargarBarras, rotulo} from './barra.js';
import {montarVentana} from './ventana.js';
import {montarLectura} from './lectura.js';

// cada vista, su programa. Una vista nueva se añade aquí, y su botón, en vistas/botones.json
const CON_PANEL = ['blueprint', 'completo'];
const VISTAS = {blueprint: pintarContenido, completo: pintarCompleto, mapa: pintarMapa, grafo: pintarGrafo,
  pantallas: pintarCinco, pdf: pintarPdf, referee: pintarReferee, investigacion: pintarInvestigacion, historia: pintarHistoria, ramas: pintarRamas, guia: pintarGuia,
  paginas: pintarPaginas};

function porHacer(zona, {paper, signos}, {vista}) {
  const texto = rotulo(vista);
  if (!texto) throw new Error(`There is no view called “${vista}”`);
  zona.append(pieza('porhacer', {titulo: paper.titulo, vista: texto}));
  return indiceDe(paper, signos, direccion(paper, 'blueprint'));
}

function pedido() {
  const q = new URLSearchParams(location.search);
  return {slug: q.get('p') || ajustes.paper || 'ghu-x', vista: q.get('v') || (q.get('p') ? '' : ajustes.vista) || 'blueprint', seccion: q.get('s') || '',
    ancla: location.hash === '#panel' ? '' : decodeURIComponent(location.hash.slice(1))};
}

/** Los papers llevan enlaces index.html?lab=<resultado>&<entrada>=<valor>…: van al laboratorio con todo lo que piden. */
function enlaceDeLab(paper) {
  const q = new URLSearchParams(location.search);
  if (!q.has('lab') || !paper.laboratorio) return '';
  for (const k of ['p', 'v', 's']) q.delete(k);
  const u = new URL(aqui(delPrograma(paper.laboratorio)), location.href);
  u.searchParams.delete('solo-lab');
  for (const [k, v] of q) u.searchParams.set(k, v);
  u.hash = location.hash;
  return u.href;
}

function irA(ancla) {
  const e = ancla && document.getElementById(ancla);
  if (!e) return false;
  for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  e.scrollIntoView();
  return true;
}

/** La página crece después del salto (fórmulas, textos, figuras): vuelve al ancla hasta que el lector toque algo. */
function sujetar(zona, ancla) {
  const mira = new ResizeObserver(() => irA(ancla));
  for (const e of zona.children) mira.observe(e);
  const soltar = () => { mira.disconnect(); clearTimeout(plazo); for (const n of TOQUES) removeEventListener(n, soltar, true); };
  const plazo = setTimeout(soltar, 6000);
  for (const n of TOQUES) addEventListener(n, soltar, {capture: true, passive: true});
}
const TOQUES = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

async function empezar() {
  const [lista, signos] = await Promise.all([datos.lista(), datos.signos(),
    cargarPlantillas('vistas/pantalla.html'), cargarPlantillas('vistas/panel.html'), cargarPlantillas('vistas/bloques.html'),
    cargarPlantillas('vistas/ventana.html'), cargarBarras(), cargarPlantillas('vistas/cabecera.html'), cargarPlantillas('vistas/panel-izquierdo.html'), cargarPlantillas('vistas/portada.html'),
    cargarPlantillas('vistas/visor-dibujo.html'), cargarPlantillas('vistas/imprimir.html'),
    cargarPlantillas('vistas/cinco.html'), cargarPlantillas('vistas/pdf.html'), cargarPlantillas('vistas/referee.html'), cargarPlantillas('vistas/investigacion.html'), cargarPlantillas('vistas/historia.html'), cargarPlantillas('vistas/ramas.html'), cargarPlantillas('vistas/bloque-cruces.html'), cargarPlantillas('vistas/filtro-estados.html'), cargarPlantillas('vistas/bloque-pestanas.html'), cargarPlantillas('vistas/bloque-vistas.html'),
    cargarPlantillas('vistas/guia.html'), cargarPlantillas('vistas/lectura.html'), cargarPlantillas('vistas/ayuda.html'),
    cargarPlantillas('vistas/cuentas.html')]);
  const {slug} = pedido();
  if (!lista.some(p => p.slug === slug)) throw new Error(`There is no blueprint called “${slug}”`);
  const paper = await datos.paper(slug), contexto = {paper, signos};
  const alLab = enlaceDeLab(paper);
  if (alLab) { location.replace(alLab); return new Promise(() => {}); }
  document.title = `${paper.titulo} · Blueprint`;
  usarMacros(paper.macros);
  usarPaginas(d => enApp(paper, d));
  const pantalla = pieza('pantalla');
  pintarCabecera(pantalla, paper, lista);
  document.body.replaceChildren(pantalla);
  const raiz = document.body, zona = hueco(raiz, 'contenido'), nav = hueco(raiz, 'indice');
  botonIndice(document.body);
  cuidarIndice(nav, zona);
  // fuera de Blueprint y Complete no hay panel: lo que se pide se abre en su vista
  const ir = (clave, dato) => {
    const destino = {resultados: `${direccion(paper, 'blueprint')}#${dato}`, mapa: direccion(paper, 'mapa'),
      paper: `${direccion(paper, 'pdf')}${dato ? `&s=${dato}` : ''}`}[clave];
    history.pushState(null, '', destino);
    ver();
  };
  contexto.abrir = montarPanel(document.body, paper, signos, ir);
  const lectura = montarLectura(document.body, zona);
  montarVentana();                                       // antes que el popstate de abajo, para que mande ella

  let visto, turno = 0;
  async function ver() {
    const q = pedido(), yo = ++turno;
    visto = location.search;
    const caja = document.createElement('div');          // se compone aparte y entra de una vez
    const secciones = await (VISTAS[q.vista] || porHacer)(caja, contexto, q);
    if (yo !== turno) return;
    zona.replaceChildren(...caja.childNodes);
    zona.scrollTop = 0;
    marcarVista(document.body, q.vista === 'paginas' ? 'guia' : q.vista);      // las páginas propias del paper cuelgan de la guía
    contexto.abrir?.ver(CON_PANEL.includes(q.vista));
    lectura.ver(CON_PANEL.includes(q.vista));
    pintarIndice(nav, secciones);
    componer(zona);
    componer(nav);                                      // los títulos del índice también llevan fórmulas
    if (irA(q.ancla)) sujetar(zona, q.ancla);
  }

  // los enlaces a este mismo paper no recargan la página
  document.body.addEventListener('click', e => {
    const a = e.target.closest('a[href^="?"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || new URL(a.href).searchParams.get('p') !== slug) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    ver();
  });
  addEventListener('popstate', () => {                   // atrás, adelante y los enlaces «#id»
    const {ancla} = pedido();
    if (location.search !== visto) return ver();
    if (irA(ancla) || !ancla || !paper.vistas.includes('completo')) return;
    history.replaceState(null, '', `${direccion(paper, 'completo')}#${ancla}`);      // el ancla está en el texto entero
    ver();
  });
  await ver();
}

empezar().catch(e => {
  console.error(e);
  const p = document.createElement('p');
  p.className = 'aviso';
  p.textContent = `${t('This blueprint could not be loaded.')} ${e.message}`;
  document.body.replaceChildren(p);
});

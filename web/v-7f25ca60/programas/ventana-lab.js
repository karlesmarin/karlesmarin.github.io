import {t} from './idioma.js';
// encaje: web de blueprints. excovery.lemmario y lemmario.lab3d CONSTRUYEN los laboratorios; esto no construye ni reescribe
// ninguno: la web nueva carga la página ya publicada en un marco y, si el lab vive dentro del blueprint
// (laboratorio.html?solo-lab=N, o vacío para todos los del paper), deja a la vista solo él.
const SITIO = 'https://karlesmarin.github.io/blueprints/';
const LAB = /\/lab\/[^/?#]+\.html|\/laboratorio\.html\?solo-lab=\d*/;
// en el PC el sitio publicado se sirve en /sitio/; publicado, es el mismo origen y la dirección vale como está
export const aqui = href => location.origin === new URL(SITIO).origin ? href : href.replace(SITIO, '/sitio/');

export const laboratorio = href => href.startsWith(SITIO) && LAB.test(href) ? {tipo: 'lab', sitio: t('New tab ↗'), src: aqui(href)} : null;

function soloLab(doc, cual) {
  const todos = [...doc.querySelectorAll('details.b-lab')];
  const quedan = cual === '' ? todos : todos.slice(+cual, +cual + 1);
  if (!quedan.length) return;                                   // mejor la página entera que un marco vacío
  const camino = new Set();
  for (const l of quedan) for (let e = l.parentElement; e; e = e.parentElement) camino.add(e);
  const limpiar = e => {
    for (const h of e.children) {
      if (quedan.includes(h)) continue;
      if (camino.has(h)) limpiar(h);
      else if (!/^(SCRIPT|STYLE)$/.test(h.tagName)) h.style.setProperty('display', 'none', 'important');
    }
  };
  limpiar(doc.body);
  const poner = (e, estilos) => Object.entries(estilos).forEach(([k, v]) => e.style.setProperty(k, v, 'important'));
  for (const e of camino) {
    if (e === doc.documentElement) continue;
    poner(e, {display: 'block', position: 'static', height: 'auto', width: 'auto', 'max-width': 'none', margin: '0',
      padding: e === doc.body ? '12px 18px' : '0', overflow: 'visible'});
    if (e.tagName === 'DETAILS') e.open = true;
  }
  poner(doc.documentElement, {overflow: 'auto'});
  for (const l of quedan) {
    poner(l, {display: 'block'});
    l.open = true;                                              // al abrirse, el propio laboratorio arranca
  }
}

export function ponerLab(donde, src, cerrar) {
  const marco = Object.assign(document.createElement('iframe'), {title: 'Lab', className: 'marco-lab', allow: 'fullscreen'});
  marco.addEventListener('load', () => {
    const doc = marco.contentDocument;
    if (!doc) return;
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    const n = /[?&]solo-lab=(\d*)/.exec(src);
    // los scripts del propio lab terminan de colgar sus mandos justo después de «load»: abrirlo antes los deja sin sitio
    if (n) setTimeout(() => marco.isConnected && soloLab(marco.contentDocument, n[1]), 700);
  });
  marco.src = src;
  donde.append(marco);
}

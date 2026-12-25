// encaje: web de blueprints (no investigación): pestaña «Branches» del panel, las ramas de ESTE paper y qué otros papers se cruzan con cada una.
// Miré bloque-cruces.js (el mapa entero, que necesita el ancho de la pantalla), y en Excovery Lemmario y el sistema de diseño (páginas fijas, sin este panel).
import {pieza} from './plantilla.js';
import {direccion} from './cabecera.js';
import {ramasDe} from './ramas-paper.js';

export const ramas = {
  clave: 'ramas', titulo: 'Connections with other branches',
  hay: paper => paper.vistas.includes('historia'),
  async pintar({paper}) {
    return {nodo: pieza('panel-ramas', {suyas: await ramasDe(paper.slug), mapa: `${direccion(paper, 'ramas')}&s=${encodeURIComponent(`paper:${paper.slug}`)}`}).firstElementChild};
  },
};

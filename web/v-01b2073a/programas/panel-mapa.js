import {t} from './idioma.js';
// Pestaña «Map»: el dibujo de dependencias en el panel; cada caja abre su resultado en el propio panel.
import * as datos from './datos.js';
import {visorDibujo} from './visor-dibujo.js';

export const mapa = {
  clave: 'mapa', titulo: t('Map of the results'),
  hay: paper => paper.vistas.includes('mapa'),
  async pintar({paper, mostrar}) {
    const visor = visorDibujo(await datos.mapa(paper.slug), {alElegir: id => mostrar('resultados', id), nombre: `${paper.slug}-map`, que: mapa.titulo});
    return {nodo: visor.nodo, guardar: true, alPoner: visor.ajustar};
  },
};

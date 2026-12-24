// encaje: web de blueprints (no investigación): pedir un fichero, reintentando si la red se corta.
import {resolver} from './rutas.js';
export async function traer(url, opciones) {
  for (let intento = 1; ; intento++) {
    try { return await fetch(resolver(url), opciones); }
    catch (e) {
      if (intento === 4) throw e;
      await new Promise(seguir => setTimeout(seguir, 300 * intento));
    }
  }
}

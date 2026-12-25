// encaje: web de blueprints (no investigación): pedir un fichero, reintentando si la red se corta o el servidor está saturado (429, 5xx).
import {resolver} from './rutas.js';
export async function traer(url, opciones) {
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(resolver(url), opciones);
      if (intento === 4 || !(r.status === 429 || r.status >= 500)) return r;
    } catch (e) {
      if (intento === 4) throw e;
    }
    await new Promise(seguir => setTimeout(seguir, 300 * intento));
  }
}

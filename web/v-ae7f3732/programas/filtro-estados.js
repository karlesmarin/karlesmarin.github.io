// encaje: web de blueprints (no investigación): el filtro por estado de una página de fichas. Plantilla y estilo en vistas/filtro-estados.{html,css};
// los estados (signo, nombre, ayuda) los da quien llama, de signos.json. Miré vista-referee.js: filtra por texto, tipo y prueba con menús, no por estado.
import {pieza} from './plantilla.js';

/** La barra, en una lista (vacía si no hay fichas). Cada ficha dice su estado en data-estado; una parte sin fichas a la vista se esconde. */
export function filtroEstados(caja, estados, {ficha, parte}) {
  const fichas = [...caja.querySelectorAll(ficha)], partes = [...caja.querySelectorAll(parte)];
  const cuantas = clave => fichas.filter(f => f.dataset.estado === clave).length;
  const presentes = Object.keys(estados).filter(cuantas);
  if (!presentes.length) return [];
  const barra = pieza('filtro-estados').firstElementChild;
  barra.append(pieza('filtro-todas', {clave: 'todas', n: fichas.length}),
    ...presentes.map(clave => pieza('filtro-estado', {clave, ...estados[clave], n: cuantas(clave)})));
  const botones = [...barra.querySelectorAll('button')];
  const elegir = clave => {                   // pulsar otra vez el elegido vuelve a «todas»
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.estado === clave)));
    fichas.forEach(f => { f.hidden = clave !== 'todas' && f.dataset.estado !== clave; });
    partes.forEach(p => { p.hidden = !fichas.some(f => !f.hidden && p.contains(f)); });
  };
  botones.forEach(b => b.addEventListener('click', () => elegir(b.getAttribute('aria-pressed') === 'true' ? 'todas' : b.dataset.estado)));
  // un enlace (el índice de la izquierda) a una ficha escondida: se enseñan todas antes de ir
  document.addEventListener('click', function alIr(e) {
    if (!caja.isConnected) return document.removeEventListener('click', alIr, true);
    const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1), va = id && document.getElementById(id);
    if (va && caja.contains(va) && va.closest('[hidden]')) elegir('todas');
  }, true);
  return [barra];
}

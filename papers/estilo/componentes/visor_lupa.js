// LUPA del visor (Carles, 22-dic: «puedes poner una lupa en el visor del paper»): un círculo que sigue al puntero y
// amplía la hoja que hay debajo. Módulo aparte: lo carga visor.js; pone su botón junto al «+» y usa la imagen de la
// página ya dibujada (nada se vuelve a pedir ni a dibujar). Vale para ratón y para dedo; Esc la quita.
(function () {
  if (window.lmLupa) return;
  var LADO = 260, AUMENTO = 2.4;
  window.lmLupa = function (visor) {
    var mas = visor.querySelector('.v-mas');
    if (!mas || visor.querySelector('.v-lupa')) return;
    var es = (document.documentElement.lang || '').indexOf('es') === 0;
    var boton = document.createElement('button');
    boton.type = 'button'; boton.className = mas.className.replace('v-mas', 'v-lupa'); boton.textContent = '🔍';
    boton.title = es ? 'Lupa' : 'Magnifier'; boton.setAttribute('aria-label', boton.title); boton.setAttribute('aria-pressed', 'false');
    mas.after(boton);
    var lente = document.createElement('div');
    lente.className = 'v-lente'; lente.setAttribute('aria-hidden', 'true'); lente.hidden = true;
    lente.style.cssText = 'position:fixed;z-index:10001;pointer-events:none;width:' + LADO + 'px;height:' + LADO + 'px;' +
      'border-radius:50%;border:3px solid #17548c;box-shadow:0 6px 22px #0006;background:#fff no-repeat';
    document.body.appendChild(lente);
    var activa = false;

    function poner(ev) {
      if (!activa) return;
      var bajo = document.elementFromPoint(ev.clientX, ev.clientY), hoja = bajo && bajo.closest('.hoja');
      var img = hoja && visor.contains(hoja) && hoja.querySelector('img');
      if (!img || !img.getAttribute('src')) { lente.hidden = true; return; }
      var r = img.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      var arriba = ev.pointerType === 'touch' ? LADO / 2 + 40 : 0;          // con el dedo, la lente va por encima
      lente.hidden = false;
      lente.style.left = (ev.clientX - LADO / 2) + 'px';
      lente.style.top = (ev.clientY - LADO / 2 - arriba) + 'px';
      lente.style.backgroundImage = 'url("' + img.src + '")';
      lente.style.backgroundSize = (r.width * AUMENTO) + 'px ' + (r.height * AUMENTO) + 'px';
      lente.style.backgroundPosition = (LADO / 2 - 3 - x * AUMENTO) + 'px ' + (LADO / 2 - 3 - y * AUMENTO) + 'px';
    }
    function cambiar(si) {
      activa = si; boton.setAttribute('aria-pressed', String(si)); boton.style.background = si ? '#17548c' : '';
      visor.style.cursor = si ? 'crosshair' : ''; visor.style.touchAction = si ? 'none' : '';
      if (!si) lente.hidden = true;
    }
    boton.addEventListener('click', function () { cambiar(!activa); });
    visor.addEventListener('pointermove', poner);
    visor.addEventListener('pointerdown', poner);
    visor.addEventListener('pointerleave', function () { lente.hidden = true; });
    visor.addEventListener('scroll', function () { lente.hidden = true; }, true);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && activa) cambiar(false); });
  };
})();

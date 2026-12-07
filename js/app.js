/* Panadería Tinoco — interacciones del sitio */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.className = doc.className.replace(/\bno-js\b/, 'js');

  /* ---------- Menú móvil ---------- */
  var boton = document.querySelector('.menu-boton');
  var menu = document.getElementById('menu');

  function cerrarMenu() {
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  }

  if (boton && menu) {
    boton.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) cerrarMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') cerrarMenu();
    });
  }

  /* ---------- Hora en Ario de Rosales (America/Mexico_City) ---------- */
  function horaLocal() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Mexico_City',
        weekday: 'short', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', hour12: false
      }).formatToParts(new Date());
      var v = {};
      partes.forEach(function (p) { v[p.type] = p.value; });
      var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return {
        dia: dias[v.weekday],
        mes: Number(v.month),
        fecha: Number(v.day),
        min: (Number(v.hour) % 24) * 60 + Number(v.minute)
      };
    } catch (err) {
      var d = new Date();
      return { dia: d.getDay(), mes: d.getMonth() + 1, fecha: d.getDate(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  var ahora = horaLocal();

  /* Turnos: mañana diario 6:00–8:00; tarde lun–vie 13:30–20:00 */
  function turnosDe(dia, mes, fecha) {
    if ((mes === 12 && fecha === 25) || (mes === 1 && fecha === 1)) return [];
    var t = [[360, 480]];
    if (dia >= 1 && dia <= 5) t.push([810, 1200]);
    return t;
  }

  function hhmm(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    var sufijo = h < 12 ? 'a.m.' : 'p.m.';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + sufijo;
  }

  var estado = document.getElementById('estado');
  if (estado) {
    var hoy = turnosDe(ahora.dia, ahora.mes, ahora.fecha);
    var texto = '';
    var abierto = false;

    for (var i = 0; i < hoy.length; i++) {
      if (ahora.min >= hoy[i][0] && ahora.min < hoy[i][1]) {
        abierto = true;
        texto = 'Abierto ahora · cierra a las ' + hhmm(hoy[i][1]);
      }
    }

    if (!abierto) {
      var siguiente = null;
      for (var j = 0; j < hoy.length; j++) {
        if (hoy[j][0] > ahora.min) { siguiente = hoy[j][0]; break; }
      }
      if (siguiente !== null) {
        texto = 'Cerrado ahora · abrimos hoy a las ' + hhmm(siguiente);
      } else {
        var manana = new Date();
        manana.setDate(manana.getDate() + 1);
        var mananaTurnos = turnosDe((ahora.dia + 1) % 7, manana.getMonth() + 1, manana.getDate());
        texto = mananaTurnos.length
          ? 'Cerrado ahora · abrimos mañana a las ' + hhmm(mananaTurnos[0][0])
          : 'Cerrado ahora · consulta nuestro horario de temporada';
      }
    }

    estado.textContent = texto;
    estado.classList.add(abierto ? 'abierto' : 'cerrado');
    estado.hidden = false;
  }

  /* Resaltar el día de hoy en la tabla de horario */
  var filas = document.querySelectorAll('.horario tr[data-dias]');
  Array.prototype.forEach.call(filas, function (fila) {
    if (fila.getAttribute('data-dias').split(',').indexOf(String(ahora.dia)) !== -1) {
      fila.classList.add('hoy');
    }
  });

  /* ---------- Año del pie de página ---------- */
  var anio = document.getElementById('anio-actual');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Visor de fotos ---------- */
  var visor = document.getElementById('visor');
  var galeria = document.getElementById('galeria');

  if (visor && galeria && typeof visor.showModal === 'function') {
    var visorImg = visor.querySelector('img');
    var visorTxt = visor.querySelector('p');

    galeria.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var img = btn.querySelector('img');
      visorImg.src = img.currentSrc || img.src;
      visorImg.alt = img.alt;
      visorTxt.textContent = btn.querySelector('.pie span').textContent +
        ' · ' + btn.getAttribute('data-likes') + ' reacciones en Facebook';
      visor.showModal();
    });

    visor.querySelector('.visor-cerrar').addEventListener('click', function () {
      visor.close();
    });

    visor.addEventListener('click', function (e) {
      if (e.target === visor) visor.close();
    });
  }

  /* ---------- Aparición suave al hacer scroll ---------- */
  var animables = document.querySelectorAll('.aparece');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(animables, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(animables, function (el) { el.classList.add('visible'); });
  }
})();

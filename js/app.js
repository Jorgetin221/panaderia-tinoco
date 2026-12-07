/* Panadería Tinoco — un día con la familia Tinoco Corona */
(function () {
  'use strict';

  var raiz = document.documentElement;
  raiz.className = raiz.className.replace(/\bno-js\b/, 'js');

  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hayGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (sinMovimiento || !hayGsap) raiz.classList.add('sin-animacion');

  /* ---------- Encabezado: se vuelve sólido al salir de la madrugada ---------- */
  var cabecera = document.getElementById('cabecera');
  var portada = document.getElementById('inicio');

  function revisarCabecera() {
    var y = window.scrollY;
    var finPortada = portada.offsetHeight - 80;
    cabecera.classList.toggle('solida', y > finPortada);
  }
  window.addEventListener('scroll', revisarCabecera, { passive: true });
  revisarCabecera();

  /* ---------- Menú móvil ---------- */
  var boton = document.querySelector('.menu-boton');
  var menu = document.getElementById('menu');

  function cerrarMenu() {
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  }

  boton.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    if (abierto) cabecera.classList.add('solida'); else revisarCabecera();
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) cerrarMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrarMenu();
  });

  /* ---------- Hora en Ario de Rosales ---------- */
  function horaLocal() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Mexico_City', weekday: 'short', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', hour12: false
      }).formatToParts(new Date());
      var v = {};
      partes.forEach(function (p) { v[p.type] = p.value; });
      var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { dia: dias[v.weekday], mes: +v.month, fecha: +v.day, min: (+v.hour % 24) * 60 + +v.minute };
    } catch (err) {
      var d = new Date();
      return { dia: d.getDay(), mes: d.getMonth() + 1, fecha: d.getDate(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  /* Turnos: mañana diario 6:00–8:00; tarde lunes a viernes 13:30–20:00 */
  function turnosDe(dia, mes, fecha) {
    if ((mes === 12 && fecha === 25) || (mes === 1 && fecha === 1)) return [];
    var t = [[360, 480]];
    if (dia >= 1 && dia <= 5) t.push([810, 1200]);
    return t;
  }

  function hhmm(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    return (h % 12 === 0 ? 12 : h % 12) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? ' a.m.' : ' p.m.');
  }

  var ahora = horaLocal();
  var estado = document.getElementById('estado');
  if (estado) {
    var hoy = turnosDe(ahora.dia, ahora.mes, ahora.fecha);
    var abierto = false, texto = '';
    hoy.forEach(function (t) {
      if (ahora.min >= t[0] && ahora.min < t[1]) { abierto = true; texto = 'Abierto ahora, cierra a las ' + hhmm(t[1]); }
    });
    if (!abierto) {
      var sig = hoy.filter(function (t) { return t[0] > ahora.min; })[0];
      if (sig) {
        texto = 'Cerrado ahora, abrimos hoy a las ' + hhmm(sig[0]);
      } else {
        var manana = new Date(Date.UTC(2000, ahora.mes - 1, ahora.fecha + 1));
        var tm = turnosDe((ahora.dia + 1) % 7, manana.getUTCMonth() + 1, manana.getUTCDate());
        texto = tm.length ? 'Cerrado ahora, abrimos mañana a las ' + hhmm(tm[0][0]) : 'Cerrado ahora, consulta el horario de temporada';
      }
    }
    estado.textContent = texto;
    estado.classList.add(abierto ? 'abierto' : 'cerrado');
    estado.hidden = false;
  }

  Array.prototype.forEach.call(document.querySelectorAll('.horario tr[data-dias]'), function (fila) {
    if (fila.getAttribute('data-dias').split(',').indexOf(String(ahora.dia)) !== -1) fila.classList.add('hoy');
  });

  var anio = document.getElementById('anio-actual');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Visor de fotos ---------- */
  var visor = document.getElementById('visor');
  var galeria = document.getElementById('galeria');
  if (visor && galeria && typeof visor.showModal === 'function') {
    var visorImg = visor.querySelector('img');
    var visorTxt = visor.querySelector('p');
    galeria.addEventListener('click', function (e) {
      var b = e.target.closest('.foto-fav');
      if (!b) return;
      var img = b.querySelector('img');
      visorImg.src = img.currentSrc || img.src;
      visorImg.alt = img.alt;
      visorTxt.textContent = b.querySelector('.pie span').textContent + ', ' + b.getAttribute('data-likes') + ' reacciones en Facebook';
      visor.showModal();
    });
    visor.querySelector('.visor-cerrar').addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
  }

  if (sinMovimiento || !hayGsap) return;

  /* ====================================================================
     Animaciones con GSAP + ScrollTrigger
     ==================================================================== */
  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  /* La madrugada: entrada de la portada */
  var entrada = gsap.timeline({ defaults: { ease: 'power3.out' } });
  entrada
    .from('.portada h1 .linea > span', { yPercent: 110, duration: 1.1, stagger: 0.12 })
    .fromTo('.portada .arco', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 22px 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 22px 22px)', duration: 1.4, ease: 'power4.inOut' }, 0.1)
    .from('.portada .arco img', { scale: 1.25, duration: 1.8 }, 0.1)
    .from('.portada .estado, .portada .lead, .portada .botones', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.6)
    .from('.portada-foto figcaption', { y: 30, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 1.1);

  gsap.to('.portada .arco img', {
    yPercent: -10, ease: 'none',
    scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.portada .wrap > div:first-child', {
    y: -80, autoAlpha: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* Cinta de panes que se desliza con el scroll */
  gsap.fromTo('.cinta-pista', { xPercent: 0 }, {
    xPercent: -50, ease: 'none',
    scrollTrigger: { trigger: '.cinta', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
  });

  /* El cielo cambia con cada momento del día */
  var cielo = document.querySelector('.cielo');
  var astro = document.querySelector('.astro');
  var cielos = {
    noche:     { c1: '#121633', c2: '#2b2f5c', astro: '#f3ead8', halo: 'rgba(243,234,216,0.22)', pueblo: 'rgba(10,12,30,0.6)', x: 0.78, y: 0.14 },
    amanecer:  { c1: '#f4ad95', c2: '#fde3c4', astro: '#ffd27a', halo: 'rgba(255,190,100,0.55)', pueblo: 'rgba(122,66,32,0.28)', x: 0.46, y: 0.7 },
    manana:    { c1: '#cfe3ee', c2: '#fbeedd', astro: '#fff1c2', halo: 'rgba(255,230,150,0.6)', pueblo: 'rgba(122,66,32,0.2)', x: 0.32, y: 0.08 },
    tarde:     { c1: '#f3c072', c2: '#fbe6c6', astro: '#ffc46b', halo: 'rgba(255,170,80,0.55)', pueblo: 'rgba(122,66,32,0.3)', x: 0.72, y: 0.26 },
    anochecer: { c1: '#211c42', c2: '#6a4a72', astro: '#f3ead8', halo: 'rgba(243,234,216,0.2)', pueblo: 'rgba(10,12,30,0.62)', x: 0.14, y: 0.12 }
  };

  function movil() { return window.innerWidth < 860; }

  function ponerCielo(nombre, inmediato) {
    var c = cielos[nombre];
    if (!c) return;
    gsap.to(cielo, {
      '--c1': c.c1, '--c2': c.c2, '--astro': c.astro, '--halo': c.halo, '--pueblo': c.pueblo,
      duration: inmediato ? 0 : 1.4, ease: 'power2.inOut', overwrite: 'auto'
    });
    gsap.to(astro, {
      x: function () { return window.innerWidth * (movil() ? 0.74 + c.x * 0.08 : c.x); },
      y: function () { return window.innerHeight * (movil() ? 0.09 + c.y * 0.06 : c.y); },
      duration: inmediato ? 0 : 1.8, ease: 'power2.inOut', overwrite: 'auto'
    });
  }
  ponerCielo('noche', true);

  window.ScrollTrigger.create({
    trigger: '.dia-intro', start: 'top 60%', end: 'bottom 40%',
    onToggle: function (st) { if (st.isActive) ponerCielo('noche'); }
  });

  gsap.utils.toArray('.capitulo').forEach(function (cap) {
    window.ScrollTrigger.create({
      trigger: cap, start: 'top 55%', end: 'bottom 45%',
      onToggle: function (st) { if (st.isActive) ponerCielo(cap.getAttribute('data-cielo')); }
    });

    var foto = cap.querySelector('.capitulo-foto');
    if (foto) {
      gsap.fromTo(foto, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 22px 22px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 22px 22px)', ease: 'none',
        scrollTrigger: { trigger: cap, start: 'top 85%', end: 'top 30%', scrub: 0.8 }
      });
      gsap.fromTo(foto.querySelector('img'), { yPercent: -4 }, {
        yPercent: -16, ease: 'none',
        scrollTrigger: { trigger: cap, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    gsap.from(cap.querySelectorAll('.hora, h3, p, blockquote, .ruta'), {
      y: 36, autoAlpha: 0, duration: 1, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: cap, start: 'top 65%', toggleActions: 'play none none reverse' }
    });
  });

  gsap.from('.dia-intro h2, .dia-intro p', {
    y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out',
    scrollTrigger: { trigger: '.dia-intro', start: 'top 70%' }
  });

  /* El reparto: el camino se dibuja y la canasta recorre el pueblo */
  var camino = document.getElementById('camino-lleno');
  var canasta = document.getElementById('canasta');
  if (camino && canasta) {
    var largo = camino.getTotalLength();
    camino.style.strokeDasharray = largo;
    camino.style.strokeDashoffset = largo;
    var p0 = camino.getPointAtLength(0);
    canasta.setAttribute('transform', 'translate(' + p0.x + ' ' + p0.y + ')');
    var avance = { t: 0 };
    gsap.to(avance, {
      t: 1, ease: 'none',
      scrollTrigger: { trigger: '.ruta', start: 'top 85%', end: 'bottom 25%', scrub: 0.8 },
      onUpdate: function () {
        camino.style.strokeDashoffset = largo * (1 - avance.t);
        var p = camino.getPointAtLength(largo * avance.t);
        canasta.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      }
    });
  }

  /* La firma se escribe sola */
  gsap.fromTo('.final .firma', { clipPath: 'inset(0% 100% 0% 0%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut',
    scrollTrigger: { trigger: '.final .firma', start: 'top 80%' }
  });

  /* Nuestro pan */
  gsap.utils.toArray('.pan').forEach(function (pan, i) {
    gsap.from(pan, {
      y: 90 + i * 40, autoAlpha: 0, ease: 'none',
      scrollTrigger: { trigger: '.panes', start: 'top 95%', end: 'top 40%', scrub: 0.8 }
    });
  });

  /* La rosca gira hasta quedar en su lugar */
  gsap.fromTo('.rosca-foto', { rotate: -40, scale: 0.72 }, {
    rotate: 0, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.rosca', start: 'top 90%', end: 'center 55%', scrub: 0.8 }
  });

  /* Favoritos: columnas que se mueven a distinta velocidad */
  gsap.utils.toArray('.columna').forEach(function (col) {
    var v = parseFloat(col.getAttribute('data-velocidad')) || 0;
    gsap.fromTo(col, { y: -v }, {
      y: v, ease: 'none',
      scrollTrigger: { trigger: '.columnas', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  window.addEventListener('load', function () { window.ScrollTrigger.refresh(); });
})();

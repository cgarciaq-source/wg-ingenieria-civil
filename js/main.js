/* W.G. Ingeniería Civil — interacciones del sitio */
(function () {
  'use strict';

  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- año del footer ---------- */
  var anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- header con sombra al hacer scroll ---------- */
  var header = $('#header');
  var alScroll = function () {
    header.classList.toggle('is-scroll', window.scrollY > 20);
  };
  alScroll();
  window.addEventListener('scroll', alScroll, { passive: true });

  /* ---------- menú móvil ---------- */
  var burger = $('#hamburguesa');
  var nav = $('#nav');

  var cerrarMenu = function () {
    nav.classList.remove('is-abierto');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
  };

  burger.addEventListener('click', function () {
    var abierto = nav.classList.toggle('is-abierto');
    burger.setAttribute('aria-expanded', String(abierto));
    burger.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  $$('.nav__lista a').forEach(function (a) {
    a.addEventListener('click', cerrarMenu);
  });

  /* ---------- enlace activo según la sección visible ---------- */
  var enlaces = $$('.nav__lista a[href^="#"]');
  var secciones = enlaces
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && secciones.length) {
    var obsNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlaces.forEach(function (a) {
          a.classList.toggle('is-activo', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secciones.forEach(function (s) { obsNav.observe(s); });
  }

  /* ---------- filtros del portafolio ---------- */
  var filtros = $$('.filtro');
  var proyectos = $$('.proyecto');
  var grid = $('#proyectos');

  var vacio = document.createElement('p');
  vacio.className = 'proyectos__vacio';
  vacio.hidden = true;
  vacio.textContent = 'No hay proyectos en esta categoría.';
  if (grid) grid.appendChild(vacio);

  filtros.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filtro;

      filtros.forEach(function (b) {
        var activo = b === btn;
        b.classList.toggle('is-activo', activo);
        b.setAttribute('aria-selected', String(activo));
      });

      var visibles = 0;
      proyectos.forEach(function (p) {
        var mostrar = cat === 'todos' || p.dataset.cat === cat;
        p.classList.toggle('is-oculto', !mostrar);
        if (mostrar) visibles++;
      });
      vacio.hidden = visibles > 0;
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbCap = $('#lbCap');
  var lbCerrar = $('#lbCerrar');
  var ultimoFoco = null;

  /* WebP pesa la mitad que el JPG; si el navegador no lo soporta, servimos JPG */
  var EXT = (function () {
    try {
      return document.createElement('canvas')
        .toDataURL('image/webp').indexOf('data:image/webp') === 0 ? '.webp' : '.jpg';
    } catch (e) { return '.jpg'; }
  })();

  var abrirLightbox = function (btn) {
    ultimoFoco = btn;
    var miniatura = btn.querySelector('img');
    var grande = btn.dataset.full + EXT;

    // se muestra primero la miniatura (ya está en caché) y se sustituye
    // por la versión grande cuando termina de bajar: sin parpadeo en blanco
    lbImg.src = miniatura.currentSrc || miniatura.src;
    lbImg.alt = btn.dataset.titulo;
    lb.classList.add('is-cargando');

    var previa = new Image();
    previa.onload = function () {
      lbImg.src = grande;
      lb.classList.remove('is-cargando');
    };
    previa.onerror = function () { lb.classList.remove('is-cargando'); };
    previa.src = grande;

    lbCap.textContent = btn.dataset.titulo + ' · ' + btn.dataset.lugar;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbCerrar.focus();
  };

  var cerrarLightbox = function () {
    lb.hidden = true;
    lb.classList.remove('is-cargando');
    lbImg.src = '';
    document.body.style.overflow = '';
    if (ultimoFoco) ultimoFoco.focus();
  };

  $$('.proyecto__media').forEach(function (btn) {
    btn.addEventListener('click', function () { abrirLightbox(btn); });
  });

  lbCerrar.addEventListener('click', cerrarLightbox);
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target === lb.querySelector('.lightbox__fig')) cerrarLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lb.hidden) cerrarLightbox();
  });

  /* ---------- contadores de cifras ---------- */
  var contarHasta = function (el) {
    var destino = parseInt(el.dataset.contar, 10);
    var inicio = null;
    var duracion = 1200;

    var paso = function (t) {
      if (inicio === null) inicio = t;
      var avance = Math.min((t - inicio) / duracion, 1);
      el.textContent = Math.round(destino * (1 - Math.pow(1 - avance, 3)));
      if (avance < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reducido) {
    var obsCifras = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        contarHasta(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$('.cifra__num').forEach(function (n) { obsCifras.observe(n); });
  }

  /* ---------- animación de entrada ---------- */
  var animables = $$('.seccion__head, .nosotros__texto, .nosotros__figura, .servicio, .proyecto, .valores__col, .contacto__texto, .formulario');

  if ('IntersectionObserver' in window && !reducido) {
    animables.forEach(function (el) { el.classList.add('reveal'); });
    var obsReveal = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    animables.forEach(function (el) { obsReveal.observe(el); });
  }

  /* ---------- formulario: arma un correo con los datos ---------- */
  var form = $('#formulario');
  var nota = $('#formNota');
  var CORREO = 'proyectoswgingenieria@gmail.com';
  var notaBase = nota.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      nota.textContent = 'Revisa los campos marcados antes de enviar.';
      nota.className = 'formulario__nota is-error';
      return;
    }

    var d = new FormData(form);
    var asunto = 'Solicitud de ' + d.get('servicio') + ' — ' + d.get('nombre');
    var cuerpo = [
      'Nombre: ' + d.get('nombre'),
      'Correo: ' + d.get('correo'),
      'Teléfono: ' + (d.get('telefono') || 'No indicado'),
      'Servicio de interés: ' + d.get('servicio'),
      '',
      'Mensaje:',
      d.get('mensaje')
    ].join('\n');

    window.location.href = 'mailto:' + CORREO +
      '?subject=' + encodeURIComponent(asunto) +
      '&body=' + encodeURIComponent(cuerpo);

    nota.textContent = 'Abrimos tu programa de correo. Si no se abrió, escríbenos a ' + CORREO;
    nota.className = 'formulario__nota is-ok';

    setTimeout(function () {
      nota.textContent = notaBase;
      nota.className = 'formulario__nota';
    }, 12000);
  });
})();

(function () {
  'use strict';

  /* ------------------------------------------------------------------
   * CONFIGURACIÓN — cámbialo todo aquí y se actualiza en toda la web
   * ------------------------------------------------------------------ */
  var SITIO = {
    nombre: 'Quando',
    email: 'hola@quando.es',
    whatsapp: '34000000000',            // ← número real para el enlace wa.me
    horario: '10:00 a 20:00',
    url: 'https://jedahee.github.io/Quando/',
    demo: 'demo/index.html?v=20261102d', // ← generado por base/build-demo.js
    mensaje: 'Hola, he probado la demo de Quando y quiero montarla en mi negocio.',
    planes: {
      mensual: {
        nombre: 'Mensual',
        mensaje: 'Hola, quiero el plan Mensual de Quando (14,99 €/mes). ¿Me lo montáis?'
      },
      anual: {
        nombre: 'Anual',
        mensaje: 'Hola, quiero el plan Anual de Quando (149,99 €/año, 12 meses al precio de 10). ¿Me lo montáis?'
      }
    }
  };

  function waUrl(txt) {
    return 'https://wa.me/' + SITIO.whatsapp + '?text=' + encodeURIComponent(txt);
  }

  document.querySelectorAll('[data-email]').forEach(function (a) {
    a.href = 'mailto:' + SITIO.email +
      '?subject=' + encodeURIComponent(SITIO.mensaje) +
      '&body=' + encodeURIComponent(SITIO.mensaje);
  });

  document.querySelectorAll('[data-demo]').forEach(function (a) {
    a.href = SITIO.demo;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Los botones de plan van después: si un enlace tuviera los dos atributos
     (data-plan y data-demo), manda el contacto por email. */
  document.querySelectorAll('[data-plan]').forEach(function (a) {
    var plan = SITIO.planes[a.getAttribute('data-plan')];
    if (!plan) return;
    a.href = 'mailto:' + SITIO.email +
      '?subject=' + encodeURIComponent(plan.mensaje) +
      '&body=' + encodeURIComponent(plan.mensaje);
  });

  document.querySelectorAll('[data-rrss]').forEach(function (a) {
    var red = a.getAttribute('data-rrss');
    if (red === 'whatsapp') {
      a.href = waUrl(SITIO.mensaje);
      a.target = '_blank';
      a.rel = 'noopener';
    }
  });

  document.querySelectorAll('[data-horario]').forEach(function (el) {
    el.textContent = SITIO.horario;
  });

  document.querySelectorAll('[data-email-txt]').forEach(function (el) {
    el.textContent = SITIO.email;
  });

  document.querySelectorAll('[data-url-txt]').forEach(function (el) {
    el.textContent = SITIO.url;
  });

  document.getElementById('anio') && (document.getElementById('anio').textContent = String(new Date().getFullYear()));
  document.querySelectorAll('[data-nombre]').forEach(function (el) { el.textContent = SITIO.nombre; });
  document.getElementById('nombre-pie') && (document.getElementById('nombre-pie').textContent = SITIO.nombre);

  /* Aparición de componentes al hacer scroll */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var revealados = [];
  document.querySelectorAll('.reveal-grupo').forEach(function (grupo) {
    Array.prototype.forEach.call(grupo.children, function (hijo, i) {
      if (hijo.classList.contains('reveal')) {
        hijo.style.transitionDelay = Math.min(i, 3) * 90 + 'ms';
      }
    });
  });
  document.querySelectorAll('.reveal').forEach(function (el) { revealados.push(el); });
  if ('IntersectionObserver' in window && !(reduce && reduce.matches)) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (ent) {
        if (ent.isIntersecting) {
          ent.target.classList.add('reveal-on');
          obs.unobserve(ent.target);
        }
      });
    }, { threshold: .15 });
    revealados.forEach(function (el) { obs.observe(el); });
  } else {
    revealados.forEach(function (el) { el.classList.add('reveal-on'); });
  }

  /* CTA flotante: aparece tras bajar un poco */
  var sticky = document.getElementById('cta-sticky');
  if (sticky) {
    var umbral = 500;
    function onScroll() {
      sticky.classList.toggle('visible', window.scrollY > umbral);
      sticky.setAttribute('aria-hidden', window.scrollY > umbral ? 'false' : 'true');
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
   * VÍDEO DE DEMOSTRACIÓN — un único <video> vive dentro del propio
   * <dialog>: cerrado hace de pantalla del móvil y abierto pasa a primer
   * plano con controles. Nunca se duplica ni se mueve de sitio, así que
   * WebKit/iOS no tienen que abrir un segundo decodificador.
   * ------------------------------------------------------------------ */
  var videoHero = document.getElementById('video-hero');
  var videoModal = document.getElementById('video-modal');
  var heroAVista = true;

  function reproducirHero() {
    if (!videoHero || !videoHero.play) return;
    if (reduce && reduce.matches) return;
    if (!heroAVista || (videoModal && videoModal.open)) return;
    if (videoHero.ended) {
      try { videoHero.currentTime = 0; } catch (err) {}
    }
    var p = videoHero.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* WebKitGTK se queda clavado en el último fotograma con el atributo
     `loop`; reiniciar a mano al terminar funciona en todos los motores. */
  if (videoHero) {
    videoHero.addEventListener('ended', function () {
      if (videoModal && videoModal.open) return;
      try { videoHero.currentTime = 0; } catch (err) {}
      var p = videoHero.play();
      if (p && p.catch) p.catch(function () {});
    });
  }

  if (videoHero) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        heroAVista = entradas[0].isIntersecting;
        if (videoModal && videoModal.open) return;
        if (heroAVista) reproducirHero();
        else videoHero.pause();
      }, { threshold: .2 }).observe(videoHero);
    } else {
      reproducirHero();
    }
    videoHero.addEventListener('canplay', reproducirHero, { once: true });
    reproducirHero();
    if (reduce && reduce.addEventListener) {
      reduce.addEventListener('change', function () {
        if (reduce.matches) videoHero.pause();
        else reproducirHero();
      });
    }
  }

  if (videoModal && videoHero && typeof videoModal.showModal === 'function') {
    document.querySelectorAll('[data-video-abrir]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var p;
        try {
          videoModal.showModal();
        } catch (err) {
          window.open(a.href, '_blank', 'noopener');
          return;
        }
        videoHero.controls = true;
        videoHero.removeAttribute('aria-hidden');
        videoHero.removeAttribute('tabindex');
        videoHero.setAttribute('aria-label', 'Demostración de Quando: la reserva del cliente y el panel del negocio');
        try { videoHero.currentTime = 0; } catch (err) {}
        p = videoHero.play();
        if (p && p.catch) p.catch(function () {});
      });
    });
    videoModal.querySelectorAll('[data-video-cerrar]').forEach(function (b) {
      b.addEventListener('click', function () { videoModal.close(); });
    });
    videoModal.addEventListener('click', function (e) {
      if (e.target === videoModal) videoModal.close();
    });
    videoModal.addEventListener('close', function () {
      videoHero.controls = false;
      videoHero.setAttribute('aria-hidden', 'true');
      videoHero.setAttribute('tabindex', '-1');
      videoHero.removeAttribute('aria-label');
      reproducirHero();
    });
  }

  /* FAQ: animación de apertura/cierre en ambos sentidos y en cada ciclo.
   * No se usan transiciones CSS de max-height dentro de <details>: en los
   * navegadores modernos la animación nativa del elemento las corta. Se anima
   * a mano con requestAnimationFrame fijando valores explícitos en px. */
  var FAQ_DUR = 300;
  var faqRaF = 0;
  var tResize = 0;

  function faqDetener() {
    if (faqRaF) { cancelAnimationFrame(faqRaF); faqRaF = 0; }
  }

  function faqAjustar(c) {
    c.style.maxHeight = c.scrollHeight + 'px';
    void c.offsetHeight;
  }

  function faqAnimar(c, destino) {
    faqDetener();
    var scH = c.scrollHeight;
    var desde = Math.max(0, Math.min(scH, c.getBoundingClientRect().height));
    var hasta = destino ? scH : 0;
    c.style.maxHeight = desde + 'px';
    void c.offsetHeight;
    var inicio = performance.now();
    function paso(now) {
      var k = Math.min(1, (now - inicio) / FAQ_DUR);
      var ease = 1 - Math.pow(1 - k, 3);
      var v = desde + (hasta - desde) * ease;
      c.style.maxHeight = (Math.round(v * 100) / 100) + 'px';
      faqRaF = k < 1 ? requestAnimationFrame(paso) : 0;
    }
    faqRaF = requestAnimationFrame(paso);
  }

  function faqReajustar() {
    faqDetener();
    document.querySelectorAll('#faq details[open]').forEach(function (od) {
      var oc = od.querySelector('.faq-cuerpo');
      if (oc) faqAjustar(oc);
    });
  }

  document.querySelectorAll('#faq details').forEach(function (d) {
    var c = d.querySelector('.faq-cuerpo');
    if (!c) return;
    c.style.transition = 'none';
    c.style.maxHeight = d.open ? 'none' : '0px';
    d.addEventListener('toggle', function () { faqAnimar(c, d.open); });
  });

  window.addEventListener('resize', function () {
    clearTimeout(tResize);
    tResize = setTimeout(faqReajustar, 150);
  });
})();

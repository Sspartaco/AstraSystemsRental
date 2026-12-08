(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lista(selector, raiz) {
    return Array.prototype.slice.call((raiz || document).querySelectorAll(selector));
  }

  var botonMenu = document.querySelector('[data-menu-boton]');
  var menu = document.querySelector('[data-menu]');
  function cerrarMenu() {
    if (!menu) return;
    menu.classList.remove('es-abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
  }
  if (botonMenu && menu) {
    botonMenu.addEventListener('click', function () {
      var abierto = menu.classList.toggle('es-abierto');
      botonMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  }

  document.querySelectorAll('[data-segmento]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var elegido = boton.getAttribute('data-segmento');
      document.querySelectorAll('[data-segmento]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === boton ? 'true' : 'false');
      });
      document.querySelectorAll('[data-segmento-texto]').forEach(function (p) {
        p.hidden = p.getAttribute('data-segmento-texto') !== elegido;
      });
    });
  });

  var visor = document.querySelector('[data-visor]');
  if (visor && typeof visor.showModal === 'function') {
    var lienzo = visor.querySelector('[data-visor-lienzo]');
    var pieVisor = visor.querySelector('[data-visor-pie]');
    document.querySelectorAll('[data-ampliar]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var img = boton.querySelector('img');
        var imagen = new Image();
        imagen.src = img.currentSrc || img.src;
        imagen.alt = img.alt;
        imagen.width = img.getAttribute('width');
        imagen.height = img.getAttribute('height');
        lienzo.textContent = '';
        var corte = boton.getAttribute('data-recorte');
        if (corte) {
          var medidas = corte.split(',');
          var recorte = document.createElement('div');
          recorte.className = 'recorte';
          recorte.style.setProperty('--x', medidas[0]);
          recorte.style.setProperty('--y', medidas[1]);
          recorte.style.setProperty('--w', medidas[2]);
          recorte.style.setProperty('--h', medidas[3]);
          recorte.style.setProperty('--W', img.getAttribute('width'));
          recorte.appendChild(imagen);
          lienzo.appendChild(recorte);
        } else {
          lienzo.appendChild(imagen);
        }
        pieVisor.textContent = img.alt;
        visor.showModal();
      });
    });
    visor.querySelector('[data-visor-cerrar]').addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
  } else {
    document.querySelectorAll('[data-ampliar]').forEach(function (b) { b.style.cursor = 'default'; });
  }

  var selectorProducto = document.querySelector('[data-producto]');
  document.querySelectorAll('[data-producto-destino]').forEach(function (enlace) {
    enlace.addEventListener('click', function () {
      var producto = enlace.getAttribute('data-producto-destino');
      if (selectorProducto && producto) selectorProducto.value = producto;
    });
  });

  function conmutador(elementos, claseActiva, alActivar) {
    var actual = 0;
    return {
      actual: function () { return actual; },
      activar: function (n) {
        if (n === actual) return;
        elementos.forEach(function (el) { el.classList.remove('es-previa'); });
        elementos[actual].classList.remove(claseActiva);
        elementos[actual].classList.add('es-previa');
        actual = n;
        elementos[n].classList.remove('es-previa');
        elementos[n].classList.add(claseActiva);
        if (alActivar) alActivar(n);
      }
    };
  }

  var portada = document.querySelector('[data-portada]');
  if (portada) {
    var verbos = lista('[data-verbo]', portada);
    var figuras = lista('.figura', portada);
    var botonPausa = portada.querySelector('[data-pausa]');
    var cuerpo = portada.querySelector('.portada__texto');
    var enPausa = false;
    var encima = false;
    var rotador = conmutador(figuras, 'es-activa', function (n) {
      verbos.forEach(function (v, i) { v.classList.toggle('es-activo', i === n); });
    });

    verbos.forEach(function (verbo, i) {
      verbo.addEventListener('mouseenter', function () { rotador.activar(i); });
      verbo.addEventListener('focus', function () { rotador.activar(i); });
      verbo.addEventListener('click', function () { rotador.activar(i); });
    });
    cuerpo.addEventListener('mouseenter', function () { encima = true; });
    cuerpo.addEventListener('mouseleave', function () { encima = false; });
    cuerpo.addEventListener('focusin', function () { encima = true; });
    cuerpo.addEventListener('focusout', function () { encima = false; });

    if (reducido) {
      if (botonPausa) botonPausa.hidden = true;
    } else {
      if (botonPausa) {
        botonPausa.addEventListener('click', function () {
          enPausa = !enPausa;
          botonPausa.setAttribute('aria-pressed', enPausa ? 'true' : 'false');
          botonPausa.querySelector('span').textContent = enPausa ? 'Reanudar' : 'Pausa';
          botonPausa.querySelector('use').setAttribute('href', enPausa ? '#i-play' : '#i-pausa');
        });
      }
      setInterval(function () {
        if (enPausa || encima || document.hidden) return;
        rotador.activar((rotador.actual() + 1) % figuras.length);
      }, 2800);
    }
  }

  var recorrido = document.querySelector('[data-recorrido]');
  if (recorrido && 'IntersectionObserver' in window) {
    var pasos = lista('[data-paso]', recorrido);
    var marcos = lista('[data-marcos] .figura', recorrido);
    var renglones = lista('[data-tirilla] li', recorrido);
    var sello = recorrido.querySelector('[data-sello]');
    var cambioMarco = conmutador(marcos, 'es-activa');
    var observadorPasos = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var n = pasos.indexOf(entrada.target);
        recorrido.setAttribute('data-parada', n);
        cambioMarco.activar(n);
        renglones.forEach(function (r, i) { r.classList.toggle('es-impresa', i <= n); });
        if (sello) sello.classList.toggle('es-puesto', n === pasos.length - 1);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    pasos.forEach(function (p) { observadorPasos.observe(p); });
  }

  var observables = lista('[data-observar]');
  if (observables.length) {
    if ('IntersectionObserver' in window) {
      var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('es-visible');
            observador.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.35 });
      observables.forEach(function (el) { observador.observe(el); });
    } else {
      observables.forEach(function (el) { el.classList.add('es-visible'); });
    }
  }

  var carril = document.querySelector('[data-carril]');
  if (carril) {
    var pantallas = lista('.pantalla', carril);
    var atras = document.querySelector('[data-carril-atras]');
    var adelante = document.querySelector('[data-carril-adelante]');
    var indicador = document.querySelector('[data-carril-indicador]');
    var pasoCarril = function () {
      var estilo = window.getComputedStyle(carril);
      return pantallas[0].getBoundingClientRect().width + (parseFloat(estilo.columnGap) || 0);
    };
    var actualizarCarril = function () {
      var maximo = carril.scrollWidth - carril.clientWidth;
      var n = Math.min(pantallas.length, Math.round(carril.scrollLeft / pasoCarril()) + 1);
      indicador.textContent = n + '/' + pantallas.length;
      atras.disabled = carril.scrollLeft <= 2;
      adelante.disabled = carril.scrollLeft >= maximo - 2;
    };
    atras.addEventListener('click', function () { carril.scrollBy({ left: -pasoCarril(), behavior: reducido ? 'auto' : 'smooth' }); });
    adelante.addEventListener('click', function () { carril.scrollBy({ left: pasoCarril(), behavior: reducido ? 'auto' : 'smooth' }); });
    carril.addEventListener('scroll', actualizarCarril, { passive: true });
    window.addEventListener('resize', actualizarCarril);
    actualizarCarril();

    var arrastre = null;
    var arrastro = false;
    carril.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arrastre = { x: e.clientX, izquierda: carril.scrollLeft };
      arrastro = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastre) return;
      var dx = e.clientX - arrastre.x;
      if (Math.abs(dx) > 5) {
        arrastro = true;
        carril.style.scrollSnapType = 'none';
        carril.scrollLeft = arrastre.izquierda - dx;
      }
    });
    window.addEventListener('pointerup', function () {
      if (!arrastre) return;
      arrastre = null;
      carril.style.scrollSnapType = '';
    });
    carril.addEventListener('click', function (e) {
      if (arrastro) {
        e.stopPropagation();
        e.preventDefault();
        arrastro = false;
      }
    }, true);
  }

  var odometro = document.querySelector('[data-odometro]');
  if (odometro) {
    var digitos = lista('.digito', odometro);
    var rueda = odometro.querySelector('.odometro');
    var formularioLectura = odometro.querySelector('[data-lectura]');
    var campoLectura = formularioLectura.querySelector('input');
    var estadoLectura = formularioLectura.querySelector('[data-lectura-estado]');
    var rangoLectura = formularioLectura.querySelector('[data-lectura-rango]');
    var ultima = 86420;
    var tope = 5000;

    var formatear = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var rellenar = function (n) {
      var s = String(n);
      while (s.length < digitos.length) s = '0' + s;
      return s;
    };
    var pintar = function (n) {
      var s = rellenar(n);
      digitos.forEach(function (d, i) { d.style.setProperty('--d', s.charAt(i)); });
      rueda.setAttribute('aria-label', 'Odómetro: ' + formatear(n) + ' km');
    };
    var rechazar = function (texto) {
      estadoLectura.className = 'lectura__estado es-error';
      estadoLectura.textContent = texto;
      campoLectura.setAttribute('aria-invalid', 'true');
      campoLectura.classList.remove('es-temblor');
      void campoLectura.offsetWidth;
      campoLectura.classList.add('es-temblor');
    };

    pintar(ultima);

    formularioLectura.addEventListener('submit', function (e) {
      e.preventDefault();
      var digitado = campoLectura.value.replace(/\D/g, '');
      if (!digitado) {
        rechazar('Escribe una lectura en kilómetros.');
        return;
      }
      var valor = parseInt(digitado, 10);
      if (valor < ultima) {
        rechazar(formatear(valor) + ' km es menor que la última lectura. No se guarda.');
        return;
      }
      if (valor > ultima + tope) {
        rechazar(formatear(valor) + ' km supera el rango válido. No se guarda.');
        return;
      }
      campoLectura.removeAttribute('aria-invalid');
      ultima = valor;
      pintar(valor);
      rangoLectura.textContent = 'Rango válido: ' + formatear(valor) + ' – ' + formatear(valor + tope) + ' km';
      estadoLectura.className = 'lectura__estado es-exito';
      estadoLectura.textContent = 'Lectura guardada.';
      campoLectura.value = '';
    });
  }

  var formulario = document.querySelector('[data-formulario]');
  if (!formulario) return;
  var estado = formulario.querySelector('[data-estado]');
  var enviar = formulario.querySelector('[data-enviar]');
  var recibido = document.querySelector('[data-recibido]');
  var alternativa = ' Escríbenos por <a href="https://wa.me/573229136824">WhatsApp</a> o a <a href="mailto:contacto@codalea.com.co">contacto@codalea.com.co</a>.';

  function mostrar(texto, tipo, conAlternativa) {
    estado.className = 'formulario__estado' + (tipo ? ' es-' + tipo : '');
    estado.innerHTML = '';
    estado.appendChild(document.createTextNode(texto));
    if (conAlternativa) estado.insertAdjacentHTML('beforeend', alternativa);
  }

  function limpiarErrores() {
    formulario.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
    formulario.querySelectorAll('.campo__error').forEach(function (el) { el.remove(); });
  }

  function marcar(campo, mensaje) {
    campo.setAttribute('aria-invalid', 'true');
    var error = document.createElement('p');
    error.className = 'campo__error';
    error.id = campo.id + '-error';
    error.textContent = mensaje;
    campo.setAttribute('aria-describedby', error.id);
    (campo.closest('.casilla') || campo).insertAdjacentElement('afterend', error);
  }

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    if (enviar.disabled) return;
    limpiarErrores();

    var primero = null;
    formulario.querySelectorAll('[required]').forEach(function (campo) {
      var vacio = campo.type === 'checkbox' ? !campo.checked : !campo.value.trim();
      var mensaje = null;
      if (vacio) mensaje = campo.type === 'checkbox' ? 'Necesitamos tu autorización para responderte.' : 'Completa este campo.';
      else if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(campo.value.trim())) mensaje = 'Revisa el correo: parece incompleto.';
      if (mensaje) {
        if (!campo.id) campo.id = 'f-' + campo.name;
        marcar(campo, mensaje);
        primero = primero || campo;
      }
    });
    if (primero) {
      mostrar('Revisa los campos marcados.', 'error', false);
      primero.focus();
      return;
    }

    if (!navigator.onLine) {
      mostrar('No tienes conexión en este momento.', 'error', true);
      return;
    }

    var datos = {};
    new FormData(formulario).forEach(function (valor, clave) { datos[clave] = typeof valor === 'string' ? valor.trim() : valor; });
    datos.autorizaDatos = !!formulario.querySelector('[name="autorizaDatos"]').checked;
    datos.novedades = !!formulario.querySelector('[name="novedades"]').checked;

    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    mostrar('', null, false);

    var controlador = 'AbortController' in window ? new AbortController() : null;
    var limite = setTimeout(function () { if (controlador) controlador.abort(); }, 15000);

    fetch(formulario.getAttribute('action'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
      signal: controlador ? controlador.signal : undefined
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok === true, cuerpo: j }; }); })
      .then(function (res) {
        if (res.ok) {
          formulario.reset();
          formulario.hidden = true;
          if (recibido) {
            recibido.hidden = false;
            recibido.focus();
          }
          return;
        }
        mostrar((res.cuerpo && res.cuerpo.mensaje) || 'No pudimos enviar tu solicitud.', 'error', true);
      })
      .catch(function () { mostrar('No pudimos enviar tu solicitud.', 'error', true); })
      .finally(function () {
        clearTimeout(limite);
        enviar.disabled = false;
        enviar.textContent = 'Enviar solicitud';
      });
  });
})();

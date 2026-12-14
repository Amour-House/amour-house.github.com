'use strict';
/* ---------- PANTALLA DE CARGA ----------
   catio.html solo trae este archivo. El orden es:
     1. Todo negro. Se carga SOLO lo de la pantalla de carga: los datos de los gatos,
        las animaciones y las piezas de 3 gatos al azar (y el logo).
     2. Aparece la pantalla de carga: 3 gatos caminando en su lugar, la barra y el logo.
     3. Se carga todo el resto del catio (código, fondo, muebles, todos los gatos...).
        La barra avanza según las imágenes que van llegando.
     4. Cuando está todo, la pantalla de carga se desvanece y queda el catio. */
(function(){
  window.CARGA_DINAMICA = true;   // para que js/cargar-gatos.js no use document.write

  const AJUSTES = {
    gatos: 3,               // cuántos gatos caminan en la pantalla de carga
    altoGato: 115,          // alto de cada gato en pantalla (px, en PC)
    minimo: 3.5,            // segundos mínimos que se ve la pantalla de carga (para que no sea un parpadeo)
    espera: 6,              // si las piezas de los 3 gatos no llegan en este tiempo, se sigue igual
    patitasVelocidad: 40,   // qué tan rápido suben las patitas del fondo (px por segundo; 0 = quietas, negativo = bajan)
  };
  // Código de la pantalla de carga (paso 1) y del resto del catio (paso 3), en orden
  const PASO1 = ['js/utilidades.js', 'js/CATS/lista-gatos.js', 'js/cargar-gatos.js'];
  const PASO1B = ['js/partes-gatos.js', 'js/animaciones.js', 'js/rig.js'];
  const RESTO = ['js/gatos-datos.js', 'js/escenario-guardado.js', 'js/escenario.js', 'js/objetos.js', 'js/dibujo-gatos.js',
                 'js/dibujo-partes.js', 'js/sonidos.js', 'js/tickets.js', 'js/cerebro-gatos.js', 'js/interaccion.js', 'js/main.js', 'js/accesibilidad.js',
                 'js/editor-escenario.js', 'js/probar-gato.js'];
  const enEditor = /[?&](editar|probarGato)\b/.test(location.search);   // dentro de los editores no hace falta esperar

  const capa = document.getElementById('carga'), lienzo = document.getElementById('cargaGatos');
  const relleno = document.getElementById('cargaRelleno');
  document.body.classList.add('cargando');

  // Carga varios archivos .js y los ejecuta en orden
  function scripts(lista){
    return new Promise(listo => {
      if(!lista.length) return listo();
      let quedan = lista.length;
      for(const src of lista){
        const s = document.createElement('script');
        s.src = src; s.async = false;   // async=false: se ejecutan en el orden de la lista
        s.onload = s.onerror = e => { if(e.type === 'error') console.warn('No se pudo cargar ' + src); if(--quedan === 0) listo(); };
        document.body.appendChild(s);
      }
    });
  }
  const esperar = s => new Promise(r => setTimeout(r, s*1000));

  /* ── Los 3 gatos caminando ── */
  let gatos = [], ANIMS = null, t = 0, mostrado = false, terminado = false;
  let progreso = 0, meta = 0, antes = performance.now();
  const g = lienzo.getContext('2d');
  function dibujar(ahora){
    if(terminado) return;
    const dt = Math.min(.05, (ahora - antes)/1000); antes = ahora; t += dt;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = lienzo.clientWidth, h = lienzo.clientHeight;
    if(lienzo.width !== Math.round(w*dpr) || lienzo.height !== Math.round(h*dpr)){ lienzo.width = Math.round(w*dpr); lienzo.height = Math.round(h*dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const listos = gatos.filter(x => x.sp.ready);
    if(ANIMS && ANIMS.caminar && listos.length){
      const altoRef = Math.max(...listos.map(x => x.sp.alto + Math.hypot(x.sp.headOff[0], x.sp.headOff[1])*2.4));
      const zoom = Math.min(Math.min(AJUSTES.altoGato, h*.8)/altoRef, w/(listos.length*105));   // en pantallas angostas se achican
      const paso = 110*zoom;   // distancia entre un gato y otro
      listos.forEach((x, i) => {
        // parpadeo de vez en cuando
        if(x.parpadeo > 0) x.parpadeo -= dt; else if((x.prox -= dt) <= 0){ x.parpadeo = .14; x.prox = 2 + Math.random()*3; }
        const pose = muestrear(ANIMS.caminar, (t + x.fase) % ANIMS.caminar.duracion);
        g.save(); g.translate(w/2 + (i - (listos.length - 1)/2)*paso, h*.88); g.scale(zoom, zoom);
        rigDibujar(g, x.sp, pose, { parpadeo:x.parpadeo > 0 });
        g.restore();
      });
    }
    progreso += (meta - progreso)*Math.min(1, dt*5);
    relleno.style.width = (progreso*100).toFixed(1) + '%';
    requestAnimationFrame(dibujar);
  }

  /* ── Contar las imágenes del catio que faltan (para la barra) ── */
  const ImagenOriginal = window.Image, imagenes = [];
  function contarImagenes(){
    window.Image = function(w, h){ const im = new ImagenOriginal(w, h); imagenes.push(im); return im; };
    window.Image.prototype = ImagenOriginal.prototype;
  }
  // una imagen está lista si cargó o falló (complete), o si nunca se le puso ruta
  const faltan = () => imagenes.filter(im => !im.complete).length;

  /* ── Patrón de patitas que sube sin parar ──
     El patrón se repite hacia abajo sin que se note la unión, y se escala como el fondo café (cubre toda la pantalla). */
  function moverPatitas(img){
    const capaPatron = document.getElementById('cargaPatron');
    if(!capaPatron) return;
    const ancho = img.naturalWidth || 1279, alto = img.naturalHeight || 662, ALTO_ORIGINAL = 1730;   // el patrón completo medía 1730 px de alto
    let antes = performance.now(), y = 0;
    function paso(ahora){
      if(terminado) return;
      const w = innerWidth, h = innerHeight, esc = Math.max(w/ancho, h/ALTO_ORIGINAL);
      const tw = ancho*esc, th = alto*esc;
      y = (y - AJUSTES.patitasVelocidad*Math.min(.1, (ahora - antes)/1000)) % th;
      antes = ahora;
      capaPatron.style.backgroundSize = `${tw}px ${th}px`;
      capaPatron.style.backgroundPosition = `center ${y}px`;
      requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  (async () => {
    /* 1. Solo lo de la pantalla de carga */
    await scripts(PASO1);
    const lista = typeof LISTA_GATOS !== 'undefined' ? LISTA_GATOS : [];
    await scripts(lista.map(n => `js/CATS/${encodeURIComponent(n)}.js`).concat(PASO1B));
    try {
      ANIMS = typeof normalizarTodas === 'function' ? normalizarTodas(JSON.parse(JSON.stringify(ANIMACIONES))) : ANIMACIONES;
      const conPiezas = GATOS_REGISTRADOS.filter(x => x.piezas).map(x => x.nombre);
      for(let i = conPiezas.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [conPiezas[i], conPiezas[j]] = [conPiezas[j], conPiezas[i]]; }
      const elegidos = conPiezas.slice(0, AJUSTES.gatos);
      await Promise.race([
        Promise.all(elegidos.map((n, i) => new Promise(r => {
          const sp = cargarPiezasGato(n, () => r());
          if(!sp || sp.failed) return r();
          gatos.push({ sp, fase:i*.27, parpadeo:0, prox:1 + Math.random()*3 });
          setTimeout(() => { if(sp.failed) r(); }, 50);
        }))),
        esperar(AJUSTES.espera),
      ]);
    } catch(e){ console.warn('Pantalla de carga sin gatos:', e); }
    // el logo y los fondos de la pantalla de carga (café y patrón)
    const patron = new ImagenOriginal(); patron.src = 'Imagenes/Carga/patron-patitas.png';
    const imgsCarga = [...capa.querySelectorAll('img'), patron].filter(im => !im.complete);
    if(imgsCarga.length) await Promise.race([Promise.all(imgsCarga.map(im => new Promise(r => { im.addEventListener('load', r); im.addEventListener('error', r); }))), esperar(3)]);

    /* 2. Aparece la pantalla de carga */
    moverPatitas(patron);
    capa.classList.add('visible'); mostrado = performance.now();
    meta = .08; requestAnimationFrame(dibujar);

    /* 3. Todo el resto del catio */
    contarImagenes();
    await scripts(RESTO);
    meta = .15;
    let mayor = 1;
    while(true){
      const total = imagenes.length, f = faltan();
      mayor = Math.max(mayor, total);
      const visto = (performance.now() - mostrado)/1000;
      // la barra avanza según lo que falta por cargar, pero sin adelantarse al tiempo mínimo (así se llena parejito)
      const real = .15 + .85*(1 - f/Math.max(1, total)), porTiempo = enEditor ? 1 : Math.min(1, visto/AJUSTES.minimo);
      meta = Math.max(meta, Math.min(real, porTiempo));
      if(f === 0 && (enEditor || visto >= AJUSTES.minimo)) break;
      await esperar(.1);
    }
    window.Image = ImagenOriginal;

    /* 4. Listo: se desvanece */
    meta = 1;
    await esperar(enEditor ? 0 : .45);
    capa.classList.add('fuera');
    document.body.classList.remove('cargando');
    await esperar(.8);
    terminado = true; capa.remove();
  })();
})();

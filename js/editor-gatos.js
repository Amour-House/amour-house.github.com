'use strict';
/* ---------- EDITOR DE GATOS ----------
   Arma un gato nuevo desde sus capas de Procreate, le pone ficha, foto y sonidos,
   lo muestra en el catio de verdad (catio.html?probarGato) y lo guarda en la carpeta AmourHouse:
     gatos/<Gato>/            las piezas recortadas
     Portraits/<Gato>Portrait.jpg
     Sounds/<Gato>/           los sonidos
     js/CATS/<Gato>.js        todos sus datos
     js/CATS/lista-gatos.js   se agrega a la lista del catio
   Para guardar en la carpeta se necesita Chrome o Edge en el computador. */
(function(){
  const $ = id => document.getElementById(id);
  const COMPORTAMIENTO = [
    ['energy', 'Energía'], ['hunger', 'Hambre'], ['social', 'Sociable'],
    ['sleepy', 'Dormilón'], ['vocal', 'Maúlla'], ['playful', 'Juguetón'],
  ];
  const SONIDOS = [
    { id:'miaus', nombre:'Miaus', varios:true, archivo:i => `Miau${i + 1}` },
    { id:'ronroneo', nombre:'Ronroneo', archivo:() => 'RunRun' },
    { id:'enojo', nombre:'Enojo', archivo:() => 'Angry' },
    { id:'easter', nombre:'Easter egg', archivo:() => 'EasterEgg' },
  ];
  const RAPIDOS = ['Vacunado', 'Vacunada', 'Con microchip', 'Esterilizado', 'Esterilizada', 'Desparasitado', 'Desparasitada', '!Sin microchip', '!Sin esterilizar'];

  let carpeta = null, ojosCerrados = null;
  let capas = {}, armado = null, urlsPiezas = {};
  let salud = [], foto = null, fotoURL = null;
  let sonidos = { miaus:[], ronroneo:null, enojo:null, easter:null };
  let comportamiento = Object.fromEntries(COMPORTAMIENTO.map(([k]) => [k, 1]));
  let sinGuardar = false;

  function aviso(t){ const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 3200); }
  const aDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  const ext = f => ((f.name.match(/\.[a-z0-9]+$/i) || ['.wav'])[0]).toLowerCase();
  function slug(n){ let s = n.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, ''); if(/^\d/.test(s)) s = 'Gato' + s; return s; }
  function marcarCambio(){ sinGuardar = true; actualizarBotones(); }

  /* ═════════ 1. Carpeta ═════════ */
  async function conectar(){
    if(!window.showDirectoryPicker){
      dialogo('No se puede conectar la carpeta', '<p>Este navegador no deja guardar en carpetas. Abre el editor en <b>Chrome</b> o <b>Edge</b> en el computador.</p>');
      return false;
    }
    try {
      const h = await showDirectoryPicker({ id:'amourhouse', mode:'readwrite' });
      try { await h.getFileHandle('catio.html'); await h.getDirectoryHandle('js'); }
      catch(e){ dialogo('Esa no es la carpeta', `<p>En "<b>${h.name}</b>" no está el catio.html del catio. Elige la carpeta <b>AmourHouse</b> completa (la que tiene catio.html, js, gatos...).</p>`); return false; }
      carpeta = h;
      try { ojosCerrados = await (await (await (await h.getDirectoryHandle('gatos')).getFileHandle('OjosCerrados.png')).getFile()); }
      catch(e){ ojosCerrados = null; aviso('No encontré gatos/OjosCerrados.png: el gato no va a poder parpadear'); }
      $('estadoCarpeta').textContent = 'Carpeta: ' + h.name; $('estadoCarpeta').classList.add('ok');
      actualizarBotones();
      return true;
    } catch(e){ if(e.name !== 'AbortError') aviso('No se pudo abrir la carpeta: ' + e.message); return false; }
  }
  $('conectar').onclick = conectar;

  /* ═════════ 2. Capas ═════════ */
  function pintarCapas(){
    const cont = $('capas'); cont.innerHTML = '';
    for(const c of CAPAS){
      const d = document.createElement('div'), f = capas[c.id];
      d.className = 'capa' + (f ? ' llena' : (Object.keys(capas).length && !c.opcional ? ' falta' : ''));
      d.title = 'Clic para elegir esta capa, o arrastra una imagen aquí';
      d.innerHTML = (f ? `<img src="${f._url}" alt="">` : `<div class="vacio">＋</div>`) +
        `<div>${c.nombre}${c.opcional ? ' <span style="font-weight:400">(opcional)</span>' : ''}</div>` +
        (f ? `<div class="arch">${f.name}</div>` : '');
      d.onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png'; i.onchange = () => i.files[0] && ponerCapa(c.id, i.files[0]); i.click(); };
      d.ondragover = e => { e.preventDefault(); e.stopPropagation(); d.classList.add('sobre'); };
      d.ondragleave = () => d.classList.remove('sobre');
      d.ondrop = e => { e.preventDefault(); e.stopPropagation(); d.classList.remove('sobre'); const f = e.dataTransfer.files[0]; if(f) ponerCapa(c.id, f); };
      cont.appendChild(d);
    }
    actualizarBotones();
  }
  function ponerCapa(id, f){
    if(capas[id] && capas[id]._url) URL.revokeObjectURL(capas[id]._url);
    f._url = URL.createObjectURL(f); capas[id] = f; olvidarDibujo(); marcarCambio(); pintarCapas();
  }
  function ponerVarias(files){
    const pngs = [...files].filter(f => /png$/i.test(f.type) || /\.png$/i.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric:true }));
    if(!pngs.length) return aviso('Tienen que ser imágenes PNG');
    for(const k in capas) if(capas[k]._url) URL.revokeObjectURL(capas[k]._url);
    capas = {};
    const orden = pngs.length === CAPAS.length - 1 ? CAPAS.filter(c => !c.opcional) : CAPAS;   // 11 capas = sin boca abierta
    pngs.slice(0, orden.length).forEach((f, i) => { f._url = URL.createObjectURL(f); capas[orden[i].id] = f; });
    if(pngs.length !== CAPAS.length && pngs.length !== CAPAS.length - 1)
      aviso(`Llegaron ${pngs.length} capas y se esperaban 12: revisa que cada recuadro tenga la suya`);
    olvidarDibujo(); $('error').textContent = '';
    marcarCambio(); pintarCapas();
  }
  function olvidarDibujo(){   // las capas cambiaron: hay que volver a armar
    if(!armado) return;
    armado = null; $('piezas').innerHTML = '';
    for(const P of PARTES) if(elegidas[P.id] === DIBUJO) elegidas[P.id] = null;
    pintarPartes(); mostrarGato();
  }
  $('archCapas').onchange = e => ponerVarias(e.target.files);
  const zona = $('soltar');
  zona.ondragover = e => { e.preventDefault(); zona.classList.add('sobre'); };
  zona.ondragleave = () => zona.classList.remove('sobre');
  zona.ondrop = e => { e.preventDefault(); zona.classList.remove('sobre'); ponerVarias(e.dataTransfer.files); };
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => e.preventDefault());

  $('armar').onclick = async () => {
    if(!carpeta && !(await conectar())){
      if(!confirm('Sin la carpeta conectada no puedo hacer los ojos cerrados (el gato no va a parpadear). ¿Armar igual?')) return;
    }
    $('error').textContent = ''; $('armar').disabled = true;
    try {
      armado = await armarGato(capas, ojosCerrados, t => $('avance').textContent = t);
      for(const u of Object.values(urlsPiezas)) URL.revokeObjectURL(u);
      urlsPiezas = {};
      const p = $('piezas'); p.innerHTML = '';
      for(const n in armado.blobs){ urlsPiezas[n] = URL.createObjectURL(armado.blobs[n]); const im = new Image(); im.src = urlsPiezas[n]; im.title = n; p.appendChild(im); }
      for(const P of PARTES) if(!elegidas[P.id] || elegidas[P.id] === DIBUJO) elegidas[P.id] = DIBUJO;
      cambioPartes();
      aviso('¡Gato armado! Míralo a la derecha');
    } catch(e){ $('error').textContent = '' + e.message; $('avance').textContent = ''; armado = null; }
    actualizarBotones();
  };

  /* ═════════ 3. Ficha ═════════ */
  function pintarSalud(){
    const s = $('salud'); s.innerHTML = '';
    salud.forEach((t, i) => {
      const c = document.createElement('span'), pend = t[0] === '!';
      c.className = 'chip' + (pend ? ' pend' : ''); c.title = pend ? 'Pendiente (clic para quitar lo pendiente)' : 'Clic para marcar como pendiente';
      c.innerHTML = `${pend ? t.slice(1) : t} <b title="Quitar">×</b>`;
      c.onclick = e => {
        if(e.target.tagName === 'B') salud.splice(i, 1);
        else salud[i] = pend ? t.slice(1) : '!' + t;
        pintarSalud(); cambioFicha();
      };
      s.appendChild(c);
    });
  }
  function agregarSalud(t){ t = t.trim(); if(!t || salud.some(x => x.replace(/^!/, '') === t.replace(/^!/, ''))) return; salud.push(t); pintarSalud(); cambioFicha(); }
  $('saludNueva').onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); agregarSalud(e.target.value); e.target.value = ''; } };
  for(const r of RAPIDOS){
    const b = document.createElement('button'); b.textContent = r[0] === '!' ? r.slice(1) + ' (!)' : r;
    b.onclick = () => agregarSalud(r); $('rapidos').appendChild(b);
  }
  for(const id of ['nombre', 'desc', 'edad', 'region', 'personalidad', 'hogar']) $(id).addEventListener('input', cambioFicha);
  $('desc').addEventListener('input', () => { const n = $('desc').value.length; $('descCuenta').textContent = `(${n} / 170 aprox.)`; $('descCuenta').style.color = n > 190 ? '#b3261e' : ''; });

  $('archFoto').onchange = async e => {
    const f = e.target.files[0]; if(!f) return;
    try {
      const bmp = await createImageBitmap(f), k = Math.min(1, 900/Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width*k); cv.height = Math.round(bmp.height*k);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      foto = await new Promise(r => cv.toBlob(r, 'image/jpeg', .86));
      fotoURL = await aDataURL(foto);
      $('fotoVer').src = fotoURL; $('fotoVer').style.display = 'block';
      cambioFicha();
    } catch(err){ aviso('No pude abrir esa imagen'); }
  };

  /* ═════════ 4. Comportamiento ═════════ */
  for(const [k, n] of COMPORTAMIENTO){
    const d = document.createElement('div'); d.className = 'barra';
    d.innerHTML = `<span>${n}</span><input type="range" min="0.4" max="2" step="0.1" value="1"><span>1</span>`;
    const r = d.querySelector('input'), v = d.querySelector('span:last-child');
    r.oninput = () => { comportamiento[k] = +r.value; v.textContent = r.value; cambioFicha(); };
    r.dataset.k = k;
    $('barras').appendChild(d);
  }

  /* ═════════ 5. Sonidos ═════════ */
  for(const S of SONIDOS){
    const d = document.createElement('div'); d.className = 'sonido';
    d.innerHTML = `<span>${S.nombre}</span><span class="nombres" id="son_${S.id}">—</span>
      <span><label class="boton" style="padding:3px 8px;font-size:13px">Elegir<input type="file" accept="audio/*,.wav,.mp3" ${S.varios ? 'multiple' : ''} hidden></label>
      <button title="Escuchar"><svg class="ico-b" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></button><button title="Quitar">×</button></span>`;
    const [inp] = d.querySelectorAll('input'), [play, quitar] = d.querySelectorAll('button');
    inp.onchange = () => {
      const fs = [...inp.files]; if(!fs.length) return;
      sonidos[S.id] = S.varios ? fs.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric:true })) : fs[0];
      pintarSonido(S); cambioSonidos();
    };
    play.onclick = () => {
      const v = sonidos[S.id], f = S.varios ? v[Math.floor(Math.random()*v.length)] : v;
      if(f){ const a = new Audio(URL.createObjectURL(f)); a.play(); }
    };
    quitar.onclick = () => { sonidos[S.id] = S.varios ? [] : null; pintarSonido(S); cambioSonidos(); };
    $('sonidos').appendChild(d);
  }
  function pintarSonido(S){
    const v = sonidos[S.id], l = S.varios ? v : (v ? [v] : []);
    $('son_' + S.id).textContent = l.length ? l.map(f => f.name).join(', ') : '—';
  }

  /* ═════════ El gato completo ═════════ */
  function ficha(){
    const f = { desc:$('desc').value.trim(), edad:$('edad').value.trim() || 'Por confirmar', region:$('region').value.trim() || 'Santiago',
                salud:salud.slice(), personalidad:$('personalidad').value.trim() };
    if($('hogar').value.trim()) f.hogar = $('hogar').value.trim();
    return f;
  }
  const hayUnSonido = () => sonidos.miaus.length || sonidos.ronroneo || sonidos.enojo || sonidos.easter;

  /* ═════════ Vista previa: solo el gato, como en el editor de animaciones ═════════
     Antes de armar un gato se ve "lol" (el gato en blanco de referencia). */
  const lienzo = $('lienzo'), g = lienzo.getContext('2d');
  const ANIMS = normalizarTodas(JSON.parse(JSON.stringify(typeof ANIMACIONES !== 'undefined' ? ANIMACIONES : {})));
  let spRef = null, spNuevo = null, cur = 'caminar', t = 0, playing = true, zoom = 4, zoomManual = false;
  let DPR = 1, VW = 0, VH = 0, proxParpadeo = 2, parpadeando = 0;
  for(const [k, n] of ANIM_INFO) if(ANIMS[k]) $('selAnim').add(new Option(n, k, k === cur, k === cur));
  $('selAnim').onchange = e => { cur = e.target.value; t = 0; };
  $('play').onclick = () => { playing = !playing; $('play').innerHTML = playing ? '<svg class="ico-b" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg> Pausa' : '<svg class="ico-b" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg> Reproducir'; $('play').classList.toggle('sel', playing); };
  $('zoom').oninput = e => { zoom = +e.target.value; zoomManual = true; };
  lienzo.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(1, Math.min(10, zoom*(e.deltaY < 0 ? 1.1 : 1/1.1))); $('zoom').value = zoom; zoomManual = true; }, { passive:false });

  function medir(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const r = $('lienzoCont').getBoundingClientRect(); VW = r.width; VH = r.height;
    lienzo.width = Math.max(1, VW*DPR); lienzo.height = Math.max(1, VH*DPR);
    encuadrar();
  }
  window.addEventListener('resize', medir);
  if(window.ResizeObserver) new ResizeObserver(medir).observe($('lienzoCont'));
  function encuadrar(){
    const sp = spNuevo && spNuevo.ready ? spNuevo : spRef;
    if(zoomManual || !sp || !sp.ready || !VH) return;
    const alto = sp.alto + Math.hypot(sp.headOff[0], sp.headOff[1])*2.4 + 20;
    zoom = Math.max(1, Math.min(10, VH*.6/alto)); $('zoom').value = zoom;
  }
  PIEZAS_GATOS['(referencia) lol'] = GATO_REFERENCIA.piezas;
  spRef = cargarPiezasGato('(referencia) lol', encuadrar);

  /* ═════════ Partes: de dónde sale cada una (dibujo nuevo o gatos del catio) ═════════ */
  const DIBUJO = '(dibujo nuevo)';
  const sinArchivo = o => { const r = Object.assign({}, o); delete r.archivo; return r; };
  // Cada parte: qué datos de "piezas" lleva y qué imágenes (nombre en el gato nuevo ← nombre en el gato de origen)
  const PARTES = [
    { id:'torso', nombre:'Torso', datos:c => ({ tamano:c.tamano, patasDetras:c.patasDetras, torso:sinArchivo(c.torso) }), img:c => [['torso.png', c.torso.archivo]] },
    { id:'cabeza', nombre:'Cabeza', datos:c => ({ cabeza:sinArchivo(c.cabeza) }), img:c => [['cabeza.png', c.cabeza.archivo]] },
    { id:'orejaAtras', nombre:'Oreja de atrás', datos:c => ({ orejaAtras:sinArchivo(c.orejaAtras) }), img:c => [['oreja-atras.png', c.orejaAtras.archivo]] },
    { id:'orejaAdelante', nombre:'Oreja de adelante', datos:c => ({ orejaAdelante:sinArchivo(c.orejaAdelante) }), img:c => [['oreja-adelante.png', c.orejaAdelante.archivo]] },
    { id:'ojos', nombre:'Ojos',
      datos:c => { const o = sinArchivo(c.ojo); if(!c.ojo.archivo) o.archivo = null; o.cerrado = c.ojo.archivo && c.ojo.cerrado ? 'ojo-cerrado.png' : null; return { ojo:o }; },
      img:c => c.ojo.archivo ? [['ojo.png', c.ojo.archivo]].concat(c.ojo.cerrado ? [['ojo-cerrado.png', c.ojo.cerrado]] : []) : [] },
    { id:'boca', nombre:'Boca',
      datos:c => c.boca.estilo ? { boca:{ estilo:c.boca.estilo } }
               : c.boca.archivo ? { boca:{ centro:c.boca.centro, abierta:c.boca.abierta ? 'boca-abierta.png' : null } }
               : { boca:{ archivo:null, abierta:null } },
      img:c => !c.boca.estilo && c.boca.archivo ? [['boca.png', c.boca.archivo]].concat(c.boca.abierta ? [['boca-abierta.png', c.boca.abierta]] : []) : [] },
    { id:'cola', nombre:'Cola', datos:c => ({ cola:sinArchivo(c.cola) }), img:c => [['cola.png', c.cola.archivo]] },
    { id:'patas', nombre:'Patas', datos:c => ({ patas:{ arriba:c.patas.arriba, pie:c.patas.pie } }),
      img:c => [['pata-delantera.png', c.patas.delanteraCerca], ['pata-delantera-lejos.png', c.patas.delanteraLejos],
                ['pata-trasera.png', c.patas.traseraCerca], ['pata-trasera-lejos.png', c.patas.traseraLejos]].filter(x => x[1]) },
  ];
  const elegidas = Object.fromEntries(PARTES.map(p => [p.id, null]));
  const gatosCatio = GATOS_REGISTRADOS.filter(g => g.piezas);
  // Una fuente: su configuración completa, la ruta de cada imagen (para ver) y cómo leerla (para guardar)
  function fuente(nombre){
    if(nombre === DIBUJO){
      if(!armado) return null;
      return { cfg:mezclarCfg(PLANTILLA, armado.piezas), respaldo:armado.respaldo,
               url:f => urlsPiezas[f] || null, blob:async f => armado.blobs[f] };
    }
    const g = gatosCatio.find(g => g.nombre === nombre); if(!g) return null;
    const cfg = mezclarCfg(PLANTILLA, g.piezas);
    return { cfg, respaldo:g.respaldo || {}, url:f => cfg.carpeta + f, blob:f => leerBlob(cfg.carpeta + f), carpeta:cfg.carpeta };
  }
  // El gato completo con las partes elegidas (null si falta elegir alguna)
  function compuesto(){
    if(PARTES.some(p => !elegidas[p.id])) return null;
    const piezas = {}, imagenes = [];
    for(const P of PARTES){
      const F = fuente(elegidas[P.id]); if(!F) return null;
      Object.assign(piezas, JSON.parse(JSON.stringify(P.datos(F.cfg))));
      for(const [destino, origen] of P.img(F.cfg)) imagenes.push({ destino, origen, F });
    }
    const T = fuente(elegidas.torso), O = fuente(elegidas.ojos);
    const respaldo = Object.assign({}, T.respaldo, O.respaldo && O.respaldo.eyes ? { eyes:O.respaldo.eyes } : {});
    const orden = ['tamano', 'patasDetras', 'torso', 'cabeza', 'orejaAtras', 'orejaAdelante', 'ojo', 'boca', 'patas', 'cola'];
    const ordenadas = {}; for(const k of orden) if(k in piezas) ordenadas[k] = piezas[k];
    return { piezas:ordenadas, imagenes, respaldo };
  }
  function pintarPartes(){
    const opciones = () => (armado ? [[DIBUJO, 'Dibujo nuevo']] : []).concat(gatosCatio.map(g => [g.nombre, g.nombre]));
    const todo = $('todoDe'); todo.innerHTML = '';
    todo.add(new Option('— elegir —', ''));
    for(const [v, t] of opciones()) todo.add(new Option(t, v));
    const unica = new Set(Object.values(elegidas)); todo.value = unica.size === 1 && !unica.has(null) ? [...unica][0] : '';
    const cont = $('partes'); cont.innerHTML = '';
    for(const P of PARTES){
      const d = document.createElement('div'); d.className = 'parte';
      const F = elegidas[P.id] ? fuente(elegidas[P.id]) : null;
      const prim = F ? P.img(F.cfg)[0] : null;
      let src = prim ? F.url(prim[1]) : null;
      if(F && P.id === 'boca' && F.cfg.boca.estilo && BOCAS[F.cfg.boca.estilo]) src = CARPETA_BOCAS + BOCAS[F.cfg.boca.estilo].cerrada;
      d.innerHTML = (src ? `<img class="mini" alt="">` : `<div class="mini vacia"></div>`) + `<span>${P.nombre}</span>`;
      if(src) d.querySelector('img').src = src;
      const sel = document.createElement('select'); sel.className = 'sel-parte';
      sel.add(new Option('— elegir —', ''));
      for(const [v, t] of opciones()) sel.add(new Option(t, v));
      sel.value = elegidas[P.id] || '';
      sel.onchange = () => { elegidas[P.id] = sel.value || null; cambioPartes(); };
      d.appendChild(sel); cont.appendChild(d);
    }
  }
  $('todoDe').onchange = e => { if(!e.target.value) return; for(const P of PARTES) elegidas[P.id] = e.target.value; cambioPartes(); };
  function cambioPartes(){ marcarCambio(); pintarPartes(); mostrarGato(); actualizarBotones(); }

  function mostrarGato(){
    const C = compuesto();
    if(!C){ spNuevo = null; etiqueta(); return; }
    const p = JSON.parse(JSON.stringify(C.piezas));
    p.carpeta = '';
    // en la vista se usan las imágenes de donde vengan (todas con su ruta completa)
    const destinoA = { 'torso.png':['torso','archivo'], 'cabeza.png':['cabeza','archivo'], 'cola.png':['cola','archivo'],
      'oreja-atras.png':['orejaAtras','archivo'], 'oreja-adelante.png':['orejaAdelante','archivo'],
      'ojo.png':['ojo','archivo'], 'ojo-cerrado.png':['ojo','cerrado'], 'boca.png':['boca','archivo'], 'boca-abierta.png':['boca','abierta'],
      'pata-delantera.png':['patas','delanteraCerca'], 'pata-delantera-lejos.png':['patas','delanteraLejos'],
      'pata-trasera.png':['patas','traseraCerca'], 'pata-trasera-lejos.png':['patas','traseraLejos'] };
    for(const [d, [a, b]] of Object.entries(destinoA)) if(!(a === 'boca' && p.boca.estilo)) p[a][b] = null;
    for(const im of C.imagenes){ const [a, b] = destinoA[im.destino]; p[a][b] = im.F.url(im.origen); }
    PIEZAS_GATOS['(nuevo)'] = p;
    zoomManual = false;
    spNuevo = cargarPiezasGato('(nuevo)', encuadrar);
    etiqueta();
  }
  function etiqueta(){
    const e = $('etiqueta');
    if(!spNuevo) e.innerHTML = 'Referencia: <b>lol</b><small>Así queda un gato armado. Sube las capas y aprieta Armar gato, o elige sus partes de otros gatos.</small>';
    else e.innerHTML = `<b>${($('nombre').value.trim() || 'Gato nuevo').replace(/</g, '&lt;')}</b>` + ($('comparar').checked ? '<small>En transparente: lol, para comparar</small>' : '');
  }
  $('comparar').onchange = etiqueta;
  etiqueta();

  function dibujar(){
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.clearRect(0, 0, VW, VH);
    const ox = VW*.5, oy = VH*.74;
    // cuadrícula y suelo
    g.save(); g.translate(ox, oy);
    g.strokeStyle = 'rgba(43,33,30,.08)'; g.lineWidth = 1;
    const paso = 10*zoom;
    for(let x = -Math.ceil(ox/paso)*paso; x < VW - ox; x += paso){ g.beginPath(); g.moveTo(x, -oy); g.lineTo(x, VH - oy); g.stroke(); }
    for(let y = -Math.ceil(oy/paso)*paso; y < VH - oy; y += paso){ g.beginPath(); g.moveTo(-ox, y); g.lineTo(VW - ox, y); g.stroke(); }
    g.fillStyle = 'rgba(120,80,40,.18)'; g.fillRect(-ox, 0, VW, VH - oy);
    g.strokeStyle = '#531c04'; g.lineWidth = 2; g.beginPath(); g.moveTo(-ox, 0); g.lineTo(VW - ox, 0); g.stroke();
    g.restore();
    const sp = spNuevo || spRef;
    if(!sp || !sp.ready){
      g.fillStyle = '#531c04'; g.font = '600 16px "Host Grotesk", sans-serif';
      g.fillText(sp && sp.failed ? 'No se pudieron cargar las piezas.' : 'Cargando piezas…', 20, VH - 30); return;
    }
    const pose = muestrear(ANIMS[cur], t), ex = { parpadeo:parpadeando > 0, puntos:$('puntos').checked, radioPunto:3.6/zoom };
    g.save(); g.translate(ox, oy); g.scale(zoom, zoom);
    if(spNuevo && $('comparar').checked && spRef && spRef.ready) rigDibujar(g, spRef, pose, { alpha:.28 });
    rigDibujar(g, sp, pose, ex);
    g.restore();
  }
  let antes = performance.now();
  function bucle(ahora){
    const dt = Math.min(.05, (ahora - antes)/1000); antes = ahora;
    if(playing){
      const a = ANIMS[cur]; t += dt;
      if(a){ if(a.loop) t %= a.duracion; else if(t > a.duracion + .8) t = 0; }   // las que no se repiten, vuelven a partir
      // parpadeo de vez en cuando (como en el catio)
      if(parpadeando > 0) parpadeando -= dt;
      else if((proxParpadeo -= dt) <= 0){ parpadeando = .14; proxParpadeo = 2 + Math.random()*3; }
    }
    dibujar();
    requestAnimationFrame(bucle);
  }
  medir(); requestAnimationFrame(bucle);

  function cambioFicha(){ marcarCambio(); etiqueta(); }
  function cambioSonidos(){ marcarCambio(); }

  /* ═════════ Guardar ═════════ */
  function actualizarBotones(){
    const completas = CAPAS.every(c => c.opcional || capas[c.id]);
    $('armar').disabled = !completas;
    $('armarNota').textContent = !completas ? (Object.keys(capas).length ? 'Faltan capas.' : 'Si vas a usar solo partes de otros gatos, sáltate este paso.') : (carpeta ? (armado ? 'Listo. Si cambias capas, ármalo otra vez.' : '') : 'Se va a pedir la carpeta (para los ojos cerrados).');
    const listo = !!compuesto();
    $('guardar').disabled = !listo || !$('nombre').value.trim();
    $('guardar').title = !listo ? 'Arma el gato o elige todas sus partes' : (!$('nombre').value.trim() ? 'Ponle nombre' : '');
  }
  $('nombre').addEventListener('input', actualizarBotones);

  async function dir(raiz, ruta){ let d = raiz; for(const p of ruta.split('/').filter(Boolean)) d = await d.getDirectoryHandle(p, { create:true }); return d; }
  async function escribir(ruta, datos){
    const partes = ruta.split('/'), nombre = partes.pop();
    const d = await dir(carpeta, partes.join('/'));
    const w = await (await d.getFileHandle(nombre, { create:true })).createWritable();
    await w.write(datos); await w.close();
  }
  async function leerBlob(ruta){
    if(!carpeta && !(await conectar())) return null;
    try { const partes = ruta.split('/'), nombre = partes.pop(); let d = carpeta;
      for(const p of partes) d = await d.getDirectoryHandle(p);
      return await (await d.getFileHandle(nombre)).getFile();
    } catch(e){ return null; }
  }
  async function leerTexto(ruta){
    try { const partes = ruta.split('/'), nombre = partes.pop(); let d = carpeta;
      for(const p of partes) d = await d.getDirectoryHandle(p);
      return await (await (await d.getFileHandle(nombre)).getFile()).text();
    } catch(e){ return null; }
  }

  function lit(v){
    if(typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    if(v === null || v === undefined) return 'null';
    if(typeof v === 'number' || typeof v === 'boolean') return String(v);
    if(Array.isArray(v)) return '[' + v.map(lit).join(', ') + ']';
    return '{ ' + Object.entries(v).map(([k, x]) => (/^[A-Za-z_]\w*$/.test(k) ? k : `'${k}'`) + ':' + lit(x)).join(', ') + ' }';
  }
  const bloque = (o, com = {}) => Object.entries(o).map(([k, v]) => `    ${k}: ${lit(v)},` + (com[k] ? `   // ${com[k]}` : '')).join('\n');
  function textoGato(nombre, archivo, f, piezas, son, respaldo){
    return `'use strict';
/* ── Gato: ${nombre} ──
   Todo lo de este gato está aquí. Lo lee el catio (catio.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: ${lit(nombre)},

  // Ficha de "Conocer"
  ficha: {
${bloque(f, { salud:'las que empiezan con "!" salen en rosado pastel (pendiente)', personalidad:'un rasgo (por ahora no se muestra en la ficha)', hogar:'opcional: aparece junto a la edad' })}
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: ${lit(comportamiento)},

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: ${lit(respaldo)},

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
${bloque(piezas)}
  },

  // Sonidos (null = sin sonidos)
  sonidos: ${son ? '{\n' + bloque(son) + '\n  }' : 'null'},
});
`;
  }
  function textoLista(nombres){
    return `'use strict';
/* ── Lista de gatos del catio ──
   Cada nombre es un archivo de esta carpeta (js/CATS/Nombre.js).
   El orden es el orden en que aparecen. Para sacar un gato del catio, bórralo de la lista
   (su archivo puede quedarse). El editor de gatos (editor-gatos.html) agrega los nuevos aquí. */
const LISTA_GATOS = [
${nombres.map(n => `  '${n}',`).join('\n')}
];
`;
  }

  $('guardar').onclick = async () => {
    const nombre = $('nombre').value.trim(), C = compuesto(); if(!C || !nombre) return;
    const archivo = slug(nombre);
    if(!archivo) return aviso('El nombre tiene que tener al menos una letra');
    if(!carpeta && !(await conectar())) return;
    try {
      if(await carpeta.queryPermission({ mode:'readwrite' }) !== 'granted' && await carpeta.requestPermission({ mode:'readwrite' }) !== 'granted')
        return aviso('Sin permiso para escribir en la carpeta');
      const textoLst = await leerTexto('js/CATS/lista-gatos.js');
      const lista = textoLst ? [...((textoLst.match(/LISTA_GATOS\s*=\s*\[([\s\S]*?)\]/) || [, ''])[1].matchAll(/'([^']+)'/g))].map(m => m[1]) : [];
      const existe = lista.includes(archivo) || (await leerTexto(`js/CATS/${archivo}.js`)) !== null;
      if(existe && !confirm(`Ya hay un gato guardado como "${archivo}". ¿Reemplazarlo por este?`)) return;
      $('guardar').disabled = true;
      const escritos = [];
      const guardar = async (ruta, datos) => { aviso('Guardando ' + ruta + '…'); await escribir(ruta, datos); escritos.push(ruta); };

      for(const im of C.imagenes){   // cada imagen se copia desde donde venga (dibujo nuevo u otro gato)
        const b = await im.F.blob(im.origen);
        if(!b) throw new Error(`No pude leer ${im.F.carpeta ? im.F.carpeta + im.origen : im.destino}`);
        await guardar(`gatos/${archivo}/${im.destino}`, b);
      }
      const f = ficha();
      if(foto){ await guardar(`Portraits/${archivo}Portrait.jpg`, foto); f.foto = `Portraits/${archivo}Portrait.jpg`; }
      let son = null;
      if(hayUnSonido()){
        son = { carpeta:`Sounds/${archivo}/`, miaus:[], ronroneo:null, enojo:null, easter:null };
        for(const S of SONIDOS){
          const v = sonidos[S.id];
          if(S.varios) for(let i = 0; i < v.length; i++){ const n = S.archivo(i) + ext(v[i]); await guardar(son.carpeta + n, v[i]); son.miaus.push(n); }
          else if(v){ const n = S.archivo() + ext(v); await guardar(son.carpeta + n, v); son[S.id] = n; }
        }
      }
      const piezas = Object.assign({ carpeta:`gatos/${archivo}/` }, C.piezas);
      await guardar(`js/CATS/${archivo}.js`, textoGato(nombre, archivo, f, piezas, son, C.respaldo));
      if(!lista.includes(archivo)) lista.push(archivo);
      await guardar('js/CATS/lista-gatos.js', textoLista(lista));

      sinGuardar = false; actualizarBotones();
      dialogo(`¡${nombre} quedó guardado!`, `<p>Ya está en el catio: abre <b>catio.html</b> (o recárgalo con Ctrl + F5) y lo vas a ver.</p>
        <p style="margin-top:8px">Para que aparezca en la página de internet, sube a GitHub estos ${escritos.length} archivos (con sus carpetas):</p>
        <ul>${escritos.map(r => `<li>${r}</li>`).join('')}</ul>`);
    } catch(e){ dialogo('No se pudo guardar', `<p>${e.message}</p>`); }
    actualizarBotones();
  };

  /* ═════════ Gato nuevo / salir ═════════ */
  $('nuevo').onclick = () => {
    if(sinGuardar && !confirm('Hay cambios sin guardar. ¿Empezar un gato nuevo igual?')) return;
    sinGuardar = false; location.reload();
  };
  window.addEventListener('beforeunload', e => { if(sinGuardar){ e.preventDefault(); e.returnValue = ''; } });

  function dialogo(titulo, html){
    const d = $('dlg'); d.innerHTML = `<h3>${titulo}</h3>${html}<div class="fila" style="justify-content:flex-end"><button class="prim">Ok</button></div>`;
    d.querySelector('button').onclick = () => d.close(); d.showModal();
  }

  pintarCapas(); pintarPartes(); pintarSalud(); actualizarBotones();
})();

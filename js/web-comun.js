'use strict';

/* ── ABRIR LA PÁGINA CON DOBLE CLIC (file://) EN FIREFOX ──
   Firefox guarda los datos (cuentas, sesión, accesibilidad) por separado para cada archivo abierto
   desde el PC, así que al pasar de registro.html a index.html "se olvidaba" la sesión.
   Solución: solo cuando la página se abre como archivo, al cambiar de página los datos de Amour
   viajan en el link (después de #amour=) y la página nueva los guarda. En GitHub Pages no hace nada. */
const LLEVAR_DATOS = location.protocol === 'file:';
function datosAmour(){
  const o = {};
  try { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('amour')) o[k] = localStorage.getItem(k); } } catch(e){}
  return o;
}
function conDatos(url){
  const u = new URL(url, location.href);
  if(!LLEVAR_DATOS || !/\.html$/i.test(u.pathname) || /(catio|editor-escenario)\.html$/i.test(u.pathname)) return u.href;
  const ancla = u.hash.slice(1);
  u.hash = 'amour=' + encodeURIComponent(JSON.stringify(datosAmour())) + (ancla ? '|' + ancla : '');
  return u.href;
}
function irA(url){ location.href = conDatos(url); }
if(LLEVAR_DATOS && location.hash.startsWith('#amour=')){
  const [datos, ancla] = location.hash.slice(7).split('|');
  try {
    const o = JSON.parse(decodeURIComponent(datos));
    Object.keys(localStorage).filter(k => k.startsWith('amour') && !(k in o)).forEach(k => localStorage.removeItem(k));
    for(const k in o) localStorage.setItem(k, o[k]);
  } catch(e){}
  history.replaceState(null, '', location.pathname + location.search + (ancla ? '#' + ancla : ''));
  if(typeof leerAccesibilidad === 'function'){ leerAccesibilidad(); if(typeof aplicarAccesibilidad === 'function') aplicarAccesibilidad(); }
  if(ancla) addEventListener('load', () => document.getElementById(ancla)?.scrollIntoView());
}
/* ── PARTES COMUNES DE LA PÁGINA WEB (portada, adopciones, ficha de cada gato) ──
   Lista de gatos en adopción, íconos, tarjeta de gato, encabezado, pie de página
   y el achicado de la página en pantallas angostas. */

// Gatos en adopción (en el orden del diseño de Figma).
// archivo: su archivo en js/CATS (de ahí la ficha saca la historia, salud, etc.). Sin archivo = solo datos básicos.
// genero: 'h' = hembra, 'm' = macho, '' = no se muestra el ícono.
// Si la foto no existe, sale un recuadro "Foto pronto".
const ADOPCIONES = [
  { nombre:'Zyra',        archivo:'Zyra',       edad:'2 años', region:'Santiago',   genero:'h', foto:'Portraits/ZyraPortrait.jpg', fundacion:'PatitasCallejeras',
    // fotos de su ficha (se cambian con los puntitos) y textos de su ficha como en el Figma
    fotos:['Portraits/ZyraPortrait.jpg', 'Imagenes/PAGINA/Gatos/Zyra2.png', 'Imagenes/PAGINA/Gatos/Zyra3.png'],
    ficha:{ historia:'Fue rescatada de una colonia de más de 30 gatos sin contacto humano.', caracter:'Es tímida pero sociable y juguetona con otros gatos.',
      esterilizado:'Sí, hace 2 meses', ideal:'Familia con experiencia con gatos tímidos', salud:'Sana, desparasitada y retrovirales negativos',
      vacunas:['Vacuna triplefelina', 'Vacuna Leucemia'], ubicacion:['San Joaquín', 'Región Metropolitana'], subido:'23 de agosto del 2026' } },
  { nombre:'Billie Jean', archivo:'BillieJean', edad:'1 año',  region:'Santiago',   genero:'m', foto:'Portraits/BillieJeanPortrait.png' },
  { nombre:'Dorito',      archivo:'Dorito',     edad:'3 años', region:'Valparaíso', genero:'m', foto:'Portraits/DoritoPortrait.png' },
  { nombre:'Lechuga',     archivo:'Lechuga',    edad:'2 años', region:'Santiago',   genero:'h', foto:'Portraits/LechugaPortrait.png' },
  { nombre:'Panqueque',   archivo:'Panqueque',  edad:'5 años', region:'Concepción', genero:'m', foto:'Portraits/PanquequePortrait-web.jpg' },
  { nombre:'Merlot',      archivo:'Merlot',     edad:'4 años', region:'Valdivia',   genero:'h', foto:'Portraits/MerlotPortrait.png' },
  { nombre:'Bebe',        archivo:'Bebe',       edad:'3 años', region:'Santiago',   genero:'m', foto:'Portraits/BebePortrait.jpg' },
  { nombre:'Newen',       archivo:'Newen',      edad:'6 años', region:'Santiago',   genero:'h', foto:'Portraits/NewenPortrait.jpg' },
  { nombre:'Popin',       archivo:'Popin',      edad:'1 año',  region:'Santiago',   genero:'m', foto:'Portraits/PopinPortrait.jpg' },
  { nombre:'Cake',        archivo:'',           edad:'4 años', region:'Santiago',   genero:'h', foto:'Imagenes/PAGINA/Portada/Cake.jpg' },
  { nombre:'Jimin',       archivo:'',           edad:'6 años', region:'Santiago',   genero:'m', foto:'Imagenes/PAGINA/Portada/Jimin.jpg' },
  { nombre:'Chamito',     archivo:'',           edad:'1 año',  region:'Concepción', genero:'m', foto:'Imagenes/PAGINA/Portada/Chamito.jpg' },
  // gatos que aparecen en la pantalla de Adopciones del Figma (sin archivo en js/CATS: su ficha muestra datos básicos)
  { nombre:'Nabiki',      archivo:'',           edad:'1 año',  region:'Valdivia',   genero:'h', foto:'Imagenes/PAGINA/Gatos/Nabiki.jpg' },
  { nombre:'Pistacha',    archivo:'',           edad:'3 años', region:'Santiago',   genero:'h', foto:'Imagenes/PAGINA/Gatos/Pistacha.jpg' },
  { nombre:'Rayén',       archivo:'',           edad:'1 año',  region:'Santiago',   genero:'h', foto:'Imagenes/PAGINA/Gatos/Rayen.jpg' },
  { nombre:'Quetzal',     archivo:'',           edad:'2 años', region:'El Quisco',  genero:'h', foto:'Imagenes/PAGINA/Gatos/Quetzal.jpg' },
  { nombre:'Palomito',    archivo:'',           edad:'2 años', region:'Santiago',   genero:'m', foto:'Imagenes/PAGINA/Gatos/Palomito.jpg' },
  { nombre:'Sniff',       archivo:'',           edad:'7 años', region:'Santiago',   genero:'m', foto:'Imagenes/PAGINA/Gatos/Sniff.jpg' },
  { nombre:'Choclo',      archivo:'',           edad:'4 años', region:'Santiago',   genero:'m', foto:'Imagenes/PAGINA/Gatos/Choclo.jpg' },
];

// Fundaciones y rescatistas aliados (pantallas Fundaciones y Perfil público).
// nombre, tipo ('Fundación' o 'Rescatista'), region, disponibles, adoptados,
// descripcion (corta, para la tarjeta) y descripcionLarga (opcional, para su perfil),
// foto (opcional: su logo, ej. 'Imagenes/PAGINA/Fundaciones/logo.png'), instagram (opcional: '@cuenta'),
// donar (opcional: link para donar), gatosAdoptados (opcional: [{ nombre, edad, region, foto }]).
// Para que un gato salga en el perfil de su fundación, ponle fundacion:'Nombre' en ADOPCIONES (arriba).
const FUNDACIONES = [
  { nombre:'PatitasCallejeras', tipo:'Rescatista', region:'Santiago', disponibles:1, adoptados:1,
    descripcion:'Rescatista independiente, rescata, habilita y adopta.',
    descripcionLarga:'Rescatista independiente de la comuna de San Joaquín, Santiago, dedicada al rescate, rehabilitación y búsqueda de hogares responsables para gatos que necesitan una segunda oportunidad. Además, organiza operativos veterinarios a bajo costo dentro de la comuna, con el propósito de facilitar el acceso a la atención y promover el bienestar animal.',
    foto:'Imagenes/PAGINA/Fundaciones/patitas-callejeras.png', instagram:'@ayudandopatitascallejeras', donar:'',
    gatosAdoptados:[{ nombre:'Zed', edad:'2 años', region:'Santiago', genero:'m', foto:'Imagenes/PAGINA/Gatos/Zed.jpg' }] },
  { nombre:'animalistas_sanmiguel', tipo:'Fundación', region:'Santiago', disponibles:2, adoptados:0,
    descripcion:'Organización Comunitaria Funcional. San Miguel, Santiago de Chile.',
    foto:'Imagenes/PAGINA/Fundaciones/animalistas-sanmiguel.png', instagram:'', donar:'', gatosAdoptados:[] },
  /* Estas 4 son como en el Figma: repiten nombre y texto de las 2 de arriba, pero con otro logo.
     Como el nombre se repite, cada una tiene su "id" para que su botón lleve a su propio perfil.
     Cuando tengan los datos reales, cambien nombre, tipo, números y descripción (y pueden borrar el id). */
  { id:'patitas-2', nombre:'PatitasCallejeras', tipo:'Rescatista', region:'Santiago', disponibles:3, adoptados:0,
    descripcion:'Rescatista independiente, rescata, habilita y adopta.',
    foto:'Imagenes/PAGINA/Fundaciones/rescatista-perrito.png', instagram:'', donar:'', gatosAdoptados:[] },
  { id:'animalistas-2', nombre:'animalistas_sanmiguel', tipo:'Fundación', region:'Santiago', disponibles:2, adoptados:2,
    descripcion:'Organización Comunitaria Funcional. San Miguel, Santiago de Chile.',
    foto:'Imagenes/PAGINA/Fundaciones/rescate-felino.png', instagram:'', donar:'', gatosAdoptados:[] },
  { id:'patitas-3', nombre:'PatitasCallejeras', tipo:'Rescatista', region:'Santiago', disponibles:2, adoptados:0,
    descripcion:'Rescatista independiente, rescata, habilita y adopta.',
    foto:'Imagenes/PAGINA/Fundaciones/fundacion-rosada.png', instagram:'', donar:'', gatosAdoptados:[] },
  { id:'animalistas-3', nombre:'animalistas_sanmiguel', tipo:'Fundación', region:'Santiago', disponibles:2, adoptados:0,
    descripcion:'Organización Comunitaria Funcional. San Miguel, Santiago de Chile.',
    foto:'Imagenes/PAGINA/Fundaciones/alma-de-gato.png', instagram:'', donar:'', gatosAdoptados:[] },
];
const enlaceFundacion = f => 'perfil.html?f=' + encodeURIComponent(f.id || f.nombre);

/* ── CUENTAS (registro e inicio de sesión) ──
   OJO: la página no tiene servidor, así que las cuentas se guardan SOLO en el navegador de cada persona
   (localStorage). Sirve para mostrar cómo funciona; no es un sistema de cuentas de verdad.
   La contraseña no se guarda tal cual: se guarda "codificada" (hash). */
const Cuentas = {
  leer(k, def){ try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch(e){ return def; } },
  escribir(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } },
  todas(){ return this.leer('amour_cuentas', []); },
  buscar(correo){ return this.todas().find(c => c.correo === correo.trim().toLowerCase()) || null; },
  sesion(){ const c = this.leer('amour_sesion', null); return c ? this.buscar(c) : null; },
  entrar(correo){ this.escribir('amour_sesion', correo.trim().toLowerCase()); },
  salir(){ try { localStorage.removeItem('amour_sesion'); } catch(e){} },
  async hash(txt){
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('amour:' + txt));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    } catch(e){   // navegadores sin crypto.subtle: un hash simple
      let h = 5381; for(const ch of 'amour:' + txt) h = (h*33 ^ ch.charCodeAt(0)) >>> 0; return 'h' + h.toString(16);
    }
  },
  async crear(datos, clave){
    const lista = this.todas();
    datos.correo = datos.correo.trim().toLowerCase();
    if(lista.some(c => c.correo === datos.correo)) return false;
    lista.push({ ...datos, clave:await this.hash(clave), creada:new Date().toISOString() });
    this.escribir('amour_cuentas', lista);
    return true;
  },
  async comprobar(correo, clave){ const c = this.buscar(correo); return !!c && c.clave === await this.hash(clave); },
};
// las fundaciones que se registran en este navegador aparecen también en Fundaciones
Cuentas.todas().filter(c => c.tipo === 'fundacion' && c.fundacion && !FUNDACIONES.some(f => f.nombre === c.fundacion))
  .forEach(c => FUNDACIONES.push({ nombre:c.fundacion, tipo:c.tipoPerfil || 'Fundación', region:c.region || 'Santiago',
    disponibles:0, adoptados:0, descripcion:'Nueva en Amour.', foto:'', instagram:c.redTipo === 'facebook' ? '' : (c.red || ''), facebook:c.redTipo === 'facebook' ? (c.red || '') : '', donar:'', gatosAdoptados:[] }));

// esquina de arriba a la derecha: tu nombre (con sesión) o los botones Regístrate / Iniciar sesión
function ponerSesion(){
  const cab = document.querySelector('.encabezado'); if(!cab) return;
  const yo = Cuentas.sesion(), viejo = cab.querySelector('.perfil, .botones-sesion');
  const caja = document.createElement('div');
  if(yo){
    const nombre = (yo.nombre || 'Mi cuenta').split(' ')[0];
    caja.className = 'perfil';
    caja.innerHTML = `<button class="perfil-btn" aria-haspopup="true">${nombre} <svg class="foto-usuario" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="clipUsuario"><circle cx="50" cy="50" r="50"/></clipPath></defs><circle cx="50" cy="50" r="50" fill="#86ba26"/><g clip-path="url(#clipUsuario)" fill="none" stroke="#531c04" stroke-width="5"><circle cx="50" cy="33" r="16"/><path d="M18 104 V88 C18 71 33 61 50 61 C67 61 82 71 82 88 V104"/></g></svg></button>
      <div class="menu-sesion" hidden><span>${yo.correo}</span>
        <button id="cerrarSesion">Cerrar sesión</button></div>`;
    cab.classList.remove('sin-sesion');
  } else {
    caja.className = 'botones-sesion';
    caja.innerHTML = `<a class="b-registro" href="registro.html">Regístrate</a><a class="b-entrar" href="login.html">Iniciar sesión</a>`;
    cab.classList.add('sin-sesion');
  }
  viejo ? viejo.replaceWith(caja) : cab.appendChild(caja);
  const btn = caja.querySelector('.perfil-btn'), menu = caja.querySelector('.menu-sesion');
  if(btn){
    btn.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; };
    document.addEventListener('click', () => { menu.hidden = true; });
    caja.querySelector('#cerrarSesion').onclick = () => { Cuentas.salir(); irA('index.html'); };
  }
  ponerAccesibilidad(cab);
}

/* Botón de accesibilidad (el mismo monito del catio), siempre arriba a la derecha:
   con o sin sesión. Abre un panel con daltonismo y tamaño de letra. */
function ponerAccesibilidad(cab){
  if(typeof ACCESIBILIDAD === 'undefined' || cab.querySelector('.acces-web')) return;
  const caja = document.createElement('div');
  caja.className = 'acces-web';
  caja.innerHTML = `
    <button class="btn-acces" id="btnAccesWeb" aria-label="Accesibilidad" title="Accesibilidad" aria-expanded="false" aria-controls="panelAccesWeb">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2" fill="currentColor"/><path d="M4.5 8.2c2.5.8 5 1.2 7.5 1.2s5-.4 7.5-1.2M12 9.6v5.2M12 14.8l-3.2 6.4M12 14.8l3.2 6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <div class="panel-acces-web" id="panelAccesWeb" hidden>
      <p class="menu-acces-titulo">Accesibilidad</p>
      <label class="acc-fila"><span>Daltonismo</span>
        <select id="webDalton">
          <option value="">Desactivado</option>
          <option value="protanopia">Protanopia (rojo)</option>
          <option value="deuteranopia">Deuteranopia (verde)</option>
          <option value="tritanopia">Tritanopia (azul)</option>
        </select></label>
      <div class="acc-fila"><span>Tamaño de letra</span>
        <div class="acc-letra"><button id="webMenos" aria-label="Letra más chica">A−</button><b id="webValor">100%</b><button id="webMas" aria-label="Letra más grande">A+</button></div>
      </div>
    </div>`;
  cab.appendChild(caja);
  const btn = caja.querySelector('.btn-acces'), panel = caja.querySelector('.panel-acces-web');
  const abrir = si => { panel.hidden = !si; btn.setAttribute('aria-expanded', si); };
  btn.onclick = e => { e.stopPropagation(); abrir(panel.hidden); };
  panel.addEventListener('click', e => e.stopPropagation());   // usar los controles no cierra el panel
  document.addEventListener('click', () => abrir(false));
  addEventListener('keydown', e => { if(e.key === 'Escape') abrir(false); });
  const sel = caja.querySelector('#webDalton');
  sel.onchange = () => { accDalton = sel.value; guardarAccesibilidad(); aplicarAccesibilidadWeb(); };
  caja.querySelector('#webMenos').onclick = () => { cambiarLetra(-ACCESIBILIDAD.letraPaso); aplicarAccesibilidadWeb(); };
  caja.querySelector('#webMas').onclick = () => { cambiarLetra(ACCESIBILIDAD.letraPaso); aplicarAccesibilidadWeb(); };
  aplicarAccesibilidadWeb();
}

/* ── ACCESIBILIDAD EN LA PÁGINA WEB ──
   Los mismos controles del catio (js/accesibilidad.js), en el botón del monito arriba a la derecha:
   daltonismo y tamaño de letra. Lo que elijas se guarda y vale para el catio y la web. */
const FILTROS_DALTONISMO = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="f-protanopia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0.479 0.477 0.044 0 0  0.597 -0.689 1.091 0 0  0 0 0 1 0"/></filter>
  <filter id="f-deuteranopia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0.163 0.725 0.112 0 0  0.455 -0.645 1.191 0 0  0 0 0 1 0"/></filter>
  <filter id="f-tritanopia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.741 -0.407 0.666 0 0  0.075 0.585 0.340 0 0  0 0 1 0 0  0 0 0 1 0"/></filter></svg>`;
// textos que crecen con "Tamaño de letra" (los títulos grandes y el menú quedan igual para que no se desarme el diseño)
const TEXTOS_ESCALABLES = '.lienzo p, .lienzo li, .lienzo label, .lienzo .chico, .lienzo .dato span, .lienzo .tipo, .lienzo .etq, .lienzo input, .lienzo select, .lienzo textarea, .lienzo .boton-verde, .lienzo .enlaces a';
function escalarTextos(){
  if(typeof accLetra === 'undefined') return;
  document.documentElement.style.setProperty('--letra', accLetra);
  if(Math.abs(accLetra - 1) < .001){   // tamaño normal: se quitan los tamaños puestos y manda el CSS
    document.querySelectorAll('[data-fs]').forEach(el => { el.style.removeProperty('font-size'); el.style.removeProperty('--fs'); delete el.dataset.fs; });
    return;
  }
  document.querySelectorAll(TEXTOS_ESCALABLES).forEach(el => {
    if(el.closest('.encabezado')) return;
    if(!el.dataset.fs){
      const yo = parseFloat(getComputedStyle(el).fontSize), papa = el.parentElement ? parseFloat(getComputedStyle(el.parentElement).fontSize) : 0;
      if(el.parentElement && el.parentElement.style.fontSize && yo === papa){ el.dataset.fs = 'hereda'; return; }   // ya crece con su papá
      el.dataset.fs = yo;
    }
    if(el.dataset.fs === 'hereda') return;
    el.style.setProperty('--fs', el.dataset.fs + 'px');
    el.style.fontSize = 'calc(var(--fs) * var(--letra, 1))';
  });
}
function aplicarAccesibilidadWeb(){
  if(typeof accDalton === 'undefined') return;
  const html = document.documentElement;
  html.classList.remove('dalt-protanopia', 'dalt-deuteranopia', 'dalt-tritanopia');
  if(accDalton) html.classList.add('dalt-' + accDalton);
  escalarTextos();
  const sel = document.getElementById('webDalton'), val = document.getElementById('webValor');
  if(sel) sel.value = accDalton;
  if(val) val.textContent = Math.round(accLetra * 100) + '%';
  const menos = document.getElementById('webMenos'), mas = document.getElementById('webMas');
  if(menos) menos.disabled = accLetra <= ACCESIBILIDAD.letraMin + .001;
  if(mas) mas.disabled = accLetra >= ACCESIBILIDAD.letraMax - .001;
}
if(typeof ACCESIBILIDAD !== 'undefined'){
  document.body.insertAdjacentHTML('beforeend', FILTROS_DALTONISMO);
  // las páginas que dibujan contenido después (tarjetas, pasos del formulario…) también crecen
  let esperando = false;
  new MutationObserver(() => { if(esperando) return; esperando = true; requestAnimationFrame(() => { esperando = false; escalarTextos(); }); })
    .observe(document.body, { childList:true, subtree:true });
}

const ICONO_GENERO = {
  h: '<svg class="genero" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 15v8M8 19.5h8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  m: '<svg class="genero" viewBox="0 0 24 24"><circle cx="10" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M14.5 9.5L21 3M15 3h6v6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const ICONO_INSTA = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>';
const FLECHITA = '<svg class="flechita" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// la dirección de la ficha de un gato
const enlaceGato = g => 'gato.html?gato=' + encodeURIComponent(g.nombre);

// foto que no está: recuadro con texto en vez de imagen rota
function sinFoto(img){
  const caja = img.parentElement;
  caja.classList.add('falta');
  caja.textContent = img.dataset.falta;
}

// tarjeta de un gato (la misma en la portada y en Adopciones): lleva a su ficha
function tarjetaGato(g){
  return `
  <a class="gato" href="${enlaceGato(g)}">
    <div class="foto"><img src="${g.foto}" alt="${g.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${g.nombre} pronto"></div>
    <div class="info">
      <div class="fila"><span class="nombre"${g.nombre.length > 8 ? ' style="font-size:18px"' : ''}>${g.nombre}</span><span class="edad">${g.edad}</span>${ICONO_GENERO[g.genero] || ''}</div>
      <span class="region">${g.region}</span>
    </div>
  </a>`;
}

// encabezado de las páginas interiores (activo = la sección en la que estás)
function encabezado(activo){
  const a = (id, txt, href, x) => `<a href="${href}" style="left:${x}px"${activo === id ? ' class="activo"' : ''}${href === '#' ? ' data-nada' : ''}>${txt}</a>`;
  return `
  <header class="encabezado">
    <a href="index.html" aria-label="Inicio"><img class="logo" src="Imagenes/PAGINA/Web/logo-icono.png" alt="Amour"></a>
    <nav>
      ${a('adopciones', 'Adopciones', 'adopciones.html', 799)}
      ${a('fundaciones', 'Fundaciones', 'fundaciones.html', 917)}
      ${a('mitos', 'Mitos', 'mitos.html', 1040)}
    </nav>
    <span class="perfil"></span>
  </header>`;
}

// pie de página de las páginas interiores (top = dónde empieza, igual que en Figma)
function pie(top){
  return `
  <footer class="pie">
    <img class="logo-amour" src="Imagenes/PAGINA/Web/logo-amour-grande.png" alt="Amour" style="top:${top}px">
    <h4 style="left:265px;top:${top + 135}px">Explora</h4>
    <div class="enlaces" style="left:265px;top:${top + 163}px"><a href="adopciones.html">Adopciones</a><a href="index.html#nosotros">Nosotros</a><a href="mitos.html">Mitos</a></div>
    <h4 style="left:860px;top:${top + 135}px">Contacto</h4>
    <div class="enlaces" style="left:860px;top:${top + 163}px"><a href="fundaciones.html">Refugios y rescatistas</a><a href="#" data-nada>Contáctanos</a></div>
    <hr style="top:${top + 254}px">
    <p class="legal" style="left:120px;top:${top + 302}px">©2026 Amour. Todos los derechos reservados.</p>
    <p class="legal" style="left:930px;top:${top + 302}px">Política de privacidad • Términos y condiciones</p>
  </footer>`;
}

// enlaces que todavía no llevan a ningún lado
function enlacesMuertos(){
  document.querySelectorAll('[data-nada]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
}

// el diseño mide 1279 px de ancho (como en Figma): la página se escala para ocupar justo el ancho de la pantalla,
// se achica en pantallas angostas y se agranda en las anchas (así no quedan bordes vacíos a los lados)
/* ── VERSIÓN CELULAR ──
   Las páginas de esta lista ya tienen su diseño de celular (css/movil.css). En pantallas de 760 px
   o menos se les pone la clase "movil" y dejan de achicarse; las demás se siguen achicando completas.
   Cuando una página nueva tenga su diseño de celular, se agrega aquí su nombre. */
const PAGINAS_MOVIL = ['index', 'adopciones', 'gato', 'mitos', 'fundaciones', 'perfil', 'formulario', 'login', 'registro'];
const ANCHO_MOVIL = 760;
function paginaActual(){ return (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/i, '') || 'index'; }

function achicarLienzo(){
  ponerSesion();
  const lienzo = document.getElementById('lienzo'); if(!lienzo) return;
  const tieneMovil = PAGINAS_MOVIL.includes(paginaActual());
  // botón de menú (hamburguesa) del celular
  const cab = document.querySelector('.encabezado');
  if(tieneMovil && cab && !cab.querySelector('.hamburguesa')){
    const h = document.createElement('button');
    h.className = 'hamburguesa'; h.setAttribute('aria-label', 'Abrir menú'); h.setAttribute('aria-expanded', 'false');
    h.innerHTML = '<span></span><span></span><span></span>';
    h.onclick = e => { e.stopPropagation(); const abierto = cab.classList.toggle('abierto'); h.setAttribute('aria-expanded', abierto); };
    cab.appendChild(h);
    cab.addEventListener('click', e => { if(e.target.closest('nav a')) cab.classList.remove('abierto'); });
  }
  const ajustar = () => {
    const ancho = document.documentElement.clientWidth;
    const movil = tieneMovil && ancho <= ANCHO_MOVIL;
    document.documentElement.classList.toggle('movil', movil);
    if(!movil && cab) cab.classList.remove('abierto');
    lienzo.style.zoom = movil ? 1 : ancho / 1279;
  };
  ajustar(); addEventListener('resize', ajustar);
  aplicarAccesibilidadWeb();   // daltonismo y letra elegidos antes (también sirve sin sesión); va después de saber si es celular
}


/* ── TRANSICIÓN AL CAMBIAR DE PÁGINA ──
   Cuando se hace clic en un link a otra página de Amour, primero se desvanece el contenido
   (clase "saliendo" en <html>, ver css/paginas.css) y después se cambia de página. */
(function(){
  const SALIDA_MS = 220;
  const sinAnimacion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', e => {
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if(!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-nada')) return;
    const url = new URL(a.href, location.href);
    if(url.origin !== location.origin || !/\.html$/i.test(url.pathname)) return;
    if(url.pathname === location.pathname && url.search === location.search) return;   // mismo lugar (por ej. #nosotros)
    e.preventDefault();
    if(sinAnimacion){ location.href = conDatos(url.href); return; }
    document.documentElement.classList.add('saliendo');
    setTimeout(() => { location.href = conDatos(url.href); }, SALIDA_MS);
  });
  // si vuelven con el botón "atrás" del navegador, la página tiene que verse de nuevo
  addEventListener('pageshow', () => document.documentElement.classList.remove('saliendo'));
})();

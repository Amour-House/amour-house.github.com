'use strict';
/* ── PARTES COMUNES DE LA PÁGINA WEB (portada, adopciones, ficha de cada gato) ──
   Lista de gatos en adopción, íconos, tarjeta de gato, encabezado, pie de página
   y el achicado de la página en pantallas angostas. */

// Gatos en adopción (en el orden del diseño de Figma).
// archivo: su archivo en js/CATS (de ahí la ficha saca la historia, salud, etc.). Sin archivo = solo datos básicos.
// genero: 'h' = hembra, 'm' = macho, '' = no se muestra el ícono.
// Si la foto no existe, sale un recuadro "Foto pronto".
const ADOPCIONES = [
  { nombre:'Zyra',        archivo:'Zyra',       edad:'2 años', region:'Santiago',   genero:'h', foto:'Portraits/ZyraPortrait.jpg', fundacion:'PatitasCallejeras',
    // fotos de su ficha (se cambian con los puntitos; la 2ª es de prueba, de otro gato) y textos de su ficha como en el Figma
    fotos:['Portraits/ZyraPortrait.jpg', 'Imagenes/PAGINA/Portada/final1.jpg'],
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
    disponibles:0, adoptados:0, descripcion:'Nueva en Amour.', foto:'', instagram:c.red || '', donar:'', gatosAdoptados:[] }));

// esquina de arriba a la derecha: tu nombre (con sesión) o los botones Regístrate / Iniciar sesión
function ponerSesion(){
  const cab = document.querySelector('.encabezado'); if(!cab) return;
  const yo = Cuentas.sesion(), viejo = cab.querySelector('.perfil, .botones-sesion');
  const caja = document.createElement('div');
  if(yo){
    const nombre = (yo.nombre || 'Mi cuenta').split(' ')[0];
    caja.className = 'perfil';
    caja.innerHTML = `<button class="perfil-btn" aria-haspopup="true">${nombre} <img src="Imagenes/Portada/usuario.png" alt=""></button>
      <div class="menu-sesion" hidden><span>${yo.correo}</span><button id="cerrarSesion">Cerrar sesión</button></div>`;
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
    caja.querySelector('#cerrarSesion').onclick = () => { Cuentas.salir(); location.href = 'index.html'; };
  }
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
    <img class="logo-amour" src="Imagenes/Portada/logo-amour.png" alt="Amour" style="top:${top}px">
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
function achicarLienzo(){
  ponerSesion();
  const lienzo = document.getElementById('lienzo'); if(!lienzo) return;
  const ajustar = () => { lienzo.style.zoom = document.documentElement.clientWidth / 1279; };
  ajustar(); addEventListener('resize', ajustar);
}

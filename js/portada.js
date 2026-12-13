'use strict';
/* ── PORTADA (index.html) ──
   Arma las tarjetas de Adopciones y Final Feliz, y achica la página en pantallas angostas.
   Para cambiar un gato o una historia, edita las listas de abajo. */

// Gatos de la sección Adopciones (en el orden del diseño de Figma).
// genero: 'h' = hembra, 'm' = macho, '' = no se muestra el ícono.
// Si la foto no existe, sale un recuadro "Foto pronto".
const ADOPCIONES = [
  { nombre:'Zyra',        edad:'2 años', region:'Santiago',   genero:'h', foto:'Portraits/ZyraPortrait.jpg' },
  { nombre:'Billie Jean', edad:'1 año',  region:'Santiago',   genero:'m', foto:'Portraits/BillieJeanPortrait.png' },
  { nombre:'Dorito',      edad:'3 años', region:'Valparaíso', genero:'m', foto:'Portraits/DoritoPortrait.png' },
  { nombre:'Lechuga',     edad:'2 años', region:'Santiago',   genero:'h', foto:'Portraits/LechugaPortrait.png' },
  { nombre:'Panqueque',   edad:'5 años', region:'Concepción', genero:'m', foto:'Portraits/PanquequePortrait-web.jpg' },
  { nombre:'Merlot',      edad:'4 años', region:'Valdivia',   genero:'h', foto:'Portraits/MerlotPortrait.png' },
  { nombre:'Bebe',        edad:'3 años', region:'Santiago',   genero:'m', foto:'Portraits/BebePortrait.jpg' },
  { nombre:'Newen',       edad:'6 años', region:'Santiago',   genero:'h', foto:'Portraits/NewenPortrait.jpg' },
  { nombre:'Popin',       edad:'1 año',  region:'Santiago',   genero:'m', foto:'Portraits/PopinPortrait.jpg' },
  { nombre:'Cake',        edad:'4 años', region:'Santiago',   genero:'',  foto:'Imagenes/Portada/Cake.jpg' },
  { nombre:'Jimin',       edad:'6 años', region:'Santiago',   genero:'',  foto:'Imagenes/Portada/Jimin.jpg' },
  { nombre:'Chamito',     edad:'1 año',  region:'Concepción', genero:'',  foto:'Imagenes/Portada/Chamito.jpg' },
];

// Historias de Final Feliz
const HISTORIAS = [
  { nombre:'Leo',    texto:'encontró una familia que le dio una nueva oportunidad.',       insta:'@_.GuilleR',   foto:'Imagenes/Portada/final1.jpg' },
  { nombre:'Toby',   texto:'encontró su hogar y ahora es más feliz que nunca.',             insta:'@neuu.traal',  foto:'Imagenes/Portada/final2.jpg' },
  { nombre:'Titi',   texto:'tuvo la oportunidad de comenzar de nuevo junto a una familia.', insta:'@_.kattaa._',  foto:'Imagenes/Portada/final3.jpg' },
  { nombre:'Olivia', texto:'llegó a su familia buscando un lugar donde sentirse querida.',  insta:'@neuu.traal',  foto:'Imagenes/Portada/final4.jpg' },
];

const ICONO_GENERO = {
  h: '<svg class="genero" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 15v8M8 19.5h8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  m: '<svg class="genero" viewBox="0 0 24 24"><circle cx="10" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M14.5 9.5L21 3M15 3h6v6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const ICONO_INSTA = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>';
const FLECHITA = '<svg class="flechita" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function sinFoto(img){
  const caja = img.parentElement;
  caja.classList.add('falta');
  caja.textContent = img.dataset.falta;
}

// Tarjetas de Adopciones
document.getElementById('grilla').innerHTML = ADOPCIONES.map(g => `
  <div class="gato">
    <div class="foto"><img src="${g.foto}" alt="${g.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${g.nombre} pronto"></div>
    <div class="info">
      <div class="fila"><span class="nombre"${g.nombre.length > 8 ? ' style="font-size:18px"' : ''}>${g.nombre}</span><span class="edad">${g.edad}</span>${ICONO_GENERO[g.genero] || ''}</div>
      <span class="region">${g.region}</span>
    </div>
  </div>`).join('');

// Tarjetas de Final Feliz
const X_HISTORIA = [60, 345, 630, 915];
document.getElementById('historias').innerHTML = HISTORIAS.map((h, i) => `
  <div class="historia" style="left:${X_HISTORIA[i]}px">
    <div class="foto"><img src="${h.foto}" alt="${h.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${h.nombre} pronto"></div>
    <p><b>${h.nombre}</b> ${h.texto}</p>
    <span class="adoptado">Adoptad@ por:</span>
    <a class="insta" href="#" data-nada>${ICONO_INSTA}${h.insta}${FLECHITA}</a>
  </div>`).join('');


// Enlaces que todavía no llevan a ningún lado
document.querySelectorAll('[data-nada]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

// El diseño mide 1279 px de ancho: en pantallas más angostas se achica todo junto
const lienzo = document.getElementById('lienzo');
function ajustarTamano(){
  const z = Math.min(1, document.documentElement.clientWidth / 1279);
  lienzo.style.zoom = z;
}
ajustarTamano();
addEventListener('resize', ajustarTamano);

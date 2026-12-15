'use strict';
/* ── FUNDACIONES (fundaciones.html) ──
   Tarjetas de fundaciones y rescatistas aliados, de a 2 por fila (el panel blanco crece solo).
   Cada tarjeta es un botón que lleva a su perfil público (perfil.html).
   La lista FUNDACIONES está en js/web-comun.js (la comparte con el perfil). */

document.getElementById('cabeza').outerHTML = encabezado('fundaciones');

const COL = [55, 658], FILA = 110, ALTO = 258, ESPACIO = 76;   // medidas del diseño de Figma
document.getElementById('listaFund').innerHTML = FUNDACIONES.map((f, i) => {
  const x = COL[i % 2], y = FILA + Math.floor(i / 2)*(ALTO + ESPACIO);
  const inicial = f.nombre.charAt(0).toUpperCase();
  return `
  <a class="fundacion" href="${enlaceFundacion(f)}" style="left:${x}px;top:${y}px">
    <div class="avatar">${f.foto ? `<img src="${f.foto}" alt="" onerror="this.replaceWith('${inicial}')">` : inicial}</div>
    <h3>${f.nombre}</h3>
    <span class="tipo">${f.tipo} • ${f.region}</span>
    <span class="num" style="left:154px">${f.disponibles}</span><span class="etq" style="left:154px">Disponibles</span>
    <span class="num" style="left:360px">${f.adoptados}</span><span class="etq" style="left:358px">Adoptados</span>
    <span class="raya"></span>
    <p>${f.descripcion}</p>
    <span class="ver-perfil">Ver perfil ${FLECHITA}</span>
  </a>`;
}).join('');

// el panel blanco y el pie de página se acomodan a cuántas filas hay (3 filas = como en Figma)
const filas = Math.max(1, Math.ceil(FUNDACIONES.length / 2));
const altoPanel = FILA + filas*ALTO + (filas - 1)*ESPACIO + 47;
document.getElementById('aliadas').style.height = altoPanel + 'px';
const pieTop = 710 + altoPanel + 225;
document.getElementById('piePagina').outerHTML = pie(pieTop);
document.getElementById('lienzo').style.height = (pieTop + 377) + 'px';

enlacesMuertos();
achicarLienzo();

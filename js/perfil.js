'use strict';
/* ── PERFIL PÚBLICO (perfil.html?f=Nombre) ──
   Perfil de una fundación o rescatista de FUNDACIONES (js/web-comun.js):
   foto, nombre, números, descripción, botón para donar, su Instagram,
   sus gatos en adopción (los de ADOPCIONES con fundacion:'Nombre') y sus gatos adoptados. */

document.getElementById('cabeza').outerHTML = encabezado('fundaciones');

const pedida = new URLSearchParams(location.search).get('f') || FUNDACIONES[0].nombre;
const f = FUNDACIONES.find(x => (x.id || x.nombre).toLowerCase() === pedida.toLowerCase()) || FUNDACIONES[0];
document.title = f.nombre + ' · Amour';

const inicial = f.nombre.charAt(0).toUpperCase();
const enAdopcion = ADOPCIONES.filter(g => g.fundacion === f.nombre);
const adoptados = f.gatosAdoptados || [];
// tarjeta de un gato ya adoptado (no lleva a ninguna ficha)
const tarjetaAdoptado = g => tarjetaGato({ genero:'', ...g }).replace(/^\s*<a class="gato" href="[^"]*">/, '<div class="gato">').replace(/<\/a>\s*$/, '</div>');

document.getElementById('perfil').innerHTML = `
  <div class="perfil-avatar">${f.foto ? `<img src="${f.foto}" alt="" onerror="this.replaceWith('${inicial}')">` : inicial}</div>
  <h1 class="perfil-nombre">${f.nombre}</h1>
  <span class="perfil-tipo">${f.tipo} •  ${f.region}</span>
  <span class="perfil-num" style="left:381px">${f.disponibles}</span><span class="perfil-etq" style="left:374px">Disponibles</span>
  <span class="perfil-num" style="left:842px">${f.adoptados}</span><span class="perfil-etq" style="left:833px">Adoptados</span>
  <p class="perfil-desc">${f.descripcionLarga || f.descripcion}</p>
  <span class="perfil-raya"></span>
  <a class="perfil-boton" style="left:96px;width:281px" href="${f.donar || '#'}"${f.donar ? ' target="_blank" rel="noopener"' : ' data-nada title="Pronto vas a poder donar desde aquí"'}><img class="ico" src="Imagenes/PAGINA/Web/ico-donar.png" alt="">Dona aquí<img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></a>
  ${f.instagram ? `<a class="perfil-boton" style="left:636px;width:550px" href="https://instagram.com/${f.instagram.replace(/^@/, '')}" target="_blank" rel="noopener"><img class="ico" src="Imagenes/PAGINA/Web/ico-insta.png" alt="">${'@' + f.instagram.replace(/^@/, '').charAt(0).toUpperCase() + f.instagram.replace(/^@/, '').slice(1)}<img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></a>` : ''}
  ${!f.instagram && f.facebook ? `<a class="perfil-boton" style="left:636px;width:550px" href="https://facebook.com/${encodeURIComponent(f.facebook.replace(/^@/, ''))}" target="_blank" rel="noopener"><img class="ico" src="Imagenes/PAGINA/Web/ico-facebook.png" alt="">${f.facebook.replace(/^@/, '')}<img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></a>` : ''}

  <section class="blanco perfil-panel" style="top:879px">
    <h2>Nuestros gatos en adopción</h2>
    ${enAdopcion.length ? `<a class="boton-verde ver-todos" href="adopciones.html">Ver todos ${FLECHITA}</a>
      <div class="fila-gatos">${enAdopcion.slice(0, 4).map(tarjetaGato).join('')}</div>`
      : `<p class="vacio">Por ahora no tiene gatos en adopción.</p>`}
  </section>
  <section class="blanco perfil-panel" style="top:1464px">
    <h2>Nuestros gatos adoptados</h2>
    ${adoptados.length ? `<div class="fila-gatos">${adoptados.slice(0, 4).map(tarjetaAdoptado).join('')}</div>`
      : `<p class="vacio">Todavía no hay gatos adoptados para mostrar aquí.</p>`}
  </section>`;

document.getElementById('piePagina').outerHTML = pie(2119);
enlacesMuertos();
achicarLienzo();

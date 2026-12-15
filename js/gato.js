'use strict';
/* ── FICHA DEL GATO (gato.html?gato=Nombre) ──
   Datos básicos de ADOPCIONES (js/web-comun.js) + la ficha de su archivo en js/CATS
   (historia, salud, hogar ideal...), la misma que se ve en el catio.
   Datos opcionales que se pueden agregar a la ficha de js/CATS/Nombre.js:
     rescatista: 'Nombre de quien lo rescató', instagram: '@cuenta', ubicacion: 'Comuna, Región', subido: '23 de agosto del 2026' */

document.getElementById('cabeza').outerHTML = encabezado('adopciones');
document.getElementById('piePagina').outerHTML = pie(1029);

const pedido = new URLSearchParams(location.search).get('gato') || ADOPCIONES[0].nombre;
const g = ADOPCIONES.find(x => x.nombre.toLowerCase() === pedido.toLowerCase()) || ADOPCIONES[0];
const reg = (typeof GATOS_REGISTRADOS !== 'undefined' ? GATOS_REGISTRADOS : []).find(x => x.nombre === g.nombre);
const f = (reg && reg.ficha) || {};
document.title = g.nombre + ' · Amour';

const SVG = {
  tijera: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4 4 10-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  casa:   '<svg viewBox="0 0 24 24"><path d="M3.5 11.5L12 4l8.5 7.5M6 10v9.5h4.5v-5h3v5H18V10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  corazon:'<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" fill="currentColor"/></svg>',
  jeringa:'<svg viewBox="0 0 24 24"><path d="M15 3l6 6M17.5 5.5l-10 10-3 .5.5-3 10-10M9 10.5l2 2M11.5 8l2 2M4.5 19.5L3 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin:    '<svg viewBox="0 0 24 24"><path d="M12 21.5s-6.5-6.2-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11.5-6.5 11.5z" fill="currentColor"/><circle cx="12" cy="10" r="2.5" fill="#fbc8a7"/></svg>',
  flecha: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// historia y carácter: la descripción del catio partida en dos (primera frase = historia, el resto = carácter)
const frases = (f.desc || '').match(/[^.!?]+[.!?]*/g) || [];
const historia = frases.length ? frases[0].trim() : `Pronto vamos a contar la historia de ${g.nombre}.`;
const caracter = frases.length > 1 ? frases.slice(1).join(' ').trim() : (f.personalidad || 'Por conocer.');

// salud: las etiquetas de la ficha (las que empiezan con "!" son pendientes)
const salud = (f.salud || []).map(t => ({ txt:t.replace(/^!/, ''), pendiente:t.startsWith('!') }));
const tiene = re => salud.find(s => re.test(s.txt));
const est = tiene(/esteriliz/i), vac = tiene(/vacun/i);
const otras = salud.filter(s => s !== est && s !== vac);
// íconos del Figma (Imagenes/PAGINA/Web)
const ICONOS = { tijera:'ico-esterilizado', casa:'ico-ideal', corazon:'ico-salud', jeringa:'ico-vacunas' };
const dato = (x, y, icono, titulo, valor, no) =>
  `<div class="dato" style="left:${x}px;top:${y}px"><img class="ico-img${no ? ' no' : ''}" src="Imagenes/PAGINA/Web/${ICONOS[icono]}.png" alt=""><div><b>${titulo}</b><span>${valor}</span></div></div>`;

document.getElementById('ficha').innerHTML = `
  <div class="foto-grande"><img src="${g.foto}" alt="${g.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${g.nombre} pronto"></div>
  <h1>${g.nombre}</h1>
  <span class="edad-grande">${g.edad}</span>
  <span class="genero-grande">${ICONO_GENERO[g.genero] || ''}</span>
  <p class="texto" style="left:521px;width:310px"><b>Su historia:</b> ${historia}</p>
  <span class="raya"></span>
  <p class="texto" style="left:874px;width:284px"><b>Carácter:</b> ${caracter}</p>
  ${dato(521, 250, 'tijera', g.genero === 'm' ? 'Esterilizado' : g.genero === 'h' ? 'Esterilizada' : 'Esterilizad@',
         est ? (est.pendiente ? 'Todavía no' : 'Sí') : 'Por confirmar', est && est.pendiente)}
  ${dato(521, 343, 'casa', 'Ideal para', f.hogar || 'Una familia que lo quiera mucho')}
  ${dato(861, 245, 'corazon', 'Salud', otras.length ? otras.map(s => s.txt).join(', ') : 'Sano', otras.some(s => s.pendiente))}
  ${dato(861, 344, 'jeringa', 'Vacunas', vac ? (vac.pendiente ? 'Pendientes' : 'Al día') : 'Por confirmar', vac && vac.pendiente)}
  <a class="boton-verde adoptar" href="formulario.html?gato=${encodeURIComponent(g.nombre)}">Adoptar ${SVG.flecha}</a>`;

// quién lo rescató: su fundación (si tiene fundacion:'...' en ADOPCIONES), o lo que diga su ficha
const fund = FUNDACIONES.find(x => x.nombre === g.fundacion);
const quien = (fund && fund.nombre) || f.rescatista || (/Rescate Felino/i.test(f.desc || '') ? 'Fundación Rescate Felino' : 'Equipo Amour');
const insta = f.instagram || (fund && fund.instagram) || '';
document.getElementById('rescate').innerHTML = `
  <span class="etq" style="left:42px;top:17px">Rescatad@ por:</span>
  ${fund ? `<a class="avatar" href="${enlaceFundacion(fund)}">${fund.foto ? `<img src="${fund.foto}" alt="">` : quien.charAt(0)}</a>` : `<div class="avatar">${quien.charAt(0)}</div>`}
  ${fund ? `<a class="quien" href="${enlaceFundacion(fund)}">${quien}</a>` : `<span class="quien">${quien}</span>`}
  ${insta ? `<a class="insta" href="https://instagram.com/${insta.replace(/^@/, '')}" target="_blank" rel="noopener">${ICONO_INSTA}${insta}${FLECHITA}</a>` : ''}
  ${f.subido ? `<span class="subido">Subido el ${f.subido}</span>` : ''}
  <span class="etq" style="left:955px;top:17px">Ubicación:</span>
  <div class="ubicacion">${SVG.pin}<span>${f.ubicacion || g.region}</span></div>`;

enlacesMuertos();
achicarLienzo();

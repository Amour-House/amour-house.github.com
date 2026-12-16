'use strict';
/* ── FICHA DEL GATO (gato.html?gato=Nombre) ──
   Datos básicos de ADOPCIONES (js/web-comun.js) + la ficha de su archivo en js/CATS
   (historia, salud, hogar ideal...), la misma que se ve en el catio.
   Datos opcionales que se pueden agregar a la ficha de js/CATS/Nombre.js:
     rescatista: 'Nombre de quien lo rescató', instagram: '@cuenta', ubicacion: 'Comuna, Región', subido: '23 de agosto del 2026'
   O directo en ADOPCIONES (js/web-comun.js), como Zyra:
     fotos: ['foto1.jpg', 'foto2.jpg']  → varias fotos (puntitos para cambiarlas; clic = foto en grande)
     ficha: { historia, caracter, esterilizado, ideal, salud, vacunas:[...], ubicacion:[línea1, línea2], subido } */

document.getElementById('cabeza').outerHTML = encabezado('adopciones');
document.getElementById('piePagina').outerHTML = pie(1029);

const pedido = new URLSearchParams(location.search).get('gato') || ADOPCIONES[0].nombre;
const g = ADOPCIONES.find(x => x.nombre.toLowerCase() === pedido.toLowerCase()) || ADOPCIONES[0];
const reg = (typeof GATOS_REGISTRADOS !== 'undefined' ? GATOS_REGISTRADOS : []).find(x => x.nombre === g.nombre);
const f = (reg && reg.ficha) || {};
const w = g.ficha || {};   // textos de la ficha web (ganan a los del catio)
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
const historia = w.historia || (frases.length ? frases[0].trim() : `Pronto vamos a contar la historia de ${g.nombre}.`);
const caracter = w.caracter || (frases.length > 1 ? frases.slice(1).join(' ').trim() : (f.personalidad || 'Por conocer.'));

// salud: las etiquetas de la ficha (las que empiezan con "!" son pendientes)
const salud = (f.salud || []).map(t => ({ txt:t.replace(/^!/, ''), pendiente:t.startsWith('!') }));
const tiene = re => salud.find(s => re.test(s.txt));
const est = tiene(/esteriliz/i), vac = tiene(/vacun/i);
const otras = salud.filter(s => s !== est && s !== vac);
// íconos del Figma (Imagenes/PAGINA/Web)
const ICONOS = { tijera:'ico-esterilizado', casa:'ico-ideal', corazon:'ico-salud', jeringa:'ico-vacunas' };
// ancho del texto como en el Figma: 160 en la columna de la izquierda, 190 en la de la derecha
const dato = (x, y, icono, titulo, valor, no) =>
  `<div class="dato" style="left:${x}px;top:${y}px"><img class="ico-img${no ? ' no' : ''}" src="Imagenes/PAGINA/Web/${ICONOS[icono]}.png" alt=""><div style="max-width:${x < 700 ? 160 : 190}px"><b>${titulo}</b><span>${valor}</span></div></div>`;

const FOTOS = (g.fotos && g.fotos.length ? g.fotos : [g.foto]);
const listaVacunas = w.vacunas ? `<ul>${w.vacunas.map(v => `<li>${v}</li>`).join('')}</ul>` : null;
document.getElementById('ficha').innerHTML = `
  <div class="foto-grande" id="fotoGato" role="button" tabindex="0" aria-label="Ver foto en grande">
    <img id="fotoActual" src="${FOTOS[0]}" alt="${g.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${g.nombre} pronto">
    ${FOTOS.length > 1 ? `<div class="puntos-foto">${FOTOS.map((_, i) => `<button data-foto="${i}"${i ? '' : ' class="actual"'} aria-label="Foto ${i + 1}"></button>`).join('')}</div>` : ''}
  </div>
  <h1>${g.nombre}</h1>
  <span class="edad-grande">${g.edad}</span>
  <span class="genero-grande">${ICONO_GENERO[g.genero] || ''}</span>
  <p class="texto" style="left:521px;width:315px"><b>Su historia:</b> ${historia}</p>
  <span class="raya"></span>
  <p class="texto" style="left:874px;width:300px"><b>Caracter:</b> ${caracter}</p>
  ${dato(521, 250, 'tijera', 'Esterilizad@', w.esterilizado || (est ? (est.pendiente ? 'Todavía no' : 'Sí') : 'Por confirmar'), !w.esterilizado && est && est.pendiente)}
  ${dato(521, 343, 'casa', 'Ideal para', w.ideal || f.hogar || 'Una familia que lo quiera mucho')}
  ${dato(856, 245, 'corazon', 'Salud', w.salud || (otras.length ? otras.map(s => s.txt).join(', ') : 'Sano'), !w.salud && otras.some(s => s.pendiente))}
  ${dato(856, 340, 'jeringa', 'Vacunas', listaVacunas || (vac ? (vac.pendiente ? 'Pendientes' : 'Al día') : 'Por confirmar'), !w.vacunas && vac && vac.pendiente)}
  <a class="boton-verde adoptar" href="formulario.html?gato=${encodeURIComponent(g.nombre)}">Adoptar ${SVG.flecha}</a>`;

/* ── FOTOS: los puntitos cambian la foto; al hacer clic en la foto se abre en grande con el fondo difuminado ── */
let fotoN = 0;
function verFoto(n){
  fotoN = (n + FOTOS.length) % FOTOS.length;
  document.getElementById('fotoActual').src = FOTOS[fotoN];
  document.querySelectorAll('[data-foto]').forEach(b => b.classList.toggle('actual', +b.dataset.foto === fotoN));
  const grande = document.getElementById('visorImg'); if(grande) grande.src = FOTOS[fotoN];
  document.querySelectorAll('[data-visor]').forEach(b => b.classList.toggle('actual', +b.dataset.visor === fotoN));
}
document.querySelectorAll('[data-foto]').forEach(b => b.onclick = e => { e.stopPropagation(); verFoto(+b.dataset.foto); });

const visor = document.createElement('div');
visor.className = 'visor-foto';
visor.innerHTML = `
  <button class="visor-cerrar" aria-label="Cerrar">✕</button>
  ${FOTOS.length > 1 ? `<button class="visor-flecha izq" aria-label="Foto anterior">${SVG.flecha}</button><button class="visor-flecha der" aria-label="Foto siguiente">${SVG.flecha}</button>` : ''}
  <img id="visorImg" alt="${g.nombre}">
  ${FOTOS.length > 1 ? `<div class="visor-puntos">${FOTOS.map((_, i) => `<button data-visor="${i}" aria-label="Foto ${i + 1}"></button>`).join('')}</div>` : ''}`;
document.body.appendChild(visor);
const abrirVisor = () => { verFoto(fotoN); visor.classList.add('abierto'); document.body.classList.add('con-visor'); };
const cerrarVisor = () => { visor.classList.remove('abierto'); document.body.classList.remove('con-visor'); };
const fotoGato = document.getElementById('fotoGato');
fotoGato.onclick = abrirVisor;
fotoGato.onkeydown = e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); abrirVisor(); } };
visor.onclick = e => { if(e.target === visor) cerrarVisor(); };
visor.querySelector('.visor-cerrar').onclick = cerrarVisor;
visor.querySelectorAll('.visor-flecha').forEach(b => b.onclick = () => verFoto(fotoN + (b.classList.contains('izq') ? -1 : 1)));
visor.querySelectorAll('[data-visor]').forEach(b => b.onclick = () => verFoto(+b.dataset.visor));
addEventListener('keydown', e => {
  if(!visor.classList.contains('abierto')) return;
  if(e.key === 'Escape') cerrarVisor();
  if(e.key === 'ArrowLeft') verFoto(fotoN - 1);
  if(e.key === 'ArrowRight') verFoto(fotoN + 1);
});

// quién lo rescató: su fundación (si tiene fundacion:'...' en ADOPCIONES), o lo que diga su ficha
const fund = FUNDACIONES.find(x => x.nombre === g.fundacion);
const quien = (fund && fund.nombre) || f.rescatista || (/Rescate Felino/i.test(f.desc || '') ? 'Fundación Rescate Felino' : 'Equipo Amour');
const insta = f.instagram || (fund && fund.instagram) || '';
document.getElementById('rescate').innerHTML = `
  <span class="etq" style="left:42px;top:17px">Rescatad@ por:</span>
  ${fund ? `<a class="avatar" href="${enlaceFundacion(fund)}">${fund.foto ? `<img src="${fund.foto}" alt="">` : quien.charAt(0)}</a>` : `<div class="avatar">${quien.charAt(0)}</div>`}
  ${fund ? `<a class="quien" href="${enlaceFundacion(fund)}">${quien}</a>` : `<span class="quien">${quien}</span>`}
  ${insta ? `<a class="insta" href="https://instagram.com/${insta.replace(/^@/, '')}" target="_blank" rel="noopener">${ICONO_INSTA}${insta}${FLECHITA}</a>` : ''}
  ${(w.subido || f.subido) ? `<span class="subido">Subió el día ${w.subido || f.subido}</span>` : ''}
  <span class="etq" style="left:955px;top:17px">Ubicación:</span>
  <div class="ubicacion">${(w.ubicacion || [f.ubicacion || g.region]).join('<br>')}</div>`;

enlacesMuertos();
achicarLienzo();

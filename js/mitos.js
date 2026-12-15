'use strict';
/* ── MITOS (mitos.html) ──
   Carrusel: el mito del medio se lee; los de los lados asoman oscurecidos.
   "Ver más" abre el texto completo y las fuentes; "Ver menos" lo cierra.
   mitos.html?m=1 abre directo el mito número 1 (se cuenta desde 0).
   Para agregar un mito, suma uno a la lista (corto = lo que se ve cerrado; largo = párrafos al abrir; foto = opcional). */
const MITOS = [
  {
    titulo:'“Los gatos mayores no son juguetones”',
    corto:'La edad no significa que un gato pierda por sus ganas de jugar. Muchos gatos senior siguen disfrutando de los juguetes. Es posible que sus niveles de energía cambien con el tiempo, pero todavía pueden encontrar diversión en pequeñas actividades adaptadas a sus necesidades.',
    largo:[
      'La edad no significa que un gato pierda sus ganas de jugar. Aunque con el paso del tiempo sus niveles de energía pueden disminuir y sus hábitos cambiar, muchos gatos senior siguen disfrutando de los juguetes y las actividades que estimulan su curiosidad. El juego continúa siendo una parte importante de su bienestar, sin importar cuántos años tengan.',
      'Adaptar el juego a sus necesidades es fundamental durante esta etapa. Los juguetes ligeros, las pelotas pequeñas y los objetos que se mueven lentamente son buenas alternativas para mantenerlos entretenidos sin exigirles demasiado esfuerzo físico. Lo importante es respetar su ritmo y permitir que disfruten de cada actividad a su manera.',
      'Además de proporcionar entretenimiento, estos pequeños momentos ayudan a combatir el aburrimiento, estimular sus sentidos y fortalecer el vínculo con sus dueños. Porque, aunque sus formas de jugar cambien con los años, nunca dejan de disfrutar de la diversión y la compañía.',
    ],
    fuentes:[
      'https://www.cats.org.uk/help-and-advice/caring-for-your-cat/elderly-cats',
      'https://blog.felinus.cl/consejos-para-gatos-mayores-cuidado-y-acompanamiento-en-la-vejez/',
    ],
    foto:'Imagenes/PAGINA/Mitos/gato-lenguita.png',
  },
  {
    titulo:'“Adoptar un gato senior significa adoptar un gato enfermo”',
    corto:'Llegar a una edad avanzada no significa tener una enfermedad. Al igual que ocurre con los gatos jóvenes, algunos pueden requerir controles veterinarios frecuentes o cuidados específicos, mientras que otros mantienen una buena calidad de vida.',
    largo:[], fuentes:[], foto:'Imagenes/PAGINA/Mitos/gato-mito2.png',
  },
  {
    titulo:'“Los gatos adultos no se acostumbran a un nuevo hogar”',
    corto:'Los gatos adultos pueden adaptarse perfectamente a un nuevo hogar, aunque cada uno necesita su propio tiempo para sentirse cómodo. Con paciencia, cariño y un ambiente seguro, pueden familiarizarse con su nuevo entorno, establecer rutinas y comenzar a confiar en su nueva familia.',
    largo:[], fuentes:[], foto:'Imagenes/PAGINA/Mitos/gato-mito3.png',
  },
];

document.getElementById('cabeza').outerHTML = encabezado('mitos');
let actual = Math.min(MITOS.length - 1, Math.max(0, parseInt(new URLSearchParams(location.search).get('m'), 10) || 0));
let abierto = false;

const FLE = izq => `<svg viewBox="0 0 24 24"><path d="${izq ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FLE_ABAJO = '<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function lado(i, izq){
  const m = MITOS[(i + MITOS.length) % MITOS.length];
  // la de la izquierda muestra su texto a la izquierda (se ve el borde derecho); la de la derecha, al revés
  return `<div class="mito-lado" data-ir="${izq ? -1 : 1}" style="left:${izq ? -332 : 721}px">
    <span class="mancha" style="${izq ? 'left:420px;top:-60px' : 'left:360px;top:-40px'}"></span>
    <h3 style="left:${izq ? 27 : 330}px">${m.titulo}</h3>
    <p style="left:${izq ? 27 : 330}px">${m.corto}</p>
  </div>`;
}

function pintar(){
  const m = MITOS[actual], hayMas = m.largo.length > 0 || m.fuentes.length > 0;
  const cuerpo = abierto
    ? m.largo.map(p => `<p>${p}</p>`).join('') +
      (m.fuentes.length ? `<div class="fuentes"><b>Fuentes:</b>${m.fuentes.map(u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).join('')}</div>` : '')
    : `<p>${m.corto}</p>`;
  document.getElementById('carrusel').innerHTML = `
    ${MITOS.length > 1 ? lado(actual - 1, true) + lado(actual + 1, false) : ''}
    <article class="mito-grande${abierto ? ' abierto' : ''}" id="mitoGrande">
      ${abierto ? '' : `<span class="mancha"></span><img class="foto-gato" src="${m.foto}" alt="" onerror="this.remove()">`}
      <h2>${m.titulo}</h2>
      <span class="verdad">Verdad</span>
      <div class="cuerpo" id="cuerpoMito">${cuerpo}</div>
      ${hayMas ? `<button class="ver" id="verMas">${abierto ? 'Ver menos' : 'Ver más'} ${FLE_ABAJO}</button>` : ''}
    </article>
    ${MITOS.length > 1 && !abierto ? `<button class="flecha-mito" style="left:130px" data-ir="-1" aria-label="Mito anterior">${FLE(true)}</button>
    <button class="flecha-mito" style="left:1120px" data-ir="1" aria-label="Mito siguiente">${FLE(false)}</button>` : ''}
    <div class="puntos-mito" id="puntosMito">${MITOS.map((_, i) => `<button data-a="${i}"${i === actual ? ' class="actual"' : ''} aria-label="Mito ${i + 1}"></button>`).join('')}</div>`;

  // alto de la tarjeta: cerrada mide 509 como en Figma; abierta crece con el texto
  const tarjeta = document.getElementById('mitoGrande'), texto = document.getElementById('cuerpoMito');
  const alto = abierto ? Math.max(509, 196 + texto.offsetHeight + 100) : 509;
  tarjeta.style.height = alto + 'px';
  const ver = document.getElementById('verMas'); if(ver) ver.style.top = (alto - 64) + 'px';
  const abajo = 370 + alto;
  document.getElementById('puntosMito').style.top = (abajo + 121) + 'px';
  document.getElementById('piePagina').outerHTML = pie(abajo + 366);
  document.getElementById('lienzo').style.height = (abajo + 366 + 481) + 'px';
  // el pie se vuelve a crear: se le pone de nuevo el id para la próxima vez
  const p = document.querySelector('.pie'); if(p) p.id = 'piePagina';

  document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { actual = (actual + +b.dataset.ir + MITOS.length) % MITOS.length; abierto = false; pintar(); });
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { actual = +b.dataset.a; abierto = false; pintar(); });
  if(ver) ver.onclick = () => { abierto = !abierto; pintar(); if(!abierto) scrollTo({ top:0, behavior:'smooth' }); };
  enlacesMuertos();
}
pintar();
achicarLienzo();

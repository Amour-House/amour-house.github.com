'use strict';
/* ── MITOS (mitos.html) ──
   Carrusel: el mito del medio se lee; los de los lados asoman oscurecidos.
   "Ver más" abre el texto completo y las fuentes; "Ver menos" lo cierra.
   mitos.html?m=1 abre directo el mito número 1 (se cuenta desde 0).
   Para agregar un mito, suma uno a la lista (corto = lo que se ve cerrado; largo = párrafos al abrir; foto = opcional;
   color = 'durazno' o 'verde', el color de la mancha detrás del gato;
   fotoEstilo = opcional, para mover o agrandar el gato en la tarjeta grande). */
const MITOS = [
  {
    titulo:'“Los gatos mayores no son juguetones”',
    corto:'La edad no significa que un gato pierda por sus ganas de jugar. Muchos gatos senior siguen disfrutando de los juguetes. Es posible que sus niveles de energía cambien con el tiempo, pero todavía pueden encontrar diversión en pequeñas actividades adaptadas a sus necesidades.',
    largo:[
      'La edad no significa que un gato pierda sus ganas de jugar. Aunque con el paso del tiempo sus niveles de energía pueden disminuir y sus hábitos cambiar, muchos gatos senior siguen disfrutando de los juguetes y las actividades que estimulan su curiosidad. El juego continúa siendo una parte importante de su bienestar, sin importar cuántos años tengan.',
      'Adaptar el juego a sus necesidades es fundamental durante esta<br>etapa. Los juguetes ligeros, las pelotas pequeñas y los objetos<br>que se mueven lentamente son buenas alternativas para mantenerlos entretenidos sin exigirles demasiado esfuerzo<br>físico. Lo importante es respetar su ritmo y permitir que disfruten de cada actividad a su manera.',
      'Además de proporcionar entretenimiento, estos pequeños momentos ayudan a combatir el aburrimiento, estimular sus sentidos y fortalecer el vínculo con sus dueños. Porque, aunque sus formas de jugar cambien con los años, nunca dejan de disfrutar de la diversión y la compañía.',
    ],
    fuentes:[
      'https://www.cats.org.uk/help-and-advice/caring-for-your-cat/elderly-cats',
      'https://blog.felinus.cl/consejos-para-gatos-mayores-cuidado-y-acompanamiento-en-la-vejez/',
    ],
    foto:'Imagenes/PAGINA/Mitos/gato-lenguita.png', color:'durazno',
  },
  {
    titulo:'“Adoptar un gato senior significa adoptar un gato enfermo”',
    corto:'Llegar a una edad avanzada no significa tener una enfermedad. Al igual que ocurre con los gatos jóvenes, algunos pueden requerir controles veterinarios frecuentes o cuidados específicos, mientras que otros mantienen una buena calidad de vida.',
    largo:[], fuentes:[], foto:'Imagenes/PAGINA/Mitos/gato-mito2.png', color:'durazno',
    fotoEstilo:'left:520px;top:-170px;width:362px;height:640px',
  },
  {
    titulo:'“Los gatos adultos no se acostumbran a un nuevo hogar”',
    corto:'Los gatos adultos pueden adaptarse perfectamente a un nuevo hogar, aunque cada uno necesita su propio tiempo para sentirse cómodo. Con paciencia, cariño y un ambiente seguro, pueden familiarizarse con su nuevo entorno, establecer rutinas y comenzar a confiar en su nueva familia.',
    largo:[], fuentes:[], foto:'Imagenes/PAGINA/Mitos/gato-mito3.png', color:'verde',
    fotoEstilo:'left:440px;top:-90px;width:480px;height:296px',
  },
];

document.getElementById('cabeza').outerHTML = encabezado('mitos');
let actual = Math.min(MITOS.length - 1, Math.max(0, parseInt(new URLSearchParams(location.search).get('m'), 10) || 0));
let abierto = false;

const FLE = izq => `<svg viewBox="0 0 24 24"><path d="${izq ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FLE_ABAJO = '<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const COLOR = c => c === 'verde' ? 'var(--verde)' : 'var(--cafe-claro)';
// forma de la mancha detrás del gato en la tarjeta grande (medidas de la tarjeta: 932 × 509)
const MANCHA_GRANDE = 'M555,509 C480,440 330,330 380,250 C420,180 540,120 600,0 L932,0 L932,509 Z';
// con "Ver más" abierto la mancha cambia de forma: baja por la derecha y se cierra con una curva (como en el Figma)
const MANCHA_ABIERTA = 'M610,0 C580,12 540,40 494,78 C450,115 375,160 362,222 C352,262 358,300 378,318 C405,348 465,390 494,414 C530,445 552,480 560,510 C567,545 574,568 590,584 C612,606 652,618 718,618 C800,616 872,592 932,562 L932,0 Z';

// tarjetas de los lados (como en el Figma: a la izquierda el mito siguiente, a la derecha el anterior;
// al hacerles clic pasan al centro): se ven oscurecidas, con su texto, su mancha y su gato (como en el Figma)
function lado(i, izq){
  const m = MITOS[(i + MITOS.length) % MITOS.length];
  const foto = !m.foto ? '' : izq
    ? `<img class="foto-lado" src="${m.foto}" alt="" onerror="this.remove()" style="left:441px;top:35px;height:287px">`
    : `<img class="foto-lado" src="${m.foto}" alt="" onerror="this.remove()" style="left:427px;top:114px;height:218px">`;
  return `<div class="mito-lado" data-ir="${izq ? 1 : -1}" style="left:${izq ? -332 : 721}px">
    <span class="mancha" style="background:${COLOR(m.color)};${izq ? 'left:416px;top:30px' : 'left:370px;top:45px;border-radius:50%'}"></span>
    ${foto}
    <h3 style="left:${izq ? 60 : 39}px">${m.titulo}</h3>
    <p style="left:${izq ? 60 : 39}px">${m.corto}</p>
  </div>`;
}

function pintar(){
  const m = MITOS[actual], hayMas = m.largo.length > 0 || m.fuentes.length > 0;
  const cuerpo = abierto
    ? m.largo.map(p => `<p>${document.documentElement.classList.contains('movil') ? p.replace(/<br>/g, ' ') : p}</p>`).join('') +
      (m.fuentes.length ? `<div class="fuentes"><b>Fuentes:</b><ul>${m.fuentes.map(u => `<li><a href="${u}" target="_blank" rel="noopener">${u}</a></li>`).join('')}</ul></div>` : '')
    : `<p>${m.corto}</p>`;
  document.getElementById('carrusel').innerHTML = `
    ${MITOS.length > 1 ? lado(actual + 1, true) + lado(actual - 1, false) : ''}
    <span class="sombra-mito" id="sombraMito"${m.color === 'verde' ? ' style="background:rgba(134,186,38,.3)"' : ''}></span>
    <article class="mito-grande${abierto ? ' abierto' : ''}" id="mitoGrande">
      ${`<div class="recorte"><svg class="mancha-svg" viewBox="0 0 932 ${abierto ? 640 : 509}" style="height:${abierto ? 640 : 509}px" aria-hidden="true"><path d="${abierto ? MANCHA_ABIERTA : MANCHA_GRANDE}" fill="${COLOR(m.color)}"/></svg></div>${m.foto ? `<img class="foto-gato" src="${m.foto}" alt="" onerror="this.remove()"${m.fotoEstilo ? ` style="${m.fotoEstilo}"` : ''}>` : ''}`}
      <h2>${m.titulo}</h2>
      <span class="verdad">Verdad</span>
      <div class="cuerpo" id="cuerpoMito">${cuerpo}</div>
      ${hayMas ? `<button class="ver" id="verMas">${abierto ? 'Ver menos' : 'Ver más'} ${FLE_ABAJO}</button>` : ''}
    </article>
    ${MITOS.length > 1 ? `<button class="flecha-mito" style="left:130px" data-ir="-1" aria-label="Mito anterior">${FLE(true)}</button>
    <button class="flecha-mito" style="left:1120px" data-ir="1" aria-label="Mito siguiente">${FLE(false)}</button>` : ''}
    <div class="puntos-mito" id="puntosMito">${MITOS.map((_, i) => `<button data-a="${i}"${i === actual ? ' class="actual"' : ''} aria-label="Mito ${i + 1}"></button>`).join('')}</div>`;

  // alto de la tarjeta: cerrada mide 509 como en Figma; abierta crece con el texto
  const tarjeta = document.getElementById('mitoGrande'), texto = document.getElementById('cuerpoMito');
  // si el título ocupa 3 líneas, bajan "Verdad" y el texto para que no se monten
  const extra = Math.max(0, tarjeta.querySelector('h2').offsetHeight - 94);
  tarjeta.querySelector('.verdad').style.top = (131 + extra) + 'px';
  // medidas sacadas del Figma: cerrado el texto parte en 207 y la tarjeta mide 509; abierto parte en 195 y "Ver menos" queda a 103 del borde de abajo
  texto.style.top = ((abierto ? 195 : 207) + extra) + 'px';
  const alto = abierto ? Math.max(680, 195 + extra + texto.offsetHeight + 152) : 509;
  tarjeta.style.height = alto + 'px';
  document.getElementById('sombraMito').style.height = (alto - 20) + 'px';
  const ver = document.getElementById('verMas'); if(ver) ver.style.top = (alto - (abierto ? 103 : 64)) + 'px';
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

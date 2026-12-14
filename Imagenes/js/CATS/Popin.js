'use strict';
/* ── Gato: Popin ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Popin',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Lo encontraron de cachorrito escondido en una caja afuera de una feria. Curioso e inquieto, persigue todo lo que se mueve y después duerme al sol.',
    edad: '1 año',
    region: 'Santiago',
    salud: ['Vacunado', 'Con microchip', 'Esterilizado'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Curioso',   // un rasgo (por ahora no se muestra en la ficha)
    foto: 'Portraits/PopinPortrait.jpg',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.4, hunger:1.1, social:1.2, sleepy:1, vocal:1.1, playful:1.5 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#ffffff', pattern:'bicolor', c2:'#2b2b2b', eyes:['#f2a93b', '#f2a93b'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Popin/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[133, 80], hombro:[149, 125], cadera:[121, 121], hombroLejos:[222, 112], caderaLejos:[37, 107], cuello:[177, 46], cola:[36, 48] },
    cabeza: { cuello:[66, 146], centro:[116, 91], orejaAtras:[62, 77], orejaAdelante:[170, 86], ojoCerca:[124, 88], ojoLejos:[124, 88], boca:[129, 129] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[77, 39], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca08' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[111, 169], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Popin/',
    miaus: ['Miau1.wav', 'Miau2.wav', 'Miau3.wav', 'Miau4.wav'],
    ronroneo: 'RunRun.wav',
    enojo: 'Angry.wav',
    easter: 'EasterEgg.wav',
  },
});

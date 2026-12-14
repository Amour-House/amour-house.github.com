'use strict';
/* ── Gato: Bebe ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Bebe',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Lo abandonaron y lo atropellaron en la calle, con varias fracturas. Gracias al veterinario y a las donaciones se recuperó muy bien.',
    edad: '3 años',
    region: 'Santiago',
    salud: ['Vacunado', 'Con microchip', 'Esterilizado'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Juguetón',   // un rasgo (por ahora no se muestra en la ficha)
    foto: 'Portraits/BebePortrait.jpg',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.3, hunger:1.1, social:1.3, sleepy:1.1, vocal:1, playful:1.4 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#ffffff', pattern:'bicolor', c2:'#8a5a3c', eyes:['#7fc4ea', '#7fc4ea'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Bebe/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[133, 80], hombro:[149, 125], cadera:[121, 121], hombroLejos:[222, 112], caderaLejos:[37, 107], cuello:[177, 46], cola:[36, 48] },
    cabeza: { cuello:[66, 146], centro:[116, 91], orejaAtras:[62, 77], orejaAdelante:[170, 86], ojoCerca:[123, 88], ojoLejos:[123, 88], boca:[128, 129] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[77, 38], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca06' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[111, 169], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Bebe/',
    miaus: ['Miau1.wav', 'Miau2.wav'],
    ronroneo: 'RunRun.wav',
    enojo: 'Angry.wav',
    easter: 'EasterEgg.wav',
  },
});

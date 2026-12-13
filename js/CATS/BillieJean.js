'use strict';
/* ── Gato: Billie Jean ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Billie Jean',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Valiente: se rescató solito, llegando por su cuenta a la Fundación Rescate Felino. Hoy busca un hogar definitivo que lo cuide con amor.',
    edad: '1 año',
    region: 'Santiago',
    salud: ['Vacunado', 'Con microchip', 'Esterilizado'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Valiente',   // un rasgo (por ahora no se muestra en la ficha)
    hogar: 'Depto con malla. Puede vivir con niños, con otros gatos o como hijo único.',   // opcional: aparece junto a la edad
    foto: 'Portraits/BillieJeanPortrait.png',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.2, hunger:1, social:1.1, sleepy:1, vocal:1.8, playful:1.3 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#ffffff', pattern:'bicolor', c2:'#1c1c1c', eyes:['#8fd16a', '#8fd16a'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Billie Jean/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[132, 78], hombro:[149, 124], cadera:[121, 120], hombroLejos:[222, 111], caderaLejos:[37, 106], cuello:[188, 46], cola:[35, 50] },
    cabeza: { cuello:[57, 148], centro:[97, 89], orejaAtras:[48, 75], orejaAdelante:[149, 86], ojoCerca:[103, 88], ojoLejos:[103, 88], boca:[108, 127] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[77, 38], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca02' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[93, 162], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/BillieJean/',
    miaus: ['Miau1.wav', 'miau2.wav', 'miau3.wav'],
    ronroneo: 'runrun.wav',
    enojo: 'angry.wav',
    easter: 'EasterEgg.wav',
  },
});

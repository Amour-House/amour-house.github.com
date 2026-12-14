'use strict';
/* ── Gato: Panqueque ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Panqueque',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Hermoso gatito naranja rescatado de una toma en Cerrillos. Dulce como su nombre y listo para un hogar que lo quiera.',
    edad: '5 años',
    region: 'Concepción',
    salud: ['Vacunado', '!Sin microchip', '!Sin esterilizar'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Dulce',   // un rasgo (por ahora no se muestra en la ficha)
    foto: 'Portraits/PanquequePortrait-web.jpg',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.1, hunger:1.3, social:1.3, sleepy:1.1, vocal:1, playful:1.2 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#f6c26b', pattern:'tabby', c2:'#e39a45', eyes:['#f2b437', '#f2b437'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Panqueque/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[132, 78], hombro:[149, 124], cadera:[121, 120], hombroLejos:[222, 111], caderaLejos:[37, 106], cuello:[188, 46], cola:[35, 50] },
    cabeza: { cuello:[57, 148], centro:[97, 89], orejaAtras:[42, 76], orejaAdelante:[149, 86], ojoCerca:[103, 88], ojoLejos:[103, 88], boca:[108, 129] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[77, 39], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca07' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[93, 162], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Panqueque/',
    miaus: ['Miau1.wav', 'Miau2.wav'],
    ronroneo: 'RunRun.wav',
    enojo: 'Angry.wav',
    easter: 'EasterEgg.wav',
  },
});

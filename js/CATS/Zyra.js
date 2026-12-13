'use strict';
/* ── Gato: Zyra ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Zyra',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Rescatada de una colonia de más de 30 gatos sin contacto humano. Tímida, pero sociable y juguetona con otros gatos.',
    edad: '2 años',
    region: 'Santiago',
    salud: ['Vacunada', 'Esterilizada', 'Desparasitada'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Juguetona',   // un rasgo (por ahora no se muestra en la ficha)
    hogar: 'Familia con experiencia en gatos tímidos.',   // opcional: aparece junto a la edad
    foto: 'Portraits/ZyraPortrait.jpg',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.1, hunger:1, social:1.2, sleepy:1, vocal:1, playful:1.2 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#c9998a', pattern:'tabby', c2:'#5a3a2e', eyes:['#8fd16a', '#8fd16a'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Zyra/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[132, 78], hombro:[149, 124], cadera:[121, 120], hombroLejos:[222, 111], caderaLejos:[37, 106], cuello:[188, 46], cola:[35, 50] },
    cabeza: { cuello:[57, 148], centro:[97, 89], orejaAtras:[48, 75], orejaAdelante:[149, 86], ojoCerca:[103, 88], ojoLejos:[103, 88], boca:[109, 128] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 131], angulo:0 },
    ojo: { centro:[77, 38], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca03' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[93, 162], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Zyra/',
    miaus: ['Miau1.wav', 'Miau2.wav', 'Miau3.wav', 'Miau4.wav'],
    ronroneo: 'RunRun.wav',
    enojo: 'Angry.wav',
    easter: 'Easter Egg.wav',
  },
});

'use strict';
/* ── Gato: Dorito ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Dorito',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Rescatado de un estacionamiento, perdió su ojo derecho pero se recuperó por completo. Mamón, regalón y muy compañero.',
    edad: '3 años',
    region: 'Valparaíso',
    salud: ['Vacunado', 'Con microchip', 'Desparasitado', '!Leucemia felina +'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Regalón',   // un rasgo (por ahora no se muestra en la ficha)
    hogar: 'Depto con malla, apto para niños. Hijo único o con otros gatos positivos a leucemia felina.',   // opcional: aparece junto a la edad
    foto: 'Portraits/DoritoPortrait.png',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.3, hunger:1.1, social:1.3, sleepy:0.9, vocal:1, playful:1.4 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#ffffff', pattern:'bicolor', c2:'#f0913c', eyes:['#e8a33c', '#e8a33c'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Dorito/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[133, 80], hombro:[149, 125], cadera:[121, 121], hombroLejos:[222, 112], caderaLejos:[37, 107], cuello:[177, 46], cola:[38, 44] },
    cabeza: { cuello:[66, 146], centro:[116, 91], orejaAtras:[62, 77], orejaAdelante:[170, 86], ojoCerca:[127, 88], ojoLejos:[127, 88], boca:[129, 127] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[74, 38], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca02' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[112, 164], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Dorito/',
    miaus: ['miau1.wav', 'miau2.wav', 'miau3.wav'],
    ronroneo: 'runrun.wav',
    enojo: 'Angry.wav',
    easter: 'EasterEgg.wav',
  },
});

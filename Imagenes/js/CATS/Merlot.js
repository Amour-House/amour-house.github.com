'use strict';
/* ── Gato: Merlot ──
   Todo lo de este gato está aquí. Lo lee el catio (index.html) a través de js/CATS/lista-gatos.js.
   Se puede cambiar a mano o crear gatos nuevos con editor-gatos.html. */
registrarGato({
  nombre: 'Merlot',

  // Ficha de "Conocer"
  ficha: {
    desc: 'Rescatada junto a sus bebés del entretecho de un colegio. Tímida y suave, pero muy regalona cuando se siente segura.',
    edad: '4 años',
    region: 'Valdivia',
    salud: ['Vacunada', 'Esterilizada', 'Desparasitada'],   // las que empiezan con "!" salen en rosado pastel (pendiente)
    personalidad: 'Tranquila',   // un rasgo (por ahora no se muestra en la ficha)
    foto: 'Portraits/MerlotPortrait.png',
  },

  // Cómo se comporta en el catio (1 = normal; más alto = más)
  // energy: energía · hunger: hambre · social: sociable · sleepy: dormilón · vocal: maúlla · playful: juguetón
  comportamiento: { energy:1.2, hunger:1.1, social:1.3, sleepy:1, vocal:1, playful:1.3 },

  // Colores y forma de respaldo: solo se usan si no cargan las imágenes
  respaldo: { base:'#1c1c1c', pattern:'solid', c2:'#1c1c1c', eyes:['#cfe36a', '#cfe36a'], ear:'pointy', size:1, head:1.15, leg:1 },

  // Piezas dibujadas: carpeta de las imágenes y puntos de unión (px de cada imagen)
  piezas: {
    carpeta: 'gatos/Merlot/',
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:[132, 78], hombro:[149, 124], cadera:[121, 120], hombroLejos:[222, 111], caderaLejos:[37, 106], cuello:[188, 46], cola:[35, 50] },
    cabeza: { cuello:[57, 148], centro:[97, 89], orejaAtras:[48, 75], orejaAdelante:[149, 86], ojoCerca:[103, 88], ojoLejos:[103, 88], boca:[109, 129] },
    orejaAtras: { base:[47, 133], angulo:0 },
    orejaAdelante: { base:[52, 138], angulo:0 },
    ojo: { centro:[77, 38], unico:true, cerrado:'ojo-cerrado.png' },
    boca: { estilo:'Boca05' },
    patas: { arriba:[36, 20], pie:[36, 133] },
    cola: { base:[93, 162], rigida:true },
  },

  // Sonidos (null = sin sonidos)
  sonidos: {
    carpeta: 'Sounds/Merlot/',
    miaus: ['Miau1.wav', 'Miau2.wav', 'Miau3.wav'],
    ronroneo: '../Lechuga/runrun.wav',   // Merlot todavía no tiene ronroneo propio: usa el de Lechuga. Si le grabas uno, pon aquí 'RunRun.wav'
    enojo: 'Angry.wav',
    // easter: 'EasterEgg.wav',          // todavía no tiene: cuando lo pongas en la carpeta, quítale las // a esta línea
  },
});

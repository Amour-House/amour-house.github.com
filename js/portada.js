'use strict';
/* ── PORTADA (index.html) ──
   Arma las tarjetas de Adopciones y Final Feliz, y achica la página en pantallas angostas.
   Para cambiar un gato o una historia, edita las listas de abajo. */

// La lista de gatos, los íconos y la tarjeta de cada gato están en js/web-comun.js (los comparte con Adopciones y la ficha).

// Historias de Final Feliz
const HISTORIAS = [
  { nombre:'Leo',    texto:'encontró una familia que le dio una nueva oportunidad.',       insta:'@_.GuilleR',   foto:'Imagenes/PAGINA/Portada/final1.jpg' },
  { nombre:'Toby',   texto:'encontró su hogar y ahora es más feliz que nunca.',             insta:'@neuu.traal',  foto:'Imagenes/PAGINA/Portada/final2.jpg' },
  { nombre:'Titi',   texto:'tuvo la oportunidad de comenzar de nuevo junto a una familia.', insta:'@_.kattaa._',  foto:'Imagenes/PAGINA/Portada/final3.jpg' },
  { nombre:'Olivia', texto:'llegó a su familia buscando un lugar donde sentirse querida.',  insta:'@neuu.traal',  foto:'Imagenes/PAGINA/Portada/final4.jpg' },
];

// Tarjetas de Adopciones (cada una lleva a la ficha del gato)
document.getElementById('grilla').innerHTML = ADOPCIONES.slice(0, 12).map(tarjetaGato).join('');   // en la portada caben 12; el resto está en Adopciones

// Tarjetas de Final Feliz
const X_HISTORIA = [60, 345, 630, 915];
document.getElementById('historias').innerHTML = HISTORIAS.map((h, i) => `
  <div class="historia" style="left:${X_HISTORIA[i]}px">
    <div class="foto"><img src="${h.foto}" alt="${h.nombre}" onerror="sinFoto(this)" data-falta="Foto de ${h.nombre} pronto"></div>
    <p><b>${h.nombre}</b> ${h.texto}</p>
    <span class="adoptado">Adoptad@ por:</span>
    <a class="insta" href="#" data-nada>${ICONO_INSTA}${h.insta}${FLECHITA}</a>
  </div>`).join('');


enlacesMuertos();
achicarLienzo();

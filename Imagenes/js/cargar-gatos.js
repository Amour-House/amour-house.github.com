'use strict';
/* ---------- CARGAR LOS GATOS (js/CATS) ----------
   Cada gato vive en su propio archivo: js/CATS/Nombre.js.
   js/CATS/lista-gatos.js dice cuáles se cargan y en qué orden.
   Aquí se cargan esos archivos, uno por uno y antes que el resto del juego;
   cada uno llama a registrarGato({...}) con todos sus datos. */
const GATOS_REGISTRADOS = [];
function registrarGato(g){
  if(!g || !g.nombre) return console.warn('Un gato de js/CATS no tiene nombre', g);
  if(GATOS_REGISTRADOS.some(o => o.nombre === g.nombre)) return console.warn(`El gato "${g.nombre}" está dos veces`);
  GATOS_REGISTRADOS.push(g);
}
// document.write hace que el navegador cargue cada archivo aquí mismo y en orden
// (así los gatos están listos antes de que parta el juego)
// (en el catio los carga js/carga.js, por eso ahí no se usa document.write)
if(!window.CARGA_DINAMICA) for(const archivo of (typeof LISTA_GATOS !== 'undefined' ? LISTA_GATOS : []))
  document.write(`<script src="js/CATS/${encodeURIComponent(archivo)}.js"><\/script>`);

'use strict';
/* ── ACCESIBILIDAD ──
   Botón debajo del volumen con dos opciones:
   · Daltonismo: corrige los colores de toda la página para que se distingan mejor
     (los filtros están en catio.html, en las etiquetas <filter>).
   · Tamaño de letra: agranda o achica los textos (tarjetas, botones, ventanas).
   Lo que elijas queda guardado en este navegador para la próxima vez. */
const ACCESIBILIDAD = {
  letraMin: .8,    // lo más chica que puede quedar la letra (0.8 = 80%)
  letraMax: 1.5,   // lo más grande (1.5 = 150%)
  letraPaso: .1,   // cuánto cambia con cada clic en A− / A+
};
let accDalton = '', accLetra = 1;

function leerAccesibilidad(){
  try {
    accDalton = localStorage.getItem('amourhouse_dalton') || '';
    const l = parseFloat(localStorage.getItem('amourhouse_letra'));
    if(l >= ACCESIBILIDAD.letraMin && l <= ACCESIBILIDAD.letraMax) accLetra = l;
  } catch(e){}
}
function guardarAccesibilidad(){
  try { localStorage.setItem('amourhouse_dalton', accDalton); localStorage.setItem('amourhouse_letra', String(accLetra)); } catch(e){}
}
function aplicarAccesibilidad(){
  const html = document.documentElement;
  html.classList.remove('dalt-protanopia', 'dalt-deuteranopia', 'dalt-tritanopia');
  if(accDalton) html.classList.add('dalt-' + accDalton);
  html.style.setProperty('--letra', accLetra);
  const sel = document.getElementById('accDalton'), val = document.getElementById('accValor');
  if(sel) sel.value = accDalton;
  if(val) val.textContent = Math.round(accLetra*100) + '%';
  const menos = document.getElementById('accMenos'), mas = document.getElementById('accMas');
  if(menos) menos.disabled = accLetra <= ACCESIBILIDAD.letraMin + .001;
  if(mas) mas.disabled = accLetra >= ACCESIBILIDAD.letraMax - .001;
}
function abrirPanelAcces(abrir){
  const p = document.getElementById('panelAcces'), b = document.getElementById('btnAcces'); if(!p) return;
  p.hidden = abrir === undefined ? !p.hidden : !abrir;
  if(b) b.setAttribute('aria-expanded', String(!p.hidden));
  if(!p.hidden && typeof abrirPanelVolumen === 'function') abrirPanelVolumen(false);   // se abre uno a la vez
}
function cambiarLetra(d){
  accLetra = Math.round(Math.min(ACCESIBILIDAD.letraMax, Math.max(ACCESIBILIDAD.letraMin, accLetra + d))*100)/100;
  guardarAccesibilidad(); aplicarAccesibilidad();
}

leerAccesibilidad(); aplicarAccesibilidad();
(document.readyState === 'loading' ? f => document.addEventListener('DOMContentLoaded', f) : f => f())(() => {
  const b = document.getElementById('btnAcces'), p = document.getElementById('panelAcces');
  const sel = document.getElementById('accDalton');
  if(b) b.addEventListener('click', e => { e.stopPropagation(); abrirPanelAcces(); });
  if(sel) sel.addEventListener('change', () => { accDalton = sel.value; guardarAccesibilidad(); aplicarAccesibilidad(); });
  document.getElementById('accMenos')?.addEventListener('click', () => cambiarLetra(-ACCESIBILIDAD.letraPaso));
  document.getElementById('accMas')?.addEventListener('click', () => cambiarLetra(ACCESIBILIDAD.letraPaso));
  // abrir el volumen cierra este panel; tocar fuera también
  document.getElementById('btnMusica')?.addEventListener('click', () => abrirPanelAcces(false));
  document.addEventListener('pointerdown', e => { if(p && !p.hidden && !p.contains(e.target) && e.target !== b && !b.contains(e.target)) abrirPanelAcces(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') abrirPanelAcces(false); });
  aplicarAccesibilidad();
});

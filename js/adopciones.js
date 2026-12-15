'use strict';
/* ── ADOPCIONES (adopciones.html) ──
   Todos los gatos de ADOPCIONES (js/web-comun.js), 16 por página, con filtro por región, género y edad. */
const POR_PAGINA = 16;
let pagina = 1;

document.getElementById('cabeza').outerHTML = encabezado('adopciones');
document.getElementById('piePagina').outerHTML = pie(2103);

// regiones que hay en la lista
const selRegion = document.getElementById('fRegion');
[...new Set(ADOPCIONES.map(g => g.region))].sort().forEach(r => selRegion.add(new Option(r, r)));

const anos = g => parseInt(g.edad, 10) || 0;
function filtrados(){
  const r = selRegion.value, ge = document.getElementById('fGenero').value, ed = document.getElementById('fEdad').value;
  const [min, max] = ed ? ed.split('-').map(Number) : [0, 99];
  return ADOPCIONES.filter(g => (!r || g.region === r) && (!ge || g.genero === ge) && anos(g) >= min && anos(g) <= max);
}

const flecha = izq => `<svg viewBox="0 0 24 24"><path d="${izq ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function pintar(){
  const lista = filtrados(), total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  pagina = Math.min(pagina, total);
  document.getElementById('grilla').innerHTML = lista.slice((pagina - 1)*POR_PAGINA, pagina*POR_PAGINA).map(tarjetaGato).join('');
  document.getElementById('vacio').hidden = lista.length > 0;
  document.getElementById('cuantos').textContent = lista.length === 1 ? '1 gato' : lista.length + ' gatos';
  let h = `<button data-p="${pagina - 1}"${pagina === 1 ? ' disabled' : ''}>${flecha(true)}Anterior</button>`;
  for(let i = 1; i <= total; i++) h += `<button data-p="${i}"${i === pagina ? ' class="actual"' : ''}>${i}</button>`;
  h += `<button data-p="${pagina + 1}"${pagina === total ? ' disabled' : ''}>Siguiente${flecha(false)}</button>`;
  const nav = document.getElementById('paginas'); nav.innerHTML = h;
  nav.querySelectorAll('button').forEach(b => b.onclick = () => { pagina = +b.dataset.p; pintar(); scrollTo({ top:0, behavior:'smooth' }); });
}
['fRegion', 'fGenero', 'fEdad'].forEach(id => document.getElementById(id).onchange = () => { pagina = 1; pintar(); });
document.getElementById('fLimpiar').onclick = () => { ['fRegion', 'fGenero', 'fEdad'].forEach(id => document.getElementById(id).value = ''); pagina = 1; pintar(); };

pintar();
enlacesMuertos();
achicarLienzo();

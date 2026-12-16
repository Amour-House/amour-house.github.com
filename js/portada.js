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


/* ── CARRUSELES de Mitos y Final Feliz ──
   Las tarjetas giran en círculo: flechas, puntitos, deslizar el dedo (celular) y avance solo cada 4 s
   (se pausa con el mouse encima). En el PC se ven 3 mitos / 4 historias; en el celular, una a la vez. */
function carrusel(seccion, selTarjeta, pasoPC){
  const tarjetas = [...seccion.querySelectorAll(selTarjeta)];
  const n = tarjetas.length; if(n < 2) return;
  const flechas = [...seccion.querySelectorAll('.flecha-carrusel')];
  const puntos = seccion.querySelector('.puntos');
  const baseIzq = parseFloat(tarjetas[0].style.left) || 60;

  // carril (sin recorte, lleva las flechas) > pista (recorta lo que sale por los lados) > tarjetas
  const carril = document.createElement('div'); carril.className = 'carril';
  const pista = document.createElement('div'); pista.className = 'pista';
  tarjetas[0].parentNode.insertBefore(carril, tarjetas[0]);
  carril.append(pista, ...flechas);
  // copias para que siempre entre una tarjeta por el lado contrario
  const todas = [...tarjetas, ...tarjetas.map(t => { const c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button').forEach(e => e.tabIndex = -1); return c; })];
  todas.forEach(t => { t.style.left = ''; pista.appendChild(t); });
  if(puntos){ carril.after(puntos); puntos.innerHTML = tarjetas.map((_, i) => `<button type="button" aria-label="Ir a ${i + 1}"></button>`).join(''); }

  let ranura = todas.map((_, i) => i);   // posición de cada tarjeta: 0 = primera visible
  let actual = 0, ocupado = false;
  const movil = () => document.documentElement.classList.contains('movil');
  const paso = () => movil() ? pista.clientWidth : pasoPC;   // en el celular avanza una pantalla completa
  const base = () => movil() ? (pista.clientWidth - tarjetas[0].offsetWidth) / 2 : baseIzq;
  function colocar(animar){
    const p = paso(), b = base();
    todas.forEach((t, i) => { t.style.transition = animar ? 'transform .3s cubic-bezier(.4,0,.2,1)' : 'none'; t.style.transform = `translateX(${b + ranura[i] * p}px)`; });
    puntos?.querySelectorAll('button').forEach((d, i) => d.classList.toggle('activo', i === actual));
  }
  function mover(dir){
    if(ocupado) return; ocupado = true;
    const total = todas.length;
    if(dir < 0){   // la que está al final aparece por la izquierda antes de deslizar
      ranura = ranura.map(r => r === total - 1 ? -1 : r); colocar(false); pista.offsetWidth;
      ranura = ranura.map(r => r + 1);
    } else ranura = ranura.map(r => r - 1);
    actual = (actual + dir + n) % n;
    colocar(true);
    setTimeout(() => { if(dir > 0){ ranura = ranura.map(r => r === -1 ? total - 1 : r); colocar(false); } ocupado = false; }, 320);
  }
  flechas.forEach((f, i) => { f.removeAttribute('data-nada'); f.onclick = e => { e.preventDefault(); mover(i === 0 ? -1 : 1); reiniciar(); }; });
  puntos?.addEventListener('click', e => {
    const i = [...puntos.children].indexOf(e.target.closest('button')); if(i < 0 || i === actual) return;
    const pasos = (i - actual + n) % n, dir = pasos <= n / 2 ? 1 : -1;
    let k = dir > 0 ? pasos : n - pasos;
    (function uno(){ if(k-- <= 0) return; mover(dir); setTimeout(uno, 330); })(); reiniciar();
  });
  // deslizar con el dedo
  let x0 = null;
  pista.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; pausa = true; }, { passive:true });
  pista.addEventListener('touchend', e => { if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; pausa = false; if(Math.abs(dx) > 40){ mover(dx < 0 ? 1 : -1); reiniciar(); } });
  // avance solo
  let pausa = false, reloj;
  const reiniciar = () => { clearInterval(reloj); reloj = setInterval(() => { if(!pausa && !document.hidden) mover(1); }, 4000); };
  carril.addEventListener('mouseenter', () => pausa = true);
  carril.addEventListener('mouseleave', () => pausa = false);
  addEventListener('resize', () => colocar(false));
  new MutationObserver(() => colocar(false)).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
  colocar(false); reiniciar();
}
carrusel(document.getElementById('mitos'), '.mito', 374);
carrusel(document.getElementById('final-feliz'), '.historia', 285);

enlacesMuertos();
achicarLienzo();

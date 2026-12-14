'use strict';
/* ---------- PROBAR UN GATO NUEVO (parte que va dentro del catio) ----------
   Solo se activa cuando el catio se abre dentro de editor-gatos.html (catio.html?probarGato).
   El editor le manda el gato que se está armando y aquí se suelta en el catio para verlo. */
(function(){
  if(!/[?&]probarGato\b/.test(location.search)) return;

  try { volMusica = 0; musica.pause(); } catch(e){}   // sin música (los miaus del gato sí suenan)
  const css = document.createElement('style');
  css.textContent = '.brand{display:none!important}';
  document.head.appendChild(css);

  let prueba = null, soloEste = false;
  const avisar = msg => parent !== window && parent.postMessage(Object.assign({ deProbarGato:true }, msg), '*');

  function quitarPrueba(){
    if(!prueba) return;
    soltarTicket(prueba); releaseRes(prueba);
    if(prueba.spot && prueba.spot.occ === prueba) prueba.spot.occ = null;
    const i = cats.indexOf(prueba); if(i >= 0) cats.splice(i, 1);
    if(selected === prueba) closeCard();
    prueba = null;
  }
  function ponerGato(g){
    const reemplazado = cats.find(c => c.def.name === g.nombre && c !== prueba);
    if(reemplazado){ reemplazado.hidden = true; reemplazado._ocultoPorPrueba = true; }   // si ya existe uno con ese nombre, se esconde
    quitarPrueba();
    PIEZAS_GATOS[g.nombre] = g.piezas;
    if(g.sonidos) SONIDOS_GATOS[g.nombre] = g.sonidos; else delete SONIDOS_GATOS[g.nombre];
    const def = Object.assign({ name:g.nombre }, g.respaldo || {}, g.ficha || {}, { p:Object.assign({}, g.comportamiento || {}) });
    const c = makeCat(def, cats.length + 7);
    c.x = W*.5; c.y = clampY(H*.8);
    cats.push(c);
    const sp = cargarPiezasGato(def.name, () => { partesListas(c); avisar({ tipo:'listo', nombre:def.name }); });
    if(sp) c.sprite = sp;
    prueba = c;
    aplicarSolo();
  }
  function aplicarSolo(){
    for(const c of cats){
      if(c === prueba) continue;
      if(c._ocultoPorPrueba && (!prueba || c.def.name === prueba.def.name)) { c.hidden = true; continue; }
      c.hidden = soloEste && !!prueba;
    }
  }

  window.addEventListener('message', e => {
    const m = e.data; if(!m || !m.aProbarGato) return;
    if(m.tipo === 'gato') ponerGato(m.gato);
    else if(m.tipo === 'solo'){ soloEste = !!m.valor; aplicarSolo(); }
    else if(m.tipo === 'ficha' && prueba){ openCard(prueba); }
    else if(m.tipo === 'datos' && prueba){   // cambió la ficha o el comportamiento (sin rearmar el gato)
      const viejo = prueba.def.name, nuevo = m.nombre;
      if(nuevo !== viejo){
        PIEZAS_GATOS[nuevo] = PIEZAS_GATOS[viejo]; delete PIEZAS_GATOS[viejo];
        if(SONIDOS_GATOS[viejo]){ SONIDOS_GATOS[nuevo] = SONIDOS_GATOS[viejo]; delete SONIDOS_GATOS[viejo]; }
      }
      for(const k of ['desc', 'edad', 'region', 'salud', 'personalidad', 'hogar', 'foto']) delete prueba.def[k];
      Object.assign(prueba.def, m.ficha, { name:nuevo, p:Object.assign({}, m.comportamiento) });
      if(selected === prueba){   // la ficha está abierta: se actualiza sin que vuelva a maullar
        const sm = sonidoMiau, it = interruptible;
        sonidoMiau = () => {}; interruptible = () => false;
        try { openCard(prueba); } finally { sonidoMiau = sm; interruptible = it; }
      }
    }
    else if(m.tipo === 'sonidos' && prueba){
      if(m.sonidos) SONIDOS_GATOS[prueba.def.name] = m.sonidos; else delete SONIDOS_GATOS[prueba.def.name];
    }
    else if(m.tipo === 'accion' && prueba && !prueba.spot){
      const A = {
        caminar: () => [{type:'move', x:clampX(prueba.x + (R() < .5 ? -1 : 1)*rand(120, 260)*G), y:clampY(prueba.y + rand(-40, 40)*G)}],
        dormir:  () => [{type:'idle', dur:1, pose:'loaf'}, {type:'sleep', dur:8}],
        maullar: () => [{type:'meow', forzar:true}],
        sentarse:() => [{type:'idle', dur:5, pose:'sit'}],
        lavarse: () => [{type:'groom', dur:4}],
      }[m.accion];
      if(A) setTasks(prueba, A());
    }
  });
  avisar({ tipo:'hola' });
})();

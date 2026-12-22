'use strict';
/* ---------- EDITOR DE ESCENARIO (parte que va dentro del juego) ----------
   Solo se activa cuando el juego se abre dentro de editor-escenario.html
   (catio.html?editar). En la página normal no hace nada.
   Permite arrastrar los muebles y platos; el panel de afuera guarda los cambios. */
(function(){
  if(!/[?&]editar\b/.test(location.search)) return;

  const NOMBRES = {
    rascador:'Rascador', repisaIzq:'Repisa alta', repisaDer:'Repisa baja', amarra:'Cama colgante',
    caja:'Caja', poster:'Póster', saco1:'Saco Bravery', saco2:'Saco Biofresh', churu:'Churu', aguaVaso:'Vaso de agua', comida1:'Comida 1', comida2:'Comida 2', agua1:'Agua 1', agua2:'Agua 2',
  };
  let elegido = null, arrastre = null, verGatos = false;
  // cajas de colisión: editCajas = modo de editar cajas (ahí solo se tocan las cajas, no los objetos)
  let editCajas = false, cajaSel = -1;

  // sin sonido, sin botones del juego y sin gatos (se pueden mostrar desde el panel)
  try { volMusica = 0; volGatos = 0; musica.pause(); } catch(e){}
  const css = document.createElement('style');
  css.textContent = '.brand,.toolbar,.volumen,.panel-fondo{display:none!important} #scene{cursor:default;touch-action:none}';
  document.head.appendChild(css);
  function mostrarGatos(v){ verGatos = v; for(const c of cats) c.hidden = !v; }
  mostrarGatos(false);

  // mientras los gatos están ocultos, el juego queda en pausa
  const updateJuego = update;
  update = function(dt){ if(verGatos) updateJuego(dt); else time += dt; };

  // ── rectángulo de cada objeto en pantalla ──
  function rectMueble(grupo){
    const T = transformarMueble(grupo); if(!T) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for(const m of MUEBLES_PC){
      if(m.grupo !== grupo) continue;
      const [x, y, w, h] = m.caja, e = m.escala || 1, [px, py] = m.pivote || [0, 0];
      const X = T.ox + (px + (x - px)*e)*T.s, Y = T.oy + (py + (y - py)*e)*T.s;
      x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X + w*e*T.s); y1 = Math.max(y1, Y + h*e*T.s);
    }
    return { x:x0, y:Math.max(y0, 0), w:x1 - x0, h:y1 - Math.max(y0, 0) };
  }
  function rectObjeto(id){
    if(PIVOTE_MUEBLE[id]) return rectMueble(id);
    if(id === 'caja'){
      const s = cajaEscala(), [, , rw, rh] = CAJA.recorte;
      return { x:box.x - CAJA.base[0]*s, y:box.y - CAJA.base[1]*s, w:rw*s, h:rh*s };
    }
    const b = bowls.find(b => b.id === id); if(!b || b.off) return null;
    const P = PLATO[b.kind], s = platoEscala(b);
    return { x:b.x - P.base[0]*s, y:b.y - P.base[1]*s, w:P.recorte[2]*s, h:P.recorte[3]*s };
  }
  const IDS = Object.keys(NOMBRES);
  // el objeto bajo el dedo: si hay varios, el más chico (así los platos ganan a los muebles)
  function objetoEn(x, y){
    let mejor = null, area = Infinity;
    for(const id of IDS){
      const r = rectObjeto(id); if(!r) continue;
      const m = 6;
      if(x >= r.x - m && x <= r.x + r.w + m && y >= r.y - m && y <= r.y + r.h + m && r.w*r.h < area){ mejor = id; area = r.w*r.h; }
    }
    return mejor;
  }

  // ── cambios ──
  function ajuste(id){
    const m = modoEscenario();
    AJUSTES_ESCENARIO[m] = AJUSTES_ESCENARIO[m] || {};
    return AJUSTES_ESCENARIO[m][id] = AJUSTES_ESCENARIO[m][id] || { x:0, y:0, escala:1 };
  }
  function limpiar(){   // quita los objetos que quedaron sin cambios
    for(const m in AJUSTES_ESCENARIO) if(m !== 'colisiones' && m !== 'tope') for(const id in AJUSTES_ESCENARIO[m]){
      const a = AJUSTES_ESCENARIO[m][id];
      a.x = Math.round(a.x || 0); a.y = Math.round(a.y || 0); a.escala = Math.round((a.escala || 1)*100)/100;
      if(!a.x && !a.y && a.escala === 1) delete AJUSTES_ESCENARIO[m][id];
    }
  }
  const avisar = msg => parent !== window && parent.postMessage(Object.assign({ deEditorEscenario:true }, msg), '*');
  function cambiado(){ layout(); avisar({ tipo:'ajustes', ajustes:AJUSTES_ESCENARIO }); }
  function elegir(id){ elegido = id; avisar({ tipo:'elegido', id, modo:modoEscenario(), ajuste:id ? ajuste(id) : null }); }

  // ── cajas de colisión: guardadas en píxeles del fondo; aquí se pasan a pantalla y de vuelta ──
  function listaCajas(){
    const m = modoEscenario();
    AJUSTES_ESCENARIO.colisiones = AJUSTES_ESCENARIO.colisiones || {};
    return AJUSTES_ESCENARIO.colisiones[m] = AJUSTES_ESCENARIO.colisiones[m] || [];
  }
  const HANDLE = 16;   // cuadradito de la esquina para cambiar el tamaño
  function cajaEnPantalla(i){ return cajasColision()[i] || null; }
  function cajaBajo(x, y){
    const rs = cajasColision();
    for(let i = rs.length - 1; i >= 0; i--){ const r = rs[i]; if(x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; }
    return -1;
  }
  function enHandle(i, x, y){ const r = cajaEnPantalla(i); return r && x >= r.x + r.w - HANDLE && x <= r.x + r.w + 6 && y >= r.y + r.h - HANDLE && y <= r.y + r.h + 6; }
  function elegirCaja(i){ cajaSel = i; avisar({ tipo:'cajaElegida', i, total:listaCajas().length }); }
  function cajaNueva(){
    const fi = fondoImg(); if(!fi) return;
    const u = unidadEscenario(), w = 160, h = 90;
    const x = Math.round((W/2 - fi.x)/u - w/2), y = Math.round(((walkTop + floorBot)/2 - fi.y)/u - h/2);
    listaCajas().push([x, y, w, h]); cambiado(); elegirCaja(listaCajas().length - 1);
  }
  function cajaBorrar(){
    if(cajaSel < 0) return;
    listaCajas().splice(cajaSel, 1); cambiado(); elegirCaja(-1);
  }

  // ── tope de los gatos: línea que se arrastra hacia arriba o abajo ──
  // se guarda en píxeles del fondo (igual que las cajas), contando desde arriba del dibujo
  const cercaTope = y => Math.abs(y - walkTop) <= 9;
  function ponerTope(y){
    const fi = fondoImg(); if(!fi) return;
    AJUSTES_ESCENARIO.tope = AJUSTES_ESCENARIO.tope || {};
    AJUSTES_ESCENARIO.tope[modoEscenario()] = Math.round((clamp(y, 10, floorBot - 40) - fi.y)/unidadEscenario());
    cambiado();
  }

  // ── arrastrar ──
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*W/r.width, (e.clientY - r.top)*H/r.height]; };
  window.addEventListener('pointerdown', e => {
    if(e.target !== cv) return;
    e.stopPropagation(); e.preventDefault();
    { const [, y] = pos(e);   // la línea del tope tiene prioridad
      if(!editCajas && cercaTope(y)){ elegir(null); arrastre = { tope:true, p:e.pointerId }; cv.setPointerCapture(e.pointerId); return; } }
    if(editCajas){
      const [x, y] = pos(e);
      let i = cajaSel >= 0 && enHandle(cajaSel, x, y) ? cajaSel : cajaBajo(x, y);
      elegirCaja(i);
      if(i >= 0){
        const c = listaCajas()[i];
        arrastre = { caja:i, tamano:enHandle(i, x, y), x, y, c0:c.slice(), u:unidadEscenario(), p:e.pointerId };
        cv.setPointerCapture(e.pointerId);
      }
      return;
    }
    const [x, y] = pos(e), id = objetoEn(x, y);
    elegir(id);
    if(id){ const a = ajuste(id); arrastre = { id, x, y, ax:a.x, ay:a.y, u:unidadEscenario(), p:e.pointerId }; cv.setPointerCapture(e.pointerId); }
  }, true);
  window.addEventListener('pointermove', e => {
    if(e.target !== cv && !arrastre) return;
    e.stopPropagation();
    const [x, y] = pos(e);
    if(arrastre && arrastre.tope){ cv.style.cursor = 'ns-resize'; ponerTope(y); return; }
    if(!arrastre && !editCajas && cercaTope(y)){ cv.style.cursor = 'ns-resize'; return; }
    if(editCajas){
      if(!arrastre || arrastre.caja === undefined){ cv.style.cursor = cajaSel >= 0 && enHandle(cajaSel, x, y) ? 'nwse-resize' : cajaBajo(x, y) >= 0 ? 'grab' : 'default'; return; }
      const c = listaCajas()[arrastre.caja]; if(!c) return;
      const dx = (x - arrastre.x)/arrastre.u, dy = (y - arrastre.y)/arrastre.u, [x0, y0, w0, h0] = arrastre.c0;
      if(arrastre.tamano){ c[2] = Math.max(20, Math.round(w0 + dx)); c[3] = Math.max(20, Math.round(h0 + dy)); }
      else { c[0] = Math.round(x0 + dx); c[1] = Math.round(y0 + dy); }
      cv.style.cursor = arrastre.tamano ? 'nwse-resize' : 'grabbing';
      cambiado();
      return;
    }
    if(!arrastre){ cv.style.cursor = objetoEn(x, y) ? 'grab' : 'default'; return; }
    cv.style.cursor = 'grabbing';
    const a = ajuste(arrastre.id);
    a.x = Math.round(arrastre.ax + (x - arrastre.x)/arrastre.u);
    a.y = Math.round(arrastre.ay + (y - arrastre.y)/arrastre.u);
    cambiado();
  }, true);
  const soltar = e => {
    if(!arrastre) return;
    e.stopPropagation();
    if(arrastre.tope){ arrastre = null; cambiado(); return; }
    if(arrastre.caja !== undefined){ arrastre = null; cambiado(); elegirCaja(cajaSel); return; }
    arrastre = null; limpiar(); cambiado(); elegir(elegido);
  };
  window.addEventListener('pointerup', soltar, true);
  window.addEventListener('pointercancel', soltar, true);
  // rueda del mouse sobre el objeto elegido: más grande o más chico
  window.addEventListener('wheel', e => {
    if(!elegido || editCajas) return;
    e.preventDefault();
    const a = ajuste(elegido);
    a.escala = clamp((a.escala || 1)*(e.deltaY < 0 ? 1.03 : 1/1.03), .3, 3);
    limpiar(); cambiado(); elegir(elegido);
  }, { passive:false });
  window.addEventListener('keydown', e => {
    if(editCajas){
      if(cajaSel < 0) return;
      if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); cajaBorrar(); return; }
      const paso = e.shiftKey ? 10 : 1, c = listaCajas()[cajaSel];
      const d = { ArrowLeft:[-paso, 0], ArrowRight:[paso, 0], ArrowUp:[0, -paso], ArrowDown:[0, paso] }[e.key];
      if(!d || !c) return;
      e.preventDefault(); c[0] += d[0]; c[1] += d[1]; cambiado();
      return;
    }
    if(!elegido) return;
    const paso = e.shiftKey ? 10 : 1, a = ajuste(elegido);
    const d = { ArrowLeft:[-paso, 0], ArrowRight:[paso, 0], ArrowUp:[0, -paso], ArrowDown:[0, paso] }[e.key];
    if(!d) return;
    e.preventDefault(); a.x += d[0]; a.y += d[1]; limpiar(); cambiado(); elegir(elegido);
  });

  // ── órdenes del panel de afuera ──
  window.addEventListener('message', e => {
    const m = e.data; if(!m || !m.aEditorEscenario) return;
    if(m.tipo === 'hola') avisar({ tipo:'listo', modo:modoEscenario(), nombres:NOMBRES, ajustes:AJUSTES_ESCENARIO });
    else if(m.tipo === 'ajustes'){ AJUSTES_ESCENARIO = JSON.parse(JSON.stringify(m.ajustes || {})); layout(); if(elegido) elegir(elegido); }
    else if(m.tipo === 'elegir'){ if(editCajas) return; elegir(m.id); }
    else if(m.tipo === 'editarCajas'){ editCajas = !!m.si; arrastre = null; elegirCaja(-1); if(editCajas) elegir(null); }
    else if(m.tipo === 'cajaNueva') cajaNueva();
    else if(m.tipo === 'cajaBorrar') cajaBorrar();
    else if(m.tipo === 'gatos') mostrarGatos(!!m.ver);
    else if(m.tipo === 'topeReiniciar'){ if(AJUSTES_ESCENARIO.tope) delete AJUSTES_ESCENARIO.tope[modoEscenario()]; cambiado(); }
    else if(m.tipo === 'mover' && elegido){ const a = ajuste(elegido); a.x += m.dx || 0; a.y += m.dy || 0; limpiar(); cambiado(); elegir(elegido); }
    else if(m.tipo === 'escala' && elegido){ ajuste(elegido).escala = m.valor; limpiar(); cambiado(); elegir(elegido); }
    else if(m.tipo === 'reiniciar' && elegido){ delete (AJUSTES_ESCENARIO[modoEscenario()] || {})[elegido]; cambiado(); elegir(elegido); }
  });

  // ── marcas encima del dibujo ──
  const renderJuego = render;
  render = function(){
    renderJuego();
    const g = ctx; g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.font = '600 13px "Host Grotesk", sans-serif'; g.textBaseline = 'bottom'; g.textAlign = 'left';
    for(const id of IDS){
      const r = rectObjeto(id); if(!r) continue;
      const sel = id === elegido;
      g.lineWidth = sel ? 3 : 1.5; g.setLineDash(sel ? [] : [6, 5]);
      g.strokeStyle = sel ? '#d2553f' : 'rgba(43,33,30,.55)';
      g.strokeRect(r.x, r.y, r.w, r.h);
      if(sel){
        const t = NOMBRES[id], tw = g.measureText(t).width + 12, ty = Math.max(r.y, 22);
        g.setLineDash([]); g.fillStyle = '#d2553f'; g.fillRect(r.x, ty - 20, tw, 20);
        g.fillStyle = '#fff'; g.fillText(t, r.x + 6, ty - 3);
      }
    }
    // cajas de colisión: rojas; más marcadas mientras se editan
    cajasColision().forEach((r, i) => {
      const sel = editCajas && i === cajaSel;
      g.setLineDash(sel ? [] : [7, 5]); g.lineWidth = sel ? 3 : 2;
      g.fillStyle = editCajas ? 'rgba(210,85,63,.32)' : 'rgba(210,85,63,.16)';
      g.strokeStyle = editCajas ? '#d2553f' : 'rgba(210,85,63,.6)';
      g.fillRect(r.x, r.y, r.w, r.h); g.strokeRect(r.x, r.y, r.w, r.h);
      if(sel){
        g.setLineDash([]); g.fillStyle = '#fff'; g.strokeStyle = '#d2553f'; g.lineWidth = 2;
        g.fillRect(r.x + r.w - HANDLE + 2, r.y + r.h - HANDLE + 2, HANDLE - 4, HANDLE - 4);
        g.strokeRect(r.x + r.w - HANDLE + 2, r.y + r.h - HANDLE + 2, HANDLE - 4, HANDLE - 4);
      }
      if(editCajas){ g.setLineDash([]); g.fillStyle = '#d2553f'; g.fillText('Sin paso ' + (i + 1), r.x + 5, r.y + 17); }
    });
    // tope de los gatos: línea verde que se puede arrastrar
    if(!editCajas){
      const y = Math.round(walkTop) + .5, propio = typeof (AJUSTES_ESCENARIO.tope || {})[modoEscenario()] === 'number';
      g.setLineDash([10, 6]); g.lineWidth = 6; g.strokeStyle = 'rgba(83,28,4,.55)';
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      g.lineWidth = 3; g.strokeStyle = '#86ba26'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      g.setLineDash([]);
      const t = 'Tope de los gatos' + (propio ? '' : ' (original)') + ' · arrástralo', tw = g.measureText(t).width + 14;
      g.fillStyle = '#86ba26'; g.strokeStyle = INK; g.lineWidth = 2;
      const lx = Math.max(6, W/2 - tw/2), ly = y - 36;   // etiqueta centrada, encima de la manilla
      g.beginPath(); g.roundRect(lx, ly, tw, 21, 6); g.fill(); g.stroke();
      g.fillStyle = INK; g.fillText(t, lx + 7, ly + 17);
      for(const hx of [W*.5]){ g.beginPath(); g.arc(hx, y, 8, 0, TAU); g.fillStyle = '#86ba26'; g.fill(); g.stroke(); }
    }
    // dónde se paran los gatos en cada mueble (puntito amarillo)
    g.setLineDash([]);
    for(const s of spots){
      if(s.off || s.x === undefined || !['t1','t2','t3','s1','s2','bed','box'].includes(s.id)) continue;
      g.fillStyle = '#86ba26'; g.strokeStyle = INK; g.lineWidth = 2;
      g.beginPath(); g.arc(s.x, s.y - s.z, 5, 0, TAU); g.fill(); g.stroke();
    }
    g.restore();
  };

  avisar({ tipo:'listo', modo:modoEscenario(), nombres:NOMBRES, ajustes:AJUSTES_ESCENARIO });
  window.addEventListener('resize', () => avisar({ tipo:'modo', modo:modoEscenario() }));
})();

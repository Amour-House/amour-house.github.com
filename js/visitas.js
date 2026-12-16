'use strict';
/* ---------- AGENDAR UNA VISITA (simulado) ----------
   En la ficha de un gato, el botón del calendario (al lado de la X) abre esta ventana:
   eliges un día, una hora y tu correo, y al confirmar aparece "¡Visita agendada! Revisa tu correo".
   No se envía nada de verdad: es solo para mostrar cómo funcionaría. */
(function(){
  const HORAS = ['10:00', '12:00', '15:00', '17:00'];      // horarios de visita que se pueden elegir
  const DIAS_ADELANTE = 60;                                // se puede agendar hasta 60 días desde hoy
  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  const $ = id => document.getElementById(id);
  const fondo = $('visita'), ok = $('visitaOk');
  if(!fondo || !$('btnVisita')) return;

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const limite = new Date(hoy); limite.setDate(limite.getDate() + DIAS_ADELANTE);
  let mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1), dia = null, hora = null, gato = '';

  const correoOk = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.trim());
  function revisar(){
    $('visitaConfirmar').disabled = !(dia && hora && correoOk($('visitaCorreo').value));
  }

  function pintarCalendario(){
    $('calMes').textContent = MESES[mes.getMonth()] + ' ' + mes.getFullYear();
    $('calAntes').disabled = mes <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    $('calDespues').disabled = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) > limite;
    const primero = (new Date(mes.getFullYear(), mes.getMonth(), 1).getDay() + 6) % 7;   // lunes = 0
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    let html = '<span></span>'.repeat(primero);
    for(let d = 1; d <= total; d++){
      const f = new Date(mes.getFullYear(), mes.getMonth(), d);
      const cerrado = f < hoy || f > limite;          // días pasados o muy lejanos no se pueden elegir
      const cls = [f.getTime() === hoy.getTime() ? 'hoy' : '', dia && f.getTime() === dia.getTime() ? 'elegido' : ''].join(' ').trim();
      html += `<button type="button" data-d="${d}"${cls ? ` class="${cls}"` : ''}${cerrado ? ' disabled' : ''}>${d}</button>`;
    }
    $('calDias').innerHTML = html;
  }
  $('calDias').addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if(!b || b.disabled) return;
    dia = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.d);
    pintarCalendario(); revisar();
  });
  $('calAntes').onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); pintarCalendario(); };
  $('calDespues').onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); pintarCalendario(); };

  $('visitaHoras').innerHTML = HORAS.map(h => `<button type="button" data-h="${h}">${h}</button>`).join('');
  $('visitaHoras').addEventListener('click', e => {
    const b = e.target.closest('button[data-h]'); if(!b) return;
    hora = b.dataset.h;
    $('visitaHoras').querySelectorAll('button').forEach(x => x.classList.toggle('elegido', x === b));
    revisar();
  });
  $('visitaCorreo').addEventListener('input', () => { $('visitaAviso').textContent = ''; revisar(); });
  $('visitaCorreo').addEventListener('blur', () => {
    const c = $('visitaCorreo').value;
    $('visitaAviso').textContent = c && !correoOk(c) ? 'Revisa tu correo, parece que falta algo.' : '';
  });

  function abrir(){
    gato = (typeof selected !== 'undefined' && selected) ? selected.def.name : 'este gato';
    $('vGato').textContent = gato;
    dia = null; hora = null; mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    $('visitaHoras').querySelectorAll('button').forEach(x => x.classList.remove('elegido'));
    // si tienes sesión iniciada en la página web, tu correo aparece escrito
    if(!$('visitaCorreo').value){ try { $('visitaCorreo').value = JSON.parse(localStorage.getItem('amour_sesion')) || ''; } catch(e){} }
    $('visitaAviso').textContent = '';
    pintarCalendario(); revisar();
    fondo.hidden = false;
  }
  const cerrar = () => { fondo.hidden = true; };
  $('btnVisita').addEventListener('click', e => { e.stopPropagation(); abrir(); });
  $('visitaClose').onclick = cerrar;
  fondo.addEventListener('click', e => { if(e.target === fondo) cerrar(); });

  $('visitaConfirmar').onclick = () => {
    const correo = $('visitaCorreo').value.trim();
    const fecha = `${['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][dia.getDay()]} ${dia.getDate()} de ${MESES[dia.getMonth()]}`;
    $('visitaDetalle').textContent = `Visita a ${gato} el ${fecha} a las ${hora}. Te enviamos los detalles a ${correo}.`;
    fondo.hidden = true;
    ok.hidden = false;
    $('visitaOkCerrar').focus();
  };
  const cerrarOk = () => { ok.hidden = true; };
  $('visitaOkCerrar').onclick = cerrarOk;
  ok.addEventListener('click', e => { if(e.target === ok) cerrarOk(); });
  // Esc cierra primero el aviso o el calendario (y no la ficha del gato que está detrás)
  window.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    if(!ok.hidden){ cerrarOk(); e.stopImmediatePropagation(); }
    else if(!fondo.hidden){ cerrar(); e.stopImmediatePropagation(); }
  }, true);
})();

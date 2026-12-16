'use strict';
/* ── FORMULARIO DE ADOPCIÓN (formulario.html?gato=Nombre) ──
   4 pasos: Datos personales → Sobre tu hogar → Experiencia y compromiso → Seguimiento postadopción,
   y al final la pantalla "¡Solicitud enviada!".
   Para cambiar una pregunta, edita la lista PASOS. Tipos: 'texto', 'correo', 'telefono', 'numero', 'opciones'.
   OJO: por ahora las respuestas NO se envían a ningún lado (la página no tiene servidor).
   Quedan en RESPUESTAS_ADOPCION y en la consola del navegador; para recibirlas de verdad hay que
   conectarla a un servicio de formularios (por ejemplo Google Forms o Formspree). */

const REGIONES = ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Región Metropolitana',
  "O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes'];
const SI_NO = ['Sí', 'No'];

/* En las preguntas, "|" marca dónde se corta la línea (como en el Figma). */
const PASOS = [
  { titulo:'Datos personales', campos:[
    { id:'nombre',  label:'Nombre y Apellido', tipo:'texto',    ph:'Paulo Porncheuer' },
    { id:'numero',  label:'Número',            tipo:'telefono', ph:'+56 9 1111 1111' },
    { id:'correo',  label:'Correo',            tipo:'correo',   ph:'nombre@ejemplo.com' },
    { id:'region',  label:'Región / Comuna',   tipo:'opciones', opciones:REGIONES },
    { id:'red',     label:'Red social',        tipo:'texto',    ph:'@AmorGatuno', icono:'insta', opcional:true, ayuda:'Opcional: así la fundación puede conocerte un poco.', ayudaDer:true },
    { id:'edad',    label:'Edad',              tipo:'numero',   ph:'22', min:18, max:110, corto:true, ayuda:'Debes ser mayor de edad.' },
  ]},
  { titulo:'Sobre tu hogar', campos:[
    { id:'vivienda',   label:'¿Vives en casa o departamento?',      tipo:'opciones', opciones:['Casa', 'Departamento'] },
    { id:'propiedad',  label:'¿La vivienda es propia o arrendada?', tipo:'opciones', opciones:['Propia', 'Arrendada'] },
    { id:'personas',   label:'¿Vives con otras personas?',          tipo:'opciones', opciones:SI_NO },
    { id:'ninos',      label:'¿Hay niños en el hogar?',             tipo:'opciones', opciones:SI_NO },
    { id:'animales',   label:'¿Tienes otros animales? ¿Cuáles?',    tipo:'texto', ph:'Ej: un perro y un gato' },
    { id:'exterior',   label:'¿El gato tendrá acceso al exterior o vivirá dentro del hogar?', tipo:'opciones',
      opciones:['Vivirá dentro del hogar', 'Tendrá acceso al exterior'] },
  ]},
  { titulo:'Experiencia y compromiso', campos:[
    { id:'antes',      label:'¿Has tenido gatos anteriormente?', tipo:'opciones', opciones:SI_NO },
    { id:'porque',     label:'¿Por qué te gustaría adoptar un|gato adulto o senior?', tipo:'texto', ph:'Cuéntanos un poco' },
    { id:'solo',       label:'¿Cuánto tiempo pasará el gato|solo en casa?', tipo:'opciones',
      opciones:['Menos de 4 horas al día', 'Entre 4 y 8 horas al día', 'Más de 8 horas al día'] },
    { id:'veterinario',label:'¿Estás dispuest@ a cubrir sus|necesidades veterinarias toda su vida?', tipo:'opciones', opciones:SI_NO },
    { id:'adaptacion', label:'¿Qué harías si el gato necesita un|período de adaptación?', tipo:'texto', ph:'Ej: darle su espacio y tiempo' },
  ]},
  { titulo:'Seguimiento postadopción', info:true },
];

const RESPUESTAS_ADOPCION = {};
const pedido = new URLSearchParams(location.search).get('gato') || ADOPCIONES[0].nombre;
const gato = ADOPCIONES.find(x => x.nombre.toLowerCase() === pedido.toLowerCase()) || ADOPCIONES[0];
let paso = 0, aceptoTerminos = false;

document.getElementById('cabeza').outerHTML = encabezado('adopciones');
document.getElementById('piePagina').outerHTML = pie(870);
document.title = 'Adoptar a ' + gato.nombre + ' · Amour';
document.getElementById('formBajada').textContent = `Completa este formulario y da el primer paso para cambiar la vida de ${gato.nombre}. ¡Una nueva historia juntos está por comenzar!`;

const FLE = d => `<svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const DER = FLE('M9 5l7 7-7 7'), IZQ = FLE('M15 5l-7 7 7 7'), CHECK = FLE('M5 12.5l4 4 10-10');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function htmlCampo(c){
  const v = RESPUESTAS_ADOPCION[c.id] ?? '';
  let control;
  if(c.tipo === 'opciones'){
    control = `<select id="c_${c.id}"><option value="">Elige una opción</option>${c.opciones.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  } else {
    const tipo = { correo:'email', telefono:'tel', numero:'number' }[c.tipo] || 'text';
    control = `<input id="c_${c.id}" type="${tipo}" value="${esc(v)}" placeholder="${esc(c.ph || '')}"${c.min ? ` min="${c.min}"` : ''}${c.max ? ` max="${c.max}"` : ''}>`;
    // red social: la flechita abre un menú para elegir entre Instagram y Facebook (igual que en el registro)
    if(c.icono === 'insta'){
      const fb = RESPUESTAS_ADOPCION.redTipo === 'facebook';
      if(fb) control = control.replace('placeholder="@AmorGatuno"', 'placeholder="AmorGatuno"');
      control = `<span class="con-icono red-social">${control}<img class="ico-insta" id="redIco" src="Imagenes/PAGINA/Web/ico-${fb ? 'facebook' : 'insta'}.png" alt="${fb ? 'Facebook' : 'Instagram'}">
        <button type="button" class="red-flecha" id="redFlecha" aria-label="Cambiar red social" aria-expanded="false"><img src="Imagenes/PAGINA/Web/ico-flecha-abajo.png" alt=""></button>
        <div class="red-menu" id="redMenu">
          <button type="button" data-red="instagram"${fb ? '' : ' class="sel"'}><img src="Imagenes/PAGINA/Web/ico-insta.png" alt="">Instagram</button>
          <button type="button" data-red="facebook"${fb ? ' class="sel"' : ''}><img src="Imagenes/PAGINA/Web/ico-facebook.png" alt="">Facebook</button>
        </div></span>`;
    }
  }
  if(c.tipo === 'opciones') control = `<span class="con-icono">${control}<img class="ico-abajo grande" src="Imagenes/PAGINA/Web/ico-flecha-abajo.png" alt=""></span>`;
  // el "?" muestra la ayuda al pasar el mouse o al tocarlo (en celular)
  const ayuda = c.ayuda ? `<span class="ayuda-btn${c.ayudaDer ? ' der' : ''}" tabindex="0" role="button" aria-label="${esc(c.ayuda)}"><img src="Imagenes/PAGINA/Web/ico-ayuda.png" alt=""><span class="ayuda-globo">${esc(c.ayuda)}</span></span>` : '';
  return `<div class="campo${c.corto ? ' corto' : ''}" data-id="${c.id}">
    <label class="etq-campo${c.label.includes('|') ? ' cortes' : ''}" for="c_${c.id}">${esc(c.label).replace(/\|/g, '<br>')}${ayuda}</label>${control}</div>`;
}

function pasosHtml(){
  let h = '';
  PASOS.forEach((_, i) => {
    if(i) h += `<b class="${i <= paso ? 'hecho' : ''}"></b>`;
    h += `<i class="${i < paso ? 'hecho' : i === paso ? 'actual' : ''}">${i < paso ? CHECK.replace('<svg', '<svg width="18" height="18"') : i + 1}</i>`;
  });
  return `<div class="pasos">${h}</div>`;
}

document.addEventListener('click', () => { const m = document.getElementById('redMenu'); if(m){ m.classList.remove('abierto'); const f = document.getElementById('redFlecha'); if(f) f.setAttribute('aria-expanded', false); } });

function pintar(){
  const panel = document.getElementById('formPanel');
  if(paso >= PASOS.length){   // terminado
    panel.innerHTML = `<div class="form-listo">
      <h2>¡Solicitud enviada!</h2>
      <p>Gracias por darle una oportunidad a ${esc(gato.nombre)}, que busca un hogar. La fundación o rescatista responsable revisará tu solicitud y se comunicará contigo vía correo o redes sociales.</p>
      <a class="boton-verde" href="index.html">Ir al inicio ${DER}</a></div>`;
    return;
  }
  const P = PASOS[paso], ultimo = paso === PASOS.length - 1;
  panel.innerHTML = `
    <button class="form-atras" id="atras" aria-label="Volver">${IZQ}</button>
    <h2 class="form-seccion">${P.titulo}</h2>
    ${pasosHtml()}
    ${P.info ? `<div class="form-info">
        <h3>¡La adopción continúa después de llegar a casa!</h3>
        <p>En AMOUR queremos asegurarnos de que cada gato tenga una buena adaptación y una vida feliz en su nuevo hogar. Por eso, después de la adopción, se realizará un seguimiento mediante contactos periódicos con la familia adoptante, para conocer cómo se encuentra el gato, cómo ha sido su adaptación y si necesita algún tipo de apoyo. Este seguimiento forma parte del compromiso de adopción y busca velar por el bienestar del gato.</p>
        <label><input type="checkbox" id="terminos"${aceptoTerminos ? ' checked' : ''}> Acepto los términos y condiciones.</label>
      </div>`
      : `<div class="campos">${P.campos.map(htmlCampo).join('')}</div>`}
    <button class="boton-verde form-seguir" id="seguir">${ultimo ? 'Enviar solicitud' : 'Continuar'} <img src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></button>
    <span class="form-aviso" id="aviso"></span>
    <div class="form-foto"><img src="${gato.foto}" alt="${esc(gato.nombre)}" onerror="sinFoto(this)" data-falta="Foto de ${esc(gato.nombre)} pronto"></div>`;

  // en el paso 1 la flecha vuelve a la ficha del gato
  document.getElementById('atras').onclick = () => { if(paso === 0){ irA('gato.html?gato=' + encodeURIComponent(gato.nombre)); return; } guardar(); paso--; pintar(); };
  panel.querySelectorAll('.ayuda-btn').forEach(b => b.onclick = e => { e.preventDefault(); b.classList.toggle('abierta'); });
  const flecha = document.getElementById('redFlecha'), menu = document.getElementById('redMenu');
  if(flecha){
    const abrirMenu = si => { menu.classList.toggle('abierto', si); flecha.setAttribute('aria-expanded', si); };
    flecha.onclick = e => { e.stopPropagation(); abrirMenu(!menu.classList.contains('abierto')); };
    menu.querySelectorAll('[data-red]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const fb = b.dataset.red === 'facebook';
      RESPUESTAS_ADOPCION.redTipo = b.dataset.red;
      menu.querySelectorAll('[data-red]').forEach(x => x.classList.toggle('sel', x === b));
      const ico = document.getElementById('redIco');
      ico.src = `Imagenes/PAGINA/Web/ico-${fb ? 'facebook' : 'insta'}.png`; ico.alt = fb ? 'Facebook' : 'Instagram';
      const campo = document.getElementById('c_red'); campo.placeholder = fb ? 'AmorGatuno' : '@AmorGatuno'; campo.focus();
      abrirMenu(false);
    });
  }
  document.getElementById('seguir').onclick = seguir;
  const t = document.getElementById('terminos');
  if(t){ const s = document.getElementById('seguir'); s.disabled = !t.checked; t.onchange = () => { aceptoTerminos = t.checked; s.disabled = !t.checked; }; }
  panel.querySelectorAll('input, select').forEach(el => el.addEventListener('input', () => el.closest('.campo')?.classList.remove('malo')));
}

function guardar(){
  (PASOS[paso].campos || []).forEach(c => { const el = document.getElementById('c_' + c.id); if(el) RESPUESTAS_ADOPCION[c.id] = el.value.trim(); });
}
function valido(c, v){
  if(!v) return !!c.opcional;
  if(c.tipo === 'correo') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  if(c.tipo === 'telefono') return v.replace(/\D/g, '').length >= 8;
  if(c.tipo === 'numero') return +v >= (c.min || 0) && +v <= (c.max || 999);
  return true;
}
function seguir(){
  guardar();
  const malos = (PASOS[paso].campos || []).filter(c => !valido(c, RESPUESTAS_ADOPCION[c.id]));
  document.querySelectorAll('.campo').forEach(el => el.classList.toggle('malo', malos.some(c => c.id === el.dataset.id)));
  if(malos.length){
    const m = malos[0], v = RESPUESTAS_ADOPCION[m.id];
    document.getElementById('aviso').textContent =
      !v ? 'Completa los campos marcados en rojo.' :
      m.tipo === 'correo' ? 'Revisa el correo, parece que le falta algo.' :
      m.tipo === 'telefono' ? 'Revisa el número de teléfono.' :
      m.id === 'edad' ? 'Para adoptar tienes que ser mayor de edad.' : 'Revisa los campos marcados en rojo.';
    return;
  }
  if(paso === PASOS.length - 1){
    RESPUESTAS_ADOPCION.gato = gato.nombre; RESPUESTAS_ADOPCION.fecha = new Date().toISOString();
    console.log('Solicitud de adopción (todavía no se envía a ningún lado):', RESPUESTAS_ADOPCION);
  }
  paso++; pintar(); scrollTo({ top:0, behavior:'smooth' });
}

// con sesión iniciada: los datos de la cuenta ya vienen escritos, y sale el aviso del diseño
const yo = Cuentas.sesion();
if(yo){
  Object.assign(RESPUESTAS_ADOPCION, { nombre:yo.nombre || '', correo:yo.correo || '', numero:yo.numero || '', red:yo.red || '', redTipo:yo.redTipo || 'instagram' });
  if(yo.region) RESPUESTAS_ADOPCION.region = yo.region === 'Santiago' ? 'Región Metropolitana' : yo.region;
  const m = document.createElement('div');
  m.className = 'form-modal';
  m.innerHTML = `<div><p>Algunos de tus datos ya están registrados. Completa la información adicional para saber más de ti y continuar con tu solicitud de adopción.</p>
    <button class="boton-verde" id="modalOk">Continuar ${DER}</button></div>`;
  document.body.appendChild(m);
  document.getElementById('modalOk').onclick = () => m.remove();
}
pintar();
enlacesMuertos();
achicarLienzo();

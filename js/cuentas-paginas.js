'use strict';
/* ── INICIO DE SESIÓN (login.html) Y REGISTRO (registro.html) ──
   Registro: Paso 1 elegir perfil → Paso 2 crear cuenta (adoptante o fundación/rescatista) → ¡Gracias!
   Las cuentas se guardan con Cuentas (js/web-comun.js): solo en este navegador, sin servidor. */

document.getElementById('cabeza').outerHTML = encabezado('');
const caja = document.getElementById('auth');
const PAGINA = document.body.dataset.pagina;   // 'login' o 'registro'
/* MODO DEMO (temporal, para la presentación): con true se puede registrar sin rellenar ningún campo
   ni marcar "Acepto". Lo que quede vacío se completa solo. Para volver a pedir los datos, cambiar a false. */
const MODO_DEMO = true;
const DER = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GOOGLE = '<svg viewBox="0 0 24 24"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14z" fill="#FBBC05"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.8 9.4 6 12 6z" fill="#EA4335"/></svg>';
const REGIONES = ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Región Metropolitana',
  "O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes'];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const val = id => (document.getElementById(id)?.value || '').trim();
const correoOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const volver = new URLSearchParams(location.search).get('volver') || 'index.html';

const campo = (id, label, tipo = 'text', ph = '', extra = '') =>
  `<label class="campo" data-id="${id}"><span>${label}${extra}</span><input id="${id}" type="${tipo}" placeholder="${esc(ph)}"${tipo === 'password' ? ' autocomplete="new-password"' : ''}></label>`;
const googleYa = (otro) => `
  <div class="o">o</div>
  <span class="google" title="Pronto vas a poder entrar con Google"><img src="Imagenes/PAGINA/Web/ico-google.png" alt=""> Continuar con Google</span>
  <p class="chico">${otro}</p>`;
function marcar(ids, msg){
  document.querySelectorAll('.campo').forEach(el => el.classList.toggle('malo', ids.includes(el.dataset.id)));
  document.getElementById('aviso').textContent = msg || '';
  return !ids.length;
}

/* ── INICIO DE SESIÓN ── */
function pintarLogin(){
  caja.innerHTML = `
    <div class="cabeza-auth"><h1>Bienvenid@ de vuelta a</h1><img src="Imagenes/PAGINA/Web/logo-amour-verde.png" alt="Amour"></div>
    <div class="campos-auth uno">
      ${campo('correo', 'Email', 'email', 'P.bornsg@ejemplo.com')}
      ${campo('clave', 'Contraseña', 'password', 'Tu contraseña')}
    </div>
    <div class="acciones">
      <p class="aviso-auth" id="aviso"></p>
      <button class="boton-verde" id="entrar">Iniciar sesión <img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></button>
      ${googleYa('¿Primera vez? <a href="registro.html">Regístrate</a>')}
    </div>`;
  const entrar = async () => {
    const c = val('correo'), k = val('clave');
    /* Atajo de administración: usuario "admin1" y contraseña "123" abren el editor de escenarios.
       Ojo: esto está escrito en el código de la página, así que no es una protección de verdad. */
    if(c.trim().toLowerCase() === 'admin1' && k === '123'){ location.href = 'editor-escenario.html'; return; }
    if(!marcar([!correoOk(c) && 'correo', !k && 'clave'].filter(Boolean), !c || !k ? 'Completa tu email y contraseña.' : 'Revisa el email.')) return;
    if(!(await Cuentas.comprobar(c, k))) return marcar(['correo', 'clave'], 'El email o la contraseña no coinciden.');
    Cuentas.entrar(c); irA(volver);
  };
  document.getElementById('entrar').onclick = entrar;
  caja.querySelectorAll('input').forEach(i => i.onkeydown = e => { if(e.key === 'Enter') entrar(); });
}

/* ── REGISTRO ── */
let tipoPerfil = 'Rescatista';
function pintarRegistro(paso){
  const cab = `<div class="cabeza-auth"><h1>Regístrate</h1><img src="Imagenes/PAGINA/Web/logo-amour-verde.png" alt="Amour"></div>`;
  // paso 1 y paso 2 (adoptar) van con las medidas exactas del Figma; cada uno tiene sus gatos de los lados
  caja.classList.toggle('paso1', paso === 'elegir');
  caja.classList.toggle('paso2', paso === 'adoptar');
  caja.classList.toggle('fund', paso === 'fundacion');
  const gracias = paso === 'gracias-adoptar' || paso === 'gracias-fundacion';
  caja.classList.toggle('fin', gracias);
  document.body.dataset.paso = paso === 'elegir' ? '1' : gracias ? '3' : paso === 'fundacion' ? 'f' : '2';
  const ya = '¿Ya tienes cuenta? <a href="login.html">Inicia sesión</a>';
  if(paso === 'elegir'){
    caja.innerHTML = `${cab}<p class="paso">Paso 1</p><p class="sub">Elige el perfil que quieras crear</p>
      <div class="elegir"><button id="pAdoptar">Quiero adoptar</button><button id="pFundacion">Soy una fundación</button></div>
      <div class="acciones" style="margin-top:70px"><p class="chico">${ya}</p></div>`;
    document.getElementById('pAdoptar').onclick = () => pintarRegistro('adoptar');
    document.getElementById('pFundacion').onclick = () => pintarRegistro('fundacion');
    return;
  }
  if(paso === 'gracias-adoptar' || paso === 'gracias-fundacion'){
    caja.innerHTML = `${cab}<div class="gracias">
      <h2>${paso === 'gracias-adoptar' ? '¡Gracias por registrarte!' : '¡Gracias por unirte!'}</h2>
      <p>${paso === 'gracias-adoptar' ? 'vas a hacer muy feliz a un gato' : 'Juntos podemos lograr que más gatos adultos y senior encuentren el hogar que merecen.'}</p>
      <div class="acciones"><a class="boton-verde" href="index.html">Ir al inicio <img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></a></div></div>`;
    return;
  }
  const fund = paso === 'fundacion';
  const AYUDA_NOMBRE = 'Aquí va el nombre del rescatista o de la persona de la fundación que va a manejar la cuenta en Amour.';
  caja.innerHTML = `${cab}<p class="paso">Paso 2</p><p class="sub">Crear cuenta</p>
    <div class="campos-auth">
      ${campo('nombre', fund ? 'Nombre y apellido' : 'Nombre y Apellido', 'text', 'Paulo Borncheuer',
        fund ? `<span class="ayuda-btn der" tabindex="0" role="button" aria-label="${AYUDA_NOMBRE}"><img src="Imagenes/PAGINA/Web/ico-ayuda.png" alt=""><span class="ayuda-globo">${AYUDA_NOMBRE}</span></span>` : '')}
      ${fund ? campo('fundacion', 'Nombre de fundación', 'text', 'AmorGatuno') : campo('correo', 'Correo', 'email', 'P.bornsg@ejemplo.com')}
      ${fund ? `<div class="campo" data-id="tipo"><span>Tipo de perfil</span><div class="tipo-perfil">
          <button type="button" data-t="Rescatista">Rescatista</button><button type="button" data-t="Fundación">Fundación</button></div></div>
        <label class="campo" data-id="region"><span>Región / Comuna</span><span class="con-icono"><select id="region">${REGIONES.map(r => `<option${r === 'Región Metropolitana' ? ' selected' : ''}>${r}</option>`).join('')}</select><img class="ico-abajo grande" src="Imagenes/PAGINA/Web/ico-flecha-abajo.png" alt=""></span></label>
        ${campo('correo', 'Correo', 'email', 'P.bornsg@ejemplo.com')}
        ${campo('numero', 'Número', 'tel', '+56 9 111 111 11')}` : ''}
      ${campo('clave', 'Contraseña', 'password', '•••••••••••••')}
      ${campo('clave2', 'Confirmar Contraseña', 'password', '•••••••••••••')}
      ${fund ? `<div class="campo" data-id="red"><label for="red">Red social</label><span class="con-icono red-social">
          <input id="red" placeholder="@AmorGatuno"><img class="ico-insta" id="redIco" src="Imagenes/PAGINA/Web/ico-insta.png" alt="Instagram">
          <button type="button" class="red-flecha" id="redFlecha" aria-label="Cambiar red social" aria-expanded="false"><img src="Imagenes/PAGINA/Web/ico-flecha-abajo.png" alt=""></button>
          <div class="red-menu" id="redMenu">
            <button type="button" data-red="instagram" class="sel"><img src="Imagenes/PAGINA/Web/ico-insta.png" alt="">Instagram</button>
            <button type="button" data-red="facebook"><img src="Imagenes/PAGINA/Web/ico-facebook.png" alt="">Facebook</button>
          </div></span></div>` : ''}
    </div>
    <label class="acepto"><input type="checkbox" id="acepto"> Acepto los términos y condiciones.</label>
    <div class="acciones">
      <p class="aviso-auth" id="aviso"></p>
      <button class="boton-verde" id="registrar"${MODO_DEMO ? '' : ' disabled'}>Registrarte <img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></button>
      ${fund ? `<p class="chico">${ya}</p>` : googleYa(ya)}
      <a class="chico" href="#" id="volverPaso">← Volver al paso 1</a>
    </div>`;
  // red social: la flechita abre un menú para elegir entre Instagram y Facebook
  let redTipo = 'instagram';
  if(fund){
    const flecha = document.getElementById('redFlecha'), menu = document.getElementById('redMenu');
    const abrirMenu = si => { menu.classList.toggle('abierto', si); flecha.setAttribute('aria-expanded', si); };
    flecha.onclick = e => { e.stopPropagation(); abrirMenu(!menu.classList.contains('abierto')); };
    menu.querySelectorAll('[data-red]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      redTipo = b.dataset.red;
      menu.querySelectorAll('[data-red]').forEach(x => x.classList.toggle('sel', x === b));
      const ico = document.getElementById('redIco');
      ico.src = `Imagenes/PAGINA/Web/ico-${redTipo === 'facebook' ? 'facebook' : 'insta'}.png`;
      ico.alt = redTipo === 'facebook' ? 'Facebook' : 'Instagram';
      document.getElementById('red').placeholder = redTipo === 'facebook' ? 'AmorGatuno' : '@AmorGatuno';
      abrirMenu(false);
      document.getElementById('red').focus();
    });
    document.addEventListener('click', () => abrirMenu(false));
  }
  const tipos = caja.querySelectorAll('[data-t]');
  const marcarTipo = () => tipos.forEach(b => b.classList.toggle('sel', b.dataset.t === tipoPerfil));
  tipos.forEach(b => b.onclick = () => { tipoPerfil = b.dataset.t; marcarTipo(); }); marcarTipo();
  const reg = document.getElementById('registrar');
  document.getElementById('acepto').onchange = e => { reg.disabled = !MODO_DEMO && !e.target.checked; };
  document.getElementById('volverPaso').onclick = e => { e.preventDefault(); pintarRegistro('elegir'); };
  reg.onclick = async () => {
    const malos = [];
    if(!val('nombre')) malos.push('nombre');
    if(fund && !val('fundacion')) malos.push('fundacion');
    if(fund && !val('region')) malos.push('region');
    if(!correoOk(val('correo'))) malos.push('correo');
    if(fund && val('numero').replace(/\D/g, '').length < 8) malos.push('numero');
    if(val('clave').length < 6) malos.push('clave');
    if(val('clave2') !== val('clave') || !val('clave2')) malos.push('clave2');
    const msg = malos.includes('clave') ? 'La contraseña debe tener al menos 6 caracteres.' :
      malos.includes('clave2') && malos.length === 1 ? 'Las contraseñas no coinciden.' :
      malos.length ? 'Completa los campos marcados en rojo.' : '';
    if(!MODO_DEMO && !marcar(malos, msg)) return;
    const nombreDemo = val('nombre') || (fund ? 'Rescatista' : 'Invitad@');
    const correoDemo = correoOk(val('correo')) ? val('correo') : `demo${Date.now()}@amour.cl`;
    const datos = { tipo: fund ? 'fundacion' : 'adoptante', nombre: MODO_DEMO ? nombreDemo : val('nombre'), correo: MODO_DEMO ? correoDemo : val('correo') };
    if(fund) Object.assign(datos, { fundacion:val('fundacion') || (MODO_DEMO ? nombreDemo : ''), tipoPerfil, region:val('region').replace('Región Metropolitana', 'Santiago'), numero:val('numero'), red:val('red'), redTipo });
    if(!(await Cuentas.crear(datos, val('clave')))) {
      if(MODO_DEMO){ Cuentas.entrar(datos.correo); ponerSesion(); pintarRegistro(fund ? 'gracias-fundacion' : 'gracias-adoptar'); return; }
      return marcar(['correo'], 'Ya hay una cuenta con ese correo. Inicia sesión.');
    }
    marcar([], '');
    Cuentas.entrar(datos.correo); ponerSesion();
    pintarRegistro(fund ? 'gracias-fundacion' : 'gracias-adoptar');
    scrollTo({ top:0, behavior:'smooth' });
  };
  caja.querySelectorAll('input, select').forEach(el => el.addEventListener('input', () => el.closest('.campo')?.classList.remove('malo')));
}

/* ── YA TIENES SESIÓN ──
   Si entras a Iniciar sesión o Regístrate con la sesión ya iniciada, en vez del formulario
   aparece un saludo con tu cuenta, para ir al inicio o cerrar sesión. */
function pintarYaDentro(yo){
  caja.classList.remove('login', 'paso1', 'paso2', 'fund');
  caja.classList.add('fin');
  document.body.dataset.paso = '3';
  const nombre = (yo.nombre || '').split(' ')[0] || 'de nuevo';
  caja.innerHTML = `<div class="cabeza-auth"><h1>Mi cuenta</h1><img src="Imagenes/PAGINA/Web/logo-amour-verde.png" alt="Amour"></div>
    <div class="gracias">
      <h2>¡Hola, ${nombre}!</h2>
      <p>Ya iniciaste sesión con ${yo.correo}.</p>
      <div class="acciones ya-dentro"><a class="boton-verde" href="index.html">Ir al inicio <img class="flecha" src="Imagenes/PAGINA/Web/ico-flecha.png" alt=""></a>
        <button class="boton-cafe" id="salirYa">Cerrar sesión</button></div></div>`;
  document.getElementById('salirYa').onclick = () => { Cuentas.salir(); location.reload(); };
}

const yaDentro = Cuentas.sesion();
if(yaDentro) pintarYaDentro(yaDentro);
else if(PAGINA === 'login') pintarLogin(); else pintarRegistro('elegir');
// el lienzo crece si el cuadro es más alto (paso 2)
new ResizeObserver(() => {
  const l = document.getElementById('lienzo');
  if(l) l.style.height = Math.max(721, caja.offsetTop + caja.offsetHeight + 45) + 'px';
}).observe(caja);

// el alto de la página sigue al alto del recuadro blanco (hay pasos más largos que otros)
const lienzo = document.getElementById('lienzo');
new ResizeObserver(() => { lienzo.style.height = (117 + caja.offsetHeight + 80) + 'px'; }).observe(caja);
enlacesMuertos();
achicarLienzo();

'use strict';
/* ---------- 4. OBJETOS ---------- */
function outlineFill(g, path, fill, lw){ g.fillStyle = fill; g.fill(path); g.strokeStyle = INK; g.lineWidth = lw || 2.5; g.stroke(path); }

/* ── Platos (Imagenes/BowlFood.png y Imagenes/Agua.png) ──
   Las imágenes están en el lienzo de 1920x1080. El plato de comida vacío es
   opcional: expórtalo como Imagenes/BowlEmpty.png en el MISMO lugar del lienzo
   que el lleno. Cuando exista, los gatos se van comiendo la comida, el plato
   queda vacío y se rellena solo después de PLATO.rellenar segundos. */
const PLATO = {
  tamano:.7,                       // tamaño de los platos (1 = como están dibujados)
  anchoCelular:100,                // ancho de los platos en celular (más grande = platos más grandes)
  porComida:.5,                    // cuánto se come un gato cada vez (1 = el plato entero)
  rellenar:25,                     // segundos que el plato queda vacío antes de rellenarse
  food:  { lleno:'Imagenes/BowlFood.png', vacio:'Imagenes/BowlEmpty.png',
           recorte:[1217, 796, 142, 95], base:[71, 90], anchoDibujo:132, enFondo:[1288, 886],
           enFondo2:[1135, 872] },   // dónde va el segundo plato de comida en PC
  water: { lleno:'Imagenes/Agua.png',
           recorte:[450, 806, 142, 62],  base:[70, 57], anchoDibujo:129, enFondo:[520, 863],
           enFondo2:[690, 878] },    // dónde va el segundo plato de agua en PC
};
const PLATO_IMG = {}, platoListo = {};
for(const tipo of ['food','water']) for(const est of ['lleno','vacio']){
  const archivo = PLATO[tipo][est]; if(!archivo) continue;
  const im = new Image(), key = tipo + '-' + est;
  im.onload = () => { platoListo[key] = true; };
  im.src = archivo; PLATO_IMG[key] = im;
}

function platoVacio(b){ return b.kind === 'food' && platoListo['food-vacio'] && b.food <= .02; }
// se llama cuando un gato termina de comer
function comerDelPlato(b){
  if(!platoListo['food-vacio']) return;     // sin imagen de plato vacío, la comida no se acaba
  b.food = Math.max(0, b.food - PLATO.porComida);
  if(b.food <= .02) b.rellenoEn = time + PLATO.rellenar;
}
function actualizarPlatos(){
  for(const b of bowls) if(b.kind === 'food' && b.food <= .02 && b.rellenoEn && time >= b.rellenoEn){ b.food = 1; b.rellenoEn = 0; }
}
// tamaño del plato: en PC como el fondo; en celular, según la referencia; más el tamaño del editor
function platoEscala(b){
  const fp = fondoPC(), rw = PLATO[b.kind].recorte[2];
  return (fp ? fp.k*PLATO.tamano : b.sCel ? b.sCel : PLATO.anchoCelular*G*depth(b.y) / rw) * (b.esc || 1);
}
function dibujarPlatoImagen(b){
  const P = PLATO[b.kind], fp = fondoPC(), [rx, ry, rw, rh] = P.recorte;
  const s = platoEscala(b);
  const img = platoVacio(b) ? PLATO_IMG['food-vacio'] : PLATO_IMG[b.kind + '-lleno'];
  ctx.fillStyle = 'rgba(60,35,20,.2)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, rw*.5*s, 8*s, 0, 0, TAU); ctx.fill();
  ctx.drawImage(img, rx, ry, rw, rh, b.x - P.base[0]*s, b.y - P.base[1]*s, rw*s, rh*s);
}

/* ── Muebles dibujados (rascador, repisas, cama colgante) ──
   Todas las imágenes están en el lienzo de 1920x1080, en su lugar sobre el fondo.
   En PC van donde están dibujadas; en celular cada grupo se ubica según MUEBLES_CEL
   (en js/escenario.js), porque la pantalla vertical no alcanza a mostrar todo el fondo.
   grupo:  a qué mueble pertenece la capa (para moverlas juntas en celular)
   caja:   x, y, ancho, alto de la parte dibujada dentro de la imagen
   suelo:  altura del suelo bajo el mueble (para saber qué va delante y qué detrás)
   delante: (opcional) el mueble se dibuja encima del gato que está en él
            (como las cuerdas de la cama colgante); si no, va detrás
   escala/pivote: (opcional) para agrandar el mueble desde un punto fijo */
// cama colgante: más grande, escalada desde donde cuelga (arriba al centro)
const AMARRA = { escala:1, pivote:[576, 0] };
// cada repisa se toma de las dos imágenes (da igual cuál de los dos archivos la tiene)
const REPISA_IZQ = [960, 250, 215, 50], REPISA_DER = [1555, 350, 215, 50];
const MUEBLES_PC = [
  { grupo:'rascador',  archivo:'Imagenes/Rascador.png',    caja:[10, 340, 300, 325], suelo:632 },
  { grupo:'repisaIzq', archivo:'Imagenes/Reposadera1.png', caja:REPISA_IZQ, suelo:552 },
  { grupo:'repisaIzq', archivo:'Imagenes/Reposadera2.png', caja:REPISA_IZQ, suelo:552 },
  { grupo:'repisaDer', archivo:'Imagenes/Reposadera1.png', caja:REPISA_DER, suelo:552 },
  { grupo:'repisaDer', archivo:'Imagenes/Reposadera2.png', caja:REPISA_DER, suelo:552 },
  { grupo:'amarra', archivo:'Imagenes/AmarraLOWER.png', caja:[490, 0, 175, 415], suelo:565, escala:AMARRA.escala, pivote:AMARRA.pivote, detras:true },
  { grupo:'amarra', archivo:'Imagenes/AmarraUPPER.png', caja:[490, 0, 175, 415], suelo:565, escala:AMARRA.escala, pivote:AMARRA.pivote, delante:true, cuerda:[576, 0] },
  // objetos con brillo al pasar el mouse (ya vienen dibujados sobre el Fondo.png actual)
  { grupo:'poster',   archivo:'Imagenes/Poster.png',   caja:[420, 68, 115, 153],  suelo:214, detras:true, brilla:true },
  { grupo:'saco2',    archivo:'Imagenes/Saco2.png',    caja:[1626, 348, 155, 183], suelo:526, brilla:true },   // saco Biofresh (atrás)
  { grupo:'saco1',    archivo:'Imagenes/Saco1.png',    caja:[1757, 362, 160, 184], suelo:541, brilla:true },   // saco Bravery (adelante)
  { grupo:'churu',    archivo:'Imagenes/Churu.png',    caja:[22, 676, 96, 162],    suelo:833, brilla:true },
  { grupo:'aguaVaso', archivo:'Imagenes/AguaVaso.png', caja:[283, 727, 120, 226], suelo:946, brilla:true },
];
const _imgMueble = {};
for(const m of MUEBLES_PC){
  if(!_imgMueble[m.archivo]){ const im = new Image(); im.src = m.archivo; _imgMueble[m.archivo] = im; }
  m.img = _imgMueble[m.archivo];
}

function dibujarMueble(m, desde){
  const T = transformarMueble(m.grupo); if(!T || !m.img.complete || !m.img.naturalWidth) return;
  const [x, y, w, h] = m.caja, y0 = Math.max(y, desde || 0), hh = y + h - y0;
  if(hh <= 0) return;
  const e = m.escala || 1, [px, py] = m.pivote || [0, 0];
  const X = px + (x - px)*e, Y = py + (y0 - py)*e;   // posición ya agrandada, en píxeles del lienzo
  // en celular la cama colgante queda más abajo que el techo: se alarga la cuerda
  if(m.cuerda && T.oy + m.cuerda[1]*T.s > 0){
    const cx = T.ox + m.cuerda[0]*T.s;
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = Math.max(1.5, 3*T.s);
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, T.oy + m.cuerda[1]*T.s + 1); ctx.stroke();
  }
  if(m.brilla){ dibujarConBrillo(m, T, x, y0, w, hh, X, Y, e); return; }
  ctx.drawImage(m.img, x, y0, w, hh, T.ox + X*T.s, T.oy + Y*T.s, w*e*T.s, hh*e*T.s);
}

/* ── Brillo al pasar el mouse (póster, sacos, vaso de agua y churu) ──
   Al pasar el mouse encima, sale un brillo por detrás y el objeto se levanta un poquito.
   En el celular (sin mouse) pasa lo mismo un ratito al tocarlo. */
const BRILLO_OBJETO = {
  color:'rgba(255, 226, 140, 0.95)',   // color del brillo
  tamano:34,                           // qué tan grande es el brillo (px del fondo)
  subir:10,                            // cuánto se levanta (px del fondo)
  velocidad:9,                         // qué tan rápido aparece y se va
};
const brilloObjeto = {};   // grupo -> { meta: 0 o 1, v: valor actual, t: último tiempo }
let objetoBajoMouse = null, toqueHasta = 0;
function nivelBrillo(grupo){
  const b = brilloObjeto[grupo] = brilloObjeto[grupo] || { v:0, t:performance.now() };
  const ahora = performance.now(), dt = Math.min(.1, (ahora - b.t)/1000); b.t = ahora;
  const meta = (objetoBajoMouse === grupo && (toqueHasta === 0 || ahora < toqueHasta)) ? 1 : 0;
  b.v += (meta - b.v)*Math.min(1, dt*BRILLO_OBJETO.velocidad);
  if(Math.abs(meta - b.v) < .002) b.v = meta;
  return b.v;
}
function dibujarConBrillo(m, T, x, y0, w, hh, X, Y, e){
  const v = nivelBrillo(m.grupo), suave = v*v*(3 - 2*v);
  const dx = T.ox + X*T.s, dy = T.oy + Y*T.s - BRILLO_OBJETO.subir*T.s*suave, dw = w*e*T.s, dh = hh*e*T.s;
  if(suave > .01){
    ctx.save();
    ctx.shadowColor = BRILLO_OBJETO.color; ctx.shadowBlur = BRILLO_OBJETO.tamano*T.s*suave*DPR;
    ctx.globalAlpha = suave;
    for(let i = 0; i < 2; i++) ctx.drawImage(m.img, x, y0, w, hh, dx, dy, dw, dh);   // dos veces: brillo más fuerte
    ctx.restore();
  }
  ctx.drawImage(m.img, x, y0, w, hh, dx, dy, dw, dh);
}
/* ── Ventana de cada producto (al hacerle clic) ──
   Por ahora está vacía; data-producto dice cuál se abrió (poster, saco1, saco2, aguaVaso o churu),
   para después ponerle contenido distinto a cada uno. */
const ventanaProducto = document.getElementById('producto');
let productoAbiertoEn = 0;
// Imagen de cada sponsor (carpeta Imagenes/SPONSOR). ancho:true = imagen horizontal, la ventana se agranda.
// nombre = título que sale en la ventana · desc = descripción corta debajo del título · link = botón "Visitar sitio" (abre en otra pestaña)
const SPONSORS = {
  poster:   { img:'Imagenes/SPONSOR/Gatofest.jpg', nombre:'Gatofest', ancho:true,
              desc:'El festival de la adopción de gatos en Santiago: gatos rescatados que buscan un hogar, charlas sobre salud felina y tenencia responsable, y stands de emprendedores.',
              link:'https://gatofest.cl/' },
  saco1:    { img:'Imagenes/SPONSOR/bravery.png',  nombre:'Bravery: alimento seco para gatos',
              desc:'Alimento seco súper premium de origen español, sin granos y con recetas de una sola proteína animal (pollo, salmón o arenque). Tiene versiones para gatitos, adultos y esterilizados.',
              link:'https://bravery.cl/categoria-producto/gato/alimento-seco/' },
  saco2:    { img:'Imagenes/SPONSOR/biofresh.png', nombre:'Biofresh Gatos Senior',
              desc:'Alimento súper premium pensado para gatos mayores: alto en proteína, sin granos y hecho para cuidar su digestión, su pelaje y su salud dental.',
              link:'https://biofreshchile.cl/producto/gatos-senior/' },
  aguaVaso: { img:'Imagenes/SPONSOR/Podgats.jpg',  nombre:'Podgats',
              desc:'Fuente de agua para gatos: el agua circula y pasa por un filtro, y el chorrito en movimiento los anima a tomar más. Con su diseño de vidrio, se ve bonita en cualquier rincón de la casa.',
              link:'https://podgats.com/collections/todos-los-productos' },
  churu:    { img:'Imagenes/SPONSOR/Churu.webp',   nombre:'Churu de Inaba',
              desc:'Snack cremoso en tubitos que se da directo de la mano. Sirve como premio, para que tome más líquido o para ayudarle a tomar sus remedios.',
              link:'https://inabafoods.com/product-category/cat/' },
};
function abrirProducto(grupo){
  if(!ventanaProducto) return;
  ventanaProducto.dataset.producto = grupo;
  const s = SPONSORS[grupo], foto = document.getElementById('productoFoto');
  if(foto){ foto.hidden = !s; if(s){ foto.src = s.img; foto.alt = s.nombre; } }
  const titulo = document.getElementById('productoTitulo'), link = document.getElementById('productoLink');
  if(titulo) titulo.textContent = s ? s.nombre : '';
  const desc = document.getElementById('productoDesc');
  if(desc){ desc.textContent = (s && s.desc) || ''; desc.hidden = !(s && s.desc); }
  if(link){ link.hidden = !(s && s.link); if(s && s.link) link.href = s.link; }
  ventanaProducto.querySelector('.panel-producto').classList.toggle('ancho', !!(s && s.ancho));
  ventanaProducto.hidden = false; productoAbiertoEn = performance.now();
}
function cerrarProducto(){ if(ventanaProducto) ventanaProducto.hidden = true; }
if(ventanaProducto){
  document.getElementById('productoClose').addEventListener('click', cerrarProducto);
  // clic fuera la cierra (no el mismo toque que la abrió: en el celular ese toque termina encima del fondo)
  ventanaProducto.addEventListener('click', e => { if(e.target === ventanaProducto && performance.now() - productoAbiertoEn > 400) cerrarProducto(); });
  window.addEventListener('keydown', e => { if(e.key === 'Escape') cerrarProducto(); });
}
// qué objeto con brillo está bajo el punto (x, y) de la pantalla
function objetoConBrillo(x, y){
  for(let i = MUEBLES_PC.length - 1; i >= 0; i--){
    const m = MUEBLES_PC[i]; if(!m.brilla) continue;
    const T = transformarMueble(m.grupo); if(!T) continue;
    const [cx, cy, w, h] = m.caja, X = T.ox + cx*T.s, Y = T.oy + cy*T.s;
    if(x >= X && x <= X + w*T.s && y >= Y && y <= Y + h*T.s) return m.grupo;
  }
  return null;
}
(function(){
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*W/r.width, (e.clientY - r.top)*H/r.height]; };
  cv.addEventListener('pointermove', e => {
    if(e.pointerType !== 'mouse') return;
    objetoBajoMouse = objetoConBrillo(...pos(e)); toqueHasta = 0;
  });
  cv.addEventListener('pointerleave', () => { objetoBajoMouse = null; });
  cv.addEventListener('pointerdown', e => {
    const g = objetoConBrillo(...pos(e)); if(!g) return;
    if(typeof hitCat === 'function' && hitCat(e.clientX, e.clientY)) return;   // si hay un gato encima, gana el gato
    if(e.pointerType !== 'mouse'){ objetoBajoMouse = g; toqueHasta = performance.now() + 1200; }   // celular: brilla un ratito
    e.stopImmediatePropagation();   // que no se active la herramienta (láser, premio...)
    abrirProducto(g);
  });
})();
// agrega los muebles a la lista de cosas a dibujar, ordenados por profundidad
function agregarMuebles(items){
  if(!fondoImg()) return;
  for(const m of MUEBLES_PC){
    const T = transformarMueble(m.grupo); if(!T) continue;
    const ys = T.oy + m.suelo*T.s;
    if(m.delante) items.push({ k: ys + .6, f: () => dibujarMueble(m) });
    else if(m.detras) items.push({ k: ys - .6, f: () => dibujarMueble(m) });
    else items.push({ k: ys - 1, f: () => dibujarMueble(m) });
  }
}

function drawBowl(b){
  if(b.off) return;
  if(platoListo[b.kind + '-lleno']){ dibujarPlatoImagen(b); return; }
  const k = G*depth(b.y), x = b.x, y = b.y;
  const g = ctx;
  g.fillStyle = 'rgba(60,35,20,.2)'; g.beginPath(); g.ellipse(x, y+2*k, 24*k, 6*k, 0, 0, TAU); g.fill();
  const body = new Path2D();
  body.moveTo(x-22*k, y-12*k); body.lineTo(x-17*k, y); body.ellipse(x, y, 17*k, 5*k, 0, Math.PI, 0, true); body.lineTo(x+22*k, y-12*k); body.closePath();
  outlineFill(g, body, b.kind==='water' ? '#5fa8d3' : '#e8616b');
  g.fillStyle = 'rgba(255,255,255,.5)'; g.font = `${11*k}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText(b.kind==='water'?'💧':'🐾', x, y-2*k);
  const rim = new Path2D(); rim.ellipse(x, y-12*k, 22*k, 7*k, 0, 0, TAU);
  outlineFill(g, rim, b.kind==='water' ? '#88c4e6' : '#f28a92');
  const inner = new Path2D(); inner.ellipse(x, y-12*k, 17*k, 4.6*k, 0, 0, TAU);
  if(b.kind==='water'){
    g.fillStyle = '#bfe6fb'; g.fill(inner);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x-4*k, y-13*k, 6*k, 1.5*k, 0, Math.PI, TAU); g.stroke();
  } else {
    g.fillStyle = '#7a3a3f'; g.fill(inner);
    if(b.food > 0.02){
      const h = (2 + 8*b.food)*k;
      g.fillStyle = '#b2733d'; g.beginPath(); g.ellipse(x, y-12*k, 16*k*Math.min(1,.5+b.food), h, 0, Math.PI, TAU); g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
      const rr = seeded(Math.round(b.x));
      g.fillStyle = '#8c5427';
      for(let i=0;i<Math.round(14*b.food)+2;i++){ const a = rr()*Math.PI, d2 = rr(); g.beginPath(); g.arc(x+Math.cos(a)*13*k*d2*Math.min(1,.5+b.food), y-12*k-Math.sin(a)*h*d2*.85, 1.8*k, 0, TAU); g.fill(); }
    }
  }
}

function drawTree(){
  const k = G*depth(tree.y), x = tree.x, y = tree.y, g = ctx;
  const t1 = spotById('t1'), t2 = spotById('t2');
  g.fillStyle = 'rgba(60,35,20,.22)'; g.beginPath(); g.ellipse(x, y+4*k, 66*k, 14*k, 0, 0, TAU); g.fill();
  const base = new Path2D(); base.ellipse(x, y, 60*k, 13*k, 0, 0, TAU);
  outlineFill(g, base, '#c7b7e8');
  const post = (px, y0, y1) => {
    const p = new Path2D(); p.rect(px-9*k, y1, 18*k, y0-y1);
    outlineFill(g, p, '#e6c48a');
    g.save(); g.clip(p); g.strokeStyle = 'rgba(120,80,30,.45)'; g.lineWidth = 1.3;
    for(let yy=y1; yy<y0+20*k; yy+=4*k){ g.beginPath(); g.moveTo(px-10*k, yy); g.lineTo(px+10*k, yy-5*k); g.stroke(); }
    g.restore();
  };
  post(x-8*k, y-2*k, y-t1.z);
  post(x+10*k, y-t1.z, y-t2.z);
  const plat = (s, w) => {
    const top = y - s.z;
    const side = new Path2D(); side.rect(s.x-w, top, w*2, 9*k);
    outlineFill(g, side, '#9d86d6');
    const p = new Path2D(); p.ellipse(s.x, top, w, 9*k, 0, 0, TAU);
    outlineFill(g, p, '#c7b7e8');
    const p2 = new Path2D(); p2.ellipse(s.x, top+9*k, w, 9*k, 0, 0, Math.PI);
    g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(p2);
  };
  plat(t1, 50*k);
  // pompón colgante
  const ax = t1.x - 34*k, ay = y - t1.z + 8*k, ang = Math.sin(time*2.3)*.35;
  const bx = ax + Math.sin(ang)*30*k, by = ay + Math.cos(ang)*30*k;
  g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by); g.stroke();
  const pom = new Path2D(); blobPath(pom, bx, by, 6.5*k, 6.5*k, 0, 10, .18);
  outlineFill(g, pom, '#ff7aa8', 2);
  plat(t2, 46*k);
  // borde acolchado arriba
  const rim = new Path2D(); rim.ellipse(t2.x, y-t2.z-2*k, 40*k, 7*k, 0, Math.PI*1.05, Math.PI*1.95);
  g.strokeStyle = INK; g.lineWidth = 9*k+3; g.stroke(rim); g.strokeStyle = '#ffd56b'; g.lineWidth = 9*k; g.stroke(rim);
}

/* ── Caja (Imagenes/Caja.png) ──
   La imagen está en el lienzo de 1920x1080, en el lugar donde va sobre el fondo.
   Se corta en dos: la parte de atrás se dibuja antes del gato y el frente
   (desde el borde de adelante hacia abajo) después, para que el gato quede adentro. */
const CAJA = {
  archivo:'Imagenes/Caja.png',
  recorte:[1371, 680, 281, 158],   // x, y, ancho, alto de la caja dentro de la imagen
  base:[161, 146],                 // punto del suelo al centro del frente (dentro del recorte)
  borde:61,                        // altura del borde de adelante (dentro del recorte)
  anchoFrente:166,                 // ancho de la cara de adelante, en píxeles de la imagen
  sombra:[-20, 132, 26],           // centro, ancho y alto de la sombra, en píxeles de la imagen
  enFondo:[1371+161, 680+146],     // dónde queda ese punto sobre Fondo.png
};
const CAJA_IMG = new Image();
let cajaLista = false;
CAJA_IMG.onload = () => { cajaLista = true; if(W) layout(); };
CAJA_IMG.src = CAJA.archivo;

// tamaño de la caja: en PC, igual que el fondo; en celular, como la caja anterior
function cajaEscala(){ return cajaEscalaBase()*corrimiento('caja')[2]; }   // con el tamaño del editor
function cajaEscalaBase(){
  const fp = fondoPC(); if(fp) return fp.k;
  const fc = fondoCel(); if(fc) return CAJA_FONDO_CEL.escala*fc.u;
  return 100*G*depth(box.y) / CAJA.anchoFrente;
}
// a qué altura queda sentado un gato dentro de la caja
function cajaAlturaGato(){
  if(!cajaLista) return 8*G*depth(box.y);
  return (CAJA.base[1] - CAJA.borde)*cajaEscala()*.3;
}
function dibujarCaja(desde){
  const s = cajaEscala(), [rx, ry, rw, rh] = CAJA.recorte;
  const x0 = box.x - CAJA.base[0]*s, y0 = box.y - CAJA.base[1]*s;
  ctx.drawImage(CAJA_IMG, rx, ry + desde, rw, rh - desde, x0, y0 + desde*s, rw*s, (rh - desde)*s);
}

function drawBoxBack(){
  if(cajaLista){
    const s = cajaEscala(), g = ctx;
    g.fillStyle = 'rgba(60,35,20,.18)'; g.beginPath(); g.ellipse(box.x + CAJA.sombra[0]*s, box.y + (4 - CAJA.sombra[2])*s, CAJA.sombra[1]*s, CAJA.sombra[2]*s, 0, 0, TAU); g.fill();
    dibujarCaja(0);
    return;
  }
  const k = G*depth(box.y), x = box.x, y = box.y, w = 50*k, h = 42*k, d = 14*k, g = ctx;
  g.fillStyle = 'rgba(60,35,20,.22)'; g.beginPath(); g.ellipse(x+6*k, y+3*k, 52*k, 10*k, 0, 0, TAU); g.fill();
  const flap = new Path2D(); flap.moveTo(x-w+d, y-h-d); flap.lineTo(x-w+d+6*k, y-h-d-22*k); flap.lineTo(x+w+d-4*k, y-h-d-20*k); flap.lineTo(x+w+d, y-h-d); flap.closePath();
  outlineFill(g, flap, '#c9935a');
  const inside = new Path2D(); inside.moveTo(x-w, y-h); inside.lineTo(x-w+d, y-h-d); inside.lineTo(x+w+d, y-h-d); inside.lineTo(x+w, y-h); inside.closePath();
  outlineFill(g, inside, '#7a4f2a');
}
function drawBoxFront(){
  if(cajaLista){ dibujarCaja(CAJA.borde); return; }
  const k = G*depth(box.y), x = box.x, y = box.y, w = 50*k, h = 42*k, d = 14*k, g = ctx;
  const side = new Path2D(); side.moveTo(x+w, y); side.lineTo(x+w+d, y-d); side.lineTo(x+w+d, y-h-d); side.lineTo(x+w, y-h); side.closePath();
  outlineFill(g, side, '#b98149');
  const front = new Path2D(); front.rect(x-w, y-h, w*2, h);
  outlineFill(g, front, '#dba567');
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x-6*k, y-h, 12*k, h*.45);
  g.fillStyle = '#8b5a2b'; g.font = `700 ${10*k}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText('FRÁGIL ♥', x, y-h*.32);
  const lf = new Path2D(); lf.moveTo(x-w, y-h); lf.lineTo(x-w-14*k, y-h+16*k); lf.lineTo(x-w-12*k, y-h+28*k); lf.lineTo(x-w, y-h+8*k); lf.closePath();
  outlineFill(g, lf, '#c9935a', 2);
}

function drawBed(){
  const k = G*depth(bed.y), x = bed.x, y = bed.y, g = ctx;
  g.fillStyle = 'rgba(60,35,20,.22)'; g.beginPath(); g.ellipse(x, y+4*k, 58*k, 13*k, 0, 0, TAU); g.fill();
  const outer = new Path2D(); outer.ellipse(x, y-4*k, 52*k, 17*k, 0, 0, TAU);
  outlineFill(g, outer, '#7c6cc4');
  const inner = new Path2D(); inner.ellipse(x, y-6*k, 38*k, 10*k, 0, 0, TAU);
  outlineFill(g, inner, '#b9aef0', 2);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x-18*k, y-12*k, 14*k, 3*k, 0, 0, TAU); g.fill();
}
function drawBedFront(){
  const k = G*depth(bed.y), x = bed.x, y = bed.y, g = ctx;
  const p = new Path2D(); p.ellipse(x, y-4*k, 52*k, 17*k, 0, .15, Math.PI-.15);
  g.strokeStyle = INK; g.lineWidth = 12*k+3; g.stroke(p); g.strokeStyle = '#7c6cc4'; g.lineWidth = 12*k; g.stroke(p);
}

/* ── Aviso de la pelota ──
   Al elegir la herramienta "Pelota", la pelota brilla (como los objetos) y late (se agranda y achica)
   unos segundos, para que se vea dónde está. */
const AVISO_PELOTA = {
  duracion:3,       // segundos que dura el aviso
  latidos:1.6,      // latidos por segundo
  crecer:.45,       // cuánto se agranda en cada latido (0.45 = 45 % más grande)
};
var avisoPelotaDesde = -1e9;
function avisarPelota(){ avisoPelotaDesde = performance.now(); }

function drawBall(){
  const k = G*depth(ball.y), r = 9*k, g = ctx;
  const ta = (performance.now() - avisoPelotaDesde)/1000;
  const aviso = ta >= 0 && ta < AVISO_PELOTA.duracion;
  // fuerza del aviso: entra rápido y se apaga suave al final
  const fuerza = aviso ? Math.min(1, ta/.15) * Math.min(1, (AVISO_PELOTA.duracion - ta)/.6) : 0;
  const latido = aviso ? .5 - .5*Math.cos(ta*TAU*AVISO_PELOTA.latidos) : 0;
  if(aviso){
    // onda que sale de la pelota en cada latido
    const fase = (ta*AVISO_PELOTA.latidos) % 1;
    g.save(); g.globalAlpha = (1 - fase)*.9*fuerza; g.strokeStyle = BRILLO_OBJETO.color; g.lineWidth = 4.5*k; g.shadowColor = BRILLO_OBJETO.color; g.shadowBlur = 12*k*DPR;
    g.beginPath(); g.arc(ball.x, ball.y - r, r*(1.3 + fase*2.6), 0, TAU); g.stroke(); g.restore();
    g.save();   // se agranda desde el centro de la pelota
    const esc = 1 + AVISO_PELOTA.crecer*latido*fuerza;
    g.translate(ball.x, ball.y - r); g.scale(esc, esc); g.translate(-ball.x, -(ball.y - r));
  }
  g.fillStyle = 'rgba(60,35,20,.22)'; g.beginPath(); g.ellipse(ball.x, ball.y+1, r*1.1, r*.35, 0, 0, TAU); g.fill();
  const p = new Path2D(); p.arc(ball.x, ball.y-r, r, 0, TAU);
  if(aviso){   // brillo por detrás, igual al de los objetos
    // halo grande y suave alrededor
    const rh = r*(3.2 + 1.2*latido), cy = ball.y - r;
    const halo = g.createRadialGradient(ball.x, cy, r*.6, ball.x, cy, rh);
    halo.addColorStop(0, 'rgba(255, 226, 140, .95)'); halo.addColorStop(.45, 'rgba(255, 214, 110, .45)'); halo.addColorStop(1, 'rgba(255, 214, 110, 0)');
    g.save(); g.globalAlpha = fuerza; g.fillStyle = halo; g.beginPath(); g.arc(ball.x, cy, rh, 0, TAU); g.fill(); g.restore();
    // brillo pegado a la pelota, como el de los objetos pero más fuerte
    g.save(); g.shadowColor = BRILLO_OBJETO.color; g.shadowBlur = (34 + 24*latido)*k*fuerza*DPR; g.globalAlpha = fuerza;
    g.fillStyle = BRILLO_OBJETO.color; for(let i = 0; i < 4; i++) g.fill(p); g.restore();
  }
  outlineFill(g, p, '#e86a8f', 2.2);
  g.save(); g.clip(p); g.translate(ball.x, ball.y-r); g.rotate(ball.rot);
  g.strokeStyle = '#ffb3c8'; g.lineWidth = 1.6;
  for(let i=-2;i<=2;i++){ g.beginPath(); g.ellipse(i*3.4*k, 0, r*.5, r*1.2, .5, 0, TAU); g.stroke(); }
  g.restore();
  g.strokeStyle = '#e86a8f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ball.x+r*.6, ball.y-r*.3); g.quadraticCurveTo(ball.x+r*1.8, ball.y, ball.x+r*2.4, ball.y-1); g.stroke();
  if(aviso) g.restore();
}

/* Premio: el pescadito dibujado (Imagenes/pescado.png) */
const PESCADO = { archivo:'Imagenes/pescado.png', recorte:[22, 117, 784, 348], ancho:46 };   // ancho en pantalla (px, antes de la perspectiva)
const imgPescado = new Image(); imgPescado.src = PESCADO.archivo;
function drawTreat(t){
  const k = G*depth(t.y), x = t.x, y = t.y - t.z, g = ctx;
  g.fillStyle = 'rgba(60,35,20,.2)'; g.beginPath(); g.ellipse(t.x, t.y+1, PESCADO.ancho*.32*k, 3.5*k, 0, 0, TAU); g.fill();   // sombra según el tamaño
  if(imgPescado.complete && imgPescado.naturalWidth){
    const [rx, ry, rw, rh] = PESCADO.recorte, w = PESCADO.ancho*k, h = w*rh/rw;
    g.drawImage(imgPescado, rx, ry, rw, rh, x - w/2, y - h, w, h);
    return;
  }
  // si la imagen no cargó: el pescadito dibujado con código
  const p = new Path2D(); p.ellipse(x, y-5*k, 8*k, 4.6*k, 0, 0, TAU);
  p.moveTo(x-6*k, y-5*k); p.lineTo(x-13*k, y-10*k); p.lineTo(x-13*k, y); p.closePath();
  outlineFill(g, p, '#d98b45', 2);
  g.fillStyle = INK; g.beginPath(); g.arc(x+4*k, y-6*k, 1.2*k, 0, TAU); g.fill();
}

function drawCloud(cl){
  const k = G*depth(cl.y), g = ctx, x = cl.x, y = cl.y - 22*k;
  const p = new Path2D();
  for(let i=0;i<8;i++){
    const a = i/8*TAU + time*6, r = (15 + Math.sin(time*17+i*2)*3)*k;
    const cx = x + Math.cos(a)*20*k, cy = y + Math.sin(a)*11*k;
    p.moveTo(cx+r, cy); p.arc(cx, cy, r, 0, TAU);
  }
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 5; g.fill(p); g.stroke(p);
  // patitas y colas que asoman
  const cols = [cl.a.def.base, cl.b.def.base];
  for(let i=0;i<4;i++){
    const a = Math.sin(time*9+i*1.7)*Math.PI + i*1.6, l = (30+Math.sin(time*13+i)*8)*k;
    const ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l*.7;
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10*k+4; g.beginPath(); g.moveTo(x,y); g.lineTo(ex,ey); g.stroke();
    g.strokeStyle = cols[i%2]; g.lineWidth = 10*k; g.stroke();
  }
  g.fillStyle = '#f5eee2'; g.fill(p);
  g.fillStyle = '#ffd56b'; g.font = `700 ${16*k}px Fredoka, sans-serif`; g.textAlign = 'center';
  for(let i=0;i<3;i++){ const a = time*4 + i*2.1; g.fillText('✦', x + Math.cos(a)*36*k, y - 18*k + Math.sin(a)*10*k); }
  g.fillStyle = INK; g.font = `700 ${14*k}px Fredoka, sans-serif`; g.fillText(pick(['¡!','#@!','¡Pff!','¡!']), x, y+5*k);
}

function drawForeground(){
  const g = ctx, k = G;
  const x = W - 10*k, y = H + 10*k;
  for(let i=0;i<6;i++){
    const a = -Math.PI*.55 - i*.2 + Math.sin(time*.8+i)*.03, l = (110 + (i%3)*30)*k;
    const leaf = new Path2D();
    const ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l;
    leaf.moveTo(x,y); leaf.quadraticCurveTo(x+Math.cos(a-.35)*l*.7, y+Math.sin(a-.35)*l*.7, ex, ey); leaf.quadraticCurveTo(x+Math.cos(a+.35)*l*.7, y+Math.sin(a+.35)*l*.7, x, y);
    outlineFill(g, leaf, i%2 ? '#4f9445' : '#5fa651');
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x,y); g.lineTo(lerp(x,ex,.85), lerp(y,ey,.85)); g.stroke();
  }
}

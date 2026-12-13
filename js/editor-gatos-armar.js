'use strict';
/* ---------- EDITOR DE GATOS: ARMAR LAS PIEZAS ----------
   Toma las capas exportadas de Procreate (lienzo de 2500 x 2500, el gato mirando a la derecha,
   todas en la misma posición) y hace lo mismo que se hacía a mano:
     - recorta cada pieza y la achica (ESCALA)
     - calcula los puntos de unión (cuello, hombros, caderas, orejas, ojos, boca, cola)
     - arma los ojos cerrados con gatos/OjosCerrados.png
   El resultado son imágenes PNG + el bloque "piezas" para el archivo del gato. */

const ESCALA = 0.18;        // misma escala que los gatos hechos a mano
const MARGEN = 25;          // px de aire alrededor de cada pieza (en el lienzo grande)

// Las capas, en el orden en que salen de la plantilla de Procreate (de abajo hacia arriba)
const CAPAS = [
  { id:'cola',   nombre:'Cola' },
  { id:'TL',     nombre:'Pata trasera (lejos)' },
  { id:'TC',     nombre:'Pata trasera (cerca)' },
  { id:'DL',     nombre:'Pata delantera (lejos)' },
  { id:'DC',     nombre:'Pata delantera (cerca)' },
  { id:'torso',  nombre:'Torso' },
  { id:'orejaB', nombre:'Oreja de adelante' },
  { id:'orejaA', nombre:'Oreja de atrás' },
  { id:'cabeza', nombre:'Cabeza' },
  { id:'boca',   nombre:'Boca cerrada', opcional:true },
  { id:'bocaA',  nombre:'Boca abierta', opcional:true },
  { id:'ojos',   nombre:'Ojos', opcional:true },
];

/* ── Leer una imagen (File o Blob) y sacar su canal alfa ── */
async function leerCapa(archivo){
  const bmp = await createImageBitmap(archivo);
  const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
  const g = cv.getContext('2d', { willReadFrequently:true });
  g.drawImage(bmp, 0, 0);
  const datos = g.getImageData(0, 0, bmp.width, bmp.height).data;
  const alfa = new Uint8Array(bmp.width*bmp.height);
  for(let i = 0, j = 3; i < alfa.length; i++, j += 4) alfa[i] = datos[j];
  return { bmp, alfa, w:bmp.width, h:bmp.height };
}
function caja(c, umbral = 10){   // [x0, y0, x1, y1] de lo dibujado
  let x0 = c.w, y0 = c.h, x1 = -1, y1 = -1;
  for(let y = 0; y < c.h; y++){
    const f = y*c.w;
    for(let x = 0; x < c.w; x++) if(c.alfa[f + x] > umbral){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; y1 = y; }
  }
  if(x1 < 0) return null;
  return [x0, y0, x1 + 1, y1 + 1];
}
function promedio(...capas){   // centro de los píxeles donde todas las capas están pintadas
  let sx = 0, sy = 0, n = 0; const c0 = capas[0];
  for(let y = 0; y < c0.h; y++) for(let x = 0; x < c0.w; x++){
    const i = y*c0.w + x;
    if(capas.every(c => c.alfa[i] > 40)){ sx += x; sy += y; n++; }
  }
  return n ? [Math.trunc(sx/n), Math.trunc(sy/n), n] : null;
}
function extremo(c, dx, dy){   // el punto pintado más lejos en la dirección (dx, dy)
  let mejor = -Infinity, p = [0, 0];
  for(let y = 0; y < c.h; y++) for(let x = 0; x < c.w; x++){
    if(c.alfa[y*c.w + x] > 40){ const v = x*dx + y*dy; if(v > mejor){ mejor = v; p = [x, y]; } }
  }
  return p;
}
/* Recorta [x0,y0,x1,y1] de la imagen y la achica a ESCALA (en pasos, para que quede suave) */
function recortar(bmp, box){
  const w = box[2] - box[0], h = box[3] - box[1];
  let cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').drawImage(bmp, -box[0], -box[1]);   // lo que quede fuera de la imagen queda transparente
  const W = Math.max(1, Math.round(w*ESCALA)), H = Math.max(1, Math.round(h*ESCALA));
  while(cv.width/2 > W*1.05){
    const m = document.createElement('canvas'); m.width = Math.round(cv.width/2); m.height = Math.round(cv.height/2);
    const g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, m.width, m.height); cv = m;
  }
  const f = document.createElement('canvas'); f.width = W; f.height = H;
  const g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, W, H);
  return f;
}
const aBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
const esc = p => [Math.round(p[0]*ESCALA), Math.round(p[1]*ESCALA)];
const rel = (p, o) => esc([p[0] - o[0], p[1] - o[1]]);

/* Color promedio de lo pintado (para los colores de respaldo) */
function colores(cv){
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, px = [];
  for(let i = 0; i < d.length; i += 4) if(d[i+3] > 200){ const l = d[i] + d[i+1] + d[i+2]; if(l > 90) px.push([d[i], d[i+1], d[i+2], l]); }   // sin el delineado negro
  if(!px.length) return ['#ffffff', '#888888'];
  px.sort((a, b) => b[3] - a[3]);
  const hex = a => '#' + a.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const prom = l => { const s = [0, 0, 0]; for(const p of l){ s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return s.map(v => v/l.length); };
  return [hex(prom(px.slice(0, Math.ceil(px.length/2)))), hex(prom(px.slice(Math.floor(px.length/2))))];
}

/* ── Armar el gato completo ──
   archivos: { cola:File, TL:File, ... }   ojosCerrados: Blob de gatos/OjosCerrados.png (opcional)
   avance(texto): para ir mostrando en qué va */
async function armarGato(archivos, ojosCerrados, avance = () => {}){
  const C = {};
  for(const capa of CAPAS){
    if(!archivos[capa.id]){ if(capa.opcional) continue; throw new Error(`Falta la capa: ${capa.nombre}`); }
    avance(`Leyendo ${capa.nombre}…`);
    C[capa.id] = await leerCapa(archivos[capa.id]);
    await new Promise(r => setTimeout(r));
  }
  const L = C.torso.w, A = C.torso.h;
  for(const k in C) if(C[k].w !== L || C[k].h !== A) throw new Error(`Todas las capas tienen que medir lo mismo (${C[k].w}x${C[k].h} no es ${L}x${A})`);
  if(C.bocaA && !C.boca) throw new Error('Hay boca abierta pero falta la boca cerrada');
  for(const k in C) if(!caja(C[k])) throw new Error(`La capa "${CAPAS.find(c => c.id === k).nombre}" está vacía`);

  avance('Calculando dónde se une cada pieza…');
  await new Promise(r => setTimeout(r));
  const tc = promedio(C.torso, C.cabeza);
  if(!tc) throw new Error('La cabeza y el torso no se tocan: no puedo encontrar el cuello');
  const cuello = [tc[0] - 60, tc[1] + 40];
  const ct = promedio(C.cola, C.torso);
  const colaB = ct ? [ct[0], ct[1]] : extremo(C.cola, 1, 1.2);
  const torsoC = promedio(C.torso), cabC = promedio(C.cabeza);
  const a = extremo(C.orejaA, .3, 1), orA = [a[0], a[1] - 80];
  const b = extremo(C.orejaB, -.3, 1), orB = [b[0], b[1] - 80];

  avance('Recortando las piezas…');
  const img = {}, origen = {};
  const apretado = (k, nombre) => {
    const [x0, y0, x1, y1] = caja(C[k]), box = [x0 - MARGEN, y0 - MARGEN, x1 + MARGEN, y1 + MARGEN];
    img[nombre] = recortar(C[k].bmp, box); origen[k] = box; return box;
  };
  apretado('torso', 'torso.png'); apretado('cabeza', 'cabeza.png');
  apretado('orejaA', 'oreja-atras.png'); apretado('orejaB', 'oreja-adelante.png');
  apretado('cola', 'cola.png');
  const bojos = C.ojos ? apretado('ojos', 'ojo.png') : null;   // sin capa de ojos: la cara viene dibujada en la cabeza
  if(ojosCerrados && bojos){
    const oc = await createImageBitmap(ojosCerrados);
    img['ojo-cerrado.png'] = recortar(oc, bojos);
  }
  // boca: la cerrada y la abierta con el mismo recuadro, para que calcen
  let bbox = null, bocaC = cabC;
  if(C.boca){
    const bc = caja(C.boca), ba = C.bocaA ? caja(C.bocaA) : bc;
    bbox = [Math.min(bc[0], ba[0]) - MARGEN, Math.min(bc[1], ba[1]) - MARGEN, Math.max(bc[2], ba[2]) + MARGEN, Math.max(bc[3], ba[3]) + MARGEN];
    img['boca.png'] = recortar(C.boca.bmp, bbox);
    if(C.bocaA) img['boca-abierta.png'] = recortar(C.bocaA.bmp, bbox);
    bocaC = [(bc[0] + bc[2])/2, (bc[1] + bc[3])/2];
  }
  const eb = C.ojos ? caja(C.ojos) : null, ojoC = eb ? [(eb[0] + eb[2])/2, (eb[1] + eb[3])/2] : cabC;

  // patas: un recuadro fijo desde arriba de cada pata (así todas giran igual)
  const patas = { 'pata-delantera.png':'DC', 'pata-trasera.png':'TC', 'pata-delantera-lejos.png':'DL', 'pata-trasera-lejos.png':'TL' };
  const arriba = {}, altos = [];
  for(const [nombre, k] of Object.entries(patas)){
    const [x0, y0, x1, y1] = caja(C[k]), cx = Math.floor((x0 + x1)/2);
    altos.push(y1 - y0);
    img[nombre] = recortar(C[k].bmp, [cx - 200, y0 - 40, cx + 200, y0 + 780]);
    arriba[nombre] = [cx, y0 + 70];
  }
  const alto = Math.round(altos.reduce((s, v) => s + v, 0)/altos.length);
  const T = origen.torso, H = origen.cabeza;

  const piezas = {
    tamano: 0.78,
    patasDetras: true,
    torso: { centro:rel(torsoC, T), hombro:rel(arriba['pata-delantera.png'], T), cadera:rel(arriba['pata-trasera.png'], T),
             hombroLejos:rel(arriba['pata-delantera-lejos.png'], T), caderaLejos:rel(arriba['pata-trasera-lejos.png'], T),
             cuello:rel(cuello, T), cola:rel(colaB, T) },
    cabeza: { cuello:rel(cuello, H), centro:rel(cabC, H), orejaAtras:rel(orA, H), orejaAdelante:rel(orB, H),
              ojoCerca:rel(ojoC, H), ojoLejos:rel(ojoC, H), boca:rel(bocaC, H) },
    orejaAtras:    { base:rel(orA, origen.orejaA), angulo:0 },
    orejaAdelante: { base:rel(orB, origen.orejaB), angulo:0 },
    ojo:  C.ojos ? Object.assign({ centro:rel(ojoC, origen.ojos), unico:true }, img['ojo-cerrado.png'] ? { cerrado:'ojo-cerrado.png' } : { cerrado:null })
                 : { archivo:null, cerrado:null, unico:true },
    boca: C.boca ? Object.assign({ archivo:'boca.png', centro:rel(bocaC, bbox) }, img['boca-abierta.png'] ? { abierta:'boca-abierta.png' } : { abierta:null })
                 : { archivo:null, abierta:null },
    patas: { arriba:esc([200, 110]), pie:esc([200, 40 + alto - 10]) },
    cola:  { base:rel(colaB, origen.cola), rigida:true },
  };
  const [base, c2] = colores(img['torso.png']);
  const [ojoCol] = img['ojo.png'] ? colores(img['ojo.png']) : ['#8fd16a'];
  const respaldo = { base, pattern:'bicolor', c2, eyes:[ojoCol, ojoCol], ear:'pointy', size:1, head:1.15, leg:1 };

  const blobs = {};
  for(const n in img) blobs[n] = await aBlob(img[n]);
  for(const k in C) C[k].bmp.close();
  avance('');
  return { piezas, respaldo, blobs, canvas:img };
}

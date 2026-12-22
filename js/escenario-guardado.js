// Posiciones guardadas con el editor de escenario (editor-escenario.html).
// Este archivo lo escribe el editor: no hace falta tocarlo a mano.
// x, y: cuánto se corrió cada objeto (en píxeles del fondo); escala: tamaño (1 = normal).
window.ESCENARIO_GUARDADO = {
  "pc":  { "aguaVaso": { "x": 466, "y": -201, "escala": 0.67 },
           "caja": { "x": -8, "y": 13, "escala": 1 },
           "poster": { "x": 4, "y": 13, "escala": 1 },
           "rascador": { "x": 94, "y": 10, "escala": 1 },
           "saco1": { "x": -105, "y": 39, "escala": 1 },
           "saco2": { "x": 124, "y": 117, "escala": 1 },
           "sacos": { "x": 4, "y": 117, "escala": 1 } },
  "cel": { "agua1": { "x": 62, "y": -45, "escala": 0.8 },
           "agua2": { "x": 194, "y": -327, "escala": 0.67 },
           "aguaVaso": { "x": 34, "y": -135, "escala": 0.82 },
           "amarra": { "x": 94, "y": -235, "escala": 1 },
           "caja": { "x": -1, "y": -105, "escala": 1 },
           "churu": { "x": 612, "y": 365, "escala": 1 },
           "comida1": { "x": -75, "y": -30, "escala": 0.82 },
           "comida2": { "x": -85, "y": -279, "escala": 0.75 },
           "poster": { "x": 37, "y": -29, "escala": 1 },
           "rascador": { "x": 41, "y": -79, "escala": 1 },
           "repisaDer": { "x": 0, "y": -41, "escala": 1 },
           "repisaIzq": { "x": 22, "y": -71, "escala": 1 },
           "saco1": { "x": -12, "y": -96, "escala": 1 },
           "saco2": { "x": 194, "y": 35, "escala": 1 },
           "sacos": { "x": 30, "y": -26, "escala": 1 } },
  // cajas de colisión: zonas por donde los gatos no caminan → [x, y, ancho, alto] en píxeles del fondo
  "colisiones": { "pc": [[1658,381,260,272],[779,259,74,239],[1211,370,145,138]],
                  "cel": [[849,562,193,375],[696,603,148,140],[472,620,110,136]] },
  // tope de los gatos: hasta qué altura pueden subir (en píxeles del fondo, desde arriba del dibujo; null = el original)
  "tope": { "pc": 452, "cel": 706 }
};

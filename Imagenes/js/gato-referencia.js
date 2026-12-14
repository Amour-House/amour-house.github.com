'use strict';
/* ── Gato de referencia del editor de gatos: "lol" ──
   El gato en blanco (sin ojos ni boca) que se muestra en editor-gatos.html antes de armar un gato nuevo,
   y para comparar. No sale en el catio. Sus piezas están en gatos/lol/referencia/. */
const GATO_REFERENCIA = {
  nombre: 'lol',
  piezas: {
      "carpeta": "gatos/lol/referencia/",
      "tamano": 0.78,
      "patasDetras": true,
      "torso": {
          "centro": [
              131,
              82
          ],
          "hombro": [
              154,
              134
          ],
          "cadera": [
              120,
              116
          ],
          "hombroLejos": [
              229,
              116
          ],
          "caderaLejos": [
              33,
              116
          ],
          "cuello": [
              188,
              56
          ],
          "cola": [
              42,
              42
          ]
      },
      "cabeza": {
          "cuello": [
              56,
              161
          ],
          "centro": [
              102,
              98
          ],
          "orejaAtras": [
              67,
              110
          ],
          "orejaAdelante": [
              137,
              106
          ],
          "ojoCerca": [
              102,
              98
          ],
          "ojoLejos": [
              102,
              98
          ],
          "boca": [
              102,
              98
          ]
      },
      "orejaAtras": {
          "base": [
              69,
              159
          ],
          "angulo": 0
      },
      "orejaAdelante": {
          "base": [
              39,
              150
          ],
          "angulo": 0
      },
      "ojo": {
          "archivo": null,
          "cerrado": null,
          "unico": true
      },
      "boca": {
          "archivo": null,
          "abierta": null
      },
      "patas": {
          "arriba": [
              36,
              20
          ],
          "pie": [
              36,
              124
          ]
      },
      "cola": {
          "base": [
              95,
              166
          ],
          "rigida": true
      }
  },
};

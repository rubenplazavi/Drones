import { segmentoAtraviesaPoligono } from "./poligonos.js";

const poligono = [
    { x: 2, y: 1 },
    { x: 4, y: 1 },
    { x: 4, y: 3 },
    { x: 2, y: 3 }
];

const segmento = {
    inicio: { x: 0, y: 2 },
    fin: { x: 6, y: 2 }
};

const resultado = segmentoAtraviesaPoligono(segmento, poligono);

console.log("¿Atraviesa la zona restringida?", resultado);
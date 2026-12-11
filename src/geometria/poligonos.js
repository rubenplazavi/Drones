import {
    puntoEstaSobreSegmento,
    comprobarInterseccionSegmentos
} from "./interseccion.js";


// Comprueba si un punto está dentro de un polígono.
export function puntoDentroDelPoligono(punto, verticesPoligono) {

    let estaDentro = false;

    // Recorremos todos los lados del polígono.
    for (
        let indiceActual = 0, indiceAnterior = verticesPoligono.length - 1;
        indiceActual < verticesPoligono.length;
        indiceAnterior = indiceActual++
    ) {

        const verticeActual = verticesPoligono[indiceActual];
        const verticeAnterior = verticesPoligono[indiceAnterior];

        // Si el punto está sobre el borde, lo consideramos dentro.
        if (puntoEstaSobreSegmento(
            verticeAnterior,
            verticeActual,
            punto
        )) {
            return true;
        }

        // Comprobamos si el lado atraviesa la altura del punto.
        const atraviesaAltura =
            (verticeActual.y > punto.y) !==
            (verticeAnterior.y > punto.y);

        if (atraviesaAltura) {

            const coordenadaInterseccionX =
                verticeActual.x +
                ((punto.y - verticeActual.y) *
                (verticeAnterior.x - verticeActual.x)) /
                (verticeAnterior.y - verticeActual.y);

            if (punto.x < coordenadaInterseccionX) {
                estaDentro = !estaDentro;
            }
        }
    }

    return estaDentro;
}


// Comprueba si un segmento atraviesa un polígono.
export function segmentoAtraviesaPoligono(segmento, verticesPoligono) {

    // Si alguno de los extremos está dentro, el segmento no es válido.
    if (
        puntoDentroDelPoligono(segmento.inicio, verticesPoligono) ||
        puntoDentroDelPoligono(segmento.fin, verticesPoligono)
    ) {
        return true;
    }

    // Comprobamos la intersección con cada lado del polígono.
    for (let indice = 0; indice < verticesPoligono.length; indice++) {

        const verticeInicial = verticesPoligono[indice];

        // El módulo permite volver al primer vértice al terminar.
        const verticeFinal =
            verticesPoligono[(indice + 1) % verticesPoligono.length];

        const ladoPoligono = {
            inicio: verticeInicial,
            fin: verticeFinal
        };

        if (comprobarInterseccionSegmentos(segmento, ladoPoligono)) {
            return true;
        }
    }

    return false;
}


// Comprueba si un segmento atraviesa alguna zona restringida.
export function segmentoAtraviesaZonasRestringidas(segmento, zonasRestringidas) {

    return zonasRestringidas.some(poligono =>
        segmentoAtraviesaPoligono(segmento, poligono)
    );
}
import { calcularOrientacion } from "./orientacion.js";

const MARGEN_ERROR = 0.000000001;

// Comprueba si un punto pertenece al segmento formado por otros dos puntos.
export function puntoEstaSobreSegmento(puntoInicial, puntoFinal, puntoComprobar) {

    const estanAlineados =
        Math.abs(calcularOrientacion(
            puntoInicial,
            puntoFinal,
            puntoComprobar
        )) < MARGEN_ERROR;

    const estaDentroDelSegmento =
        puntoComprobar.x >= Math.min(puntoInicial.x, puntoFinal.x) - MARGEN_ERROR &&
        puntoComprobar.x <= Math.max(puntoInicial.x, puntoFinal.x) + MARGEN_ERROR &&
        puntoComprobar.y >= Math.min(puntoInicial.y, puntoFinal.y) - MARGEN_ERROR &&
        puntoComprobar.y <= Math.max(puntoInicial.y, puntoFinal.y) + MARGEN_ERROR;

    return estanAlineados && estaDentroDelSegmento;
}


// Comprueba si dos segmentos se intersectan.
export function comprobarInterseccionSegmentos(primerSegmento, segundoSegmento) {

    const puntoInicialPrimerSegmento = primerSegmento.inicio;
    const puntoFinalPrimerSegmento = primerSegmento.fin;

    const puntoInicialSegundoSegmento = segundoSegmento.inicio;
    const puntoFinalSegundoSegmento = segundoSegmento.fin;

    const orientacionSegundoInicio =
        calcularOrientacion(
            puntoInicialPrimerSegmento,
            puntoFinalPrimerSegmento,
            puntoInicialSegundoSegmento
        );

    const orientacionSegundoFinal =
        calcularOrientacion(
            puntoInicialPrimerSegmento,
            puntoFinalPrimerSegmento,
            puntoFinalSegundoSegmento
        );

    const orientacionPrimerInicio =
        calcularOrientacion(
            puntoInicialSegundoSegmento,
            puntoFinalSegundoSegmento,
            puntoInicialPrimerSegmento
        );

    const orientacionPrimerFinal =
        calcularOrientacion(
            puntoInicialSegundoSegmento,
            puntoFinalSegundoSegmento,
            puntoFinalPrimerSegmento
        );

    // Comprueba si se cruzan propiamente.
    const seCruzanPropiamente =
        orientacionSegundoInicio * orientacionSegundoFinal < 0 &&
        orientacionPrimerInicio * orientacionPrimerFinal < 0;

    if (seCruzanPropiamente) {
        return true;
    }

    // Comprueba también los casos de puntos alineados o extremos compartidos.
    if (puntoEstaSobreSegmento(
        puntoInicialPrimerSegmento,
        puntoFinalPrimerSegmento,
        puntoInicialSegundoSegmento
    )) return true;

    if (puntoEstaSobreSegmento(
        puntoInicialPrimerSegmento,
        puntoFinalPrimerSegmento,
        puntoFinalSegundoSegmento
    )) return true;

    if (puntoEstaSobreSegmento(
        puntoInicialSegundoSegmento,
        puntoFinalSegundoSegmento,
        puntoInicialPrimerSegmento
    )) return true;

    if (puntoEstaSobreSegmento(
        puntoInicialSegundoSegmento,
        puntoFinalSegundoSegmento,
        puntoFinalPrimerSegmento
    )) return true;

    return false;
}
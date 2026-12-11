
import { evaluarRuta } from "../utilidades/evaluacion.js";


// Comprueba si una solución domina a otra.
function domina(solucionA, solucionB) {

    const esMejorOIgual =
        solucionA.distancia <= solucionB.distancia &&
        solucionA.riesgo <= solucionB.riesgo &&
        solucionA.recargas <= solucionB.recargas;

    const esMejorEnAlgo =
        solucionA.distancia < solucionB.distancia ||
        solucionA.riesgo < solucionB.riesgo ||
        solucionA.recargas < solucionB.recargas;

    return esMejorOIgual && esMejorEnAlgo;
}


// Añade una solución si no está dominada por otra.
function actualizarFrentePareto(frentePareto, nuevaSolucion) {

    if (frentePareto.some(solucion => domina(solucion, nuevaSolucion))) {
        return;
    }

    const solucionesNoDominadas = frentePareto.filter(
        solucion => !domina(nuevaSolucion, solucion)
    );

    solucionesNoDominadas.push(nuevaSolucion);

    frentePareto.length = 0;
    frentePareto.push(...solucionesNoDominadas);
}


// Algoritmo de backtracking con poda.
export function branchAndBound(instancia, grafo, limiteNodos = 50000) {

    const frentePareto = [];

    const destinos = instancia.destinos.map(destino => destino.id);

    let nodosExplorados = 0;
    let ramasPodadas = 0;

    function explorar(rutaActual, destinosPendientes) {

        if (nodosExplorados >= limiteNodos) {
            return;
        }

        nodosExplorados++;

        // Evaluamos el recorrido parcial para comprobar su viabilidad.
        const evaluacionParcial = evaluarRuta(
            rutaActual,
            grafo,
            instancia
        );

        if (!evaluacionParcial.valida) {
            ramasPodadas++;
            return;
        }

        // Si ya tenemos una solución completa que domina el coste
        // acumulado, ninguna continuación podrá mejorarla.
        const ramaDominada = frentePareto.some(solucion =>
            domina(solucion, evaluacionParcial)
        );

        if (ramaDominada) {
            ramasPodadas++;
            return;
        }

        // Si no quedan destinos, volvemos al HUB.
        if (destinosPendientes.length === 0) {

            const rutaCompleta = [...rutaActual, "HUB"];

            const resultado = evaluarRuta(
                rutaCompleta,
                grafo,
                instancia
            );

            if (resultado.valida) {
                actualizarFrentePareto(frentePareto, resultado);
            }

            return;
        }

        // Probamos cada uno de los destinos pendientes.
        for (const destino of destinosPendientes) {

            const nuevaRuta = [...rutaActual, destino];

            const nuevosDestinosPendientes =
                destinosPendientes.filter(
                    destinoPendiente => destinoPendiente !== destino
                );

            explorar(nuevaRuta, nuevosDestinosPendientes);

            if (nodosExplorados >= limiteNodos) {
                break;
            }
        }
    }

    explorar(["HUB"], destinos);

    return {
        algoritmo: "Branch and Bound",
        soluciones: frentePareto,
        nodosExplorados,
        ramasPodadas
    };
}

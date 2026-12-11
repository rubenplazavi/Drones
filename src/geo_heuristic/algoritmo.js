
import { evaluarRuta } from "../utilidades/evaluacion.js";

// Heurística geométrica de vecino más cercano
export function heuristicaGeometrica(instancia, grafo) {

    let mejorSolucion = null;
    const maxIntentos = 100;

    // Probamos distintas formas de construir la ruta
    for (let intento = 0; intento < maxIntentos; intento++) {

        const destinosPendientes = instancia.destinos.map(
            destino => destino.id
        );

        const ordenDestinos = [];
        let resultadoActual = null;
        let rutaBloqueada = false;

        // Repetimos hasta visitar todos los destinos
        while (destinosPendientes.length > 0) {

            const candidatos = [];

            // Probamos todos los destinos pendientes
            for (const destino of destinosPendientes) {

                const posibleOrden = [...ordenDestinos, destino];

                // Comprobamos también el posible regreso al HUB
                const posibleRuta = [
                    "HUB",
                    ...posibleOrden,
                    "HUB"
                ];

                const resultado = evaluarRuta(
                    posibleRuta,
                    grafo,
                    instancia
                );

                // Descartamos las rutas que no sean válidas
                if (!resultado.valida) continue;

                // Calculamos una puntuación con los tres objetivos
                const coste =
                    0.5 * resultado.distancia +
                    0.3 * resultado.riesgo +
                    0.2 * (resultado.recargas * 10);

                candidatos.push({
                    destino,
                    resultado,
                    coste
                });
            }

            // Si no hay candidatos, este intento ha fallado
            if (candidatos.length === 0) {
                rutaBloqueada = true;
                break;
            }

            // Ordenamos por la puntuación calculada
            candidatos.sort((a, b) => a.coste - b.coste);

            // Elegimos aleatoriamente entre los tres mejores
            const mejoresCandidatos = candidatos.slice(0, 3);

            const indiceAleatorio = Math.floor(
                Math.random() * mejoresCandidatos.length
            );

            const candidatoElegido =
                mejoresCandidatos[indiceAleatorio];

            // Añadimos el destino elegido
            ordenDestinos.push(candidatoElegido.destino);

            destinosPendientes.splice(
                destinosPendientes.indexOf(candidatoElegido.destino),
                1
            );

            resultadoActual = candidatoElegido.resultado;
        }

        // Si no hemos podido visitar todos los destinos, repetimos
        if (rutaBloqueada) continue;

        // Evaluamos la ruta completa
        const rutaCompleta = [
            "HUB",
            ...ordenDestinos,
            "HUB"
        ];

        const resultadoFinal = evaluarRuta(
            rutaCompleta,
            grafo,
            instancia
        );

        if (!resultadoFinal.valida) continue;

        const solucion = {
            algoritmo: "Heurística geométrica",
            valida: true,
            ...resultadoFinal,
            ordenDestinos
        };

        // Guardamos la solución con menor distancia
        if (
            mejorSolucion === null ||
            solucion.distancia < mejorSolucion.distancia
        ) {
            mejorSolucion = solucion;
        }
    }

    if (mejorSolucion !== null) {
        return mejorSolucion;
    }

    return {
        algoritmo: "Heurística geométrica",
        valida: false,
        motivo: "No se ha encontrado una ruta válida después de varios intentos."
    };
}

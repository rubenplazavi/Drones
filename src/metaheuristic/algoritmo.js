
import { evaluarRuta } from "../utilidades/evaluacion.js";

// Genera un vecino intercambiando dos destinos
function generarVecino(ruta) {
    const nuevaRuta = [...ruta];

    if (nuevaRuta.length < 2) return nuevaRuta;

    const primeraPosicion = Math.floor(Math.random() * nuevaRuta.length);
    let segundaPosicion = Math.floor(Math.random() * nuevaRuta.length);

    while (segundaPosicion === primeraPosicion) {
        segundaPosicion = Math.floor(Math.random() * nuevaRuta.length);
    }

    [nuevaRuta[primeraPosicion], nuevaRuta[segundaPosicion]] =
        [nuevaRuta[segundaPosicion], nuevaRuta[primeraPosicion]];

    return nuevaRuta;
}

// Evalúa una ruta completa
function evaluarSolucion(ordenDestinos, grafo, instancia) {
    const rutaCompleta = ["HUB", ...ordenDestinos, "HUB"];

    const resultado = evaluarRuta(rutaCompleta, grafo, instancia);

    if (!resultado.valida) return null;

    return {
        ...resultado,
        ordenDestinos: [...ordenDestinos]
    };
}

// Comprueba si una solución domina a otra
function domina(solucionA, solucionB) {
    const mejorOIgual =
        solucionA.distancia <= solucionB.distancia &&
        solucionA.riesgo <= solucionB.riesgo &&
        solucionA.recargas <= solucionB.recargas;

    const estrictamenteMejor =
        solucionA.distancia < solucionB.distancia ||
        solucionA.riesgo < solucionB.riesgo ||
        solucionA.recargas < solucionB.recargas;

    return mejorOIgual && estrictamenteMejor;
}

// Mantiene únicamente las soluciones no dominadas
function actualizarFrentePareto(frentePareto, nuevaSolucion) {
    const repetida = frentePareto.some(solucion =>
        solucion.distancia === nuevaSolucion.distancia &&
        solucion.riesgo === nuevaSolucion.riesgo &&
        solucion.recargas === nuevaSolucion.recargas
    );

    if (repetida) return frentePareto;

    if (frentePareto.some(solucion => domina(solucion, nuevaSolucion))) {
        return frentePareto;
    }

    const solucionesRestantes = frentePareto.filter(
        solucion => !domina(nuevaSolucion, solucion)
    );

    solucionesRestantes.push(nuevaSolucion);

    return solucionesRestantes;
}

// Combina los tres objetivos en un único valor
function calcularCoste(solucion) {
    return (
        0.5 * solucion.distancia +
        0.3 * solucion.riesgo +
        0.2 * (solucion.recargas * 10)
    );
}

// Genera una ruta inicial comprobando cada destino
function generarRutaInicial(destinos, grafo, instancia) {

    // Probamos varias construcciones para evitar quedarnos
    // con una ruta que no pueda completarse
    for (let intento = 0; intento < 100; intento++) {

        const destinosPendientes = [...destinos];
        const rutaConstruida = [];

        while (destinosPendientes.length > 0) {

            const candidatosValidos = [];

            // Comprobamos qué destinos podemos añadir
            for (const destino of destinosPendientes) {

                const rutaTemporal = [
                    ...rutaConstruida,
                    destino
                ];

                const solucionTemporal = evaluarSolucion(
                    rutaTemporal,
                    grafo,
                    instancia
                );

                if (solucionTemporal) {
                    candidatosValidos.push({
                        destino,
                        coste: calcularCoste(solucionTemporal)
                    });
                }
            }

            // Si no podemos añadir ningún destino,
            // abandonamos este intento y empezamos otro
            if (candidatosValidos.length === 0) {
                break;
            }

            // Ordenamos los candidatos por su coste
            candidatosValidos.sort((a, b) => a.coste - b.coste);

            // Elegimos aleatoriamente entre los tres mejores
            const mejoresCandidatos = candidatosValidos.slice(0, 3);

            const posicionAleatoria = Math.floor(
                Math.random() * mejoresCandidatos.length
            );

            const destinoElegido =
                mejoresCandidatos[posicionAleatoria].destino;

            rutaConstruida.push(destinoElegido);

            // Eliminamos el destino que acabamos de añadir
            const indice = destinosPendientes.indexOf(destinoElegido);
            destinosPendientes.splice(indice, 1);
        }

        // Comprobamos si hemos conseguido completar la ruta
        if (rutaConstruida.length === destinos.length) {

            const solucion = evaluarSolucion(
                rutaConstruida,
                grafo,
                instancia
            );

            if (solucion) return solucion;
        }
    }

    return null;
}

// Algoritmo de recocido simulado
export function recocidoSimulado(
    instancia,
    grafo,
    temperaturaInicial = 100,
    temperaturaFinal = 0.1,
    factorEnfriamiento = 0.998,
    iteracionesMaximas = 5000
) {
    const destinos = instancia.destinos.map(destino => destino.id);

    let frentePareto = [];

    // Generamos una solución inicial constructiva
    const solucionInicial = generarRutaInicial(
        destinos,
        grafo,
        instancia
    );

    if (!solucionInicial) {
        return {
            algoritmo: "Recocido simulado",
            soluciones: [],
            iteraciones: 0,
            valida: false
        };
    }

    let solucionActual = solucionInicial;
    let temperatura = temperaturaInicial;
    let iteraciones = 0;

    frentePareto = actualizarFrentePareto(
        frentePareto,
        solucionActual
    );

    // Repetimos mientras la temperatura no llegue al límite
    while (
        temperatura > temperaturaFinal &&
        iteraciones < iteracionesMaximas
    ) {
        const rutaVecina = generarVecino(
            solucionActual.ordenDestinos
        );

        const solucionVecina = evaluarSolucion(
            rutaVecina,
            grafo,
            instancia
        );

        if (solucionVecina) {

            frentePareto = actualizarFrentePareto(
                frentePareto,
                solucionVecina
            );

            const costeActual = calcularCoste(solucionActual);
            const costeVecino = calcularCoste(solucionVecina);

            const diferencia = costeVecino - costeActual;

            // Si mejora, aceptamos directamente la nueva solución
            if (diferencia < 0) {
                solucionActual = solucionVecina;
            } else {

                // Si empeora, podemos aceptarla con cierta probabilidad
                const probabilidadAceptacion = Math.exp(
                    -diferencia / temperatura
                );

                if (Math.random() < probabilidadAceptacion) {
                    solucionActual = solucionVecina;
                }
            }
        }

        // Reducimos la temperatura
        temperatura *= factorEnfriamiento;
        iteraciones++;
    }

    return {
        algoritmo: "Recocido simulado",
        soluciones: frentePareto,
        iteraciones,
        temperaturaFinal: Number(temperatura.toFixed(4)),
        valida: true
    };
}

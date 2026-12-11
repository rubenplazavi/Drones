
/*
 * Evalúa una ruta y busca estaciones de carga cuando son necesarias.
 */

export function evaluarRuta(ruta, grafo, instancia) {

    let distanciaTotal = 0;
    let riesgoTotal = 0;
    let numeroRecargas = 0;

    let bateriaDisponible = instancia.bateriaMaxima;

    const rutaCompleta = [ruta[0]];

    // Recorremos los desplazamientos entre los puntos obligatorios.
    for (let indice = 0; indice < ruta.length - 1; indice++) {

        const puntoOrigen = ruta[indice];
        const puntoDestino = ruta[indice + 1];

        // Buscamos el mejor trayecto entre ambos puntos.
        const mejorTrayecto = buscarMejorTrayecto(
            puntoOrigen,
            puntoDestino,
            bateriaDisponible,
            grafo,
            instancia
        );

        // Si no encontramos ningún trayecto viable, rechazamos la ruta.
        if (!mejorTrayecto) {
            return {
                valida: false,
                motivo: `No existe un trayecto viable entre ${puntoOrigen} y ${puntoDestino}`
            };
        }

        // Acumulamos los resultados del trayecto.
        distanciaTotal += mejorTrayecto.distancia;
        riesgoTotal += mejorTrayecto.riesgo;
        numeroRecargas += mejorTrayecto.recargas;

        // Actualizamos la batería restante.
        bateriaDisponible = mejorTrayecto.bateriaRestante;

        // Añadimos las estaciones utilizadas y el destino.
        rutaCompleta.push(...mejorTrayecto.ruta.slice(1));
    }

    return {
        valida: true,
        ruta: rutaCompleta,
        distancia: Number(distanciaTotal.toFixed(2)),
        riesgo: Number(riesgoTotal.toFixed(2)),
        recargas: numeroRecargas,
        bateriaRestante: Number(bateriaDisponible.toFixed(2))
    };
}


/*
 * Busca un trayecto entre dos puntos obligatorios.
 * Puede utilizar estaciones de carga como puntos intermedios.
 */
function buscarMejorTrayecto(
    puntoOrigen,
    puntoDestino,
    bateriaInicial,
    grafo,
    instancia
) {

    const estaciones = new Set(
        instancia.estaciones.map(estacion => estacion.id)
    );

    let mejorTrayecto = null;

    // Exploramos las posibles combinaciones de estaciones.
    function explorar(
        puntoActual,
        bateriaActual,
        rutaActual,
        distanciaAcumulada,
        riesgoAcumulado,
        recargasAcumuladas,
        estacionesVisitadas
    ) {

        // Hemos llegado al destino.
        if (puntoActual === puntoDestino) {

            const candidato = {
                ruta: rutaActual,
                distancia: distanciaAcumulada,
                riesgo: riesgoAcumulado,
                recargas: recargasAcumuladas,
                bateriaRestante: bateriaActual
            };

            if (esMejorTrayecto(candidato, mejorTrayecto)) {
                mejorTrayecto = candidato;
            }

            return;
        }

        // Obtenemos las conexiones disponibles desde el punto actual.
        const conexiones = grafo[puntoActual] || [];

        for (const conexion of conexiones) {

            const siguientePunto = conexion.destino;

            // Solo permitimos estaciones o el destino obligatorio.
            if (
                siguientePunto !== puntoDestino &&
                !estaciones.has(siguientePunto)
            ) {
                continue;
            }

            // Evitamos repetir estaciones en el mismo trayecto.
            if (estacionesVisitadas.has(siguientePunto)) {
                continue;
            }

            // Comprobamos si tenemos batería suficiente.
            if (conexion.consumoBateria > bateriaActual + 0.000000001) {
                continue;
            }

            let nuevaBateria =
                bateriaActual - conexion.consumoBateria;

            let nuevasRecargas = recargasAcumuladas;

            const nuevasEstacionesVisitadas =
                new Set(estacionesVisitadas);

            // Si llegamos a una estación, recargamos.
            if (estaciones.has(siguientePunto)) {
                nuevaBateria = instancia.bateriaMaxima;
                nuevasRecargas++;

                nuevasEstacionesVisitadas.add(siguientePunto);
            }

            explorar(
                siguientePunto,
                nuevaBateria,
                [...rutaActual, siguientePunto],
                distanciaAcumulada + conexion.distancia,
                riesgoAcumulado + conexion.riesgo,
                nuevasRecargas,
                nuevasEstacionesVisitadas
            );
        }
    }

    explorar(
        puntoOrigen,
        bateriaInicial,
        [puntoOrigen],
        0,
        0,
        0,
        new Set()
    );

    return mejorTrayecto;
}


/*
 * Compara dos trayectos:
 * 1. Menor distancia.
 * 2. Menor riesgo si la distancia empata.
 * 3. Menos recargas si también empata el riesgo.
 */
function esMejorTrayecto(candidato, mejorTrayecto) {

    if (!mejorTrayecto) {
        return true;
    }

    if (candidato.distancia < mejorTrayecto.distancia - 0.000000001) {
        return true;
    }

    if (Math.abs(candidato.distancia - mejorTrayecto.distancia) < 0.000000001) {

        if (candidato.riesgo < mejorTrayecto.riesgo - 0.000000001) {
            return true;
        }

        if (
            Math.abs(candidato.riesgo - mejorTrayecto.riesgo) < 0.000000001 &&
            candidato.recargas < mejorTrayecto.recargas
        ) {
            return true;
        }
    }

    return false;
}

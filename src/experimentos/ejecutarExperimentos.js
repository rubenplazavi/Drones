
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { performance } from "node:perf_hooks";

import { construirGrafo } from "../utilidades/grafo.js";
import { branchAndBound } from "../exact_bb/algoritmo.js";
import { recocidoSimulado } from "../metaheuristic/algoritmo.js";
import { heuristicaGeometrica } from "../geo_heuristic/algoritmo.js";

const NUMERO_EJECUCIONES = 5;
const LIMITE_NODOS = 50000;

const INSTANCIAS = [10, 15, 20, 25];

// Convierte un valor en una celda válida de CSV.
function escaparCSV(valor) {
    if (valor === null || valor === undefined) {
        return "";
    }

    const texto = String(valor);
    return `"${texto.replaceAll('"', '""')}"`;
}

// Calcula la normalización de los objetivos.
function normalizarSolucion(solucion, numeroDestinos, numeroEstaciones) {
    const limiteDistancia =
        (numeroDestinos + 1) * Math.sqrt(2) * 100;

    const limiteRiesgo = numeroDestinos + 1;

    const limiteRecargas = Math.max(
        1,
        (numeroDestinos + 1) * Math.max(1, numeroEstaciones)
    );

    return {
        distancia: solucion.distancia / limiteDistancia,
        riesgo: solucion.riesgo / limiteRiesgo,
        recargas: solucion.recargas / limiteRecargas
    };
}

// Calcula el área de unión de rectángulos en dos dimensiones.
function calcularArea2D(puntos, referencia) {
    const valoresY = [
        ...new Set([
            ...puntos.map(punto => punto.riesgo),
            referencia
        ])
    ].sort((a, b) => a - b);

    let area = 0;

    for (let i = 0; i < valoresY.length - 1; i++) {
        const inicioY = valoresY[i];
        const finY = valoresY[i + 1];

        const puntosActivos = puntos.filter(
            punto => punto.riesgo <= inicioY
        );

        if (puntosActivos.length === 0) continue;

        const menorZ = Math.min(
            ...puntosActivos.map(punto => punto.recargas)
        );

        area += (finY - inicioY) * (referencia - menorZ);
    }

    return area;
}

// Calcula el hypervolume para tres objetivos.
function calcularHypervolume(puntos) {
    if (puntos.length === 0) return 0;

    const referencia = 1.1;

    const valoresX = [
        ...new Set([
            ...puntos.map(punto => punto.distancia),
            referencia
        ])
    ].sort((a, b) => a - b);

    let volumen = 0;

    for (let i = 0; i < valoresX.length - 1; i++) {
        const inicioX = valoresX[i];
        const finX = valoresX[i + 1];

        const puntosActivos = puntos.filter(
            punto => punto.distancia <= inicioX
        );

        if (puntosActivos.length === 0) continue;

        const area = calcularArea2D(
            puntosActivos,
            referencia
        );

        volumen += (finX - inicioX) * area;
    }

    return volumen;
}

// Calcula la diversidad media entre las soluciones.
function calcularDiversidad(puntos) {
    if (puntos.length < 2) return 0;

    let sumaDistancias = 0;
    let numeroPares = 0;

    for (let i = 0; i < puntos.length; i++) {
        for (let j = i + 1; j < puntos.length; j++) {
            const distancia = Math.sqrt(
                Math.pow(
                    puntos[i].distancia - puntos[j].distancia,
                    2
                ) +
                Math.pow(
                    puntos[i].riesgo - puntos[j].riesgo,
                    2
                ) +
                Math.pow(
                    puntos[i].recargas - puntos[j].recargas,
                    2
                )
            );

            sumaDistancias += distancia;
            numeroPares++;
        }
    }

    return sumaDistancias / numeroPares;
}

// Obtiene las soluciones de los diferentes algoritmos.
function obtenerSoluciones(resultado) {
    if (Array.isArray(resultado.soluciones)) {
        return resultado.soluciones;
    }

    if (resultado.valida) {
        return [resultado];
    }

    return [];
}

// Ejecuta un algoritmo y mide su tiempo y memoria.
function ejecutarMedicion(funcion) {
    if (global.gc) {
        global.gc();
    }

    const memoriaInicial = process.memoryUsage().heapUsed;
    const tiempoInicial = performance.now();

    const resultado = funcion();

    const tiempoFinal = performance.now();
    const memoriaFinal = process.memoryUsage().heapUsed;

    return {
        resultado,
        tiempo: tiempoFinal - tiempoInicial,
        memoriaInicial: memoriaInicial / (1024 * 1024),
        memoriaFinal: memoriaFinal / (1024 * 1024),
        memoriaDiferencia:
            (memoriaFinal - memoriaInicial) / (1024 * 1024)
    };
}

// Ejecuta todos los experimentos.
async function ejecutarExperimentos() {
    const resultadosResumen = [];
    const resultadosSoluciones = [];

    const algoritmos = [
        {
            nombre: "Branch and Bound",
            ejecutar: (instancia, grafo) =>
                branchAndBound(instancia, grafo, LIMITE_NODOS)
        },
        {
            nombre: "Recocido simulado",
            ejecutar: (instancia, grafo) =>
                recocidoSimulado(instancia, grafo)
        },
        {
            nombre: "Heuristica geometrica",
            ejecutar: (instancia, grafo) =>
                heuristicaGeometrica(instancia, grafo)
        }
    ];

    for (const numeroDestinos of INSTANCIAS) {
        console.log(
            `\n=======================================`
        );
        console.log(`INSTANCIA CON ${numeroDestinos} DESTINOS`);
        console.log(
            `=======================================\n`
        );

        const rutaArchivo = new URL(
            `../../datos/instancia_${numeroDestinos}.json`,
            import.meta.url
        );

        const contenido = await readFile(rutaArchivo, "utf8");
        const instancia = JSON.parse(contenido);

        // Construimos el grafo una sola vez por instancia.
        const grafo = construirGrafo(instancia);

        for (const algoritmo of algoritmos) {
            console.log(`\nAlgoritmo: ${algoritmo.nombre}`);

            for (
                let ejecucion = 1;
                ejecucion <= NUMERO_EJECUCIONES;
                ejecucion++
            ) {
                console.log(
                    `  Ejecución ${ejecucion}/${NUMERO_EJECUCIONES}`
                );

                try {
                    const medicion = ejecutarMedicion(() =>
                        algoritmo.ejecutar(instancia, grafo)
                    );

                    const resultado = medicion.resultado;
                    const soluciones = obtenerSoluciones(resultado);

                    const puntosNormalizados = soluciones
                        .filter(solucion =>
                            Number.isFinite(solucion.distancia) &&
                            Number.isFinite(solucion.riesgo) &&
                            Number.isFinite(solucion.recargas)
                        )
                        .map(solucion =>
                            normalizarSolucion(
                                solucion,
                                numeroDestinos,
                                instancia.estaciones.length
                            )
                        );

                    const hypervolume =
                        calcularHypervolume(puntosNormalizados);

                    const diversidad =
                        calcularDiversidad(puntosNormalizados);

                    // Guardamos cada solución encontrada.
                    for (let i = 0; i < soluciones.length; i++) {
                        const solucion = soluciones[i];

                        resultadosSoluciones.push([
                            numeroDestinos,
                            algoritmo.nombre,
                            ejecucion,
                            i + 1,
                            solucion.distancia,
                            solucion.riesgo,
                            solucion.recargas,
                            JSON.stringify(
                                solucion.rutaAmpliada ??
                                solucion.ruta ??
                                solucion.ordenDestinos ??
                                []
                            )
                        ]);
                    }

                    // Guardamos el resumen de esta ejecución.
                    resultadosResumen.push([
                        numeroDestinos,
                        algoritmo.nombre,
                        ejecucion,
                        medicion.tiempo.toFixed(3),
                        medicion.memoriaInicial.toFixed(3),
                        medicion.memoriaFinal.toFixed(3),
                        medicion.memoriaDiferencia.toFixed(3),
                        soluciones.length,
                        hypervolume.toFixed(6),
                        diversidad.toFixed(6),
                        resultado.nodosExplorados ?? "",
                        resultado.ramasPodadas ?? "",
                        resultado.iteraciones ?? "",
                        resultado.valida === false ? "No" : "Si"
                    ]);

                } catch (error) {
                    console.error(
                        `Error en ${algoritmo.nombre}:`,
                        error.message
                    );

                    resultadosResumen.push([
                        numeroDestinos,
                        algoritmo.nombre,
                        ejecucion,
                        "",
                        "",
                        "",
                        "",
                        0,
                        0,
                        0,
                        "",
                        "",
                        "",
                        "Error"
                    ]);
                }
            }
        }
    }

    // Creamos la carpeta de resultados si no existe.
    const carpetaResultados = new URL(
        "../../resultados/",
        import.meta.url
    );

    await mkdir(carpetaResultados, { recursive: true });

    const cabeceraResumen = [
        "instancia",
        "algoritmo",
        "ejecucion",
        "tiempo_ms",
        "memoria_inicial_mb",
        "memoria_final_mb",
        "memoria_diferencia_mb",
        "numero_soluciones",
        "hypervolume",
        "diversidad",
        "nodos_explorados",
        "ramas_podadas",
        "iteraciones",
        "estado"
    ];

    const cabeceraSoluciones = [
        "instancia",
        "algoritmo",
        "ejecucion",
        "numero_solucion",
        "distancia",
        "riesgo",
        "recargas",
        "ruta"
    ];

    const csvResumen = [
        cabeceraResumen,
        ...resultadosResumen
    ].map(fila => fila.map(escaparCSV).join(";")).join("\n");

    const csvSoluciones = [
        cabeceraSoluciones,
        ...resultadosSoluciones
    ].map(fila => fila.map(escaparCSV).join(";")).join("\n");

    await writeFile(
        new URL("resumen_experimentos.csv", carpetaResultados),
        csvResumen,
        "utf8"
    );

    await writeFile(
        new URL("soluciones_experimentos.csv", carpetaResultados),
        csvSoluciones,
        "utf8"
    );

    console.log("\n=======================================");
    console.log("EXPERIMENTOS FINALIZADOS");
    console.log("=======================================");
    console.log("Archivos generados:");
    console.log("- resultados/resumen_experimentos.csv");
    console.log("- resultados/soluciones_experimentos.csv");
}

ejecutarExperimentos();

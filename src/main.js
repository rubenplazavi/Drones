import { readFile } from "node:fs/promises";
import { construirGrafo } from "./utilidades/grafo.js";
import { evaluarRuta } from "./utilidades/evaluacion.js";
import { branchAndBound } from "./exact_bb/algoritmo.js";
import { recocidoSimulado } from "./metaheuristic/algoritmo.js";
import { heuristicaGeometrica } from "./geo_heuristic/algoritmo.js";


// Leemos el archivo JSON.
const contenidoArchivo = await readFile(
    new URL("../datos/instancia_10.json", import.meta.url),
    "utf8"
);

// Convertimos el contenido a un objeto JavaScript.
const instancia = JSON.parse(contenidoArchivo);

// Construimos el grafo.
const grafo = construirGrafo(instancia);

// Mostramos el resultado.
console.log("GRAFO GENERADO:\n");

console.log(JSON.stringify(grafo, null, 4));
const rutaPrueba = ["HUB", "A", "B", "C", "D", "HUB"];
console.log("\nEJECUTANDO BACKTRACKING...\n");

const resultadoBacktracking = branchAndBound(
    instancia,
    grafo,
    50000
);

console.log(resultadoBacktracking);

// const resultado = evaluarRuta(rutaPrueba, grafo);
const resultado = evaluarRuta(rutaPrueba, grafo, instancia);

console.log("\nEVALUACIÓN DE LA RUTA:\n");
console.log(resultado);

console.log("\nBACKTRACKING CON PODA:\n");

const resultadoMetaheuristica = recocidoSimulado(
    instancia,
    grafo
);

console.log("\n--- RECOCIDO SIMULADO ---");
console.log(JSON.stringify(resultadoMetaheuristica, null, 2));

const resultadoGeometrico = heuristicaGeometrica(instancia, grafo);

console.log("\n--- HEURÍSTICA GEOMÉTRICA ---");
console.log(JSON.stringify(resultadoGeometrico, null, 2));
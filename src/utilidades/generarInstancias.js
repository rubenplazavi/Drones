
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Generador aleatorio con semilla para repetir los mismos mapas.
function crearGeneradorAleatorio(semilla) {
    let estado = semilla;

    return function () {
        estado = (estado * 1664525 + 1013904223) % 4294967296;
        return estado / 4294967296;
    };
}

// Comprueba si un punto está dentro de un polígono.
function puntoDentroDelPoligono(punto, poligono) {
    let dentro = false;

    for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
        const actual = poligono[i];
        const anterior = poligono[j];

        const cruza =
            (actual.y > punto.y) !== (anterior.y > punto.y) &&
            punto.x <
                ((anterior.x - actual.x) * (punto.y - actual.y)) /
                (anterior.y - actual.y) + actual.x;

        if (cruza) dentro = !dentro;
    }

    return dentro;
}

// Genera una instancia con el número de destinos indicado.
function generarInstancia(numeroDestinos, semilla) {
    const aleatorio = crearGeneradorAleatorio(semilla);

    const hub = {
        id: "HUB",
        x: 50,
        y: 50
    };

    // Tres zonas rectangulares restringidas.
    const zonasRestringidas = [
        [
            { x: 22, y: 20 },
            { x: 38, y: 20 },
            { x: 38, y: 40 },
            { x: 22, y: 40 }
        ],
        [
            { x: 62, y: 15 },
            { x: 80, y: 15 },
            { x: 80, y: 35 },
            { x: 62, y: 35 }
        ],
        [
            { x: 35, y: 70 },
            { x: 55, y: 70 },
            { x: 55, y: 88 },
            { x: 35, y: 88 }
        ]
    ];

    // Generamos destinos con distribución uniforme.
    const destinos = [];

    while (destinos.length < numeroDestinos) {
        const nuevoDestino = {
            id: `D${destinos.length + 1}`,
            x: Number((aleatorio() * 100).toFixed(2)),
            y: Number((aleatorio() * 100).toFixed(2))
        };

        // No permitimos destinos dentro de zonas restringidas.
        const estaEnZonaProhibida = zonasRestringidas.some(
            zona => puntoDentroDelPoligono(nuevoDestino, zona)
        );

        if (!estaEnZonaProhibida) {
            destinos.push(nuevoDestino);
        }
    }

    // Estaciones de recarga distribuidas por el mapa.
    const estaciones = [
        { id: "E1", x: 15, y: 15 },
        { id: "E2", x: 85, y: 15 },
        { id: "E3", x: 15, y: 85 },
        { id: "E4", x: 85, y: 85 }
    ];

    return {
        hub,
        destinos,
        estaciones,
        bateriaMaxima: 1000,
        zonasRestringidas
    };
}

// Guardamos los cuatro escenarios en la carpeta datos.
async function guardarInstancias() {
    const rutaDatos = path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        "../../datos"
    );

    await fs.mkdir(rutaDatos, { recursive: true });

    const tamanos = [10, 15, 20, 25];

    for (const numeroDestinos of tamanos) {
        const instancia = generarInstancia(numeroDestinos, 42 + numeroDestinos);

        const contenido = JSON.stringify(instancia, null, 4);
        const nombreArchivo = `instancia_${numeroDestinos}.json`;

        await fs.writeFile(
            path.join(rutaDatos, nombreArchivo),
            contenido,
            "utf8"
        );

        console.log(`Generada ${nombreArchivo}`);
        
        // Mantenemos instancia.json como escenario inicial de 10 destinos.
        if (numeroDestinos === 10) {
            await fs.writeFile(
                path.join(rutaDatos, "instancia.json"),
                contenido,
                "utf8"
            );
        }
    }
}

guardarInstancias().catch(error => {
    console.error("Error al generar las instancias:", error);
});

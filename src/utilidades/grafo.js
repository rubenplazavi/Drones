
import {
    segmentoAtraviesaZonasRestringidas
} from "../geometria/poligonos.js";

export function calcularDistancia(puntoOrigen, puntoDestino) {
    const diferenciaX = puntoDestino.x - puntoOrigen.x;
    const diferenciaY = puntoDestino.y - puntoOrigen.y;

    return Math.sqrt(
        diferenciaX * diferenciaX + diferenciaY * diferenciaY
    );
}

// Calcula la distancia mínima entre un punto y un segmento.
function distanciaPuntoSegmento(punto, inicio, fin) {
    const diferenciaX = fin.x - inicio.x;
    const diferenciaY = fin.y - inicio.y;

    const longitudCuadrado =
        diferenciaX * diferenciaX + diferenciaY * diferenciaY;

    if (longitudCuadrado === 0) {
        return calcularDistancia(punto, inicio);
    }

    let posicion =
        ((punto.x - inicio.x) * diferenciaX +
         (punto.y - inicio.y) * diferenciaY) / longitudCuadrado;

    posicion = Math.max(0, Math.min(1, posicion));

    const puntoMasCercano = {
        x: inicio.x + posicion * diferenciaX,
        y: inicio.y + posicion * diferenciaY
    };

    return calcularDistancia(punto, puntoMasCercano);
}

// Calcula la distancia mínima entre un punto y el borde de un polígono.
function distanciaPuntoPoligono(punto, poligono) {
    let distanciaMinima = Infinity;

    for (let i = 0; i < poligono.length; i++) {
        const inicio = poligono[i];
        const fin = poligono[(i + 1) % poligono.length];

        const distancia = distanciaPuntoSegmento(punto, inicio, fin);

        if (distancia < distanciaMinima) {
            distanciaMinima = distancia;
        }
    }

    return distanciaMinima;
}

// Calcula el riesgo usando la distancia a las zonas restringidas.
function calcularRiesgo(puntoOrigen, puntoDestino, zonasRestringidas) {
    let distanciaMinima = Infinity;

    for (const zona of zonasRestringidas) {
        const distanciaOrigen = distanciaPuntoPoligono(puntoOrigen, zona);
        const distanciaDestino = distanciaPuntoPoligono(puntoDestino, zona);

        distanciaMinima = Math.min(
            distanciaMinima,
            distanciaOrigen,
            distanciaDestino
        );
    }

    if (distanciaMinima === Infinity) {
        return 0;
    }

    return 1 / (1 + distanciaMinima);
}

export function construirGrafo(instancia) {
    const puntos = [
        { ...instancia.hub, tipo: "hub" },
        ...instancia.destinos.map(destino => ({
            ...destino,
            tipo: "destino"
        })),
        ...instancia.estaciones.map(estacion => ({
            ...estacion,
            tipo: "estacion"
        }))
    ];

    const grafo = {};

    for (const punto of puntos) {
        grafo[punto.id] = [];
    }

    for (const puntoOrigen of puntos) {
        for (const puntoDestino of puntos) {
            if (puntoOrigen.id === puntoDestino.id) {
                continue;
            }

            const segmento = {
                inicio: puntoOrigen,
                fin: puntoDestino
            };

            const atraviesaZonaProhibida =
                segmentoAtraviesaZonasRestringidas(
                    segmento,
                    instancia.zonasRestringidas
                );

            if (atraviesaZonaProhibida) {
                continue;
            }

            const distancia = calcularDistancia(
                puntoOrigen,
                puntoDestino
            );

            const riesgo = calcularRiesgo(
                puntoOrigen,
                puntoDestino,
                instancia.zonasRestringidas
            );

            const consumoBateria = distancia * 10;

            grafo[puntoOrigen.id].push({
                destino: puntoDestino.id,
                distancia: Number(distancia.toFixed(2)),
                riesgo: Number(riesgo.toFixed(4)),
                consumoBateria: Number(consumoBateria.toFixed(2))
            });
        }
    }

    return grafo;
}

//función para detectar cruce de por zonas no-fly (cruce entre segmentos)ç
//nos va a ayudar a detectar giros, intersecciones o alineación entre puntos
export function calcularOrientacion(puntoInicial, puntoFinal, puntoComprobar) {

    const productoVectorial =
        (puntoFinal.x - puntoInicial.x) * (puntoComprobar.y - puntoInicial.y) -
        (puntoFinal.y - puntoInicial.y) * (puntoComprobar.x - puntoInicial.x);

    return productoVectorial;
}
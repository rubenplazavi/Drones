# Planificación multiobjetivo de rutas de drones

## 1. Descripción del proyecto

Este proyecto desarrolla una solución al problema de planificación de rutas de drones en entornos urbanos.

El objetivo es encontrar rutas que permitan salir desde un punto inicial (HUB), visitar todos los destinos y regresar al punto de partida, respetando las restricciones del entorno y la capacidad de batería del dron.

Se tienen en cuenta tres objetivos:

- Minimizar la distancia total recorrida.
- Minimizar el riesgo asociado a las zonas restringidas.
- Minimizar el número de recargas necesarias.

Para resolver el problema se han implementado y comparado tres algoritmos.

## 2. Algoritmos implementados

### Branch and Bound

Realiza una búsqueda mediante ramificación y poda. Explora diferentes órdenes de visita de los destinos y descarta aquellas ramas que no pueden aportar una solución válida o que quedan dominadas por soluciones conocidas.

Se establece un límite de 50.000 nodos explorados para controlar el tiempo de ejecución.

### Heurística geométrica

Construye una ruta utilizando una estrategia de vecino más cercano. En cada paso selecciona el siguiente destino teniendo en cuenta el incremento de distancia y la posibilidad de realizar el trayecto respetando las restricciones.

### Recocido simulado

Utiliza una búsqueda basada en una ruta inicial y genera soluciones vecinas mediante intercambios de dos destinos (2-Swap).

La aceptación de nuevas soluciones se basa en una función de coste ponderada y en un proceso de enfriamiento progresivo.

## 3. Estructura del proyecto

```text
Actividad-Drones/
├── datos/
│   ├── instancia_10.json
│   ├── instancia_15.json
│   ├── instancia_20.json
│   └── instancia_25.json
├── src/
│   ├── geometria/
│   ├── exact_bb/
│   ├── geo_heuristic/
│   ├── metaheuristic/
│   ├── utilidades/
│   ├── experimentos/
│   └── main.js
├── resultados/
│   ├── resumen_experimentos.csv
│   └── soluciones_experimentos.csv
└── package.json
```

## 4. Requisitos

- Node.js.
- Un terminal para ejecutar los comandos.

## 5. Ejecución

Para ejecutar el proyecto, primero hay que situarse en la carpeta raíz.

Para ejecutar los algoritmos sobre la instancia individual configurada en `main.js`:

```bash
npm start
```

Para ejecutar los experimentos sobre las cuatro instancias:

```bash
npm run experimentos
```

El programa realiza cinco ejecuciones de cada algoritmo para cada instancia y guarda los resultados en formato CSV dentro de la carpeta `resultados`.

## 6. Experimentos

Se utilizan cuatro instancias con diferente número de destinos:

| Instancia | Número de destinos |
|---|---:|
| instancia_10 | 10 |
| instancia_15 | 15 |
| instancia_20 | 20 |
| instancia_25 | 25 |

En cada ejecución se registran, entre otros datos:

- Tiempo de ejecución.
- Diferencia de memoria utilizada entre el inicio y el final.
- Número de soluciones encontradas.
- Hypervolume y diversidad del frente de Pareto.
- Nodos explorados y ramas podadas, cuando corresponde.
- Número de iteraciones, cuando corresponde.

## 7. Resultados

Los resultados se almacenan en dos archivos:

- `resumen_experimentos.csv`: contiene las métricas generales de cada ejecución.
- `soluciones_experimentos.csv`: contiene las soluciones encontradas, sus objetivos y las rutas correspondientes.

Los resultados muestran que Branch and Bound encuentra soluciones factibles en las cuatro instancias. Sin embargo, alcanza el límite de 50.000 nodos explorados.

La heurística geométrica y el recocido simulado obtienen resultados en la instancia de 10 destinos, pero no consiguen encontrar soluciones factibles en las instancias de mayor tamaño.

## 8. Observaciones

El rendimiento de los algoritmos depende del tamaño de la instancia y de las restricciones geométricas y de batería.

El límite de nodos de Branch and Bound impide garantizar que se haya explorado todo el espacio de búsqueda. Por tanto, las soluciones obtenidas no deben interpretarse necesariamente como óptimos globales.

Asimismo, los resultados de las cinco ejecuciones permiten comparar los tiempos y la estabilidad de los algoritmos, aunque Branch and Bound y la heurística geométrica son deterministas con la configuración utilizada.

# Fase E · Dictamen

## Decisión: **ACEPTABLE CON CONDICIONES**

## Fundamento

| Criterio | Resultado | Evidencia |
|---|---|---|
| CA-1 Operaciones básicas | Cumple (4/4) | CP-01 a CP-04, CM-01 |
| CA-2 Defectos críticos o altos abiertos | Cumple (0 y 0); **1 defecto medio abierto (D-01)** | `experimento_concurrencia.txt` |
| CA-3 Casos aprobados ≥ 80 % | Cumple (100 %) | `ejecucion_pruebas_automatizadas.txt`, `cli_manual.txt` |
| CA-4 Ejecución 100 % | Cumple (10/10) | ídem |
| CA-5 Cobertura ≥ 80 % por módulo del núcleo | Cumple (91,89 % a 100 %) | `cobertura.txt` |

Información complementaria: las cinco mutaciones inyectadas fueron detectadas (`mutaciones.txt`).

Según la regla fijada en la Fase A antes de probar, cumplir CA-1 a CA-5 con un defecto medio abierto y mitigable conduce a «aceptable con condiciones».

- **No es «aceptable»** porque la fiabilidad ante escrituras simultáneas no está garantizada: en el experimento, una alta informó éxito y no quedó guardada (D-01).
- **No es «requiere correcciones»** porque no hay defectos altos ni críticos. D-01 se clasificó como media porque la pérdida fue silenciosa, pero solo ocurre con acceso simultáneo, fuera del uso previsto (un usuario, un proceso), y se observó en 1 de 3 rondas.

**Alcance del dictamen:** vale para los tres atributos evaluados (adecuación funcional, fiabilidad y mantenibilidad) y para el uso individual desde un solo proceso. No dice nada sobre rendimiento, seguridad ni usabilidad.

## Condiciones para entregar

1. Documentar en el README que el gestor debe usarse desde un solo proceso a la vez (hecho, en «Limitaciones conocidas»).
2. Antes de cualquier uso con varios procesos o compartido, corregir D-01 y repetir el experimento hasta no observar pérdidas ni errores.

## Tres mejoras priorizadas

| Prioridad | Mejora | Riesgo que reduce | Evidencia de cierre |
|---|---|---|---|
| 1 · Alta | Corregir D-01 con un bloqueo de archivo (por ejemplo, creación exclusiva de un archivo `.lock` con reintentos) y registrar los mensajes de error del experimento para diagnosticar la falla visible. | R-03 | Experimento repetido sin pérdidas ni errores en varias rondas |
| 2 · Media | Automatizar pruebas de `cli.js` con procesos hijos y simular fallos de disco para cubrir las líneas 39-40, 58-59 y 67-68 de `storage.js`. | R-02 y cobertura aparente | Cobertura de `cli.js` y de ramas de `storage.js` ≥ 90 % |
| 3 · Media | Integración continua con GitHub Actions que ejecute `npm test` y la cobertura en cada push. | R-05 y regresiones | Ejecución del pipeline en verde en el repositorio |
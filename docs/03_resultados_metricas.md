# Fase D · Ejecución y métricas

Ambiente: Node.js · Windows 11 · PowerShell · ejecución del 05/12/2026.
Las evidencias están en `docs/evidencias/`.

## 1. Resultados por caso

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-01, CP-02, CP-03, CP-04 | Aprobado | `ejecucion_pruebas_automatizadas.txt` |
| CN-01, CN-02, CN-03 | Aprobado | `ejecucion_pruebas_automatizadas.txt` |
| CR-01 | Aprobado | `ejecucion_pruebas_automatizadas.txt` |
| CM-01 | Aprobado | `cli_manual.txt` |
| CM-02 | Aprobado | `cli_manual.txt` |

## 2. Indicadores

| Métrica | Fórmula | Resultado | Criterio | ¿Cumple? |
|---|---|---|---|---|
| Tasa de ejecución | casos ejecutados / casos planificados × 100 | 10 / 10 = **100 %** | CA-4: 100 % | Sí |
| Casos aprobados | casos aprobados / casos ejecutados × 100 | 10 / 10 = **100 %** | CA-3: ≥ 80 % | Sí |
| Operaciones básicas cubiertas | operaciones con caso positivo aprobado / 4 | 4 / 4 = **100 %** | CA-1: 100 % | Sí |
| Cobertura de líneas (núcleo) | líneas ejecutadas / líneas totales | validator 100 % · taskService 100 % · storage 91,89 % | CA-5: ≥ 80 % por módulo | Sí |
| Defectos abiertos por severidad | conteo por severidad | **PENDIENTE** | CA-2: 0 críticos y 0 altos | — |
| *Mutation score* (métrica técnica) | mutaciones detectadas / inyectadas | **5 / 5 = 100 %** | informativo | — |
| Defectos abiertos por severidad | conteo por severidad | Crítica 0 · Alta 0 · **Media 1** · Baja 0 | CA-2: 0 críticos y 0 altos | Sí (con 1 medio abierto) |
| Escrituras simultáneas (métrica técnica) | (esperadas − guardadas) / esperadas | **2 / 240 = 0,83 %** (1 con error visible y 1 perdida en silencio; pérdida en 1 de 3 rondas) | sin pérdida silenciosa | **No** |

## 3. Cobertura de código

| Módulo | Líneas % | Ramas % | Funciones % | Líneas sin cubrir |
|---|---|---|---|---|
| errors.js | 100,00 | 100,00 | 75,00 | — |
| storage.js | 91,89 | 75,00 | 100,00 | 39-40, 58-59, 67-68 |
| taskService.js | 100,00 | 100,00 | 100,00 | — |
| validator.js | 100,00 | 100,00 | 100,00 | — |

**Criterio CA-5 (≥ 80 % de líneas por módulo del núcleo):** cumple en los tres módulos (`validator`, `taskService` y `storage`).

**Interpretación**
- Las líneas sin cubrir de `storage.js` corresponden a los `throw new StorageError(...)` de los fallos de disco: no se pudo leer, no se pudo guardar y no se pudo respaldar un archivo corrupto. Ninguna prueba simula un disco que falla, y por eso las ramas de ese módulo llegan solo al 75 %.
- El 75 % de funciones de `errors.js` es coherente con lo anterior: ninguna prueba provoca un `StorageError`, así que ese error nunca se construye.

**Limitaciones**
- `cli.js` no aparece en la tabla porque ninguna prueba automatizada lo carga. No significa que esté cubierto: solo lo verifican los casos manuales CM-01 y CM-02.
- La fila «all files» de la herramienta (96,94 % de líneas) incluye el propio archivo de pruebas y no se usa para evaluar el criterio.
- Cobertura indica qué líneas se ejecutaron, no si sus resultados se verificaron correctamente. Por eso se complementa con pruebas de mutación.

## 4. Pruebas de mutación

Se inyectaron cinco defectos a propósito, uno por vez, y se ejecutó `npm test` tras cada uno. Evidencia: `docs/evidencias/mutaciones.txt`.

| Mutación | Cambio | Resultado | Prueba que falló |
|---|---|---|---|
| M1 | Límite del título 100 → 101 | Detectada | CN-02 |
| M2 | `remove()` no persiste el cambio | Detectada | CP-04 |
| M3 | Recuperación de archivo corrupto desactivada | Detectada | CR-01 |
| M4 | `validateId` acepta el id 0 | Detectada | CN-03 |
| M5 | El título no se recorta | Detectada | CP-01 y CN-01 |

**Mutation score: 5 / 5 = 100 %.**

**Interpretación:** cada defecto fue detectado por la prueba que protege ese comportamiento, lo que indica que los resultados esperados de los casos no dependen del código que verifican. En M4 la detección dependió de comprobar el tipo de error y no solo su existencia.

**Limitación:** son cinco mutaciones elegidas a mano; es una muestra, no un análisis exhaustivo. Un 100 % indica que las pruebas detectan esos cinco defectos, no que detecten cualquier defecto. No se inyectaron mutaciones en `cli.js`, que no tiene pruebas automatizadas.

## 5. Defectos y hallazgos

**Experimento de escrituras simultáneas.** Dos procesos ejecutaron 40 altas cada uno al mismo tiempo sobre el mismo archivo, en 3 rondas (80 altas esperadas por ronda). Evidencia: `docs/evidencias/experimento_concurrencia.txt`.

| Ronda | Con éxito | Con error visible | Guardadas | Perdidas en silencio |
|---|---|---|---|---|
| 1 | 79 | 1 | 78 | 1 |
| 2 | 80 | 0 | 80 | 0 |
| 3 | 80 | 0 | 80 | 0 |

| ID | Descripción | Severidad | Estado |
|---|---|---|---|
| D-01 | Con dos procesos escribiendo a la vez, una operación informó éxito pero la tarea no quedó guardada, y otra terminó con error. El diseño lee todo el archivo, modifica y lo reescribe, sin bloqueo entre procesos. | **Media**: la pérdida fue silenciosa, pero solo ocurre con acceso simultáneo, fuera del uso previsto (un usuario, un proceso), y se observó en 1 de 3 rondas. | **Abierto** |

La causa del error visible no se diagnosticó, porque el script descartaba los mensajes de error. Que sea consecuencia del acceso simultáneo es una hipótesis.

## 6. Limitaciones de la interpretación y riesgos residuales

**Limitaciones**
- Diez casos diseñados por quien escribió el código no demuestran la ausencia de defectos.
- `cli.js` no está cubierto por pruebas automatizadas; solo lo verifican CM-01 y CM-02.
- Quedan sin cubrir en `storage.js` las líneas 39-40, 58-59 y 67-68 (errores de disco) y la cobertura de ramas es 75 %.
- Las cinco mutaciones se eligieron a mano; son una muestra, no un análisis exhaustivo.
- El experimento de concurrencia tuvo 3 rondas en una sola máquina (Windows, Node v24.10.0) y su resultado es intermitente: 2 de 3 rondas no mostraron pérdida. No permite estimar la frecuencia del problema ni descartar que ocurra más seguido bajo otra carga.
- No se evaluaron rendimiento, seguridad, usabilidad ni portabilidad. El resultado solo vale para los tres atributos seleccionados.

**Riesgos residuales**

| ID | Riesgo residual | Estado |
|---|---|---|
| R-03 | Pérdida de actualizaciones por acceso simultáneo (D-01) | Materializado y abierto; mitigado documentando el uso desde un solo proceso |
| R-02 | Fallos de disco no probados (líneas sin cubrir en `storage.js`) | Abierto, probabilidad baja |
| R-05 | Falsa confianza por pruebas débiles | Mitigado con mutación (5/5 detectadas) |
| R-01, R-04 | Datos inválidos y reutilización de ids | Mitigados y verificados (CN-01 a CN-03, CP-04) |
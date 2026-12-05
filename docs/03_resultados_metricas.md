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
| *Mutation score* (métrica técnica) | mutaciones detectadas / inyectadas | **PENDIENTE** | informativo | — |
| Escrituras simultáneas (métrica técnica) | (esperadas − guardadas) / esperadas | **PENDIENTE** | sin pérdida silenciosa | — |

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

**PENDIENTE.** Se completa en el siguiente paso.

## 5. Defectos y hallazgos

**PENDIENTE.** Se completa después de la mutación y del experimento de escrituras simultáneas.

## 6. Limitaciones de la interpretación y riesgos residuales

**PENDIENTE.** Se redacta al final de la fase, cuando estén todos los resultados.
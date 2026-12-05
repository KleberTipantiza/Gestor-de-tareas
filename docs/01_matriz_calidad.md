# Fase A · Contexto, riesgos y matriz de calidad

## 1. Usuarios, funciones y riesgos

**Usuarios**
- *Usuario final:* persona que gestiona sus tareas desde la consola, en una sola máquina.
- *Mantenedor:* quien corrige y amplía el código.
- *Evaluador:* quien reproduce las pruebas y emite el dictamen.

**Funciones (alcance)**

| ID | Requisito funcional |
|---|---|
| RF-01 | Crear una tarea con título válido; el estado inicial es `pendiente`. |
| RF-02 | Validar el título: texto de 1 a 100 caracteres (tras recortar espacios), sin caracteres de control. Si es inválido, no se guarda nada. |
| RF-03 | Consultar tareas: listar, filtrar por estado y obtener por id. |
| RF-04 | Actualizar el estado a `pendiente`, `en_progreso` o `completada`. |
| RF-05 | Eliminar una tarea por id. Los ids no se reutilizan. |
| RF-06 | Rechazar ids inválidos (no enteros, menores o iguales a 0) e inexistentes con un mensaje claro. |

**Requisitos no funcionales**

| ID | Requisito |
|---|---|
| RNF-01 | Los datos persisten entre ejecuciones y, si el archivo JSON está corrupto, la aplicación se recupera con un respaldo y sigue funcionando. |
| RNF-02 | El código está organizado en módulos de responsabilidad única, las pruebas se ejecutan con `npm test` sin dependencias externas y la cobertura de cada módulo del núcleo es suficiente (CA-5). |

**Fuera de alcance:** interfaz gráfica, autenticación, múltiples usuarios y sincronización en red.

**Riesgos del producto**

| ID | Riesgo | Impacto | Probabilidad |
|---|---|---|---|
| R-01 | Entran datos inválidos al almacenamiento | Medio | Media |
| R-02 | El archivo JSON se corrompe y la aplicación queda inutilizable o pierde datos | Alto | Baja |
| R-03 | Se pierden actualizaciones si dos procesos escriben a la vez (lectura-modificación-escritura sin bloqueo) | Medio | Baja (uso individual) |
| R-04 | Se reutilizan ids al eliminar tareas | Medio | Media |
| R-05 | Pruebas débiles que pasan sin detectar defectos (falsa confianza) | Alto | Media |

## 2. Atributos de ISO/IEC 25010 seleccionados
1. **Adecuación funcional:** corrección y completitud de las funciones.
2. **Fiabilidad:** persistencia, tolerancia a fallos y recuperación.
3. **Mantenibilidad:** modularidad, capacidad de prueba y reproducibilidad.

Los tres nombres existen tanto en la edición 2011 como en la 2023 de la norma.

## 3. Criterios de aceptación

| ID | Criterio |
|---|---|
| CA-1 | 100 % de las operaciones básicas (crear, consultar, actualizar estado, eliminar) con al menos un caso positivo aprobado. |
| CA-2 | Cero defectos críticos abiertos. Criterio propio adicional: ningún defecto alto abierto, y los medios solo con mitigación documentada. |
| CA-3 | Al menos 80 % de casos aprobados. |
| CA-4 | 100 % de los casos diseñados ejecutados. |
| CA-5 | Cobertura de líneas de al menos 80 % en cada módulo del núcleo (`validator`, `storage`, `taskService`). |

**Regla del dictamen**
- *Aceptable:* cumple CA-1 a CA-5 y no hay defectos abiertos de severidad media o superior.
- *Aceptable con condiciones:* cumple CA-1 a CA-5, pero quedan defectos medios o bajos con mitigación.
- *Requiere correcciones:* falla algún criterio o hay defectos altos o críticos abiertos.

## 4. Matriz de trazabilidad
necesidad → atributo → requisito → métrica/criterio → método de prueba → evidencia → decisión

| Necesidad | Atributo | Requisito | Métrica / criterio | Método de prueba | Evidencia | Decisión |
|---|---|---|---|---|---|---|
| Gestionar las tareas | Adecuación funcional | RF-01, RF-03, RF-04, RF-05 | 4/4 operaciones con caso positivo aprobado (CA-1) | Pruebas automatizadas + flujo por consola | CP-01 a CP-04, CM-01 | Cumple / no cumple CA-1 |
| Evitar datos erróneos | Adecuación funcional | RF-02, RF-06 | 0 entradas inválidas aceptadas; límites 100/101 | Casos negativos y de valor límite | CN-01 a CN-03, CM-02 | Cumple / no cumple |
| No perder ni corromper datos | Fiabilidad | RNF-01 | Recuperación con respaldo; sin pérdida silenciosa | Caso de recuperación + prueba de escrituras simultáneas | CP-04, CR-01, resultado del experimento | Cumple / no cumple; defectos por severidad |
| Cambiar y verificar con facilidad | Mantenibilidad | RNF-02 | Cobertura de líneas por módulo (CA-5) | Cobertura nativa de Node | `cobertura.txt` | Cumple / no cumple CA-5 |
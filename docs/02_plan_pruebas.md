# Fase C · Plan de pruebas

## Objetivo
Decidir si el gestor de tareas puede entregarse, evaluando adecuación funcional, fiabilidad y mantenibilidad con los criterios de aceptación CA-1 a CA-5 definidos en la Fase A antes de probar.

## Alcance
**Incluido:** RF-01 a RF-06 (crear, consultar, actualizar estado, eliminar, validación de título e ids), persistencia JSON con recuperación ante archivo corrupto, y la interfaz de consola.
**Excluido:** rendimiento con grandes volúmenes de datos, seguridad, usabilidad avanzada, múltiples plataformas e interfaz gráfica.

## Ambiente
- Sistema operativo: Windows 11, PowerShell.
- Node.js: v24.10.0
- Dependencias externas: ninguna.
- Ejecutor de pruebas: `node:test` (incluido en Node).
- Datos: cada prueba automatizada usa un archivo temporal propio y un reloj controlado, para no tocar los datos reales.

## Estrategia
- Pruebas automatizadas sobre el servicio: casos positivos, negativos y de valor límite.
- Un caso de recuperación ante archivo corrupto.
- Pruebas manuales por consola para verificar la CLI y sus códigos de salida.
- Medición de cobertura con la herramienta nativa de Node.

## Riesgos de las pruebas
- Falsa confianza por pruebas débiles que pasan sin detectar defectos.
- La CLI no queda cubierta por las pruebas automatizadas, solo por las manuales.
- El mismo autor diseña el código y las pruebas, lo que puede dejar puntos ciegos.

## Responsables
Al ser un trabajo individual, una sola persona cumple todos los roles:
- Diseño de pruebas y ejecución: Kleber Tipantiza, como evaluador.
- Corrección de defectos: Kleber Tipantiza, como desarrollador.
- Aceptación: docente.

## Criterios
- **Entrada:** código en el repositorio y `npm test` operativo.
- **Salida:** todos los casos diseñados ejecutados y dictamen emitido.
- **Aceptación:** CA-1 a CA-5 de `docs/01_matriz_calidad.md`, sin modificarlos.

## Casos de prueba

| ID | Tipo | Req. | Descripción | Resultado esperado | Automatizado |
|---|---|---|---|---|---|
| CP-01 | Positivo | RF-01 | Crear una tarea con título con espacios sobrantes | id 1, estado `pendiente`, título sin espacios sobrantes, tarea guardada en el archivo | Sí |
| CP-02 | Positivo | RF-03 | Listar todas, filtrar por estado y obtener por id | Las tres consultas devuelven lo correcto | Sí |
| CP-03 | Positivo | RF-04 | Cambiar el estado a `en_progreso` | Estado nuevo; `updatedAt` cambia y `createdAt` no | Sí |
| CP-04 | Positivo | RF-05, RNF-01 | Eliminar una tarea y recrear el servicio | La tarea ya no aparece tras recargar; la siguiente tarea no reutiliza el id eliminado | Sí |
| CN-01 | Negativo | RF-02 | Título vacío, solo espacios, no texto o con carácter de control | ValidationError en todos; no se guarda nada | Sí |
| CN-02 | Límite | RF-02 | Título de 100 y de 101 caracteres | 100 se acepta, 101 se rechaza | Sí |
| CN-03 | Negativo | RF-04, RF-06 | Ids no enteros, negativos, 0 e inexistentes, y un estado desconocido | ValidationError o NotFoundError; los datos no se alteran | Sí |
| CR-01 | Recuperación | RNF-01 | Archivo JSON corrupto al iniciar | Se crea un respaldo, la lista queda vacía y la app sigue funcionando | Sí |
| CM-01 | Positivo | RF-01 a RF-05 | Flujo completo por consola | Salidas correctas y código de salida 0 | No (manual) |
| CM-02 | Negativo | RF-02, RF-06 | Errores por consola: título vacío, id inválido, id inexistente, estado inválido, comando desconocido | Mensaje claro y código de salida 1 | No (manual) |

**Totales:** 10 casos (5 positivos, 4 negativos o de límite, 1 de recuperación); 8 automatizados y 2 manuales.

## Trazabilidad requisito → casos

| Requisito | Casos |
|---|---|
| RF-01 | CP-01, CN-01, CN-02, CM-01 |
| RF-02 | CN-01, CN-02, CM-02 |
| RF-03 | CP-02, CM-01 |
| RF-04 | CP-03, CN-03, CM-01 |
| RF-05 | CP-04, CM-01 |
| RF-06 | CN-03, CM-02 |
| RNF-01 (persistencia y recuperación) | CP-04, CR-01 |
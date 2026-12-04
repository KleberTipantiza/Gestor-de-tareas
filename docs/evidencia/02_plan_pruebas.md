# Fase C · Plan de pruebas

## Objetivo
Decidir si el gestor de tareas puede entregarse, evaluando adecuación funcional, fiabilidad y mantenibilidad con los criterios de aceptación CA-1 a CA-5 definidos en la Fase A antes de probar.

## Alcance
**Incluido:** RF-01 a RF-06 (crear, consultar, actualizar estado, eliminar, validación de título e ids), persistencia JSON con recuperación ante archivo corrupto, y la interfaz de consola.
**Excluido:** rendimiento con grandes volúmenes de datos, seguridad, usabilidad avanzada, múltiples plataformas e interfaz gráfica.

## Ambiente
- Sistema operativo: Windows [10/11], PowerShell.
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
- Diseño de pruebas y ejecución: [tu nombre], como evaluador.
- Corrección de defectos: [tu nombre], como desarrollador.
- Aceptación: docente.

## Criterios
- **Entrada:** código en el repositorio y `npm test` operativo.
- **Salida:** todos los casos diseñados ejecutados y dictamen emitido.
- **Aceptación:** CA-1 a CA-5 de `docs/01_matriz_calidad.md`, sin modificarlos.
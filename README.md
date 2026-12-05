# Gestor de tareas (Node.js)

Aplicación de consola para crear, consultar, actualizar el estado y eliminar tareas, con persistencia en JSON, validación de entradas y manejo de errores. Se evalúa con ISO/IEC 25010 e ISO/IEC/IEEE 29119

## Requisitos
- Node.js 20 o superior.
- No tiene dependencias externas: **no hace falta `npm install`**.

## Uso
```bash
node src/cli.js add Preparar informe de calidad
node src/cli.js list                  # o: list pendiente | en_progreso | completada
node src/cli.js get 1
node src/cli.js status 1 en_progreso  # estados: pendiente | en_progreso | completada
node src/cli.js delete 1
```
Estos comandos funcionan igual en PowerShell, CMD, bash y zsh.

Los datos se guardan en `data/tasks.json`. Para usar otro archivo, define la variable `TASKS_FILE`:

```powershell
# PowerShell (Windows)
$env:TASKS_FILE = "$env:TEMP\mis-tareas.json"
```
```bash
# bash / zsh (Linux, macOS)
export TASKS_FILE=/tmp/mis-tareas.json
```

### Códigos de salida
| Código | Significado |
|---|---|
| 0 | Operación correcta |
| 1 | Error de uso o validación, o tarea inexistente |
| 2 | Error de almacenamiento o inesperado |

## Estructura
```
src/
  cli.js           interfaz de consola: comandos y códigos de salida
  taskService.js   lógica de negocio (crear, consultar, actualizar, eliminar)
  validator.js     validación de título, estado e id
  storage.js       persistencia JSON, escritura atómica y recuperación ante archivo corrupto
  errors.js        errores de dominio (Validation, NotFound, Storage)
```

## Limitaciones conocidas
- **Uso desde un solo proceso a la vez.** Con escrituras simultáneas sobre el mismo archivo se pueden perder tareas sin aviso (ver `docs/evidencias/experimento_concurrencia.txt`).
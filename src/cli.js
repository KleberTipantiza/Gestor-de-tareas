'use strict';

const path = require('node:path');
const { JsonStorage } = require('./storage');
const { TaskService } = require('./taskService');
const { AppError, StorageError, ValidationError } = require('./errors');

const USAGE = `Uso:
  node src/cli.js add <título>
  node src/cli.js list [pendiente|en_progreso|completada]
  node src/cli.js get <id>
  node src/cli.js status <id> <pendiente|en_progreso|completada>
  node src/cli.js delete <id>

Variable opcional: TASKS_FILE (ruta del archivo JSON; por defecto data/tasks.json)`;

function parseId(raw) {
  if (!/^\d+$/.test(String(raw))) throw new ValidationError('El id debe ser un entero positivo.');
  return Number(raw);
}

const format = (t) => `#${t.id} [${t.status}] ${t.title}`;

function run(argv, service, io = { out: console.log, err: console.error }) {
  const [command, ...args] = argv;
  try {
    switch (command) {
      case 'add': {
        const task = service.create(args.join(' '));
        io.out(`Tarea creada: ${format(task)}`);
        return 0;
      }
      case 'list': {
        const tasks = service.list(args[0]);
        if (tasks.length === 0) io.out('No hay tareas.');
        tasks.forEach((t) => io.out(format(t)));
        return 0;
      }
      case 'get':
        io.out(format(service.getById(parseId(args[0]))));
        return 0;
      case 'status':
        io.out(`Actualizada: ${format(service.updateStatus(parseId(args[0]), args[1]))}`);
        return 0;
      case 'delete':
        io.out(`Eliminada: ${format(service.remove(parseId(args[0])))}`);
        return 0;
      default:
        io.err(USAGE);
        return 1;
    }
  } catch (err) {
    if (err instanceof StorageError) {
      io.err(`Error [${err.code}]: ${err.message}`);
      return 2;
    }
    if (err instanceof AppError) {
      io.err(`Error [${err.code}]: ${err.message}`);
      return 1;
    }
    io.err(`Error inesperado: ${err.message}`);
    return 2;
  }
}

if (require.main === module) {
  const file = process.env.TASKS_FILE || path.join(__dirname, '..', 'data', 'tasks.json');
  process.exitCode = run(process.argv.slice(2), new TaskService(new JsonStorage(file)));
}

module.exports = { run };
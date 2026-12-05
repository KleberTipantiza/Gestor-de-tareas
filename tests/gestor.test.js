'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { JsonStorage } = require('../src/storage');
const { TaskService } = require('../src/taskService');

// Crea un servicio aislado: archivo temporal propio y reloj controlable.
function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gestor-'));
  const file = path.join(dir, 'tasks.json');
  let tick = 0;
  const clock = () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++));
  const storage = new JsonStorage(file);
  return { dir, file, storage, service: new TaskService(storage, clock) };
}

// ---------- Casos positivos ----------

test('CP-01 Crear tarea válida: se guarda con id 1, estado pendiente y título recortado', () => {
  const { service, file } = setup();
  const task = service.create('  Preparar informe  ');
  assert.equal(task.id, 1);
  assert.equal(task.title, 'Preparar informe');
  assert.equal(task.status, 'pendiente');
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(saved.tasks.length, 1);
});

test('CP-02 Consultar tareas: lista todas, filtra por estado y obtiene por id', () => {
  const { service } = setup();
  service.create('A');
  service.create('B');
  service.updateStatus(2, 'completada');
  assert.equal(service.list().length, 2);
  assert.deepEqual(service.list('completada').map((t) => t.id), [2]);
  assert.equal(service.getById(1).title, 'A');
});

test('CP-03 Actualizar estado: cambia el estado y renueva updatedAt', () => {
  const { service } = setup();
  const created = service.create('Tarea');
  const updated = service.updateStatus(created.id, 'en_progreso');
  assert.equal(updated.status, 'en_progreso');
  assert.notEqual(updated.updatedAt, created.updatedAt);
  assert.equal(updated.createdAt, created.createdAt);
});

test('CP-04 Eliminar tarea: desaparece y el cambio persiste al recrear el servicio', () => {
  const { service, file } = setup();
  service.create('Borrar');
  service.create('Conservar');
  service.remove(1);
  const reloaded = new TaskService(new JsonStorage(file));
  assert.deepEqual(reloaded.list().map((t) => t.title), ['Conservar']);
  assert.equal(reloaded.create('Nueva').id, 3, 'los ids no se reutilizan');
});
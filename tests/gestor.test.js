'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { JsonStorage } = require('../src/storage');
const { TaskService } = require('../src/taskService');
const { ValidationError, NotFoundError } = require('../src/errors');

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

// ---------- Casos negativos / límite ----------

test('CN-01 Título inválido: vacío, solo espacios, no texto o con caracteres de control', () => {
  const { service, file } = setup();
  for (const bad of ['', '    ', null, 42, 'abc\u0000def']) {
    assert.throws(() => service.create(bad), ValidationError);
  }
  assert.equal(fs.existsSync(file), false, 'no debe guardarse nada si la validación falla');
});

test('CN-02 Límite del título: 100 caracteres se aceptan y 101 se rechazan', () => {
  const { service } = setup();
  // Valores literales del requisito RF-02, no la constante del código.
  assert.doesNotThrow(() => service.create('x'.repeat(100)));
  assert.throws(() => service.create('x'.repeat(101)), ValidationError);
});

test('CN-03 Ids y estados inválidos: id no entero, negativo, inexistente y estado desconocido', () => {
  const { service } = setup();
  service.create('Única');
  for (const badId of ['1', 0, -3, 1.5, NaN, undefined]) {
    assert.throws(() => service.getById(badId), ValidationError);
  }
  assert.throws(() => service.getById(99), NotFoundError);
  assert.throws(() => service.updateStatus(99, 'completada'), NotFoundError);
  assert.throws(() => service.remove(99), NotFoundError);
  assert.throws(() => service.updateStatus(1, 'terminada'), ValidationError);
  assert.equal(service.getById(1).status, 'pendiente', 'el dato no se altera tras errores');
});

// ---------- Caso de recuperación ----------

test('CR-01 Archivo corrupto: se respalda, la app arranca vacía y sigue funcionando', () => {
  const { service, storage, file, dir } = setup();
  fs.writeFileSync(file, '{ esto no es JSON válido', 'utf8');
  assert.deepEqual(service.list(), []);
  assert.ok(storage.lastRecoveryBackup, 'debe registrar la ruta del respaldo');
  assert.ok(fs.existsSync(storage.lastRecoveryBackup), 'el respaldo debe existir');
  assert.equal(service.create('Después de recuperar').id, 1);
  const backups = fs.readdirSync(dir).filter((f) => f.includes('.corrupt-'));
  assert.equal(backups.length, 1);
});
'use strict';

const { NotFoundError } = require('./errors');
const { validateTitle, validateStatus, validateId } = require('./validator');

class TaskService {
  constructor(storage, clock = () => new Date()) {
    this.storage = storage;
    this.clock = clock;
  }

  create(title) {
    const clean = validateTitle(title);
    const state = this.storage.load();
    const now = this.clock().toISOString();
    const task = { id: state.nextId, title: clean, status: 'pendiente', createdAt: now, updatedAt: now };
    state.tasks.push(task);
    state.nextId += 1;
    this.storage.save(state);
    return { ...task };
  }

  list(status) {
    if (status !== undefined) validateStatus(status);
    const { tasks } = this.storage.load();
    return status === undefined ? tasks : tasks.filter((t) => t.status === status);
  }

  getById(id) {
    validateId(id);
    const task = this.storage.load().tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundError(`No existe la tarea #${id}.`);
    return task;
  }

  updateStatus(id, status) {
    validateId(id);
    validateStatus(status);
    const state = this.storage.load();
    const task = state.tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundError(`No existe la tarea #${id}.`);
    task.status = status;
    task.updatedAt = this.clock().toISOString();
    this.storage.save(state);
    return { ...task };
  }

  remove(id) {
    validateId(id);
    const state = this.storage.load();
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) throw new NotFoundError(`No existe la tarea #${id}.`);
    const [removed] = state.tasks.splice(index, 1);
    this.storage.save(state);
    return removed;
  }
}

module.exports = { TaskService };
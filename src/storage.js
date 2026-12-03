'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { StorageError } = require('./errors');
const { STATUSES } = require('./validator');

const emptyState = () => ({ nextId: 1, tasks: [] });

function isValidTask(t) {
  return (
    t !== null && typeof t === 'object' &&
    Number.isInteger(t.id) && t.id > 0 &&
    typeof t.title === 'string' &&
    STATUSES.includes(t.status)
  );
}

function isValidState(data) {
  return (
    data !== null && typeof data === 'object' &&
    Number.isInteger(data.nextId) && data.nextId >= 1 &&
    Array.isArray(data.tasks) && data.tasks.every(isValidTask)
  );
}

class JsonStorage {
  constructor(filePath) {
    this.filePath = filePath;
    this.lastRecoveryBackup = null;
  }

  load() {
    let raw;
    try {
      raw = fs.readFileSync(this.filePath, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') return emptyState();
      throw new StorageError(`No se pudo leer ${this.filePath}: ${err.message}`);
    }

    try {
      const data = JSON.parse(raw);
      if (!isValidState(data)) throw new Error('estructura inválida');
      return data;
    } catch {
      return this.#recoverFromCorruption();
    }
  }

  save(state) {
    const tmp = `${this.filePath}.tmp`;
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmp, this.filePath);
    } catch (err) {
      throw new StorageError(`No se pudo guardar ${this.filePath}: ${err.message}`);
    }
  }

  #recoverFromCorruption() {
    const backup = `${this.filePath}.corrupt-${Date.now()}`;
    try {
      fs.renameSync(this.filePath, backup);
    } catch (err) {
      throw new StorageError(`Archivo corrupto y no se pudo respaldar: ${err.message}`);
    }
    this.lastRecoveryBackup = backup;
    return emptyState();
  }
}

module.exports = { JsonStorage };
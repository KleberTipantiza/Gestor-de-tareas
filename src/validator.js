'use strict';

const { ValidationError } = require('./errors');

const STATUSES = Object.freeze(['pendiente', 'en_progreso', 'completada']);
const MAX_TITLE_LENGTH = 100;
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

function validateTitle(title) {
  if (typeof title !== 'string') {
    throw new ValidationError('El título debe ser texto.');
  }
  const clean = title.trim();
  if (clean.length === 0) {
    throw new ValidationError('El título no puede estar vacío.');
  }
  if (clean.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(`El título no puede superar ${MAX_TITLE_LENGTH} caracteres.`);
  }
  if (CONTROL_CHARS.test(clean)) {
    throw new ValidationError('El título contiene caracteres de control no permitidos.');
  }
  return clean;
}

function validateStatus(status) {
  if (!STATUSES.includes(status)) {
    throw new ValidationError(`Estado inválido. Valores permitidos: ${STATUSES.join(', ')}.`);
  }
  return status;
}

function validateId(id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('El id debe ser un entero positivo.');
  }
  return id;
}

module.exports = { STATUSES, MAX_TITLE_LENGTH, validateTitle, validateStatus, validateId };
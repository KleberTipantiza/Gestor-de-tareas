'use strict';

class AppError extends Error {
  constructor(message, code) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
  }
}

class ValidationError extends AppError {
  constructor(message) { super(message, 'VALIDATION'); }
}

class NotFoundError extends AppError {
  constructor(message) { super(message, 'NOT_FOUND'); }
}

class StorageError extends AppError {
  constructor(message) { super(message, 'STORAGE'); }
}

module.exports = { AppError, ValidationError, NotFoundError, StorageError };
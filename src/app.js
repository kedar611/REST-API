const express = require('express');
const mongoose = require('mongoose');
const books = require('./routes/books');

const app = express();
app.disable('x-powered-by');

function databaseUnavailable(res) {
  return res.status(503).json({
    error: { code: 'DATABASE_UNAVAILABLE', message: 'Database is temporarily unavailable' },
  });
}

app.get('/health', (req, res) => {
  if (mongoose.connection.readyState !== 1) return databaseUnavailable(res);
  res.json({ status: 'ok' });
});

app.use('/api/books', express.json({ limit: '16kb' }), (req, res, next) => {
  if (mongoose.connection.readyState !== 1) return databaseUnavailable(res);
  next();
}, books);

app.use((req, res) => {
  res.status(404).json({ error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found' } });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map(({ path, message }) => ({
      field: path,
      message,
    }));
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid book data', details },
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } });
  }

  if (error.status === 413) {
    return res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds 16 KB' },
    });
  }

  if (error.status === 415) {
    return res.status(415).json({
      error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Unsupported request encoding or media type' },
    });
  }

  if (error.status === 400) {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Invalid request' } });
  }

  if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoNetworkTimeoutError' ||
    error.name === 'MongoNotConnectedError'
  ) {
    return databaseUnavailable(res);
  }

  console.error(error);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
});

module.exports = app;

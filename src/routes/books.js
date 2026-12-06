const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/book');

const router = express.Router();

const writableFields = {
  title: 'string',
  author: 'string',
  publishedYear: 'number',
  available: 'boolean',
};

function validateBody(req, res, next) {
  if (req.is('application/json') === false) {
    return res.status(415).json({
      error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Send application/json' },
    });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Send a non-empty JSON object' },
    });
  }

  const details = [];
  for (const [field, value] of Object.entries(body)) {
    if (!Object.hasOwn(writableFields, field)) {
      details.push({ field, message: 'Field is not writable' });
    } else if (typeof value !== writableFields[field]) {
      details.push({ field, message: `Expected a ${writableFields[field]}` });
    }
  }

  if (details.length > 0) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid book data', details },
    });
  }
  next();
}

function bookNotFound(res) {
  return res.status(404).json({
    error: { code: 'BOOK_NOT_FOUND', message: 'Book not found' },
  });
}

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      error: { code: 'INVALID_ID', message: 'Book ID must be a 24-character hexadecimal string' },
    });
  }
  next();
});

router.post('/', validateBody, async (req, res) => {
  const book = await Book.create(req.body);
  res.location(`/api/books/${book.id}`).status(201).json(book);
});

router.get('/', async (req, res) => {
  const books = await Book.find().sort({ _id: 1 });
  res.json(books);
});

router.get('/:id', async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return bookNotFound(res);
  res.json(book);
});

router.patch('/:id', validateBody, async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { returnDocument: 'after', runValidators: true },
  );
  if (!book) return bookNotFound(res);
  res.json(book);
});

router.delete('/:id', async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return bookNotFound(res);
  res.status(204).end();
});

module.exports = router;

const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be 200 characters or fewer'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [120, 'Author must be 120 characters or fewer'],
    },
    publishedYear: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1, 'Publication year must be at least 1'],
      max: [9999, 'Publication year must be at most 9999'],
      validate: {
        validator: Number.isInteger,
        message: 'Publication year must be an integer',
      },
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: 'throw',
    toJSON: { versionKey: false },
  },
);

module.exports = mongoose.model('Book', bookSchema);

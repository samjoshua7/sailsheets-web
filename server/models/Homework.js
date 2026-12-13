const mongoose = require('mongoose');

const homeworkSchema = new mongoose.Schema({
  semesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    required: true,
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  date: {
    type: String,
    required: [true, 'Date (YYYY-MM-DD) is required'],
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
  },
  task: {
    type: String,
    required: [true, 'Task description is required'],
    trim: true,
  },
  editedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  editedAt: {
    type: Date,
    default: Date.now,
  },
});

homeworkSchema.index({ semesterId: 1, subjectId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Homework', homeworkSchema);

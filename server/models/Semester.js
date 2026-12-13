const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Subject code is required'],
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Subject name is required'],
    trim: true,
  },
});

const semesterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Semester name is required'],
      trim: true,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    subjects: [subjectSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Semester', semesterSchema);

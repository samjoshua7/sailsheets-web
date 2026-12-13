const mongoose = require('mongoose');

const completionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    homeworkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Homework',
      required: true,
    },
  },
  { timestamps: true }
);

completionSchema.index({ userId: 1, homeworkId: 1 }, { unique: true });

module.exports = mongoose.model('Completion', completionSchema);

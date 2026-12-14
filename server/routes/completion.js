const express = require('express');
const router = express.Router({ mergeParams: true });

const Homework = require('../models/Homework');
const Completion = require('../models/Completion');
const { AppError } = require('../middleware/errorHandler');

// PUT /api/homework/:id/completion - mark homework as completed
router.put('/:id/completion', async (req, res, next) => {
  try {
    const homeworkId = req.params.id;

    // Verify homework exists
    const homework = await Homework.findById(homeworkId);
    if (!homework) {
      throw new AppError('Homework not found', 404);
    }

    // Upsert completion record for the current user and homework
    await Completion.findOneAndUpdate(
      { userId: req.user._id, homeworkId },
      { userId: req.user._id, homeworkId },
      { upsert: true, new: true }
    );

    res.json({ completed: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/homework/:id/completion - remove completion record
router.delete('/:id/completion', async (req, res, next) => {
  try {
    const homeworkId = req.params.id;

    // Delete completion record for this user and homework
    await Completion.findOneAndDelete({ userId: req.user._id, homeworkId });

    res.json({ completed: false });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

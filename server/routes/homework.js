const express = require('express');
const Semester = require('../models/Semester');
const Homework = require('../models/Homework');
const Completion = require('../models/Completion');
const authMiddleware = require('../middleware/authMiddleware');
const { requireActive, requireRole } = require('../middleware/roleMiddleware');
const { AppError } = require('../middleware/errorHandler');
const completionRoutes = require('./completion');

const router = express.Router();

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateString(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
}

function getLocalMonthString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function isValidMonthString(str) {
  return typeof str === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(str);
}

router.use(authMiddleware, requireActive);

// Mount completion sub-routes: PUT & DELETE /api/homework/:id/completion
router.use('/:id/completion', completionRoutes);

router.get('/month', async (req, res, next) => {
  try {
    const month = req.query.month ? String(req.query.month) : getLocalMonthString();
    if (!isValidMonthString(month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM', 400);
    }

    const semester = await Semester.findOne({ isCurrent: true });
    if (!semester) {
      throw new AppError('No current semester found', 404);
    }

    const homeworks = await Homework.find({
      semesterId: semester._id,
      date: { $gte: `${month}-01`, $lte: `${month}-31` },
    }).select('_id date');

    const homeworkIds = homeworks.map((hw) => hw._id);
    const completions = await Completion.find({
      userId: req.user._id,
      homeworkId: { $in: homeworkIds },
    }).select('homeworkId');
    const completedSet = new Set(completions.map((c) => String(c.homeworkId)));

    const days = {};
    for (const hw of homeworks) {
      if (!days[hw.date]) {
        days[hw.date] = { total: 0, completed: 0 };
      }
      days[hw.date].total += 1;
      if (completedSet.has(String(hw._id))) {
        days[hw.date].completed += 1;
      }
    }

    res.json({
      semester: { id: semester._id, name: semester.name },
      month,
      days,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date ? String(req.query.date) : getLocalDateString();
    if (!isValidDateString(date)) {
      throw new AppError('Invalid date format. Expected YYYY-MM-DD', 400);
    }

    const semester = await Semester.findOne({ isCurrent: true });
    if (!semester) {
      throw new AppError('No current semester found', 404);
    }

    const homeworks = await Homework.find({
      semesterId: semester._id,
      date,
    }).populate('editedBy', 'fullname');

    const homeworkIds = homeworks.map((hw) => hw._id);
    const completions = await Completion.find({
      userId: req.user._id,
      homeworkId: { $in: homeworkIds },
    });
    const completedSet = new Set(completions.map((c) => String(c.homeworkId)));

    const homeworkBySubject = new Map(
      homeworks.map((hw) => [String(hw.subjectId), hw])
    );

    const subjects = semester.subjects.map((subject) => {
      const hw = homeworkBySubject.get(String(subject._id));
      return {
        subjectId: subject._id,
        code: subject.code,
        name: subject.name,
        homework: hw
          ? {
              id: hw._id,
              task: hw.task,
              editedBy: hw.editedBy ? hw.editedBy.fullname : 'Unknown',
              editedAt: hw.editedAt,
              completed: completedSet.has(String(hw._id)),
            }
          : null,
      };
    });

    res.json({
      semester: { id: semester._id, name: semester.name },
      date,
      subjects,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireRole('editor', 'admin'), async (req, res, next) => {
  try {
    const subjectId = req.body.subjectId ? String(req.body.subjectId).trim() : '';
    const date = req.body.date ? String(req.body.date).trim() : '';
    const task = typeof req.body.task === 'string' ? req.body.task.trim() : '';

    const errors = [];
    if (!subjectId) errors.push('subjectId is required');
    if (!isValidDateString(date)) errors.push('date must be in YYYY-MM-DD format');
    if (!task) errors.push('task is required');
    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const semester = await Semester.findOne({ isCurrent: true });
    if (!semester) {
      throw new AppError('No current semester found', 404);
    }

    const subject = semester.subjects.id(subjectId);
    if (!subject) {
      throw new AppError('Subject not found in current semester', 404);
    }

    const existing = await Homework.findOne({
      semesterId: semester._id,
      subjectId: subject._id,
      date,
    });

    if (existing) {
      const taskChanged = existing.task !== task;
      existing.task = task;
      existing.editedBy = req.user._id;
      existing.editedAt = new Date();
      await existing.save();

      if (taskChanged) {
        await Completion.deleteMany({ homeworkId: existing._id });
      }

      return res.json({
        homework: {
          id: existing._id,
          semesterId: existing.semesterId,
          subjectId: existing.subjectId,
          date: existing.date,
          task: existing.task,
          editedBy: req.user.fullname,
          editedAt: existing.editedAt,
        },
      });
    }

    const created = await Homework.create({
      semesterId: semester._id,
      subjectId: subject._id,
      date,
      task,
      editedBy: req.user._id,
      editedAt: new Date(),
    });

    return res.status(201).json({
      homework: {
        id: created._id,
        semesterId: created.semesterId,
        subjectId: created.subjectId,
        date: created.date,
        task: created.task,
        editedBy: req.user.fullname,
        editedAt: created.editedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireRole('editor', 'admin'), async (req, res, next) => {
  try {
    const homework = await Homework.findByIdAndDelete(req.params.id);
    if (!homework) {
      throw new AppError('Homework not found', 404);
    }

    await Completion.deleteMany({ homeworkId: homework._id });
    res.json({ message: 'Homework deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

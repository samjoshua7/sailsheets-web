const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { requireActive, requireRole } = require('../middleware/roleMiddleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

const ALLOWED_ROLES = ['student', 'editor', 'admin'];
const ALLOWED_STATUSES = ['pending', 'active'];

router.use(authMiddleware, requireActive, requireRole('admin'));

function formatAdminUser(user) {
  return {
    id: user._id,
    fullname: user.fullname,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ status: -1, createdAt: -1 });
    res.json({ users: users.map(formatAdminUser) });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const { role, status } = req.body;
    const updates = {};

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        throw new AppError(`Invalid role. Allowed: ${ALLOWED_ROLES.join(', ')}`, 400);
      }
      updates.role = role;
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        throw new AppError(`Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}`, 400);
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError('Provide role or status to update', 400);
    }

    if (String(req.params.id) === String(req.user._id)) {
      if (updates.role && updates.role !== 'admin') {
        throw new AppError('You cannot remove your own admin role', 400);
      }
      if (updates.status && updates.status !== 'active') {
        throw new AppError('You cannot deactivate your own account', 400);
      }
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({ user: formatAdminUser(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

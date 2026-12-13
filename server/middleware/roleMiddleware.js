const { AppError } = require('./errorHandler');

function requireActive(req, res, next) {
  if (!req.user || req.user.status !== 'active') {
    return next(new AppError('Account is pending admin approval', 403));
  }
  return next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient permissions', 403));
    }
    return next();
  };
}

module.exports = { requireActive, requireRole };

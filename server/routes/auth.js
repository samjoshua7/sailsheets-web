const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

function formatUser(user) {
  return {
    id: user._id,
    fullname: user.fullname,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', async (req, res, next) => {
  try {
    const fullname = typeof req.body.fullname === 'string' ? req.body.fullname.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const errors = [];
    if (!fullname) errors.push('Full name is required');
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.push('Valid email is required');
    if (password.length < 6) errors.push('Password must be at least 6 characters');
    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullname,
      email,
      passwordHash,
      role: 'student',
      status: 'pending',
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signToken(user._id);
    res.json({ token, user: formatUser(user) });
  } catch (err) {
    next(err);
  }
});

let cachedCerts = null;
let certsExpiresAt = 0;

async function getFirebasePublicCerts() {
  if (cachedCerts && Date.now() < certsExpiresAt) {
    return cachedCerts;
  }
  const response = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!response.ok) {
    throw new AppError('Failed to fetch Firebase public keys', 502);
  }
  const cacheControl = response.headers.get('cache-control') || '';
  const match = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = match ? Number(match[1]) * 1000 : 3600 * 1000;
  cachedCerts = await response.json();
  certsExpiresAt = Date.now() + maxAgeMs;
  return cachedCerts;
}

async function verifyFirebaseToken(idToken) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new AppError('FIREBASE_PROJECT_ID is not configured', 500);
  }

  const decodedHeader = jwt.decode(idToken, { complete: true });
  const kid = decodedHeader?.header?.kid;
  if (!kid) {
    throw new AppError('Invalid Google token', 401);
  }

  const certs = await getFirebasePublicCerts();
  const cert = certs[kid];
  if (!cert) {
    throw new AppError('Invalid Google token key', 401);
  }

  return jwt.verify(idToken, cert, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });
}

router.post('/google', async (req, res, next) => {
  try {
    const idToken = typeof req.body.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken) {
      throw new AppError('idToken is required', 400);
    }

    const payload = await verifyFirebaseToken(idToken);
    if (payload.email_verified !== true) {
      throw new AppError('Google email is not verified', 403);
    }
    if (payload.firebase?.sign_in_provider !== 'google.com') {
      throw new AppError('Invalid sign-in provider', 403);
    }

    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!email) {
      throw new AppError('Google account has no email', 400);
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        fullname: payload.name || email.split('@')[0],
        email,
        googleUid: payload.sub,
        role: 'student',
        status: 'pending',
      });
    } else if (!user.googleUid) {
      user.googleUid = payload.sub;
      user.passwordHash = undefined;
      await user.save();
    }

    const token = signToken(user._id);
    res.json({ token, user: formatUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

module.exports = router;

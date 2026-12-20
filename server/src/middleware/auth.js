const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const User = require('../models/User');

// Expects "Authorization: Bearer <token>". Attaches req.user on success.
module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new AppError('Authentication required', 401);

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new AppError('Invalid or expired token', 401);
    }

    const user = await User.findById(payload.id);
    if (!user) throw new AppError('User no longer exists', 401);
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

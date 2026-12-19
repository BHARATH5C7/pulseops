const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// Every error leaves the API in the same shape: { message, details? }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'A record with these values already exists';
  } else if (err.name === 'ValidationError') {
    status = 400;
  }

  if (status >= 500) {
    if (process.env.NODE_ENV !== 'test') console.error(err);
    message = 'Internal server error';
  }

  res.status(status).json({ message, ...(details ? { details } : {}) });
}

module.exports = { notFound, errorHandler };

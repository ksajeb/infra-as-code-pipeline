const httpError = require('../utils/httpError');

exports.notFound = (req, res, next) => next(httpError(404, `Route not found: ${req.originalUrl}`));

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.code === 11000) { status = 409; message = `${Object.keys(err.keyValue)[0]} already exists`; }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};

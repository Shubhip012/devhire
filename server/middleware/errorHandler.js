const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Email already registered' });
  }
  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token' });
  }

  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
};

module.exports = { errorHandler };

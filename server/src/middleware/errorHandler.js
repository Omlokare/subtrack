function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map(item => item.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }
  if (error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request data' });
  }
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error('Request failed:', error.name);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;

const notFound = (req, res, next) => {
  res.status(404).json({ message: `Không tìm thấy đường dẫn ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || res.statusCode || 500;
  if (statusCode < 400) statusCode = 500;

  if (err.name === 'CastError') {
    statusCode = 404;
  }

  return res.status(statusCode).json({
    message: err.message || 'Lỗi máy chủ',
  });
};

module.exports = { notFound, errorHandler };

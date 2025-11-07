const notFound = (req, res, next) => {
  const error = new Error(`Rota não encontrada - ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  error.status = 404;
  
  // Log 404 errors
  console.warn('⚠️ 404 Not Found:', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  
  next(error);
};

module.exports = notFound;

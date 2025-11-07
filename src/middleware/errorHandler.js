const config = require('../config');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error with more details
  console.error('🚨 Error Handler:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Default error
  let statusCode = 500;
  let message = 'Erro interno do servidor';

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    message = 'ID inválido - recurso não encontrado';
    statusCode = 400;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    message = 'Recurso duplicado - já existe um registro com esses dados';
    statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors).map(val => val.message).join(', ');
    statusCode = 400;
  }

  // Prisma errors
  if (err.code === 'P2002') {
    message = 'Violação de restrição única - recurso já existe';
    statusCode = 400;
  }

  if (err.code === 'P2025') {
    message = 'Recurso não encontrado';
    statusCode = 404;
  }

  if (err.code === 'P2003') {
    message = 'Violação de chave estrangeira - referência inválida';
    statusCode = 400;
  }

  if (err.code === 'P2014') {
    message = 'Violação de relacionamento - operação não permitida';
    statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Token de acesso inválido';
    statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    message = 'Token de acesso expirado';
    statusCode = 401;
  }

  // Syntax errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    message = 'JSON inválido na requisição';
    statusCode = 400;
  }

  // Network errors
  if (err.code === 'ECONNREFUSED') {
    message = 'Erro de conexão com o banco de dados';
    statusCode = 500;
  }

  if (err.code === 'ENOTFOUND') {
    message = 'Serviço não encontrado';
    statusCode = 500;
  }

  // Rate limiting
  if (err.status === 429) {
    message = 'Muitas requisições - tente novamente mais tarde';
    statusCode = 429;
  }

  // Custom errors with status codes
  if (err.statusCode) {
    statusCode = err.statusCode;
  }

  if (err.status) {
    statusCode = err.status;
  }

  // Ensure status code is valid
  if (statusCode < 100 || statusCode >= 600) {
    statusCode = 500;
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: message,
    statusCode: statusCode,
    timestamp: new Date().toISOString(),
    path: req.url,
    method: req.method,
    ...(config.nodeEnv === 'development' && { 
      stack: err.stack,
      details: err 
    }),
  });
};

module.exports = errorHandler;

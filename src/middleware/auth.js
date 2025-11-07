const jwt = require('jsonwebtoken');
const config = require('../config');
const database = require('../config/database');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Token de acesso necessário',
        statusCode: 401,
        timestamp: new Date().toISOString()
      });
    }

    // JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token de acesso expirado',
          statusCode: 401,
          timestamp: new Date().toISOString()
        });
      }
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Token de acesso inválido',
          statusCode: 401,
          timestamp: new Date().toISOString()
        });
      }
      throw jwtError;
    }
    
    // Buscar usuário no banco para verificar se ainda está ativo
    let usuario;
    try {
      usuario = await database.getClient().usuario.findUnique({
        where: { id: decoded.id },
        include: {
          colaborador: {
            include: {
              empresa: true,
            },
          },
        },
      });
    } catch (dbError) {
      console.error('Database error in auth middleware:', dbError);
      return res.status(500).json({
        success: false,
        error: 'Erro interno do servidor - falha na verificação do usuário',
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }

    if (!usuario) {
      return res.status(401).json({
        success: false,
        error: 'Usuário não encontrado',
        statusCode: 401,
        timestamp: new Date().toISOString()
      });
    }

    if (!usuario.ativo) {
      return res.status(401).json({
        success: false,
        error: 'Usuário inativo',
        statusCode: 401,
        timestamp: new Date().toISOString()
      });
    }

    req.user = {
      id: usuario.id,
      email: usuario.email,
      perfil: usuario.perfil,
      colaborador: usuario.colaborador,
      empresa: usuario.colaborador?.empresa,
    };

    next();
  } catch (error) {
    console.error('🚨 Auth middleware error:', {
      message: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString()
    });
    
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor - falha na autenticação',
      statusCode: 500,
      timestamp: new Date().toISOString()
    });
  }
};

// Middleware para verificar perfil específico
const requireProfile = (...profiles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Usuário não autenticado',
      });
    }

    if (!profiles.includes(req.user.perfil)) {
      return res.status(403).json({
        success: false,
        error: 'Acesso negado - perfil insuficiente',
      });
    }

    next();
  };
};

// Middleware para verificar se é da mesma empresa
const requireSameCompany = (req, res, next) => {
  if (!req.user || !req.user.empresa) {
    return res.status(401).json({
      success: false,
      error: 'Usuário não associado a uma empresa',
    });
  }

  // Se o usuário for ADMINISTRADOR, pode acessar qualquer empresa
  if (req.user.perfil === 'ADMINISTRADOR') {
    return next();
  }

  // Verificar se o recurso pertence à mesma empresa do usuário
  const empresaId = req.params.empresaId || req.body.empresaId || req.query.empresaId;
  
  if (empresaId && empresaId !== req.user.empresa.id) {
    return res.status(403).json({
      success: false,
      error: 'Acesso negado - recurso de outra empresa',
    });
  }

  next();
};

module.exports = {
  authMiddleware,
  requireProfile,
  requireSameCompany,
};

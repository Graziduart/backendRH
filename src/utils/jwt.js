const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Gera um token JWT
 * @param {Object} payload - Dados para incluir no token
 * @param {string} expiresIn - Tempo de expiração (padrão: 1h)
 * @returns {string} - Token JWT
 */
const generateToken = (payload, expiresIn = config.jwt.expiresIn) => {
  return jwt.sign(payload, config.jwt.secret, { expiresIn });
};

/**
 * Gera um refresh token
 * @param {Object} payload - Dados para incluir no token
 * @returns {string} - Refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, { 
    expiresIn: config.jwt.refreshExpiresIn 
  });
};

/**
 * Verifica um token JWT
 * @param {string} token - Token a ser verificado
 * @param {boolean} isRefresh - Se é um refresh token
 * @returns {Object} - Dados decodificados do token
 */
const verifyToken = (token, isRefresh = false) => {
  const secret = isRefresh ? config.jwt.refreshSecret : config.jwt.secret;
  return jwt.verify(token, secret);
};

/**
 * Gera tokens de acesso e refresh
 * @param {Object} user - Dados do usuário
 * @returns {Object} - Tokens gerados
 */
const generateTokens = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    perfil: user.perfil,
  };

  return {
    accessToken: generateToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  generateTokens,
};

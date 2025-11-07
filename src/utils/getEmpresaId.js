/**
 * Helper para obter empresaId do usuário de forma segura
 * @param {Object} user - Objeto req.user
 * @returns {string|null} - ID da empresa ou null se não encontrado
 */
function getEmpresaId(user) {
  if (!user) {
    return null;
  }

  // Tentar obter empresa de diferentes lugares
  if (user.empresa?.id) {
    return user.empresa.id;
  }

  if (user.colaborador?.empresa?.id) {
    return user.colaborador.empresa.id;
  }

  return null;
}

/**
 * Verifica se o usuário tem empresa associada
 * @param {Object} user - Objeto req.user
 * @returns {boolean} - True se tem empresa, false caso contrário
 */
function hasEmpresa(user) {
  return getEmpresaId(user) !== null;
}

module.exports = {
  getEmpresaId,
  hasEmpresa,
};



/**
 * Middleware para validar UUIDs nos parâmetros da URL
 * @param {string} paramName - Nome do parâmetro a ser validado
 * @returns {Function} - Middleware function
 */
const validateUUID = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: `Parâmetro ${paramName} é obrigatório`,
        statusCode: 400,
        timestamp: new Date().toISOString()
      });
    }

    // Regex para validar UUID v4
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    
    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        error: `${paramName} inválido - formato UUID esperado`,
        statusCode: 400,
        timestamp: new Date().toISOString(),
        received: id
      });
    }

    next();
  };
};

/**
 * Middleware para validar múltiplos UUIDs
 * @param {string[]} paramNames - Array com nomes dos parâmetros a serem validados
 * @returns {Function} - Middleware function
 */
const validateMultipleUUIDs = (paramNames = ['id']) => {
  return (req, res, next) => {
    const errors = [];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    for (const paramName of paramNames) {
      const id = req.params[paramName];
      
      if (!id) {
        errors.push(`${paramName} é obrigatório`);
      } else if (!uuidRegex.test(id)) {
        errors.push(`${paramName} inválido - formato UUID esperado`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: errors.join(', '),
        statusCode: 400,
        timestamp: new Date().toISOString()
      });
    }

    next();
  };
};

module.exports = {
  validateUUID,
  validateMultipleUUIDs
};









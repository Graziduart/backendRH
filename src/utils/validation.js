const Joi = require('joi');

/**
 * Validações comuns reutilizáveis
 */
const validations = {
  // Validação de UUID
  uuid: Joi.string().uuid().messages({
    'string.guid': 'Deve ser um UUID válido',
  }),

  // Validação de email
  email: Joi.string().email().messages({
    'string.email': 'Email deve ter um formato válido',
  }),

  // Validação de CPF
  cpf: Joi.string().pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/).messages({
    'string.pattern.base': 'CPF deve estar no formato 000.000.000-00',
  }),

  // Validação de CNPJ
  cnpj: Joi.string().pattern(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/).messages({
    'string.pattern.base': 'CNPJ deve estar no formato 00.000.000/0000-00',
  }),

  // Validação de telefone
  telefone: Joi.string().pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).messages({
    'string.pattern.base': 'Telefone deve estar no formato (00) 0000-0000 ou (00) 00000-0000',
  }),

  // Validação de data
  data: Joi.date().messages({
    'date.base': 'Data deve ser válida',
  }),

  // Validação de data futura
  dataFutura: Joi.date().min('now').messages({
    'date.min': 'Data deve ser futura',
  }),

  // Validação de data passada
  dataPassada: Joi.date().max('now').messages({
    'date.max': 'Data não pode ser futura',
  }),

  // Validação de senha
  senha: Joi.string().min(6).messages({
    'string.min': 'Senha deve ter pelo menos 6 caracteres',
  }),

  // Validação de perfil de usuário
  perfilUsuario: Joi.string().valid('ADMINISTRADOR', 'GESTOR', 'COLABORADOR').messages({
    'any.only': 'Perfil deve ser ADMINISTRADOR, GESTOR ou COLABORADOR',
  }),

  // Validação de status de processo seletivo
  statusProcessoSeletivo: Joi.string().valid('ABERTO', 'FECHADO', 'CANCELADO').messages({
    'any.only': 'Status deve ser ABERTO, FECHADO ou CANCELADO',
  }),

  // Validação de status de candidato
  statusCandidato: Joi.string().valid('TRIAGEM', 'ENTREVISTA', 'APROVADO', 'REJEITADO', 'CONTRATADO').messages({
    'any.only': 'Status deve ser TRIAGEM, ENTREVISTA, APROVADO, REJEITADO ou CONTRATADO',
  }),

  // Validação de status de avaliação
  statusAvaliacao: Joi.string().valid('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA').messages({
    'any.only': 'Status deve ser PENDENTE, EM_ANDAMENTO, CONCLUIDA ou CANCELADA',
  }),

  // Validação de valor monetário
  valorMonetario: Joi.number().positive().precision(2).messages({
    'number.positive': 'Valor deve ser positivo',
    'number.precision': 'Valor deve ter no máximo 2 casas decimais',
  }),

  // Validação de nota (0-10)
  nota: Joi.number().min(0).max(10).precision(2).messages({
    'number.min': 'Nota deve ser no mínimo 0',
    'number.max': 'Nota deve ser no máximo 10',
    'number.precision': 'Nota deve ter no máximo 2 casas decimais',
  }),

  // Validação de competência
  competencia: Joi.object({
    nome: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Nome da competência deve ter pelo menos 2 caracteres',
      'string.max': 'Nome da competência deve ter no máximo 100 caracteres',
      'any.required': 'Nome da competência é obrigatório',
    }),
    peso: Joi.number().min(1).max(10).integer().optional().messages({
      'number.min': 'Peso deve ser no mínimo 1',
      'number.max': 'Peso deve ser no máximo 10',
      'number.integer': 'Peso deve ser um número inteiro',
    }),
    nota: Joi.number().min(0).max(10).precision(2).optional().messages({
      'number.min': 'Nota deve ser no mínimo 0',
      'number.max': 'Nota deve ser no máximo 10',
      'number.precision': 'Nota deve ter no máximo 2 casas decimais',
    }),
    descricao: Joi.string().max(500).optional().allow('').messages({
      'string.max': 'Descrição deve ter no máximo 500 caracteres',
    }),
    observacoes: Joi.string().max(500).optional().allow('').messages({
      'string.max': 'Observações devem ter no máximo 500 caracteres',
    }),
  }),

  // Validação de paginação
  paginacao: Joi.object({
    page: Joi.number().integer().min(1).default(1).messages({
      'number.integer': 'Página deve ser um número inteiro',
      'number.min': 'Página deve ser no mínimo 1',
    }),
    limit: Joi.number().integer().min(1).max(100).default(10).messages({
      'number.integer': 'Limite deve ser um número inteiro',
      'number.min': 'Limite deve ser no mínimo 1',
      'number.max': 'Limite deve ser no máximo 100',
    }),
  }),

  // Validação de filtros de data
  filtrosData: Joi.object({
    dataInicio: Joi.date().optional().messages({
      'date.base': 'Data de início deve ser válida',
    }),
    dataFim: Joi.date().min(Joi.ref('dataInicio')).optional().messages({
      'date.base': 'Data de fim deve ser válida',
      'date.min': 'Data de fim deve ser posterior à data de início',
    }),
  }),
};

/**
 * Função para validar dados com Joi
 * @param {Object} schema - Schema do Joi
 * @param {Object} data - Dados para validar
 * @param {Object} options - Opções de validação
 * @returns {Object} - Resultado da validação
 */
function validateData(schema, data, options = {}) {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    ...options,
  });

  if (error) {
    return {
      isValid: false,
      errors: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value,
      })),
      data: null,
    };
  }

  return {
    isValid: true,
    errors: [],
    data: value,
  };
}

/**
 * Função para validar ID de UUID
 * @param {string} id - ID para validar
 * @returns {boolean} - Se é válido
 */
function isValidUUID(id) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

/**
 * Função para validar CPF
 * @param {string} cpf - CPF para validar
 * @returns {boolean} - Se é válido
 */
function isValidCPF(cpf) {
  // Remove caracteres não numéricos
  cpf = cpf.replace(/[^\d]/g, '');
  
  // Verifica se tem 11 dígitos
  if (cpf.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cpf.charAt(9))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf.charAt(i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cpf.charAt(10))) return false;
  
  return true;
}

/**
 * Função para validar CNPJ
 * @param {string} cnpj - CNPJ para validar
 * @returns {boolean} - Se é válido
 */
function isValidCNPJ(cnpj) {
  // Remove caracteres não numéricos
  cnpj = cnpj.replace(/[^\d]/g, '');
  
  // Verifica se tem 14 dígitos
  if (cnpj.length !== 14) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{13}$/.test(cnpj)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  let weight = 5;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cnpj.charAt(i)) * weight;
    weight = weight === 2 ? 9 : weight - 1;
  }
  let remainder = sum % 11;
  const firstDigit = remainder < 2 ? 0 : 11 - remainder;
  if (firstDigit !== parseInt(cnpj.charAt(12))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  weight = 6;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(cnpj.charAt(i)) * weight;
    weight = weight === 2 ? 9 : weight - 1;
  }
  remainder = sum % 11;
  const secondDigit = remainder < 2 ? 0 : 11 - remainder;
  if (secondDigit !== parseInt(cnpj.charAt(13))) return false;
  
  return true;
}

/**
 * Função para formatar CPF
 * @param {string} cpf - CPF sem formatação
 * @returns {string} - CPF formatado
 */
function formatCPF(cpf) {
  cpf = cpf.replace(/[^\d]/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/**
 * Função para formatar CNPJ
 * @param {string} cnpj - CNPJ sem formatação
 * @returns {string} - CNPJ formatado
 */
function formatCNPJ(cnpj) {
  cnpj = cnpj.replace(/[^\d]/g, '');
  return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

/**
 * Função para formatar telefone
 * @param {string} telefone - Telefone sem formatação
 * @returns {string} - Telefone formatado
 */
function formatTelefone(telefone) {
  telefone = telefone.replace(/[^\d]/g, '');
  if (telefone.length === 11) {
    return telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (telefone.length === 10) {
    return telefone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return telefone;
}

/**
 * Função para sanitizar string
 * @param {string} str - String para sanitizar
 * @returns {string} - String sanitizada
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/\s+/g, ' ');
}

/**
 * Função para validar data de nascimento
 * @param {Date} dataNascimento - Data de nascimento
 * @returns {Object} - Resultado da validação
 */
function validateDataNascimento(dataNascimento) {
  const hoje = new Date();
  const idade = hoje.getFullYear() - dataNascimento.getFullYear();
  const mesAtual = hoje.getMonth();
  const mesNascimento = dataNascimento.getMonth();
  
  if (mesAtual < mesNascimento || (mesAtual === mesNascimento && hoje.getDate() < dataNascimento.getDate())) {
    idade--;
  }
  
  if (idade < 16) {
    return {
      isValid: false,
      error: 'Idade mínima de 16 anos',
    };
  }
  
  if (idade > 100) {
    return {
      isValid: false,
      error: 'Idade máxima de 100 anos',
    };
  }
  
  return {
    isValid: true,
    idade,
  };
}

/**
 * Função de validação simplificada
 * @param {Object} data - Dados para validar
 * @param {Object} schema - Schema do Joi
 * @returns {Object} - Dados validados
 */
function validate(data, schema) {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    throw new Error(error.details.map(detail => detail.message).join(', '));
  }

  return value;
}

/**
 * Função para validar paginação
 * @param {Object} query - Query parameters
 * @returns {Object} - Paginação validada
 */
function validatePagination(query) {
  return {
    page: parseInt(query.page) || 1,
    limit: parseInt(query.limit) || 10,
  };
}

/**
 * Função para validar filtros
 * @param {Object} query - Query parameters
 * @returns {Object} - Filtros validados
 */
function validateFilters(query) {
  const filters = { ...query };
  delete filters.page;
  delete filters.limit;
  return filters;
}

// Alias para compatibilidade
const validateCPF = isValidCPF;
const validateCNPJ = isValidCNPJ;

module.exports = {
  validations,
  validateData,
  validate,
  validatePagination,
  validateFilters,
  isValidUUID,
  isValidCPF,
  isValidCNPJ,
  formatCPF,
  formatCNPJ,
  formatTelefone,
  sanitizeString,
  validateDataNascimento,
  // Aliases para compatibilidade
  validateCPF,
  validateCNPJ,
};
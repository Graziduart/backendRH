const Joi = require('joi');
const { validateCNPJ } = require('../utils/validation');

const empresaSchema = Joi.object({
  nomeFantasia: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.min': 'Nome fantasia deve ter pelo menos 2 caracteres',
      'string.max': 'Nome fantasia deve ter no máximo 255 caracteres',
      'any.required': 'Nome fantasia é obrigatório',
    }),
  razaoSocial: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.min': 'Razão social deve ter pelo menos 2 caracteres',
      'string.max': 'Razão social deve ter no máximo 255 caracteres',
      'any.required': 'Razão social é obrigatória',
    }),
  cnpj: Joi.string()
    .custom((value, helpers) => {
      if (!validateCNPJ(value)) {
        return helpers.error('cnpj.invalid');
      }
      return value.replace(/[^\d]/g, '');
    })
    .required()
    .messages({
      'cnpj.invalid': 'CNPJ inválido',
      'any.required': 'CNPJ é obrigatório',
    }),
  endereco: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Endereço deve ter no máximo 500 caracteres',
    }),
  telefone: Joi.string()
    .pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/)
    .allow('')
    .optional()
    .messages({
      'string.pattern.base': 'Telefone deve estar no formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX',
    }),
  email: Joi.string()
    .email()
    .allow('')
    .optional()
    .messages({
      'string.email': 'Email deve ter um formato válido',
    }),
  ativo: Joi.boolean()
    .default(true)
    .optional(),
});

const updateEmpresaSchema = empresaSchema.fork(
  ['nomeFantasia', 'razaoSocial', 'cnpj'],
  (schema) => schema.optional()
);

const empresaFiltersSchema = Joi.object({
  search: Joi.string()
    .max(255)
    .allow('')
    .optional(),
  ativo: Joi.boolean()
    .optional(),
  dataInicio: Joi.date()
    .iso()
    .optional(),
  dataFim: Joi.date()
    .iso()
    .min(Joi.ref('dataInicio'))
    .optional(),
});

module.exports = {
  empresaSchema,
  updateEmpresaSchema,
  empresaFiltersSchema,
};

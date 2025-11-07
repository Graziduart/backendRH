const Joi = require('joi');
const { validateCPF } = require('../utils/validation');

const colaboradorSchema = Joi.object({
  nome: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 2 caracteres',
      'string.max': 'Nome deve ter no máximo 255 caracteres',
      'any.required': 'Nome é obrigatório',
    }),
  cpf: Joi.string()
    .custom((value, helpers) => {
      if (!validateCPF(value)) {
        return helpers.error('cpf.invalid');
      }
      return value.replace(/[^\d]/g, '');
    })
    .required()
    .messages({
      'cpf.invalid': 'CPF inválido',
      'any.required': 'CPF é obrigatório',
    }),
  dataNascimento: Joi.date()
    .max('now')
    .required()
    .messages({
      'date.max': 'Data de nascimento não pode ser futura',
      'any.required': 'Data de nascimento é obrigatória',
    }),
  cargo: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Cargo deve ter pelo menos 2 caracteres',
      'string.max': 'Cargo deve ter no máximo 100 caracteres',
      'any.required': 'Cargo é obrigatório',
    }),
  departamento: Joi.string()
    .max(100)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Departamento deve ter no máximo 100 caracteres',
    }),
  salario: Joi.number()
    .positive()
    .precision(2)
    .optional()
    .messages({
      'number.positive': 'Salário deve ser um valor positivo',
    }),
  dataAdmissao: Joi.date()
    .max('now')
    .required()
    .messages({
      'date.max': 'Data de admissão não pode ser futura',
      'any.required': 'Data de admissão é obrigatória',
    }),
  dataDemissao: Joi.date()
    .min(Joi.ref('dataAdmissao'))
    .max('now')
    .optional()
    .messages({
      'date.min': 'Data de demissão deve ser posterior à data de admissão',
      'date.max': 'Data de demissão não pode ser futura',
    }),
  ativo: Joi.boolean()
    .default(true)
    .optional(),
  empresaId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'ID da empresa deve ser um UUID válido',
      'any.required': 'ID da empresa é obrigatório',
    }),
});

const updateColaboradorSchema = colaboradorSchema.fork(
  ['nome', 'cpf', 'dataNascimento', 'cargo', 'dataAdmissao', 'empresaId'],
  (schema) => schema.optional()
);

const colaboradorFiltersSchema = Joi.object({
  search: Joi.string()
    .max(255)
    .allow('')
    .optional(),
  ativo: Joi.boolean()
    .optional(),
  departamento: Joi.string()
    .max(100)
    .allow('')
    .optional(),
  cargo: Joi.string()
    .max(100)
    .allow('')
    .optional(),
  dataAdmissaoInicio: Joi.date()
    .iso()
    .optional(),
  dataAdmissaoFim: Joi.date()
    .iso()
    .min(Joi.ref('dataAdmissaoInicio'))
    .optional(),
  salarioMin: Joi.number()
    .positive()
    .optional(),
  salarioMax: Joi.number()
    .positive()
    .min(Joi.ref('salarioMin'))
    .optional(),
});

module.exports = {
  colaboradorSchema,
  updateColaboradorSchema,
  colaboradorFiltersSchema,
};

const Joi = require('joi');

const competenciaSchema = Joi.object({
  nome: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Nome da competência deve ter pelo menos 2 caracteres',
      'string.max': 'Nome da competência deve ter no máximo 100 caracteres',
      'any.required': 'Nome da competência é obrigatório',
    }),
  descricao: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Descrição da competência deve ter no máximo 500 caracteres',
    }),
  peso: Joi.number()
    .min(1)
    .max(10)
    .default(1)
    .optional()
    .messages({
      'number.min': 'Peso da competência deve ser pelo menos 1',
      'number.max': 'Peso da competência deve ser no máximo 10',
    }),
});

const avaliacaoDesempenhoSchema = Joi.object({
  titulo: Joi.string()
    .min(3)
    .max(255)
    .required()
    .messages({
      'string.min': 'Título deve ter pelo menos 3 caracteres',
      'string.max': 'Título deve ter no máximo 255 caracteres',
      'any.required': 'Título é obrigatório',
    }),
  descricao: Joi.string()
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Descrição deve ter no máximo 1000 caracteres',
    }),
  competencias: Joi.array()
    .items(competenciaSchema)
    .min(1)
    .required()
    .messages({
      'array.min': 'Pelo menos uma competência é obrigatória',
      'any.required': 'Competências são obrigatórias',
    }),
  dataInicio: Joi.date()
    .min('now')
    .required()
    .messages({
      'date.min': 'Data de início deve ser futura',
      'any.required': 'Data de início é obrigatória',
    }),
  dataFim: Joi.date()
    .min(Joi.ref('dataInicio'))
    .required()
    .messages({
      'date.min': 'Data de fim deve ser posterior à data de início',
      'any.required': 'Data de fim é obrigatória',
    }),
  status: Joi.string()
    .valid('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA')
    .default('PENDENTE')
    .optional(),
  feedback: Joi.string()
    .max(2000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Feedback deve ter no máximo 2000 caracteres',
    }),
  nota: Joi.number()
    .min(0)
    .max(10)
    .precision(2)
    .optional()
    .messages({
      'number.min': 'Nota deve ser pelo menos 0',
      'number.max': 'Nota deve ser no máximo 10',
    }),
  observacoes: Joi.string()
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Observações devem ter no máximo 1000 caracteres',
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
  avaliadorId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'ID do avaliador deve ser um UUID válido',
      'any.required': 'ID do avaliador é obrigatório',
    }),
  avaliadoId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'ID do avaliado deve ser um UUID válido',
      'any.required': 'ID do avaliado é obrigatório',
    }),
});

const updateAvaliacaoDesempenhoSchema = avaliacaoDesempenhoSchema.fork(
  ['titulo', 'empresaId', 'avaliadorId', 'avaliadoId'],
  (schema) => schema.optional()
);

const avaliacaoFiltersSchema = Joi.object({
  search: Joi.string()
    .max(255)
    .allow('')
    .optional(),
  status: Joi.string()
    .valid('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA')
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
  avaliadorId: Joi.string()
    .uuid()
    .optional(),
  avaliadoId: Joi.string()
    .uuid()
    .optional(),
});

const concluirAvaliacaoSchema = Joi.object({
  feedback: Joi.string()
    .max(2000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Feedback deve ter no máximo 2000 caracteres',
    }),
  nota: Joi.number()
    .min(0)
    .max(10)
    .precision(2)
    .required()
    .messages({
      'number.min': 'Nota deve ser pelo menos 0',
      'number.max': 'Nota deve ser no máximo 10',
      'any.required': 'Nota é obrigatória',
    }),
  observacoes: Joi.string()
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Observações devem ter no máximo 1000 caracteres',
    }),
});

module.exports = {
  avaliacaoDesempenhoSchema,
  updateAvaliacaoDesempenhoSchema,
  avaliacaoFiltersSchema,
  concluirAvaliacaoSchema,
  competenciaSchema,
};











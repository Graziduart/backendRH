const Joi = require('joi');

const processoSeletivoSchema = Joi.object({
  tituloVaga: Joi.string()
    .min(3)
    .max(255)
    .required()
    .messages({
      'string.min': 'Título da vaga deve ter pelo menos 3 caracteres',
      'string.max': 'Título da vaga deve ter no máximo 255 caracteres',
      'any.required': 'Título da vaga é obrigatório',
    }),
  descricao: Joi.string()
    .min(10)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Descrição deve ter pelo menos 10 caracteres',
      'string.max': 'Descrição deve ter no máximo 2000 caracteres',
      'any.required': 'Descrição é obrigatória',
    }),
  requisitos: Joi.string()
    .min(5)
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.min': 'Requisitos devem ter pelo menos 5 caracteres',
      'string.max': 'Requisitos devem ter no máximo 1000 caracteres',
    }),
  departamento: Joi.string()
    .max(100)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Departamento deve ter no máximo 100 caracteres',
    }),
  salarioMin: Joi.number()
    .positive()
    .precision(2)
    .optional()
    .messages({
      'number.positive': 'Salário mínimo deve ser um valor positivo',
    }),
  salarioMax: Joi.number()
    .positive()
    .precision(2)
    .min(Joi.ref('salarioMin'))
    .optional()
    .messages({
      'number.positive': 'Salário máximo deve ser um valor positivo',
      'number.min': 'Salário máximo deve ser maior ou igual ao salário mínimo',
    }),
  status: Joi.string()
    .valid('ABERTO', 'FECHADO', 'CANCELADO')
    .default('ABERTO')
    .optional(),
  dataAbertura: Joi.date()
    .max('now')
    .default(Date.now)
    .optional()
    .messages({
      'date.max': 'Data de abertura não pode ser futura',
    }),
  dataFechamento: Joi.date()
    .min(Joi.ref('dataAbertura'))
    .max('now')
    .optional()
    .messages({
      'date.min': 'Data de fechamento deve ser posterior à data de abertura',
      'date.max': 'Data de fechamento não pode ser futura',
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

const updateProcessoSeletivoSchema = processoSeletivoSchema.fork(
  ['tituloVaga', 'descricao', 'empresaId'],
  (schema) => schema.optional()
);

const processoSeletivoFiltersSchema = Joi.object({
  search: Joi.string()
    .max(255)
    .allow('')
    .optional(),
  status: Joi.string()
    .valid('ABERTO', 'FECHADO', 'CANCELADO')
    .optional(),
  departamento: Joi.string()
    .max(100)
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
  salarioMin: Joi.number()
    .positive()
    .optional(),
  salarioMax: Joi.number()
    .positive()
    .min(Joi.ref('salarioMin'))
    .optional(),
});

const candidatoSchema = Joi.object({
  nome: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 2 caracteres',
      'string.max': 'Nome deve ter no máximo 255 caracteres',
      'any.required': 'Nome é obrigatório',
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Email deve ter um formato válido',
      'any.required': 'Email é obrigatório',
    }),
  telefone: Joi.string()
    .pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/)
    .allow('')
    .optional()
    .messages({
      'string.pattern.base': 'Telefone deve estar no formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX',
    }),
  curriculoPath: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Caminho do currículo deve ter no máximo 500 caracteres',
    }),
  status: Joi.string()
    .valid('TRIAGEM', 'ENTREVISTA', 'APROVADO', 'REJEITADO', 'CONTRATADO')
    .default('TRIAGEM')
    .optional(),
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
  processoSeletivoId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'ID do processo seletivo deve ser um UUID válido',
      'any.required': 'ID do processo seletivo é obrigatório',
    }),
});

const updateCandidatoSchema = candidatoSchema.fork(
  ['nome', 'email', 'processoSeletivoId'],
  (schema) => schema.optional()
);

const candidatoFiltersSchema = Joi.object({
  search: Joi.string()
    .max(255)
    .allow('')
    .optional(),
  status: Joi.string()
    .valid('TRIAGEM', 'ENTREVISTA', 'APROVADO', 'REJEITADO', 'CONTRATADO')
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
  processoSeletivoSchema,
  updateProcessoSeletivoSchema,
  processoSeletivoFiltersSchema,
  candidatoSchema,
  updateCandidatoSchema,
  candidatoFiltersSchema,
};











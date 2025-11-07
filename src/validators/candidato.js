const Joi = require('joi');

// Schema para criação de candidato
const createCandidatoSchema = Joi.object({
  nome: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  telefone: Joi.string().pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).required(),
  cpf: Joi.string().pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/).required(),
  dataNascimento: Joi.date().max('now').required(),
  endereco: Joi.object({
    rua: Joi.string().min(5).max(200).required(),
    numero: Joi.string().max(10).required(),
    complemento: Joi.string().max(100).optional(),
    bairro: Joi.string().min(2).max(100).required(),
    cidade: Joi.string().min(2).max(100).required(),
    estado: Joi.string().length(2).required(),
    cep: Joi.string().pattern(/^\d{5}-\d{3}$/).required()
  }).required(),
  experiencia: Joi.array().items(
    Joi.object({
      empresa: Joi.string().min(2).max(100).required(),
      cargo: Joi.string().min(2).max(100).required(),
      dataInicio: Joi.date().max('now').required(),
      dataFim: Joi.date().min(Joi.ref('dataInicio')).max('now').optional(),
      descricao: Joi.string().max(500).optional()
    })
  ).optional(),
  formacao: Joi.array().items(
    Joi.object({
      instituicao: Joi.string().min(2).max(100).required(),
      curso: Joi.string().min(2).max(100).required(),
      nivel: Joi.string().valid('TÉCNICO', 'SUPERIOR', 'PÓS_GRADUAÇÃO', 'MESTRADO', 'DOUTORADO').required(),
      dataInicio: Joi.date().max('now').required(),
      dataConclusao: Joi.date().min(Joi.ref('dataInicio')).max('now').optional(),
      status: Joi.string().valid('EM_ANDAMENTO', 'CONCLUÍDO', 'TRANCADO').required()
    })
  ).optional(),
  habilidades: Joi.array().items(Joi.string().min(2).max(50)).optional(),
  idiomas: Joi.array().items(
    Joi.object({
      idioma: Joi.string().min(2).max(50).required(),
      nivel: Joi.string().valid('BÁSICO', 'INTERMEDIÁRIO', 'AVANÇADO', 'FLUENTE').required()
    })
  ).optional(),
  observacoes: Joi.string().max(1000).optional(),
  processoSeletivoId: Joi.number().integer().positive().required()
});

// Schema para atualização de candidato
const updateCandidatoSchema = Joi.object({
  nome: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  telefone: Joi.string().pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).optional(),
  cpf: Joi.string().pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/).optional(),
  dataNascimento: Joi.date().max('now').optional(),
  endereco: Joi.object({
    rua: Joi.string().min(5).max(200).optional(),
    numero: Joi.string().max(10).optional(),
    complemento: Joi.string().max(100).optional(),
    bairro: Joi.string().min(2).max(100).optional(),
    cidade: Joi.string().min(2).max(100).optional(),
    estado: Joi.string().length(2).optional(),
    cep: Joi.string().pattern(/^\d{5}-\d{3}$/).optional()
  }).optional(),
  experiencia: Joi.array().items(
    Joi.object({
      empresa: Joi.string().min(2).max(100).required(),
      cargo: Joi.string().min(2).max(100).required(),
      dataInicio: Joi.date().max('now').required(),
      dataFim: Joi.date().min(Joi.ref('dataInicio')).max('now').optional(),
      descricao: Joi.string().max(500).optional()
    })
  ).optional(),
  formacao: Joi.array().items(
    Joi.object({
      instituicao: Joi.string().min(2).max(100).required(),
      curso: Joi.string().min(2).max(100).required(),
      nivel: Joi.string().valid('TÉCNICO', 'SUPERIOR', 'PÓS_GRADUAÇÃO', 'MESTRADO', 'DOUTORADO').required(),
      dataInicio: Joi.date().max('now').required(),
      dataConclusao: Joi.date().min(Joi.ref('dataInicio')).max('now').optional(),
      status: Joi.string().valid('EM_ANDAMENTO', 'CONCLUÍDO', 'TRANCADO').required()
    })
  ).optional(),
  habilidades: Joi.array().items(Joi.string().min(2).max(50)).optional(),
  idiomas: Joi.array().items(
    Joi.object({
      idioma: Joi.string().min(2).max(50).required(),
      nivel: Joi.string().valid('BÁSICO', 'INTERMEDIÁRIO', 'AVANÇADO', 'FLUENTE').required()
    })
  ).optional(),
  observacoes: Joi.string().max(1000).optional(),
  status: Joi.string().valid('CANDIDATADO', 'EM_ANÁLISE', 'APROVADO', 'REPROVADO', 'CONTRATADO').optional()
});

// Schema para filtros de busca
const candidatoFiltersSchema = Joi.object({
  nome: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  cpf: Joi.string().pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/).optional(),
  status: Joi.string().valid('CANDIDATADO', 'EM_ANÁLISE', 'APROVADO', 'REPROVADO', 'CONTRATADO').optional(),
  processoSeletivoId: Joi.number().integer().positive().optional(),
  dataInicio: Joi.date().optional(),
  dataFim: Joi.date().min(Joi.ref('dataInicio')).optional(),
  habilidades: Joi.array().items(Joi.string().min(2).max(50)).optional(),
  nivelFormacao: Joi.string().valid('TÉCNICO', 'SUPERIOR', 'PÓS_GRADUAÇÃO', 'MESTRADO', 'DOUTORADO').optional()
});

// Schema para paginação
const candidatoPaginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('nome', 'email', 'dataCriacao', 'status').default('dataCriacao'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc')
});

module.exports = {
  createCandidatoSchema,
  updateCandidatoSchema,
  candidatoFiltersSchema,
  candidatoPaginationSchema
};









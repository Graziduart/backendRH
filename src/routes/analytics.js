const express = require('express');
const analyticsController = require('../controllers/AnalyticsController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Dashboard principal
router.get('/dashboard', analyticsController.getDashboard);

// Estatísticas de colaboradores
router.get('/colaboradores/estatisticas', analyticsController.getColaboradoresStats);
router.get('/colaboradores/turnover', analyticsController.getTurnoverAnalysis);
router.get('/colaboradores/diversidade', analyticsController.getAnaliseDiversidade);
router.get('/colaboradores/engajamento', analyticsController.getEngajamentoSatisfacao);

// Estatísticas de recrutamento
router.get('/recrutamento/estatisticas', analyticsController.getRecrutamentoStats);
router.get('/recrutamento/funil', analyticsController.getFunilConversao);
router.get('/recrutamento/tempo-contratacao', analyticsController.getTempoContratacao);

// Estatísticas de desempenho
router.get('/desempenho/notas', analyticsController.getDistribuicaoNotas);
router.get('/desempenho/competencias', analyticsController.getAnaliseCompetencias);

// Análises avançadas
router.get('/previsoes', analyticsController.getPrevisoesTendencias);
router.get('/relatorio-executivo', requireProfile('ADMINISTRADOR', 'GESTOR'), analyticsController.getRelatorioExecutivo);

module.exports = router;
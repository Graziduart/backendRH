const express = require('express');
const reportsController = require('../controllers/ReportsController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Listar relatórios disponíveis
router.get('/', reportsController.getAvailableReports);

// Relatórios de Colaboradores
router.get('/colaboradores/pdf', reportsController.generateColaboradoresPDF);
router.get('/colaboradores/excel', reportsController.generateColaboradoresExcel);

// Relatórios de Recrutamento
router.get('/recrutamento/pdf', reportsController.generateRecrutamentoPDF);
router.get('/recrutamento/excel', reportsController.generateRecrutamentoExcel);

// Relatórios de Avaliações
router.get('/avaliacoes/pdf', reportsController.generateAvaliacoesPDF);
router.get('/avaliacoes/excel', reportsController.generateAvaliacoesExcel);

// Relatórios Executivos (apenas para ADMINISTRADOR e GESTOR)
router.get('/executivo/pdf', requireProfile('ADMINISTRADOR', 'GESTOR'), reportsController.generateExecutivoPDF);
router.get('/executivo/excel', requireProfile('ADMINISTRADOR', 'GESTOR'), reportsController.generateExecutivoExcel);

// Relatórios de Turnover
router.get('/turnover/pdf', reportsController.generateTurnoverPDF);
router.get('/turnover/excel', reportsController.generateTurnoverExcel);

// Relatórios de Diversidade
router.get('/diversidade/pdf', reportsController.generateDiversidadePDF);
router.get('/diversidade/excel', reportsController.generateDiversidadeExcel);

// Relatório personalizado
router.post('/custom', requireProfile('ADMINISTRADOR', 'GESTOR'), reportsController.generateCustomReport);

module.exports = router;
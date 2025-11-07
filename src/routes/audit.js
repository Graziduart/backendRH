const express = require('express');
const auditController = require('../controllers/AuditController');
const { authMiddleware } = require('../middleware/auth');
const { requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// Buscar logs com filtros (ADMIN e GESTOR)
router.get('/', requireProfile('ADMINISTRADOR', 'GESTOR'), auditController.getLogs);

// Buscar logs recentes (ADMIN e GESTOR)
router.get('/recent', requireProfile('ADMINISTRADOR', 'GESTOR'), auditController.getRecentLogs);

// Buscar logs de um registro específico (ADMIN e GESTOR)
router.get('/record/:tabela/:registroId', requireProfile('ADMINISTRADOR', 'GESTOR'), auditController.getLogsByRecord);

// Buscar logs de um usuário específico (ADMIN e GESTOR)
router.get('/user/:usuarioId', requireProfile('ADMINISTRADOR', 'GESTOR'), auditController.getLogsByUser);

// Gerar relatório de auditoria (apenas ADMIN)
router.get('/report', requireProfile('ADMINISTRADOR'), auditController.generateReport);

// Buscar estatísticas de auditoria (apenas ADMIN)
router.get('/stats', requireProfile('ADMINISTRADOR'), auditController.getStats);

// Limpar logs antigos (apenas ADMIN)
router.delete('/clean', requireProfile('ADMINISTRADOR'), auditController.cleanOldLogs);

module.exports = router;









const express = require('express');
const { authMiddleware, requireProfile } = require('../middleware/auth');
const ProcessoSeletivoController = require('../controllers/ProcessoSeletivoController');

const router = express.Router();
const controller = new ProcessoSeletivoController();

router.use(authMiddleware);

// Listagem e busca
router.get('/', (req, res) => controller.getAllProcessosSeletivos(req, res));
router.get('/empresa/:empresaId', (req, res) => controller.getProcessosSeletivosByEmpresa(req, res));
router.get('/empresa/:empresaId/status/:status', (req, res) => controller.getProcessosSeletivosByStatus(req, res));
router.get('/empresa/:empresaId/departamento/:departamento', (req, res) => controller.getProcessosSeletivosByDepartamento(req, res));
router.get('/empresa/:empresaId/abertos', (req, res) => controller.getProcessosSeletivosAbertos(req, res));
router.get('/empresa/:empresaId/fechados', (req, res) => controller.getProcessosSeletivosFechados(req, res));
router.get('/empresa/:empresaId/cancelados', (req, res) => controller.getProcessosSeletivosCancelados(req, res));
router.get('/empresa/:empresaId/estatisticas', (req, res) => controller.getProcessoSeletivoStatistics(req, res));

// CRUD
router.get('/:id', (req, res) => controller.getProcessoSeletivoById(req, res));
router.post('/', requireProfile('ADMINISTRADOR', 'GESTOR'), (req, res) => controller.createProcessoSeletivo(req, res));
router.put('/:id', requireProfile('ADMINISTRADOR', 'GESTOR'), (req, res) => controller.updateProcessoSeletivo(req, res));
router.delete('/:id', requireProfile('ADMINISTRADOR'), (req, res) => controller.deleteProcessoSeletivo(req, res));

// Ações de status
router.post('/:id/fechar', requireProfile('ADMINISTRADOR', 'GESTOR'), (req, res) => controller.closeProcessoSeletivo(req, res));
router.post('/:id/cancelar', requireProfile('ADMINISTRADOR', 'GESTOR'), (req, res) => controller.cancelProcessoSeletivo(req, res));
router.post('/:id/reabrir', requireProfile('ADMINISTRADOR', 'GESTOR'), (req, res) => controller.reopenProcessoSeletivo(req, res));

// Agregados
router.get('/:id/candidatos', (req, res) => controller.getProcessoSeletivoWithCandidatos(req, res));
router.get('/:id/candidatos/estatisticas', (req, res) => controller.getProcessoSeletivoCandidatosStatistics(req, res));

module.exports = router;
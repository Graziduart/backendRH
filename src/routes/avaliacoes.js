const express = require('express');
const avaliacaoController = require('../controllers/AvaliacaoController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas para todos os usuários autenticados
router.get('/', avaliacaoController.findAll);
router.get('/search', avaliacaoController.search);
router.get('/stats', avaliacaoController.getStats);
router.get('/colaborador/:id', avaliacaoController.findByColaborador);
router.get('/avaliador/:id', avaliacaoController.findByAvaliador);
router.get('/:id', avaliacaoController.findById);

// Rotas que precisam de perfil específico
router.post('/', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.create);
router.put('/:id', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.update);
router.put('/:id/toggle-active', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.toggleActive);
router.delete('/:id', requireProfile('ADMINISTRADOR'), avaliacaoController.delete);

// Ações de status
router.post('/:id/iniciar', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.iniciar);
router.post('/:id/concluir', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.concluir);
router.post('/:id/cancelar', requireProfile('ADMINISTRADOR', 'GESTOR'), avaliacaoController.cancelar);

module.exports = router;
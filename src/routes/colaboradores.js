const express = require('express');
const colaboradorController = require('../controllers/ColaboradorController');
const { authMiddleware, requireProfile } = require('../middleware/auth');
const { validateUUID } = require('../middleware/validateUUID');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas para todos os usuários autenticados
router.get('/', colaboradorController.findAll);
router.get('/search', colaboradorController.search);
router.get('/stats', colaboradorController.getStats);
router.get('/departamento/:departamento', colaboradorController.findByDepartamento);
router.get('/cargo/:cargo', colaboradorController.findByCargo);
router.get('/:id', validateUUID('id'), colaboradorController.findById);

// Rotas que precisam de perfil específico
router.post('/', requireProfile('ADMINISTRADOR', 'GESTOR'), colaboradorController.create);
router.put('/:id', validateUUID('id'), requireProfile('ADMINISTRADOR', 'GESTOR'), colaboradorController.update);
router.delete('/:id', validateUUID('id'), requireProfile('ADMINISTRADOR'), colaboradorController.delete);
router.put('/:id/toggle-active', validateUUID('id'), requireProfile('ADMINISTRADOR'), colaboradorController.toggleActive);

module.exports = router;
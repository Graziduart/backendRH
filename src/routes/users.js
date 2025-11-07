const express = require('express');
const userController = require('../controllers/UserController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas para todos os usuários autenticados
router.get('/', userController.findAll);
router.get('/search', userController.search);
router.get('/stats', userController.getStats);
router.get('/perfil/:perfil', userController.findByPerfil);
router.get('/:id', userController.findById);

// Rotas que precisam de perfil específico
router.post('/', requireProfile('ADMINISTRADOR', 'GESTOR'), userController.create);
router.put('/:id', requireProfile('ADMINISTRADOR', 'GESTOR'), userController.update);
router.delete('/:id', requireProfile('ADMINISTRADOR'), userController.delete);
router.put('/:id/toggle-active', requireProfile('ADMINISTRADOR'), userController.toggleActive);

module.exports = router;
const express = require('express');
const empresaController = require('../controllers/EmpresaController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas para todos os usuários autenticados
router.get('/', empresaController.findAll);
router.get('/search', empresaController.search);
router.get('/cnpj/:cnpj', empresaController.findByCnpj);
router.get('/:id', empresaController.findById);
router.get('/:id/stats', empresaController.getStats);

// Rotas que precisam de perfil específico
router.post('/', requireProfile('ADMINISTRADOR'), empresaController.create);
router.put('/:id', requireProfile('ADMINISTRADOR'), empresaController.update);
router.delete('/:id', requireProfile('ADMINISTRADOR'), empresaController.delete);
router.put('/:id/toggle-active', requireProfile('ADMINISTRADOR'), empresaController.toggleActive);

module.exports = router;
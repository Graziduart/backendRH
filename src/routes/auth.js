const express = require('express');
const authController = require('../controllers/AuthController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Rotas públicas
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Rotas protegidas
router.get('/profile', authMiddleware, authController.getProfile);
router.get('/me', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);
router.put('/change-password', authMiddleware, authController.changePassword);

// Rotas administrativas
router.put('/deactivate/:userId', authMiddleware, authController.deactivateUser);
router.put('/activate/:userId', authMiddleware, authController.activateUser);

// Rota para testar login (apenas em desenvolvimento)
router.post('/test-login', authController.testLogin);

module.exports = router;
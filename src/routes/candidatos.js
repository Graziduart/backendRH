const express = require('express');
const multer = require('multer');
const candidatoController = require('../controllers/CandidatoController');
const { authMiddleware, requireProfile } = require('../middleware/auth');

const router = express.Router();

// Configuração do multer para upload de currículos
const upload = multer({
  dest: 'uploads/curriculos/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido. Apenas PDF e DOC são aceitos.'));
    }
  },
});

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas para todos os usuários autenticados
router.get('/', candidatoController.findAll);
router.get('/search', candidatoController.search);
router.get('/processo-seletivo/:processoSeletivoId', candidatoController.findByProcessoSeletivo);
router.get('/processo-seletivo/:processoSeletivoId/status/:status', candidatoController.findByStatus);
router.get('/processo-seletivo/:processoSeletivoId/stats', candidatoController.getStats);
router.get('/:id', candidatoController.findById);

// Rotas que precisam de perfil específico
router.post('/', requireProfile('ADMINISTRADOR', 'GESTOR'), candidatoController.create);
router.put('/:id', requireProfile('ADMINISTRADOR', 'GESTOR'), candidatoController.update);
router.put('/:id/status', requireProfile('ADMINISTRADOR', 'GESTOR'), candidatoController.updateStatus);
router.put('/:id/next-stage', requireProfile('ADMINISTRADOR', 'GESTOR'), candidatoController.moveToNextStage);
router.put('/:id/reject', requireProfile('ADMINISTRADOR', 'GESTOR'), candidatoController.reject);
router.post('/:id/upload-curriculo', requireProfile('ADMINISTRADOR', 'GESTOR'), upload.single('curriculo'), candidatoController.uploadCurriculo);
router.delete('/:id', requireProfile('ADMINISTRADOR'), candidatoController.delete);

module.exports = router;
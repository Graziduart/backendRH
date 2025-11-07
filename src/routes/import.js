const express = require('express');
const multer = require('multer');
const { authMiddleware, requireProfile } = require('../middleware/auth');
const importController = require('../controllers/ImportController');

const router = express.Router();

// Configuração do multer para upload de arquivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos Excel são permitidos'), false);
    }
  }
});

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Importar colaboradores via Excel
router.post('/colaboradores', upload.single('file'), importController.importColaboradores);

// Importar candidatos via Excel
router.post('/candidatos', upload.single('file'), importController.importCandidatos);

// Importar avaliações via Excel
router.post('/avaliacoes', upload.single('file'), importController.importAvaliacoes);

// Obter template de importação
router.get('/template/:tipo', importController.getImportTemplate);

// Validar arquivo antes da importação
router.post('/validate/:tipo', upload.single('file'), importController.validateImportFile);

// Obter histórico de importações
router.get('/history', importController.getImportHistory);

module.exports = router;
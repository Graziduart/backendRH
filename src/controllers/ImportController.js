const ImportService = require('../services/ImportService');
const { validate } = require('../utils/validation');

class ImportController {
  // Importar colaboradores via Excel
  async importColaboradores(req, res) {
    try {
      const { file } = req;
      const { empresaId } = req.user;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Arquivo Excel é obrigatório'
        });
      }

      const result = await ImportService.importColaboradores(file, empresaId);
      
      res.json({
        success: true,
        message: 'Importação realizada com sucesso',
        data: result
      });
    } catch (error) {
      console.error('Erro ao importar colaboradores:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  // Importar candidatos via Excel
  async importCandidatos(req, res) {
    try {
      const { file } = req;
      const { empresaId } = req.user;
      const { processoSeletivoId } = req.body;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Arquivo Excel é obrigatório'
        });
      }

      if (!processoSeletivoId) {
        return res.status(400).json({
          success: false,
          message: 'ID do processo seletivo é obrigatório'
        });
      }

      const result = await ImportService.importCandidatos(file, processoSeletivoId, empresaId);
      
      res.json({
        success: true,
        message: 'Importação realizada com sucesso',
        data: result
      });
    } catch (error) {
      console.error('Erro ao importar candidatos:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  // Importar avaliações via Excel
  async importAvaliacoes(req, res) {
    try {
      const { file } = req;
      const { empresaId } = req.user;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Arquivo Excel é obrigatório'
        });
      }

      const result = await ImportService.importAvaliacoes(file, empresaId);
      
      res.json({
        success: true,
        message: 'Importação realizada com sucesso',
        data: result
      });
    } catch (error) {
      console.error('Erro ao importar avaliações:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  // Obter template de importação
  async getImportTemplate(req, res) {
    try {
      const { tipo } = req.params; // colaboradores, candidatos, avaliacoes
      const { empresaId } = req.user;

      const template = await ImportService.generateTemplate(tipo, empresaId);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="template_${tipo}.xlsx"`);
      res.send(template);
    } catch (error) {
      console.error('Erro ao gerar template:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  // Validar arquivo antes da importação
  async validateImportFile(req, res) {
    try {
      const { file } = req;
      const { tipo } = req.params;
      const { empresaId } = req.user;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Arquivo Excel é obrigatório'
        });
      }

      const validation = await ImportService.validateFile(file, tipo, empresaId);
      
      res.json({
        success: true,
        message: 'Validação concluída',
        data: validation
      });
    } catch (error) {
      console.error('Erro ao validar arquivo:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  // Obter histórico de importações
  async getImportHistory(req, res) {
    try {
      const { empresaId } = req.user;
      const { page = 1, limit = 10 } = req.query;

      const history = await ImportService.getImportHistory(empresaId, { page, limit });
      
      res.json({
        success: true,
        data: history
      });
    } catch (error) {
      console.error('Erro ao obter histórico:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }
}

module.exports = new ImportController();









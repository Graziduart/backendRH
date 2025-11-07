const analyticsService = require('../services/AnalyticsService');
const { getEmpresaId, hasEmpresa } = require('../utils/getEmpresaId');

class AnalyticsController {
  /**
   * Dados do dashboard principal
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getDashboard(req, res) {
    try {
      // Verificar se o usuário tem empresa associada
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      
      const result = await analyticsService.getDashboardData(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Estatísticas de colaboradores
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getColaboradoresStats(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getColaboradoresStats(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Análise de turnover
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getTurnoverAnalysis(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      const result = await analyticsService.getTurnoverAnalysis(empresaId, parseInt(periodo));

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Estatísticas de recrutamento
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getRecrutamentoStats(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getRecrutamentoStats(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Funil de conversão de candidatos
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getFunilConversao(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { processoId } = req.query;
      const result = await analyticsService.getFunilConversao(empresaId, processoId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Distribuição de notas de desempenho
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getDistribuicaoNotas(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getDistribuicaoNotas(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Análise de competências
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getAnaliseCompetencias(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getAnaliseCompetencias(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Métricas de tempo de contratação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getTempoContratacao(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      const result = await analyticsService.getTempoContratacao(empresaId, parseInt(periodo));

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Análise de diversidade
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getAnaliseDiversidade(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getAnaliseDiversidade(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Engajamento e satisfação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getEngajamentoSatisfacao(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getEngajamentoSatisfacao(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Previsões e tendências
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getPrevisoesTendencias(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const result = await analyticsService.getPrevisoesTendencias(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Relatório executivo
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getRelatorioExecutivo(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      const result = await analyticsService.getRelatorioExecutivo(empresaId, parseInt(periodo));

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new AnalyticsController();











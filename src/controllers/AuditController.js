const AuditLogger = require('../utils/auditLogger');

class AuditController {
  /**
   * Buscar logs com filtros
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getLogs(req, res) {
    try {
      const filtros = req.query;
      const resultado = await AuditLogger.getLogs(filtros);
      
      res.status(200).json({
        success: true,
        data: resultado
      });
    } catch (error) {
      console.error('Erro ao buscar logs de auditoria:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Buscar logs de um registro específico
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getLogsByRecord(req, res) {
    try {
      const { tabela, registroId } = req.params;
      const logs = await AuditLogger.getLogsByRecord(tabela, registroId);
      
      res.status(200).json({
        success: true,
        data: logs
      });
    } catch (error) {
      console.error('Erro ao buscar logs do registro:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Buscar logs de um usuário específico
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getLogsByUser(req, res) {
    try {
      const { usuarioId } = req.params;
      const filtros = req.query;
      const logs = await AuditLogger.getLogsByUser(usuarioId, filtros);
      
      res.status(200).json({
        success: true,
        data: logs
      });
    } catch (error) {
      console.error('Erro ao buscar logs do usuário:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Gerar relatório de auditoria
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateReport(req, res) {
    try {
      const filtros = req.query;
      const relatorio = await AuditLogger.generateAuditReport(filtros);
      
      res.status(200).json({
        success: true,
        data: relatorio
      });
    } catch (error) {
      console.error('Erro ao gerar relatório de auditoria:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Limpar logs antigos
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async cleanOldLogs(req, res) {
    try {
      const { dias = 365 } = req.body;
      const removidos = await AuditLogger.cleanOldLogs(dias);
      
      res.status(200).json({
        success: true,
        message: `${removidos} logs antigos foram removidos`,
        data: { removidos }
      });
    } catch (error) {
      console.error('Erro ao limpar logs antigos:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Buscar estatísticas de auditoria
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getStats(req, res) {
    try {
      const filtros = req.query;
      const relatorio = await AuditLogger.generateAuditReport(filtros);
      
      // Extrair apenas as estatísticas
      const stats = {
        totalLogs: relatorio.resumo.totalLogs,
        logsPorOperacao: relatorio.logsPorOperacao,
        logsPorTabela: relatorio.logsPorTabela,
        logsPorUsuario: relatorio.logsPorUsuario,
        periodo: relatorio.resumo.periodo
      };
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas de auditoria:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Buscar logs recentes
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getRecentLogs(req, res) {
    try {
      const { limit = 20 } = req.query;
      const filtros = { ...req.query, limit: parseInt(limit) };
      const resultado = await AuditLogger.getLogs(filtros);
      
      res.status(200).json({
        success: true,
        data: resultado
      });
    } catch (error) {
      console.error('Erro ao buscar logs recentes:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }
}

module.exports = new AuditController();









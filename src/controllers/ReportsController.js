const reportsService = require('../services/ReportsService');
const { validatePagination, validateFilters } = require('../utils/validation');

class ReportsController {
  /**
   * Gera relatório de colaboradores em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateColaboradoresPDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateColaboradoresPDF(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-colaboradores.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de colaboradores em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateColaboradoresExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateColaboradoresExcel(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-colaboradores.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de recrutamento em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateRecrutamentoPDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateRecrutamentoPDF(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-recrutamento.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de recrutamento em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateRecrutamentoExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateRecrutamentoExcel(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-recrutamento.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de avaliações em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateAvaliacoesPDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateAvaliacoesPDF(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-avaliacoes.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de avaliações em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateAvaliacoesExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const filters = req.query;
      
      const reportBuffer = await reportsService.generateAvaliacoesExcel(empresaId, filters);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-avaliacoes.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório executivo em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateExecutivoPDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      
      const reportBuffer = await reportsService.generateExecutivoPDF(empresaId, parseInt(periodo));
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-executivo.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório executivo em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateExecutivoExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      
      const reportBuffer = await reportsService.generateExecutivoExcel(empresaId, parseInt(periodo));
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-executivo.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de turnover em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateTurnoverPDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      
      const reportBuffer = await reportsService.generateTurnoverPDF(empresaId, parseInt(periodo));
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-turnover.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de turnover em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateTurnoverExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { periodo = '12' } = req.query;
      
      const reportBuffer = await reportsService.generateTurnoverExcel(empresaId, parseInt(periodo));
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-turnover.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de diversidade em PDF
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateDiversidadePDF(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      
      const reportBuffer = await reportsService.generateDiversidadePDF(empresaId);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-diversidade.pdf');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de diversidade em Excel
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateDiversidadeExcel(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      
      const reportBuffer = await reportsService.generateDiversidadeExcel(empresaId);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-diversidade.xlsx');
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Lista relatórios disponíveis
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getAvailableReports(req, res) {
    try {
      const reports = [
        {
          id: 'colaboradores',
          name: 'Relatório de Colaboradores',
          description: 'Lista completa de colaboradores com filtros personalizáveis',
          formats: ['PDF', 'Excel'],
          filters: ['departamento', 'cargo', 'status', 'dataAdmissao']
        },
        {
          id: 'recrutamento',
          name: 'Relatório de Recrutamento',
          description: 'Análise de processos seletivos e candidatos',
          formats: ['PDF', 'Excel'],
          filters: ['status', 'departamento', 'dataAbertura']
        },
        {
          id: 'avaliacoes',
          name: 'Relatório de Avaliações',
          description: 'Desempenho e competências dos colaboradores',
          formats: ['PDF', 'Excel'],
          filters: ['status', 'avaliador', 'avaliado', 'dataInicio']
        },
        {
          id: 'executivo',
          name: 'Relatório Executivo',
          description: 'Visão geral estratégica de RH',
          formats: ['PDF', 'Excel'],
          filters: ['periodo']
        },
        {
          id: 'turnover',
          name: 'Relatório de Turnover',
          description: 'Análise de rotatividade e retenção',
          formats: ['PDF', 'Excel'],
          filters: ['periodo']
        },
        {
          id: 'diversidade',
          name: 'Relatório de Diversidade',
          description: 'Análise de diversidade e inclusão',
          formats: ['PDF', 'Excel'],
          filters: []
        }
      ];

      res.status(200).json({
        success: true,
        data: reports,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório personalizado
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async generateCustomReport(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const { reportType, format, filters, customFields } = req.body;
      
      const reportBuffer = await reportsService.generateCustomReport(
        empresaId, 
        reportType, 
        format, 
        filters, 
        customFields
      );
      
      const contentType = format === 'PDF' 
        ? 'application/pdf' 
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      const extension = format === 'PDF' ? 'pdf' : 'xlsx';
      
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename=relatorio-personalizado.${extension}`);
      res.send(reportBuffer);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new ReportsController();











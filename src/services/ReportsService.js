const puppeteer = require('puppeteer');
const ExcelJS = require('exceljs');
const colaboradorRepository = require('../repositories/ColaboradorRepository');
const processoSeletivoRepository = require('../repositories/ProcessoSeletivoRepository');
const candidatoRepository = require('../repositories/CandidatoRepository');
const avaliacaoRepository = require('../repositories/AvaliacaoRepository');
const analyticsService = require('./AnalyticsService');

class ReportsService {
  /**
   * Gera relatório de colaboradores em PDF
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateColaboradoresPDF(empresaId, filters = {}) {
    try {
      // Buscar dados
      const colaboradores = await colaboradorRepository.findByEmpresa(empresaId, {
        where: filters,
        include: {
          empresa: true,
          usuario: true,
        },
      });

      // Gerar HTML
      const html = this.generateColaboradoresHTML(colaboradores, filters);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de colaboradores: ${error.message}`);
    }
  }

  /**
   * Gera relatório de colaboradores em Excel
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateColaboradoresExcel(empresaId, filters = {}) {
    try {
      // Buscar dados
      const colaboradores = await colaboradorRepository.findByEmpresa(empresaId, {
        where: filters,
        include: {
          empresa: true,
          usuario: true,
        },
      });

      // Gerar Excel
      return await this.generateColaboradoresExcelBuffer(colaboradores, filters);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de colaboradores: ${error.message}`);
    }
  }

  /**
   * Gera relatório de recrutamento em PDF
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateRecrutamentoPDF(empresaId, filters = {}) {
    try {
      // Buscar dados
      const [processos, candidatos] = await Promise.all([
        processoSeletivoRepository.findByEmpresa(empresaId, { where: filters }),
        this.getCandidatosForReport(empresaId, filters),
      ]);

      // Gerar HTML
      const html = this.generateRecrutamentoHTML(processos, candidatos, filters);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de recrutamento: ${error.message}`);
    }
  }

  /**
   * Gera relatório de recrutamento em Excel
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateRecrutamentoExcel(empresaId, filters = {}) {
    try {
      // Buscar dados
      const [processos, candidatos] = await Promise.all([
        processoSeletivoRepository.findByEmpresa(empresaId, { where: filters }),
        this.getCandidatosForReport(empresaId, filters),
      ]);

      // Gerar Excel
      return await this.generateRecrutamentoExcelBuffer(processos, candidatos, filters);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de recrutamento: ${error.message}`);
    }
  }

  /**
   * Gera relatório de avaliações em PDF
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateAvaliacoesPDF(empresaId, filters = {}) {
    try {
      // Buscar dados
      const avaliacoes = await avaliacaoRepository.findMany({
        empresaId,
        ...filters,
      });

      // Gerar HTML
      const html = this.generateAvaliacoesHTML(avaliacoes, filters);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de avaliações: ${error.message}`);
    }
  }

  /**
   * Gera relatório de avaliações em Excel
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros aplicados
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateAvaliacoesExcel(empresaId, filters = {}) {
    try {
      // Buscar dados
      const avaliacoes = await avaliacaoRepository.findMany({
        empresaId,
        ...filters,
      });

      // Gerar Excel
      return await this.generateAvaliacoesExcelBuffer(avaliacoes, filters);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de avaliações: ${error.message}`);
    }
  }

  /**
   * Gera relatório executivo em PDF
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateExecutivoPDF(empresaId, periodo = 12) {
    try {
      // Buscar dados do dashboard
      const dashboardData = await analyticsService.getRelatorioExecutivo(empresaId, periodo);

      // Gerar HTML
      const html = this.generateExecutivoHTML(dashboardData, periodo);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório executivo: ${error.message}`);
    }
  }

  /**
   * Gera relatório executivo em Excel
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateExecutivoExcel(empresaId, periodo = 12) {
    try {
      // Buscar dados do dashboard
      const dashboardData = await analyticsService.getRelatorioExecutivo(empresaId, periodo);

      // Gerar Excel
      return await this.generateExecutivoExcelBuffer(dashboardData, periodo);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório executivo: ${error.message}`);
    }
  }

  /**
   * Gera relatório de turnover em PDF
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateTurnoverPDF(empresaId, periodo = 12) {
    try {
      // Buscar dados de turnover
      const turnoverData = await analyticsService.getTurnoverAnalysis(empresaId, periodo);

      // Gerar HTML
      const html = this.generateTurnoverHTML(turnoverData, periodo);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de turnover: ${error.message}`);
    }
  }

  /**
   * Gera relatório de turnover em Excel
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateTurnoverExcel(empresaId, periodo = 12) {
    try {
      // Buscar dados de turnover
      const turnoverData = await analyticsService.getTurnoverAnalysis(empresaId, periodo);

      // Gerar Excel
      return await this.generateTurnoverExcelBuffer(turnoverData, periodo);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de turnover: ${error.message}`);
    }
  }

  /**
   * Gera relatório de diversidade em PDF
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Buffer>} - Buffer do PDF
   */
  async generateDiversidadePDF(empresaId) {
    try {
      // Buscar dados de diversidade
      const diversidadeData = await analyticsService.getAnaliseDiversidade(empresaId);

      // Gerar HTML
      const html = this.generateDiversidadeHTML(diversidadeData);

      // Converter para PDF
      return await this.htmlToPDF(html);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de diversidade: ${error.message}`);
    }
  }

  /**
   * Gera relatório de diversidade em Excel
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Buffer>} - Buffer do Excel
   */
  async generateDiversidadeExcel(empresaId) {
    try {
      // Buscar dados de diversidade
      const diversidadeData = await analyticsService.getAnaliseDiversidade(empresaId);

      // Gerar Excel
      return await this.generateDiversidadeExcelBuffer(diversidadeData);
    } catch (error) {
      throw new Error(`Erro ao gerar relatório de diversidade: ${error.message}`);
    }
  }

  /**
   * Gera relatório personalizado
   * @param {string} empresaId - ID da empresa
   * @param {string} reportType - Tipo do relatório
   * @param {string} format - Formato (PDF/Excel)
   * @param {Object} filters - Filtros aplicados
   * @param {Array} customFields - Campos personalizados
   * @returns {Promise<Buffer>} - Buffer do relatório
   */
  async generateCustomReport(empresaId, reportType, format, filters = {}, customFields = []) {
    try {
      let reportBuffer;

      switch (reportType) {
        case 'colaboradores':
          if (format === 'PDF') {
            reportBuffer = await this.generateColaboradoresPDF(empresaId, filters);
          } else {
            reportBuffer = await this.generateColaboradoresExcel(empresaId, filters);
          }
          break;
        case 'recrutamento':
          if (format === 'PDF') {
            reportBuffer = await this.generateRecrutamentoPDF(empresaId, filters);
          } else {
            reportBuffer = await this.generateRecrutamentoExcel(empresaId, filters);
          }
          break;
        case 'avaliacoes':
          if (format === 'PDF') {
            reportBuffer = await this.generateAvaliacoesPDF(empresaId, filters);
          } else {
            reportBuffer = await this.generateAvaliacoesExcel(empresaId, filters);
          }
          break;
        case 'executivo':
          const periodo = filters.periodo || 12;
          if (format === 'PDF') {
            reportBuffer = await this.generateExecutivoPDF(empresaId, parseInt(periodo));
          } else {
            reportBuffer = await this.generateExecutivoExcel(empresaId, parseInt(periodo));
          }
          break;
        case 'turnover':
          const periodoTurnover = filters.periodo || 12;
          if (format === 'PDF') {
            reportBuffer = await this.generateTurnoverPDF(empresaId, parseInt(periodoTurnover));
          } else {
            reportBuffer = await this.generateTurnoverExcel(empresaId, parseInt(periodoTurnover));
          }
          break;
        case 'diversidade':
          if (format === 'PDF') {
            reportBuffer = await this.generateDiversidadePDF(empresaId);
          } else {
            reportBuffer = await this.generateDiversidadeExcel(empresaId);
          }
          break;
        default:
          throw new Error('Tipo de relatório não suportado');
      }

      return reportBuffer;
    } catch (error) {
      throw new Error(`Erro ao gerar relatório personalizado: ${error.message}`);
    }
  }

  // Métodos auxiliares para geração de HTML
  generateColaboradoresHTML(colaboradores, filters) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const totalColaboradores = colaboradores.length;
    const ativos = colaboradores.filter(c => c.ativo).length;
    const inativos = colaboradores.filter(c => !c.ativo).length;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório de Colaboradores</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .status-ativo { color: green; font-weight: bold; }
          .status-inativo { color: red; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Colaboradores</h1>
          <p>Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="summary">
          <h3>Resumo</h3>
          <p><strong>Total de Colaboradores:</strong> ${totalColaboradores}</p>
          <p><strong>Ativos:</strong> <span class="status-ativo">${ativos}</span></p>
          <p><strong>Inativos:</strong> <span class="status-inativo">${inativos}</span></p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CPF</th>
              <th>Cargo</th>
              <th>Departamento</th>
              <th>Data Admissão</th>
              <th>Salário</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${colaboradores.map(colaborador => `
              <tr>
                <td>${colaborador.nome}</td>
                <td>${this.formatCPF(colaborador.cpf)}</td>
                <td>${colaborador.cargo}</td>
                <td>${colaborador.departamento || 'N/A'}</td>
                <td>${new Date(colaborador.dataAdmissao).toLocaleDateString('pt-BR')}</td>
                <td>${colaborador.salario ? `R$ ${colaborador.salario.toFixed(2)}` : 'N/A'}</td>
                <td class="${colaborador.ativo ? 'status-ativo' : 'status-inativo'}">
                  ${colaborador.ativo ? 'Ativo' : 'Inativo'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  generateRecrutamentoHTML(processos, candidatos, filters) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const totalProcessos = processos.length;
    const processosAbertos = processos.filter(p => p.status === 'ABERTO').length;
    const totalCandidatos = candidatos.length;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório de Recrutamento</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .status-aberto { color: green; font-weight: bold; }
          .status-fechado { color: blue; font-weight: bold; }
          .status-cancelado { color: red; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Recrutamento</h1>
          <p>Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="summary">
          <h3>Resumo</h3>
          <p><strong>Total de Processos:</strong> ${totalProcessos}</p>
          <p><strong>Processos Abertos:</strong> <span class="status-aberto">${processosAbertos}</span></p>
          <p><strong>Total de Candidatos:</strong> ${totalCandidatos}</p>
        </div>

        <h3>Processos Seletivos</h3>
        <table>
          <thead>
            <tr>
              <th>Título da Vaga</th>
              <th>Departamento</th>
              <th>Status</th>
              <th>Data Abertura</th>
              <th>Salário Mín</th>
              <th>Salário Máx</th>
            </tr>
          </thead>
          <tbody>
            ${processos.map(processo => `
              <tr>
                <td>${processo.tituloVaga}</td>
                <td>${processo.departamento || 'N/A'}</td>
                <td class="status-${processo.status.toLowerCase()}">${processo.status}</td>
                <td>${new Date(processo.dataAbertura).toLocaleDateString('pt-BR')}</td>
                <td>${processo.salarioMin ? `R$ ${processo.salarioMin.toFixed(2)}` : 'N/A'}</td>
                <td>${processo.salarioMax ? `R$ ${processo.salarioMax.toFixed(2)}` : 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  generateAvaliacoesHTML(avaliacoes, filters) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const totalAvaliacoes = avaliacoes.length;
    const concluidas = avaliacoes.filter(a => a.status === 'CONCLUIDA').length;
    const pendentes = avaliacoes.filter(a => a.status === 'PENDENTE').length;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório de Avaliações</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .status-concluida { color: green; font-weight: bold; }
          .status-pendente { color: orange; font-weight: bold; }
          .status-em-andamento { color: blue; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Avaliações</h1>
          <p>Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="summary">
          <h3>Resumo</h3>
          <p><strong>Total de Avaliações:</strong> ${totalAvaliacoes}</p>
          <p><strong>Concluídas:</strong> <span class="status-concluida">${concluidas}</span></p>
          <p><strong>Pendentes:</strong> <span class="status-pendente">${pendentes}</span></p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Avaliador</th>
              <th>Avaliado</th>
              <th>Status</th>
              <th>Data Início</th>
              <th>Data Fim</th>
              <th>Nota</th>
            </tr>
          </thead>
          <tbody>
            ${avaliacoes.map(avaliacao => `
              <tr>
                <td>${avaliacao.titulo}</td>
                <td>${avaliacao.avaliador?.nome || 'N/A'}</td>
                <td>${avaliacao.avaliado?.nome || 'N/A'}</td>
                <td class="status-${avaliacao.status.toLowerCase().replace('_', '-')}">${avaliacao.status}</td>
                <td>${new Date(avaliacao.dataInicio).toLocaleDateString('pt-BR')}</td>
                <td>${new Date(avaliacao.dataFim).toLocaleDateString('pt-BR')}</td>
                <td>${avaliacao.nota ? avaliacao.nota.toFixed(2) : 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  generateExecutivoHTML(dashboardData, periodo) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório Executivo</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .section { margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          .metric { display: inline-block; margin: 10px; padding: 15px; background: white; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .metric-value { font-size: 24px; font-weight: bold; color: #2c3e50; }
          .metric-label { font-size: 14px; color: #7f8c8d; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório Executivo de RH</h1>
          <p>Período: ${periodo} meses | Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="section">
          <h2>Resumo Executivo</h2>
          <div class="summary">
            <div class="metric">
              <div class="metric-value">${dashboardData.resumo.totalColaboradores}</div>
              <div class="metric-label">Total de Colaboradores</div>
            </div>
            <div class="metric">
              <div class="metric-value">${dashboardData.resumo.taxaTurnover}%</div>
              <div class="metric-label">Taxa de Turnover</div>
            </div>
            <div class="metric">
              <div class="metric-value">${dashboardData.resumo.mediaNotas}</div>
              <div class="metric-label">Média de Desempenho</div>
            </div>
            <div class="metric">
              <div class="metric-value">${dashboardData.resumo.processosAtivos}</div>
              <div class="metric-label">Processos Ativos</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>Insights e Recomendações</h2>
          <ul>
            ${dashboardData.insights.map(insight => `<li>${insight}</li>`).join('')}
          </ul>
        </div>
      </body>
      </html>
    `;
  }

  generateTurnoverHTML(turnoverData, periodo) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório de Turnover</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          .metric { display: inline-block; margin: 10px; padding: 15px; background: white; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .metric-value { font-size: 24px; font-weight: bold; color: #2c3e50; }
          .metric-label { font-size: 14px; color: #7f8c8d; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Turnover</h1>
          <p>Período: ${periodo} meses | Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="summary">
          <h3>Métricas de Turnover</h3>
          <div class="metric">
            <div class="metric-value">${turnoverData.taxaTurnover}%</div>
            <div class="metric-label">Taxa de Turnover</div>
          </div>
          <div class="metric">
            <div class="metric-value">${turnoverData.demissoes}</div>
            <div class="metric-label">Demissões</div>
          </div>
          <div class="metric">
            <div class="metric-value">${turnoverData.admissoes}</div>
            <div class="metric-label">Admissões</div>
          </div>
          <div class="metric">
            <div class="metric-value">${turnoverData.totalColaboradores}</div>
            <div class="metric-label">Total de Colaboradores</div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateDiversidadeHTML(diversidadeData) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório de Diversidade</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          .metric { display: inline-block; margin: 10px; padding: 15px; background: white; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .metric-value { font-size: 24px; font-weight: bold; color: #2c3e50; }
          .metric-label { font-size: 14px; color: #7f8c8d; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Diversidade</h1>
          <p>Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="summary">
          <h3>Análise de Diversidade</h3>
          <div class="metric">
            <div class="metric-value">${diversidadeData.indiceDiversidade}</div>
            <div class="metric-label">Índice de Diversidade</div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Métodos auxiliares para geração de Excel
  async generateColaboradoresExcelBuffer(colaboradores, filters) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Colaboradores');

    // Configurar cabeçalhos
    worksheet.columns = [
      { header: 'Nome', key: 'nome', width: 30 },
      { header: 'CPF', key: 'cpf', width: 15 },
      { header: 'Cargo', key: 'cargo', width: 25 },
      { header: 'Departamento', key: 'departamento', width: 20 },
      { header: 'Data Admissão', key: 'dataAdmissao', width: 15 },
      { header: 'Salário', key: 'salario', width: 15 },
      { header: 'Status', key: 'status', width: 10 },
    ];

    // Adicionar dados
    colaboradores.forEach(colaborador => {
      worksheet.addRow({
        nome: colaborador.nome,
        cpf: this.formatCPF(colaborador.cpf),
        cargo: colaborador.cargo,
        departamento: colaborador.departamento || 'N/A',
        dataAdmissao: new Date(colaborador.dataAdmissao).toLocaleDateString('pt-BR'),
        salario: colaborador.salario ? `R$ ${colaborador.salario.toFixed(2)}` : 'N/A',
        status: colaborador.ativo ? 'Ativo' : 'Inativo',
      });
    });

    // Estilizar cabeçalho
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    return await workbook.xlsx.writeBuffer();
  }

  async generateRecrutamentoExcelBuffer(processos, candidatos, filters) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Recrutamento');

    // Configurar cabeçalhos
    worksheet.columns = [
      { header: 'Título da Vaga', key: 'tituloVaga', width: 30 },
      { header: 'Departamento', key: 'departamento', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Data Abertura', key: 'dataAbertura', width: 15 },
      { header: 'Salário Mín', key: 'salarioMin', width: 15 },
      { header: 'Salário Máx', key: 'salarioMax', width: 15 },
    ];

    // Adicionar dados
    processos.forEach(processo => {
      worksheet.addRow({
        tituloVaga: processo.tituloVaga,
        departamento: processo.departamento || 'N/A',
        status: processo.status,
        dataAbertura: new Date(processo.dataAbertura).toLocaleDateString('pt-BR'),
        salarioMin: processo.salarioMin ? `R$ ${processo.salarioMin.toFixed(2)}` : 'N/A',
        salarioMax: processo.salarioMax ? `R$ ${processo.salarioMax.toFixed(2)}` : 'N/A',
      });
    });

    // Estilizar cabeçalho
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    return await workbook.xlsx.writeBuffer();
  }

  async generateAvaliacoesExcelBuffer(avaliacoes, filters) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Avaliações');

    // Configurar cabeçalhos
    worksheet.columns = [
      { header: 'Título', key: 'titulo', width: 30 },
      { header: 'Avaliador', key: 'avaliador', width: 25 },
      { header: 'Avaliado', key: 'avaliado', width: 25 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Data Início', key: 'dataInicio', width: 15 },
      { header: 'Data Fim', key: 'dataFim', width: 15 },
      { header: 'Nota', key: 'nota', width: 10 },
    ];

    // Adicionar dados
    avaliacoes.forEach(avaliacao => {
      worksheet.addRow({
        titulo: avaliacao.titulo,
        avaliador: avaliacao.avaliador?.nome || 'N/A',
        avaliado: avaliacao.avaliado?.nome || 'N/A',
        status: avaliacao.status,
        dataInicio: new Date(avaliacao.dataInicio).toLocaleDateString('pt-BR'),
        dataFim: new Date(avaliacao.dataFim).toLocaleDateString('pt-BR'),
        nota: avaliacao.nota ? avaliacao.nota.toFixed(2) : 'N/A',
      });
    });

    // Estilizar cabeçalho
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    return await workbook.xlsx.writeBuffer();
  }

  async generateExecutivoExcelBuffer(dashboardData, periodo) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Relatório Executivo');

    // Adicionar dados executivos
    worksheet.addRow(['Relatório Executivo de RH']);
    worksheet.addRow([`Período: ${periodo} meses`]);
    worksheet.addRow([`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`]);
    worksheet.addRow([]);

    // Métricas principais
    worksheet.addRow(['Métricas Principais']);
    worksheet.addRow(['Total de Colaboradores', dashboardData.resumo.totalColaboradores]);
    worksheet.addRow(['Taxa de Turnover', `${dashboardData.resumo.taxaTurnover}%`]);
    worksheet.addRow(['Média de Desempenho', dashboardData.resumo.mediaNotas]);
    worksheet.addRow(['Processos Ativos', dashboardData.resumo.processosAtivos]);

    // Estilizar
    worksheet.getRow(1).font = { bold: true, size: 16 };
    worksheet.getRow(5).font = { bold: true };

    return await workbook.xlsx.writeBuffer();
  }

  async generateTurnoverExcelBuffer(turnoverData, periodo) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Turnover');

    // Adicionar dados de turnover
    worksheet.addRow(['Relatório de Turnover']);
    worksheet.addRow([`Período: ${periodo} meses`]);
    worksheet.addRow([`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`]);
    worksheet.addRow([]);

    worksheet.addRow(['Métricas de Turnover']);
    worksheet.addRow(['Taxa de Turnover', `${turnoverData.taxaTurnover}%`]);
    worksheet.addRow(['Demissões', turnoverData.demissoes]);
    worksheet.addRow(['Admissões', turnoverData.admissoes]);
    worksheet.addRow(['Total de Colaboradores', turnoverData.totalColaboradores]);

    // Estilizar
    worksheet.getRow(1).font = { bold: true, size: 16 };
    worksheet.getRow(5).font = { bold: true };

    return await workbook.xlsx.writeBuffer();
  }

  async generateDiversidadeExcelBuffer(diversidadeData) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Diversidade');

    // Adicionar dados de diversidade
    worksheet.addRow(['Relatório de Diversidade']);
    worksheet.addRow([`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`]);
    worksheet.addRow([]);

    worksheet.addRow(['Análise de Diversidade']);
    worksheet.addRow(['Índice de Diversidade', diversidadeData.indiceDiversidade]);

    // Estilizar
    worksheet.getRow(1).font = { bold: true, size: 16 };
    worksheet.getRow(4).font = { bold: true };

    return await workbook.xlsx.writeBuffer();
  }

  // Métodos auxiliares
  async htmlToPDF(html) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      }
    });
    
    await browser.close();
    return pdf;
  }

  async getCandidatosForReport(empresaId, filters) {
    const processos = await processoSeletivoRepository.findByEmpresa(empresaId, { where: filters });
    const processoIds = processos.map(p => p.id);
    
    if (processoIds.length === 0) return [];
    
    return await candidatoRepository.findMany({
      processoSeletivoId: { in: processoIds },
    });
  }

  formatCPF(cpf) {
    if (!cpf) return 'N/A';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
}

module.exports = new ReportsService();











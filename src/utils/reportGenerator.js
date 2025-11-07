const ExcelJS = require('exceljs');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs').promises;

/**
 * Classe para geração de relatórios
 */
class ReportGenerator {
  /**
   * Gerar relatório Excel
   * @param {Object} options - Opções do relatório
   * @param {string} options.titulo - Título do relatório
   * @param {Array} options.colunas - Definição das colunas
   * @param {Array} options.dados - Dados para o relatório
   * @param {Object} options.estilo - Estilos personalizados
   * @returns {Promise<Buffer>} - Buffer do arquivo Excel
   */
  static async generateExcel({ titulo, colunas, dados, estilo = {} }) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(titulo || 'Relatório');

    // Configurar colunas
    worksheet.columns = colunas;

    // Adicionar dados
    dados.forEach(linha => {
      worksheet.addRow(linha);
    });

    // Aplicar estilos
    this.applyExcelStyles(worksheet, estilo);

    // Auto-ajustar largura das colunas
    worksheet.columns.forEach(column => {
      if (!column.width) {
        column.width = 15;
      }
    });

    return await workbook.xlsx.writeBuffer();
  }

  /**
   * Gerar relatório PDF
   * @param {Object} options - Opções do relatório
   * @param {string} options.titulo - Título do relatório
   * @param {Array} options.colunas - Definição das colunas
   * @param {Array} options.dados - Dados para o relatório
   * @param {Object} options.estilo - Estilos personalizados
   * @returns {Promise<Buffer>} - Buffer do arquivo PDF
   */
  static async generatePDF({ titulo, colunas, dados, estilo = {} }) {
    const html = this.generateHTML({ titulo, colunas, dados, estilo });
    
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    await page.setContent(html);
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm',
      },
    });

    await browser.close();
    return pdfBuffer;
  }

  /**
   * Gerar HTML para PDF
   * @param {Object} options - Opções do relatório
   * @returns {string} - HTML gerado
   */
  static generateHTML({ titulo, colunas, dados, estilo = {} }) {
    const dataAtual = new Date().toLocaleString('pt-BR');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${titulo || 'Relatório'}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            color: #333;
            font-size: 12px;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px; 
            border-bottom: 2px solid #007bff;
            padding-bottom: 20px;
          }
          .header h1 { 
            color: #007bff; 
            margin: 0; 
            font-size: 24px;
          }
          .header p { 
            margin: 5px 0 0 0; 
            color: #666;
            font-size: 14px;
          }
          .info { 
            margin-bottom: 20px; 
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
          }
          .info p { 
            margin: 5px 0; 
            font-weight: bold;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 20px;
            font-size: 11px;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
            vertical-align: top;
          }
          th { 
            background-color: #007bff; 
            color: white; 
            font-weight: bold;
            font-size: 12px;
          }
          tr:nth-child(even) { 
            background-color: #f8f9fa; 
          }
          tr:hover { 
            background-color: #e9ecef; 
          }
          .footer { 
            margin-top: 30px; 
            text-align: center; 
            font-size: 10px; 
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 10px;
          }
          .page-break { 
            page-break-before: always; 
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-bold { font-weight: bold; }
          .text-small { font-size: 10px; }
          .text-large { font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${titulo || 'Relatório'}</h1>
          <p>Gerado em: ${dataAtual}</p>
        </div>
        
        <div class="info">
          <p>Total de registros: ${dados.length}</p>
        </div>

        <table>
          <thead>
            <tr>
              ${colunas.map(col => `<th>${col.header}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${dados.map(linha => `
              <tr>
                ${colunas.map(col => {
                  const valor = linha[col.key] || '';
                  const valorFormatado = this.formatValue(valor, col.type);
                  return `<td>${valorFormatado}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Relatório gerado pelo sistema Insight-RH</p>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Aplicar estilos no Excel
   * @param {Object} worksheet - Planilha do Excel
   * @param {Object} estilo - Estilos personalizados
   */
  static applyExcelStyles(worksheet, estilo) {
    // Estilizar cabeçalho
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF007BFF' },
    };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

    // Aplicar bordas
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    // Aplicar estilos personalizados
    if (estilo.alternateRows) {
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1 && rowNumber % 2 === 0) {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF8F9FA' },
          };
        }
      });
    }
  }

  /**
   * Formatador de valores
   * @param {any} valor - Valor para formatar
   * @param {string} tipo - Tipo de formatação
   * @returns {string} - Valor formatado
   */
  static formatValue(valor, tipo) {
    if (valor === null || valor === undefined) return '';

    switch (tipo) {
      case 'date':
        return valor instanceof Date ? valor.toLocaleDateString('pt-BR') : valor;
      case 'datetime':
        return valor instanceof Date ? valor.toLocaleString('pt-BR') : valor;
      case 'currency':
        return typeof valor === 'number' ? 
          `R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 
          valor;
      case 'number':
        return typeof valor === 'number' ? valor.toLocaleString('pt-BR') : valor;
      case 'percentage':
        return typeof valor === 'number' ? 
          `${(valor * 100).toFixed(2)}%` : 
          valor;
      case 'boolean':
        return valor ? 'Sim' : 'Não';
      default:
        return String(valor);
    }
  }

  /**
   * Gerar relatório de colaboradores
   * @param {Array} colaboradores - Dados dos colaboradores
   * @param {string} formato - Formato do relatório (excel, pdf)
   * @returns {Promise<Buffer>} - Buffer do arquivo
   */
  static async generateColaboradoresReport(colaboradores, formato = 'excel') {
    const colunas = [
      { header: 'Nome', key: 'nome', width: 30 },
      { header: 'CPF', key: 'cpf', width: 15 },
      { header: 'Data Nascimento', key: 'dataNascimento', width: 15, type: 'date' },
      { header: 'Cargo', key: 'cargo', width: 25 },
      { header: 'Departamento', key: 'departamento', width: 20 },
      { header: 'Salário', key: 'salario', width: 15, type: 'currency' },
      { header: 'Data Admissão', key: 'dataAdmissao', width: 15, type: 'date' },
      { header: 'Data Demissão', key: 'dataDemissao', width: 15, type: 'date' },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Email', key: 'email', width: 30 },
    ];

    const dados = colaboradores.map(colaborador => ({
      nome: colaborador.nome,
      cpf: colaborador.cpf,
      dataNascimento: colaborador.dataNascimento,
      cargo: colaborador.cargo,
      departamento: colaborador.departamento || 'Não informado',
      salario: colaborador.salario ? Number(colaborador.salario) : null,
      dataAdmissao: colaborador.dataAdmissao,
      dataDemissao: colaborador.dataDemissao,
      status: colaborador.ativo ? 'Ativo' : 'Inativo',
      email: colaborador.usuario?.email || 'Não possui',
    }));

    if (formato === 'excel') {
      return await this.generateExcel({
        titulo: 'Relatório de Colaboradores',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    } else {
      return await this.generatePDF({
        titulo: 'Relatório de Colaboradores',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    }
  }

  /**
   * Gerar relatório de processos seletivos
   * @param {Array} processos - Dados dos processos
   * @param {string} formato - Formato do relatório (excel, pdf)
   * @returns {Promise<Buffer>} - Buffer do arquivo
   */
  static async generateProcessosReport(processos, formato = 'excel') {
    const colunas = [
      { header: 'Título da Vaga', key: 'tituloVaga', width: 40 },
      { header: 'Departamento', key: 'departamento', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Data Abertura', key: 'dataAbertura', width: 15, type: 'date' },
      { header: 'Data Fechamento', key: 'dataFechamento', width: 15, type: 'date' },
      { header: 'Salário Mínimo', key: 'salarioMin', width: 15, type: 'currency' },
      { header: 'Salário Máximo', key: 'salarioMax', width: 15, type: 'currency' },
      { header: 'Total Candidatos', key: 'totalCandidatos', width: 15, type: 'number' },
    ];

    const dados = processos.map(processo => ({
      tituloVaga: processo.tituloVaga,
      departamento: processo.departamento || 'Não informado',
      status: processo.status,
      dataAbertura: processo.dataAbertura,
      dataFechamento: processo.dataFechamento,
      salarioMin: processo.salarioMin ? Number(processo.salarioMin) : null,
      salarioMax: processo.salarioMax ? Number(processo.salarioMax) : null,
      totalCandidatos: processo._count?.candidatos || 0,
    }));

    if (formato === 'excel') {
      return await this.generateExcel({
        titulo: 'Relatório de Processos Seletivos',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    } else {
      return await this.generatePDF({
        titulo: 'Relatório de Processos Seletivos',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    }
  }

  /**
   * Gerar relatório de avaliações
   * @param {Array} avaliacoes - Dados das avaliações
   * @param {string} formato - Formato do relatório (excel, pdf)
   * @returns {Promise<Buffer>} - Buffer do arquivo
   */
  static async generateAvaliacoesReport(avaliacoes, formato = 'excel') {
    const colunas = [
      { header: 'Título', key: 'titulo', width: 30 },
      { header: 'Avaliador', key: 'avaliador', width: 25 },
      { header: 'Avaliado', key: 'avaliado', width: 25 },
      { header: 'Departamento', key: 'departamento', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Data Início', key: 'dataInicio', width: 15, type: 'date' },
      { header: 'Data Fim', key: 'dataFim', width: 15, type: 'date' },
      { header: 'Nota', key: 'nota', width: 10, type: 'number' },
    ];

    const dados = avaliacoes.map(avaliacao => ({
      titulo: avaliacao.titulo,
      avaliador: avaliacao.avaliador?.nome || 'N/A',
      avaliado: avaliacao.avaliado?.nome || 'N/A',
      departamento: avaliacao.avaliado?.departamento || 'Não informado',
      status: avaliacao.status,
      dataInicio: avaliacao.dataInicio,
      dataFim: avaliacao.dataFim,
      nota: avaliacao.nota ? Number(avaliacao.nota) : null,
    }));

    if (formato === 'excel') {
      return await this.generateExcel({
        titulo: 'Relatório de Avaliações de Desempenho',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    } else {
      return await this.generatePDF({
        titulo: 'Relatório de Avaliações de Desempenho',
        colunas,
        dados,
        estilo: { alternateRows: true },
      });
    }
  }

  /**
   * Salvar arquivo em disco
   * @param {Buffer} buffer - Buffer do arquivo
   * @param {string} nomeArquivo - Nome do arquivo
   * @param {string} diretorio - Diretório para salvar
   * @returns {Promise<string>} - Caminho do arquivo salvo
   */
  static async saveFile(buffer, nomeArquivo, diretorio = './uploads/reports') {
    try {
      await fs.mkdir(diretorio, { recursive: true });
      
      const caminhoArquivo = path.join(diretorio, nomeArquivo);
      await fs.writeFile(caminhoArquivo, buffer);
      
      return caminhoArquivo;
    } catch (error) {
      console.error('Erro ao salvar arquivo:', error);
      throw error;
    }
  }

  /**
   * Limpar arquivos antigos
   * @param {string} diretorio - Diretório para limpar
   * @param {number} dias - Número de dias para manter arquivos
   * @returns {Promise<number>} - Número de arquivos removidos
   */
  static async cleanOldFiles(diretorio = './uploads/reports', dias = 7) {
    try {
      const arquivos = await fs.readdir(diretorio);
      const agora = new Date();
      let removidos = 0;

      for (const arquivo of arquivos) {
        const caminhoArquivo = path.join(diretorio, arquivo);
        const stats = await fs.stat(caminhoArquivo);
        const diasArquivo = (agora - stats.mtime) / (1000 * 60 * 60 * 24);

        if (diasArquivo > dias) {
          await fs.unlink(caminhoArquivo);
          removidos++;
        }
      }

      return removidos;
    } catch (error) {
      console.error('Erro ao limpar arquivos antigos:', error);
      return 0;
    }
  }
}

module.exports = ReportGenerator;


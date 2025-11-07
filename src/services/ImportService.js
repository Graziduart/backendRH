const ExcelJS = require('exceljs');
const ColaboradorService = require('./ColaboradorService');
const CandidatoService = require('./CandidatoService');
const AvaliacaoService = require('./AvaliacaoService');
const ProcessoSeletivoService = require('./ProcessoSeletivoService');

class ImportService {
  // Importar colaboradores via Excel
  async importColaboradores(file, empresaId) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(file.buffer);
      
      const worksheet = workbook.getWorksheet(1);
      const colaboradores = [];
      const errors = [];
      
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Pular cabeçalho
        
        try {
          const colaboradorData = this.parseColaboradorRow(row);
          colaboradores.push(colaboradorData);
        } catch (error) {
          errors.push({
            row: rowNumber,
            error: error.message
          });
        }
      });

      if (errors.length > 0) {
        return {
          success: false,
          errors,
          message: 'Arquivo contém erros de validação'
        };
      }

      // Importar colaboradores
      const results = [];
      for (const colaboradorData of colaboradores) {
        try {
          const colaborador = await ColaboradorService.create({
            ...colaboradorData,
            empresaId
          });
          results.push({
            success: true,
            data: colaborador,
            row: colaboradores.indexOf(colaboradorData) + 2
          });
        } catch (error) {
          results.push({
            success: false,
            error: error.message,
            row: colaboradores.indexOf(colaboradorData) + 2
          });
        }
      }

      return {
        success: true,
        total: colaboradores.length,
        imported: results.filter(r => r.success).length,
        errors: results.filter(r => !r.success).length,
        results
      };
    } catch (error) {
      throw new Error(`Erro ao processar arquivo: ${error.message}`);
    }
  }

  // Importar candidatos via Excel
  async importCandidatos(file, processoSeletivoId, empresaId) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(file.buffer);
      
      const worksheet = workbook.getWorksheet(1);
      const candidatos = [];
      const errors = [];
      
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Pular cabeçalho
        
        try {
          const candidatoData = this.parseCandidatoRow(row);
          candidatos.push(candidatoData);
        } catch (error) {
          errors.push({
            row: rowNumber,
            error: error.message
          });
        }
      });

      if (errors.length > 0) {
        return {
          success: false,
          errors,
          message: 'Arquivo contém erros de validação'
        };
      }

      // Importar candidatos
      const results = [];
      for (const candidatoData of candidatos) {
        try {
          const candidato = await CandidatoService.create({
            ...candidatoData,
            processoSeletivoId
          });
          results.push({
            success: true,
            data: candidato,
            row: candidatos.indexOf(candidatoData) + 2
          });
        } catch (error) {
          results.push({
            success: false,
            error: error.message,
            row: candidatos.indexOf(candidatoData) + 2
          });
        }
      }

      return {
        success: true,
        total: candidatos.length,
        imported: results.filter(r => r.success).length,
        errors: results.filter(r => !r.success).length,
        results
      };
    } catch (error) {
      throw new Error(`Erro ao processar arquivo: ${error.message}`);
    }
  }

  // Importar avaliações via Excel
  async importAvaliacoes(file, empresaId) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(file.buffer);
      
      const worksheet = workbook.getWorksheet(1);
      const avaliacoes = [];
      const errors = [];
      
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Pular cabeçalho
        
        try {
          const avaliacaoData = this.parseAvaliacaoRow(row);
          avaliacoes.push(avaliacaoData);
        } catch (error) {
          errors.push({
            row: rowNumber,
            error: error.message
          });
        }
      });

      if (errors.length > 0) {
        return {
          success: false,
          errors,
          message: 'Arquivo contém erros de validação'
        };
      }

      // Importar avaliações
      const results = [];
      for (const avaliacaoData of avaliacoes) {
        try {
          const avaliacao = await AvaliacaoService.create({
            ...avaliacaoData,
            empresaId
          });
          results.push({
            success: true,
            data: avaliacao,
            row: avaliacoes.indexOf(avaliacaoData) + 2
          });
        } catch (error) {
          results.push({
            success: false,
            error: error.message,
            row: avaliacoes.indexOf(avaliacaoData) + 2
          });
        }
      }

      return {
        success: true,
        total: avaliacoes.length,
        imported: results.filter(r => r.success).length,
        errors: results.filter(r => !r.success).length,
        results
      };
    } catch (error) {
      throw new Error(`Erro ao processar arquivo: ${error.message}`);
    }
  }

  // Gerar template de importação
  async generateTemplate(tipo, empresaId) {
    const workbook = new ExcelJS.Workbook();
    
    switch (tipo) {
      case 'colaboradores':
        return this.generateColaboradoresTemplate(workbook);
      case 'candidatos':
        return this.generateCandidatosTemplate(workbook);
      case 'avaliacoes':
        return this.generateAvaliacoesTemplate(workbook);
      default:
        throw new Error('Tipo de template inválido');
    }
  }

  // Validar arquivo antes da importação
  async validateFile(file, tipo, empresaId) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(file.buffer);
      
      const worksheet = workbook.getWorksheet(1);
      const validation = {
        valid: true,
        errors: [],
        warnings: [],
        totalRows: worksheet.rowCount - 1
      };

      // Validar cabeçalho
      const headerRow = worksheet.getRow(1);
      const expectedHeaders = this.getExpectedHeaders(tipo);
      const actualHeaders = headerRow.values.slice(1);

      for (const expectedHeader of expectedHeaders) {
        if (!actualHeaders.includes(expectedHeader)) {
          validation.errors.push(`Cabeçalho obrigatório não encontrado: ${expectedHeader}`);
          validation.valid = false;
        }
      }

      // Validar dados
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        
        try {
          switch (tipo) {
            case 'colaboradores':
              this.parseColaboradorRow(row);
              break;
            case 'candidatos':
              this.parseCandidatoRow(row);
              break;
            case 'avaliacoes':
              this.parseAvaliacaoRow(row);
              break;
          }
        } catch (error) {
          validation.errors.push(`Linha ${rowNumber}: ${error.message}`);
          validation.valid = false;
        }
      });

      return validation;
    } catch (error) {
      throw new Error(`Erro ao validar arquivo: ${error.message}`);
    }
  }

  // Obter histórico de importações
  async getImportHistory(empresaId, options = {}) {
    // Implementar histórico de importações
    return {
      imports: [],
      total: 0,
      page: options.page || 1,
      limit: options.limit || 10
    };
  }

  // Métodos auxiliares para parsing
  parseColaboradorRow(row) {
    const values = row.values;
    return {
      nome: values[1],
      email: values[2],
      telefone: values[3],
      cpf: values[4],
      dataNascimento: new Date(values[5]),
      cargo: values[6],
      departamento: values[7],
      dataAdmissao: new Date(values[8]),
      salario: parseFloat(values[9]) || 0,
      endereco: {
        rua: values[10],
        numero: values[11],
        complemento: values[12],
        bairro: values[13],
        cidade: values[14],
        estado: values[15],
        cep: values[16]
      }
    };
  }

  parseCandidatoRow(row) {
    const values = row.values;
    return {
      nome: values[1],
      email: values[2],
      telefone: values[3],
      cpf: values[4],
      dataNascimento: new Date(values[5]),
      endereco: {
        rua: values[6],
        numero: values[7],
        complemento: values[8],
        bairro: values[9],
        cidade: values[10],
        estado: values[11],
        cep: values[12]
      },
      observacoes: values[13]
    };
  }

  parseAvaliacaoRow(row) {
    const values = row.values;
    return {
      colaboradorId: parseInt(values[1]),
      avaliadorId: parseInt(values[2]),
      periodo: values[3],
      dataInicio: new Date(values[4]),
      dataFim: new Date(values[5]),
      objetivos: values[6],
      competencias: JSON.parse(values[7] || '[]'),
      resultados: JSON.parse(values[8] || '[]'),
      observacoes: values[9]
    };
  }

  getExpectedHeaders(tipo) {
    switch (tipo) {
      case 'colaboradores':
        return [
          'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
          'Cargo', 'Departamento', 'Data Admissão', 'Salário',
          'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP'
        ];
      case 'candidatos':
        return [
          'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
          'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP',
          'Observações'
        ];
      case 'avaliacoes':
        return [
          'Colaborador ID', 'Avaliador ID', 'Período',
          'Data Início', 'Data Fim', 'Objetivos', 'Competências', 'Resultados', 'Observações'
        ];
      default:
        return [];
    }
  }

  generateColaboradoresTemplate(workbook) {
    const worksheet = workbook.addWorksheet('Colaboradores');
    
    const headers = [
      'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
      'Cargo', 'Departamento', 'Data Admissão', 'Salário',
      'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP'
    ];
    
    worksheet.addRow(headers);
    
    // Estilizar cabeçalho
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6E6FA' }
    };

    return workbook.xlsx.writeBuffer();
  }

  generateCandidatosTemplate(workbook) {
    const worksheet = workbook.addWorksheet('Candidatos');
    
    const headers = [
      'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
      'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP',
      'Observações'
    ];
    
    worksheet.addRow(headers);
    
    // Estilizar cabeçalho
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6E6FA' }
    };

    return workbook.xlsx.writeBuffer();
  }

  generateAvaliacoesTemplate(workbook) {
    const worksheet = workbook.addWorksheet('Avaliações');
    
    const headers = [
      'Colaborador ID', 'Avaliador ID', 'Período',
      'Data Início', 'Data Fim', 'Objetivos', 'Competências', 'Resultados', 'Observações'
    ];
    
    worksheet.addRow(headers);
    
    // Estilizar cabeçalho
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6E6FA' }
    };

    return workbook.xlsx.writeBuffer();
  }
}

module.exports = new ImportService();









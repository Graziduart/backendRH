const ProcessoSeletivoRepository = require('../repositories/ProcessoSeletivoRepository');
const CandidatoRepository = require('../repositories/CandidatoRepository');
const ProcessoSeletivo = require('../entities/ProcessoSeletivo');

class ProcessoSeletivoService {
  constructor() {
    this.processoSeletivoRepository = ProcessoSeletivoRepository;
    this.candidatoRepository = CandidatoRepository;
  }

  async getAllProcessosSeletivos(filters = {}) {
    try {
      // Filtrar apenas campos válidos para o Prisma
      const validFilters = {};
      if (filters && typeof filters === 'object') {
        Object.keys(filters).forEach(key => {
          if (key !== 'page' && key !== 'limit' && key !== 'where' && filters[key] !== undefined) {
            // Se é um objeto, verificar se não está vazio
            if (typeof filters[key] === 'object' && filters[key] !== null && Object.keys(filters[key]).length === 0) {
              return;
            }
            validFilters[key] = filters[key];
          }
        });
      }

      const result = await this.processoSeletivoRepository.findAll({
        where: validFilters,
        page: filters.page || 1,
        limit: filters.limit || 10
      });
      return {
        data: result.data.map(processo => processo.toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos: ${error.message}`);
    }
  }

  async getProcessoSeletivoById(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }
      
      // Converter para instância da entidade e depois para JSON
      const processo = new ProcessoSeletivo(processoData);
      return processo.toJSON();
    } catch (error) {
      throw new Error(`Erro ao buscar processo seletivo: ${error.message}`);
    }
  }

  async createProcessoSeletivo(data) {
    try {
      // Validar dados
      const validationErrors = ProcessoSeletivo.validate(data);
      if (validationErrors.length > 0) {
        throw new Error(`Dados inválidos: ${validationErrors.join(', ')}`);
      }

      // Criar processo seletivo
      const processoData = await this.processoSeletivoRepository.create(data);
      
      // Converter para instância da entidade e depois para JSON
      const processo = new ProcessoSeletivo(processoData);
      return processo.toJSON();
    } catch (error) {
      throw new Error(`Erro ao criar processo seletivo: ${error.message}`);
    }
  }

  async updateProcessoSeletivo(id, data) {
    try {
      // Verificar se processo existe
      const existingProcesso = await this.processoSeletivoRepository.findById(id);
      if (!existingProcesso) {
        throw new Error('Processo seletivo não encontrado');
      }

      // Validar dados
      const validationErrors = ProcessoSeletivo.validate(data);
      if (validationErrors.length > 0) {
        throw new Error(`Dados inválidos: ${validationErrors.join(', ')}`);
      }

      // Atualizar processo seletivo
      const processoData = await this.processoSeletivoRepository.update(id, data);
      
      // Converter para instância da entidade e depois para JSON
      const processo = new ProcessoSeletivo(processoData);
      return processo.toJSON();
    } catch (error) {
      throw new Error(`Erro ao atualizar processo seletivo: ${error.message}`);
    }
  }

  async deleteProcessoSeletivo(id) {
    try {
      // Verificar se processo existe
      const processo = await this.processoSeletivoRepository.findById(id);
      if (!processo) {
        throw new Error('Processo seletivo não encontrado');
      }

      // Verificar se tem candidatos
      const candidatos = await this.candidatoRepository.findByProcessoSeletivo(id);
      if (candidatos.length > 0) {
        throw new Error('Não é possível deletar processo seletivo com candidatos');
      }

      // Deletar processo seletivo
      await this.processoSeletivoRepository.delete(id);
      return true;
    } catch (error) {
      throw new Error(`Erro ao deletar processo seletivo: ${error.message}`);
    }
  }

  async getProcessosSeletivosByEmpresa(empresaId, filters = {}) {
    try {
      const processosData = await this.processoSeletivoRepository.findByEmpresa(empresaId, filters);
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos da empresa: ${error.message}`);
    }
  }

  async getProcessosSeletivosByStatus(empresaId, status) {
    try {
      const processosData = await this.processoSeletivoRepository.findByStatus(empresaId, status);
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos por status: ${error.message}`);
    }
  }

  async getProcessosSeletivosByDepartamento(empresaId, departamento) {
    try {
      const processosData = await this.processoSeletivoRepository.findByDepartamento(empresaId, departamento);
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos por departamento: ${error.message}`);
    }
  }

  async getProcessoSeletivoStatistics(empresaId) {
    try {
      const statistics = await this.processoSeletivoRepository.getStatistics(empresaId);
      
      // Calcular métricas adicionais
      const totalProcessos = statistics.total;
      const processosAbertos = statistics.abertos;
      const processosFechados = statistics.fechados;
      const processosCancelados = statistics.cancelados;
      
      const taxaAbertura = totalProcessos > 0 ? (processosAbertos / totalProcessos) * 100 : 0;
      const taxaFechamento = totalProcessos > 0 ? (processosFechados / totalProcessos) * 100 : 0;
      const taxaCancelamento = totalProcessos > 0 ? (processosCancelados / totalProcessos) * 100 : 0;

      return {
        ...statistics,
        taxaAbertura: Math.round(taxaAbertura * 100) / 100,
        taxaFechamento: Math.round(taxaFechamento * 100) / 100,
        taxaCancelamento: Math.round(taxaCancelamento * 100) / 100,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de processos seletivos: ${error.message}`);
    }
  }

  async searchProcessosSeletivos(empresaId, searchTerm) {
    try {
      const processosData = await this.processoSeletivoRepository.findByEmpresa(empresaId, {
        OR: [
          { tituloVaga: { contains: searchTerm, mode: 'insensitive' } },
          { descricao: { contains: searchTerm, mode: 'insensitive' } },
          { departamento: { contains: searchTerm, mode: 'insensitive' } },
        ],
      });

      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos: ${error.message}`);
    }
  }

  async closeProcessoSeletivo(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }

      const processo = new ProcessoSeletivo(processoData);
      if (!processo.isOpen()) {
        throw new Error('Processo seletivo não está aberto');
      }

      const closedProcessoData = await this.processoSeletivoRepository.close(id);
      const closedProcesso = new ProcessoSeletivo(closedProcessoData);
      return closedProcesso.toJSON();
    } catch (error) {
      throw new Error(`Erro ao fechar processo seletivo: ${error.message}`);
    }
  }

  async cancelProcessoSeletivo(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }

      const processo = new ProcessoSeletivo(processoData);
      if (!processo.isOpen()) {
        throw new Error('Processo seletivo não está aberto');
      }

      const cancelledProcessoData = await this.processoSeletivoRepository.cancel(id);
      const cancelledProcesso = new ProcessoSeletivo(cancelledProcessoData);
      return cancelledProcesso.toJSON();
    } catch (error) {
      throw new Error(`Erro ao cancelar processo seletivo: ${error.message}`);
    }
  }

  async reopenProcessoSeletivo(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }

      const processo = new ProcessoSeletivo(processoData);
      if (processo.isOpen()) {
        throw new Error('Processo seletivo já está aberto');
      }

      const reopenedProcessoData = await this.processoSeletivoRepository.reopen(id);
      const reopenedProcesso = new ProcessoSeletivo(reopenedProcessoData);
      return reopenedProcesso.toJSON();
    } catch (error) {
      throw new Error(`Erro ao reabrir processo seletivo: ${error.message}`);
    }
  }

  async getProcessoSeletivoWithCandidatos(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }

      const candidatosResult = await this.candidatoRepository.findByProcessoSeletivo(id);
      const Candidato = require('../entities/Candidato');
      
      const processo = new ProcessoSeletivo(processoData);
      const candidatos = candidatosResult.data 
        ? candidatosResult.data.map(candidatoData => {
            const candidato = new Candidato(candidatoData);
            return candidato.toJSON();
          })
        : [];
      
      return {
        processo: processo.toJSON(),
        candidatos,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar processo seletivo com candidatos: ${error.message}`);
    }
  }

  async getProcessoSeletivoCandidatosStatistics(id) {
    try {
      const processoData = await this.processoSeletivoRepository.findById(id);
      if (!processoData) {
        throw new Error('Processo seletivo não encontrado');
      }

      const candidatosResult = await this.candidatoRepository.findByProcessoSeletivo(id);
      const candidatos = candidatosResult.data || [];
      
      // Calcular estatísticas dos candidatos
      const totalCandidatos = candidatos.length;
      const candidatosPorStatus = candidatos.reduce((acc, candidato) => {
        acc[candidato.status] = (acc[candidato.status] || 0) + 1;
        return acc;
      }, {});

      const candidatosAtivos = candidatos.filter(c => c.ativo).length;
      const candidatosInativos = candidatos.filter(c => !c.ativo).length;

      const taxaAtivacao = totalCandidatos > 0 ? (candidatosAtivos / totalCandidatos) * 100 : 0;
      const taxaInativacao = totalCandidatos > 0 ? (candidatosInativos / totalCandidatos) * 100 : 0;

      return {
        totalCandidatos,
        candidatosAtivos,
        candidatosInativos,
        candidatosPorStatus,
        taxaAtivacao: Math.round(taxaAtivacao * 100) / 100,
        taxaInativacao: Math.round(taxaInativacao * 100) / 100,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de candidatos: ${error.message}`);
    }
  }

  async getProcessosSeletivosAbertos(empresaId) {
    try {
      const processosData = await this.processoSeletivoRepository.findByStatus(empresaId, 'ABERTO');
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos abertos: ${error.message}`);
    }
  }

  async getProcessosSeletivosFechados(empresaId) {
    try {
      const processosData = await this.processoSeletivoRepository.findByStatus(empresaId, 'FECHADO');
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos fechados: ${error.message}`);
    }
  }

  async getProcessosSeletivosCancelados(empresaId) {
    try {
      const processosData = await this.processoSeletivoRepository.findByStatus(empresaId, 'CANCELADO');
      return processosData.map(processoData => {
        const processo = new ProcessoSeletivo(processoData);
        return processo.toJSON();
      });
    } catch (error) {
      throw new Error(`Erro ao buscar processos seletivos cancelados: ${error.message}`);
    }
  }
}

module.exports = ProcessoSeletivoService;






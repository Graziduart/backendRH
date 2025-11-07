const avaliacaoRepository = require('../repositories/AvaliacaoRepository');
const colaboradorRepository = require('../repositories/ColaboradorRepository');
const AvaliacaoDesempenho = require('../entities/AvaliacaoDesempenho');
const { validate } = require('../utils/validation');
const { avaliacaoDesempenhoSchema, updateAvaliacaoDesempenhoSchema, concluirAvaliacaoSchema } = require('../validators/avaliacao');

class AvaliacaoService {
  /**
   * Busca todas as avaliações com paginação
   * @param {string} empresaId - ID da empresa
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async findAll(empresaId, options = {}) {
    try {
      const whereClause = {
        ...options.where,
        empresaId,
      };

      const result = await avaliacaoRepository.findAll({
        ...options,
        where: whereClause,
        include: {
          avaliador: {
            select: {
              id: true,
              nome: true,
              cargo: true,
              departamento: true,
            },
          },
          avaliado: {
            select: {
              id: true,
              nome: true,
              cargo: true,
              departamento: true,
            },
          },
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
        },
      });

      return {
        data: result.data.map(avaliacao => new AvaliacaoDesempenho(avaliacao).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar avaliações: ${error.message}`);
    }
  }

  /**
   * Busca avaliação por ID
   * @param {string} id - ID da avaliação
   * @returns {Promise<Object>} - Avaliação encontrada
   */
  async findById(id) {
    try {
      const avaliacao = await avaliacaoRepository.findById(id);
      if (!avaliacao) {
        throw new Error('Avaliação não encontrada');
      }
      return new AvaliacaoDesempenho(avaliacao).toJSON();
    } catch (error) {
      throw new Error(`Erro ao buscar avaliação: ${error.message}`);
    }
  }

  /**
   * Cria uma nova avaliação
   * @param {Object} avaliacaoData - Dados da avaliação
   * @returns {Promise<Object>} - Avaliação criada
   */
  async create(avaliacaoData) {
    try {
      // Validar dados
      const validatedData = validate(avaliacaoData, avaliacaoDesempenhoSchema);

      // Verificar se o avaliador existe e está ativo
      const avaliador = await colaboradorRepository.findById(validatedData.avaliadorId);
      if (!avaliador || !avaliador.ativo) {
        throw new Error('Avaliador não encontrado ou inativo');
      }

      // Verificar se o avaliado existe e está ativo
      const avaliado = await colaboradorRepository.findById(validatedData.avaliadoId);
      if (!avaliado || !avaliado.ativo) {
        throw new Error('Avaliado não encontrado ou inativo');
      }

      // Verificar se são da mesma empresa
      if (avaliador.empresaId !== avaliado.empresaId) {
        throw new Error('Avaliador e avaliado devem ser da mesma empresa');
      }

      // Verificar se não há conflito de datas
      if (validatedData.dataInicio >= validatedData.dataFim) {
        throw new Error('Data de início deve ser anterior à data de fim');
      }

      // Criar avaliação
      const avaliacao = await avaliacaoRepository.create(validatedData);
      return new AvaliacaoDesempenho(avaliacao).toJSON();
    } catch (error) {
      throw new Error(`Erro ao criar avaliação: ${error.message}`);
    }
  }

  /**
   * Atualiza uma avaliação
   * @param {string} id - ID da avaliação
   * @param {Object} avaliacaoData - Dados para atualização
   * @returns {Promise<Object>} - Avaliação atualizada
   */
  async update(id, avaliacaoData) {
    try {
      // Verificar se avaliação existe
      const existingAvaliacao = await avaliacaoRepository.findById(id);
      if (!existingAvaliacao) {
        throw new Error('Avaliação não encontrada');
      }

      // Verificar se pode ser editada
      if (existingAvaliacao.status === 'CONCLUIDA') {
        throw new Error('Avaliação concluída não pode ser editada');
      }

      // Validar dados
      const validatedData = validate(avaliacaoData, updateAvaliacaoDesempenhoSchema);

      // Atualizar avaliação
      const avaliacao = await avaliacaoRepository.update(id, validatedData);
      return new AvaliacaoDesempenho(avaliacao).toJSON();
    } catch (error) {
      throw new Error(`Erro ao atualizar avaliação: ${error.message}`);
    }
  }

  /**
   * Conclui uma avaliação
   * @param {string} id - ID da avaliação
   * @param {Object} conclusaoData - Dados da conclusão
   * @returns {Promise<Object>} - Avaliação concluída
   */
  async concluir(id, conclusaoData) {
    try {
      // Verificar se avaliação existe
      const avaliacao = await avaliacaoRepository.findById(id);
      if (!avaliacao) {
        throw new Error('Avaliação não encontrada');
      }

      // Verificar se pode ser concluída
      if (avaliacao.status !== 'EM_ANDAMENTO') {
        throw new Error('Apenas avaliações em andamento podem ser concluídas');
      }

      // Validar dados de conclusão
      const validatedData = validate(conclusaoData, concluirAvaliacaoSchema);

      // Concluir avaliação
      const avaliacaoConcluida = await avaliacaoRepository.concluir(id, validatedData);
      return new AvaliacaoDesempenho(avaliacaoConcluida).toJSON();
    } catch (error) {
      throw new Error(`Erro ao concluir avaliação: ${error.message}`);
    }
  }

  /**
   * Exclui uma avaliação (soft delete)
   * @param {string} id - ID da avaliação
   * @returns {Promise<Object>} - Confirmação
   */
  async delete(id) {
    try {
      const avaliacao = await avaliacaoRepository.findById(id);
      if (!avaliacao) {
        throw new Error('Avaliação não encontrada');
      }

      // Verificar se pode ser excluída
      if (avaliacao.status === 'CONCLUIDA') {
        throw new Error('Avaliações concluídas não podem ser excluídas');
      }

      await avaliacaoRepository.delete(id);
      return { message: 'Avaliação excluída com sucesso' };
    } catch (error) {
      throw new Error(`Erro ao excluir avaliação: ${error.message}`);
    }
  }

  /**
   * Busca avaliações de um colaborador
   * @param {string} colaboradorId - ID do colaborador
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async findByColaborador(colaboradorId, options = {}) {
    try {
      const whereClause = {
        ...options.where,
        avaliadoId: colaboradorId,
      };

      const result = await avaliacaoRepository.findAll({
        ...options,
        where: whereClause,
      });

      return {
        data: result.data.map(avaliacao => new AvaliacaoDesempenho(avaliacao).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar avaliações do colaborador: ${error.message}`);
    }
  }

  /**
   * Busca avaliações de um avaliador
   * @param {string} avaliadorId - ID do avaliador
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async findByAvaliador(avaliadorId, options = {}) {
    try {
      const whereClause = {
        ...options.where,
        avaliadorId,
      };

      const result = await avaliacaoRepository.findAll({
        ...options,
        where: whereClause,
      });

      return {
        data: result.data.map(avaliacao => new AvaliacaoDesempenho(avaliacao).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar avaliações do avaliador: ${error.message}`);
    }
  }

  /**
   * Busca avaliações com filtros
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async search(empresaId, filters = {}, options = {}) {
    try {
      const whereClause = {
        ...filters,
        empresaId,
      };

      const result = await avaliacaoRepository.search(whereClause, options);
      
      return {
        data: result.data.map(avaliacao => new AvaliacaoDesempenho(avaliacao).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar avaliações: ${error.message}`);
    }
  }

  /**
   * Estatísticas de avaliações
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(empresaId) {
    try {
      return await avaliacaoRepository.getStats(empresaId);
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas: ${error.message}`);
    }
  }

  /**
   * Inicia uma avaliação
   * @param {string} id - ID da avaliação
   * @returns {Promise<Object>} - Avaliação iniciada
   */
  async iniciar(id) {
    try {
      const avaliacao = await avaliacaoRepository.findById(id);
      if (!avaliacao) {
        throw new Error('Avaliação não encontrada');
      }

      if (avaliacao.status !== 'PENDENTE') {
        throw new Error('Apenas avaliações pendentes podem ser iniciadas');
      }

      const avaliacaoIniciada = await avaliacaoRepository.iniciar(id);
      return new AvaliacaoDesempenho(avaliacaoIniciada).toJSON();
    } catch (error) {
      throw new Error(`Erro ao iniciar avaliação: ${error.message}`);
    }
  }

  /**
   * Cancela uma avaliação
   * @param {string} id - ID da avaliação
   * @param {string} observacoes - Motivo do cancelamento
   * @returns {Promise<Object>} - Avaliação cancelada
   */
  async cancelar(id, observacoes = null) {
    try {
      const avaliacao = await avaliacaoRepository.findById(id);
      if (!avaliacao) {
        throw new Error('Avaliação não encontrada');
      }

      if (avaliacao.status === 'CONCLUIDA') {
        throw new Error('Avaliações concluídas não podem ser canceladas');
      }

      const avaliacaoCancelada = await avaliacaoRepository.cancelar(id, observacoes);
      return new AvaliacaoDesempenho(avaliacaoCancelada).toJSON();
    } catch (error) {
      throw new Error(`Erro ao cancelar avaliação: ${error.message}`);
    }
  }

  /**
   * Ativa/desativa avaliação
   * @param {string} id - ID da avaliação
   * @param {boolean} ativo - Status ativo
   * @returns {Promise<Object>} - Confirmação
   */
  async toggleActive(id, ativo) {
    try {
      await avaliacaoRepository.toggleActive(id, ativo);
      return { message: `Avaliação ${ativo ? 'ativada' : 'desativada'} com sucesso` };
    } catch (error) {
      throw new Error(`Erro ao alterar status da avaliação: ${error.message}`);
    }
  }
}

module.exports = new AvaliacaoService();











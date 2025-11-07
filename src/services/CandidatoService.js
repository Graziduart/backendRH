const candidatoRepository = require('../repositories/CandidatoRepository');
const processoSeletivoRepository = require('../repositories/ProcessoSeletivoRepository');
const Candidato = require('../entities/Candidato');
const { validate } = require('../utils/validation');
const { candidatoSchema, updateCandidatoSchema } = require('../validators/processoSeletivo');
const fs = require('fs');
const path = require('path');

class CandidatoService {
  /**
   * Busca todos os candidatos com paginação
   * @param {string} empresaId - ID da empresa
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Candidatos encontrados
   */
  async findAll(empresaId, options = {}) {
    try {
      const { page = 1, limit = 10, where = {} } = options;
      
      // Buscar processos seletivos da empresa
      const processos = await processoSeletivoRepository.findByEmpresa(empresaId);
      const processoIds = processos.map(p => p.id);
      
      if (processoIds.length === 0) {
        return {
          data: [],
          pagination: { page, limit, total: 0, pages: 0 }
        };
      }

      const whereClause = {
        ...where,
        processoSeletivoId: { in: processoIds }
      };

      const result = await candidatoRepository.findAll({
        ...options,
        where: whereClause
      });

      return {
        data: result.data.map(candidato => new Candidato(candidato).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar candidatos: ${error.message}`);
    }
  }

  /**
   * Busca candidato por ID
   * @param {string} id - ID do candidato
   * @returns {Promise<Object>} - Candidato encontrado
   */
  async findById(id) {
    try {
      const candidato = await candidatoRepository.findById(id);
      if (!candidato) {
        throw new Error('Candidato não encontrado');
      }
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao buscar candidato: ${error.message}`);
    }
  }

  /**
   * Cria um novo candidato (inscrição)
   * @param {Object} candidatoData - Dados do candidato
   * @returns {Promise<Object>} - Candidato criado
   */
  async create(candidatoData) {
    try {
      // Validar dados
      const validatedData = validate(candidatoData, candidatoSchema);

      // Verificar se o processo seletivo existe e está ativo
      const processo = await processoSeletivoRepository.findById(validatedData.processoSeletivoId);
      if (!processo) {
        throw new Error('Processo seletivo não encontrado');
      }

      if (!processo.isOpen()) {
        throw new Error('Processo seletivo não está aberto para inscrições');
      }

      // Verificar se já existe candidato com este email no processo
      const existingCandidato = await candidatoRepository.findByEmailInProcess(
        validatedData.email, 
        validatedData.processoSeletivoId
      );
      
      if (existingCandidato) {
        throw new Error('Já existe um candidato com este email neste processo seletivo');
      }

      // Criar candidato
      const candidato = await candidatoRepository.create(validatedData);
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao criar candidato: ${error.message}`);
    }
  }

  /**
   * Atualiza um candidato
   * @param {string} id - ID do candidato
   * @param {Object} candidatoData - Dados para atualização
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async update(id, candidatoData) {
    try {
      // Verificar se candidato existe
      const existingCandidato = await candidatoRepository.findById(id);
      if (!existingCandidato) {
        throw new Error('Candidato não encontrado');
      }

      // Validar dados
      const validatedData = validate(candidatoData, updateCandidatoSchema);

      // Atualizar candidato
      const candidato = await candidatoRepository.update(id, validatedData);
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao atualizar candidato: ${error.message}`);
    }
  }

  /**
   * Atualiza status do candidato
   * @param {string} id - ID do candidato
   * @param {string} status - Novo status
   * @param {string} observacoes - Observações
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async updateStatus(id, status, observacoes = null) {
    try {
      const candidato = await candidatoRepository.updateStatus(id, status, observacoes);
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao atualizar status do candidato: ${error.message}`);
    }
  }

  /**
   * Move candidato para próxima etapa
   * @param {string} id - ID do candidato
   * @param {string} observacoes - Observações
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async moveToNextStage(id, observacoes = null) {
    try {
      const candidato = await candidatoRepository.moveToNextStage(id, observacoes);
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao avançar candidato: ${error.message}`);
    }
  }

  /**
   * Rejeita candidato
   * @param {string} id - ID do candidato
   * @param {string} observacoes - Motivo da rejeição
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async reject(id, observacoes = null) {
    try {
      const candidato = await candidatoRepository.reject(id, observacoes);
      return new Candidato(candidato).toJSON();
    } catch (error) {
      throw new Error(`Erro ao rejeitar candidato: ${error.message}`);
    }
  }

  /**
   * Exclui um candidato (soft delete)
   * @param {string} id - ID do candidato
   * @returns {Promise<Object>} - Confirmação
   */
  async delete(id) {
    try {
      const candidato = await candidatoRepository.findById(id);
      if (!candidato) {
        throw new Error('Candidato não encontrado');
      }

      await candidatoRepository.delete(id);
      return { message: 'Candidato excluído com sucesso' };
    } catch (error) {
      throw new Error(`Erro ao excluir candidato: ${error.message}`);
    }
  }

  /**
   * Busca candidatos por processo seletivo
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Candidatos encontrados
   */
  async findByProcessoSeletivo(processoSeletivoId, options = {}) {
    try {
      const result = await candidatoRepository.findByProcessoSeletivo(processoSeletivoId, options);
      
      return {
        data: result.data.map(candidato => new Candidato(candidato).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar candidatos do processo: ${error.message}`);
    }
  }

  /**
   * Busca candidatos por status
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @param {string} status - Status do candidato
   * @returns {Promise<Array>} - Candidatos encontrados
   */
  async findByStatus(processoSeletivoId, status) {
    try {
      const candidatos = await candidatoRepository.findByStatus(processoSeletivoId, status);
      return candidatos.map(candidato => new Candidato(candidato).toJSON());
    } catch (error) {
      throw new Error(`Erro ao buscar candidatos por status: ${error.message}`);
    }
  }

  /**
   * Busca candidatos com filtros
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Candidatos encontrados
   */
  async search(empresaId, filters = {}, options = {}) {
    try {
      // Buscar processos seletivos da empresa
      const processos = await processoSeletivoRepository.findByEmpresa(empresaId);
      const processoIds = processos.map(p => p.id);
      
      if (processoIds.length === 0) {
        return {
          data: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 0 }
        };
      }

      const whereClause = {
        ...filters,
        processoSeletivoId: { in: processoIds }
      };

      const result = await candidatoRepository.search(processoIds[0], filters, options);
      
      return {
        data: result.data.map(candidato => new Candidato(candidato).toJSON()),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Erro ao buscar candidatos: ${error.message}`);
    }
  }

  /**
   * Estatísticas de candidatos
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(processoSeletivoId) {
    try {
      return await candidatoRepository.getStats(processoSeletivoId);
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas: ${error.message}`);
    }
  }

  /**
   * Upload de currículo
   * @param {string} id - ID do candidato
   * @param {Object} file - Arquivo enviado
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async uploadCurriculo(id, file) {
    try {
      const candidato = await candidatoRepository.findById(id);
      if (!candidato) {
        throw new Error('Candidato não encontrado');
      }

      // Remover arquivo anterior se existir
      if (candidato.curriculoPath && fs.existsSync(candidato.curriculoPath)) {
        fs.unlinkSync(candidato.curriculoPath);
      }

      // Atualizar caminho do currículo
      const updatedCandidato = await candidatoRepository.update(id, {
        curriculoPath: file.path
      });

      return new Candidato(updatedCandidato).toJSON();
    } catch (error) {
      // Remover arquivo em caso de erro
      if (file && file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw new Error(`Erro ao fazer upload do currículo: ${error.message}`);
    }
  }
}

module.exports = new CandidatoService();
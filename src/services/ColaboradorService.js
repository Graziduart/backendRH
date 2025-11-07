const colaboradorRepository = require('../repositories/ColaboradorRepository');
const empresaRepository = require('../repositories/EmpresaRepository');
const { validate } = require('../utils/validation');
const { colaboradorSchema, colaboradorFiltersSchema } = require('../validators/colaborador');

class ColaboradorService {
  /**
   * Busca todos os colaboradores com paginação
   * @param {string} empresaId - ID da empresa
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Colaboradores encontrados
   */
  async findAll(empresaId, options = {}) {
    const { page = 1, limit = 10, where = {} } = options;
    
    // Filtrar apenas campos válidos para o Prisma
    const validWhere = {};
    if (where && typeof where === 'object') {
      Object.keys(where).forEach(key => {
        if (key !== 'page' && key !== 'limit' && key !== 'where' && where[key] !== undefined) {
          validWhere[key] = where[key];
        }
      });
    }
    
    return await colaboradorRepository.findByEmpresa(empresaId, {
      page,
      limit,
      where: validWhere
    });
  }

  /**
   * Busca colaborador por ID
   * @param {string} id - ID do colaborador
   * @returns {Promise<Object>} - Colaborador encontrado
   */
  async findById(id) {
    const colaborador = await colaboradorRepository.findById(id, {
      empresa: true,
      usuario: true,
    });
      if (!colaborador) {
        throw new Error('Colaborador não encontrado');
      }
    return colaborador;
  }

  /**
   * Cria um novo colaborador
   * @param {Object} colaboradorData - Dados do colaborador
   * @returns {Promise<Object>} - Colaborador criado
   */
  async create(colaboradorData) {
      // Validar dados
    const validatedData = validate(colaboradorData, colaboradorSchema);

    // Verificar se a empresa existe
    const empresa = await empresaRepository.findById(validatedData.empresaId);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    // Verificar se o CPF já existe
    const existingColaborador = await colaboradorRepository.findByCpf(validatedData.cpf);
      if (existingColaborador) {
        throw new Error('CPF já cadastrado');
      }

      // Criar colaborador
    const colaborador = await colaboradorRepository.create(validatedData);

    // Buscar colaborador com relacionamentos
    return await colaboradorRepository.findById(colaborador.id, {
      empresa: true,
      usuario: true,
    });
  }

  /**
   * Atualiza um colaborador
   * @param {string} id - ID do colaborador
   * @param {Object} colaboradorData - Dados para atualização
   * @returns {Promise<Object>} - Colaborador atualizado
   */
  async update(id, colaboradorData) {
    const colaborador = await colaboradorRepository.findById(id);
    if (!colaborador) {
        throw new Error('Colaborador não encontrado');
      }

      // Validar dados
    const validatedData = validate(colaboradorData, colaboradorSchema);

    // Verificar se o CPF já existe em outro colaborador
    if (validatedData.cpf && validatedData.cpf !== colaborador.cpf) {
      const existingColaborador = await colaboradorRepository.findByCpf(validatedData.cpf);
      if (existingColaborador) {
          throw new Error('CPF já cadastrado');
        }
      }

      // Atualizar colaborador
    const updatedColaborador = await colaboradorRepository.update(id, validatedData);

    // Buscar colaborador atualizado
    return await colaboradorRepository.findById(id, {
      empresa: true,
      usuario: true,
    });
  }

  /**
   * Exclui um colaborador (soft delete quando há dependências) - RN-03
   * @param {string} id - ID do colaborador
   * @returns {Promise<Object>} - Confirmação
   */
  async delete(id) {
    const colaborador = await colaboradorRepository.findById(id);
    if (!colaborador) {
      throw new Error('Colaborador não encontrado');
    }

    // O repository já trata soft delete quando há dependências
    const result = await colaboradorRepository.delete(id);

    // Se o colaborador tem usuário, desativar também
    if (colaborador.usuario) {
      const usuarioRepository = require('../repositories/UsuarioRepository');
      await usuarioRepository.toggleActive(colaborador.usuario.id, false);
    }

    return result;
  }

  /**
   * Busca colaboradores com filtros
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Colaboradores encontrados
   */
  async search(empresaId, filters = {}, options = {}) {
    // Validar filtros
    const validatedFilters = validate(filters, colaboradorFiltersSchema);

    return await colaboradorRepository.search(empresaId, validatedFilters, options);
  }

  /**
   * Busca colaboradores ativos por empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Array>} - Colaboradores ativos
   */
  async findActiveByEmpresa(empresaId) {
    return await colaboradorRepository.findActiveByEmpresa(empresaId);
  }

  /**
   * Busca colaboradores por departamento
   * @param {string} empresaId - ID da empresa
   * @param {string} departamento - Departamento
   * @returns {Promise<Array>} - Colaboradores do departamento
   */
  async findByDepartamento(empresaId, departamento) {
    return await colaboradorRepository.findByDepartamento(empresaId, departamento);
  }

  /**
   * Busca colaboradores por cargo
   * @param {string} empresaId - ID da empresa
   * @param {string} cargo - Cargo
   * @returns {Promise<Array>} - Colaboradores do cargo
   */
  async findByCargo(empresaId, cargo) {
    return await colaboradorRepository.findByCargo(empresaId, cargo);
  }

  /**
   * Ativa/desativa colaborador
   * @param {string} id - ID do colaborador
   * @param {boolean} ativo - Status ativo
   * @returns {Promise<Object>} - Colaborador atualizado
   */
  async toggleActive(id, ativo) {
    const colaborador = await colaboradorRepository.findById(id);
    if (!colaborador) {
      throw new Error('Colaborador não encontrado');
    }

    const colaboradorAtualizado = await colaboradorRepository.update(id, { ativo });

    return {
      message: `Colaborador ${ativo ? 'ativado' : 'desativado'} com sucesso`,
      data: colaboradorAtualizado
    };
  }

  /**
   * Estatísticas de colaboradores por empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(empresaId) {
    return await colaboradorRepository.getStats(empresaId);
  }

  /**
   * Busca colaboradores para avaliação
   * @param {string} empresaId - ID da empresa
   * @param {string} avaliadorId - ID do avaliador
   * @returns {Promise<Array>} - Colaboradores disponíveis para avaliação
   */
  async findForEvaluation(empresaId, avaliadorId) {
    // Buscar colaboradores ativos da empresa, exceto o próprio avaliador
    const colaboradores = await colaboradorRepository.findMany({
      empresaId,
      ativo: true,
      id: { not: avaliadorId },
    }, {
      usuario: true,
    });

    return colaboradores;
  }

  /**
   * Busca colaboradores por faixa salarial
   * @param {string} empresaId - ID da empresa
   * @param {number} salarioMin - Salário mínimo
   * @param {number} salarioMax - Salário máximo
   * @returns {Promise<Array>} - Colaboradores na faixa salarial
   */
  async findBySalaryRange(empresaId, salarioMin, salarioMax) {
    return await colaboradorRepository.findMany({
      empresaId,
      ativo: true,
      salario: {
        gte: salarioMin,
        lte: salarioMax,
      },
    }, {
      empresa: true,
      usuario: true,
    });
  }

  /**
   * Busca colaboradores por período de admissão
   * @param {string} empresaId - ID da empresa
   * @param {Date} dataInicio - Data de início
   * @param {Date} dataFim - Data de fim
   * @returns {Promise<Array>} - Colaboradores admitidos no período
   */
  async findByAdmissionPeriod(empresaId, dataInicio, dataFim) {
    return await colaboradorRepository.findMany({
      empresaId,
      ativo: true,
      dataAdmissao: {
        gte: dataInicio,
        lte: dataFim,
      },
    }, {
      empresa: true,
      usuario: true,
    });
  }
}

module.exports = new ColaboradorService();
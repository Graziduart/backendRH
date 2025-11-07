const empresaRepository = require('../repositories/EmpresaRepository');
const { validate } = require('../utils/validation');
const { empresaSchema, empresaFiltersSchema } = require('../validators/empresa');

class EmpresaService {
  /**
   * Busca todas as empresas com paginação
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Empresas encontradas
   */
  async findAll(options = {}) {
    return await empresaRepository.findAll(options);
  }

  /**
   * Busca empresa por ID
   * @param {string} id - ID da empresa
   * @returns {Promise<Object>} - Empresa encontrada
   */
  async findById(id) {
    const empresa = await empresaRepository.findByIdWithDetails(id);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }
    return empresa;
  }

  /**
   * Cria uma nova empresa
   * @param {Object} empresaData - Dados da empresa
   * @returns {Promise<Object>} - Empresa criada
   */
  async create(empresaData) {
    // Validar dados
    const validatedData = validate(empresaData, empresaSchema);

    // Verificar se o CNPJ já existe
    const existingEmpresa = await empresaRepository.findByCnpj(validatedData.cnpj);
    if (existingEmpresa) {
      throw new Error('CNPJ já cadastrado');
    }

    // Criar empresa
    const empresa = await empresaRepository.create(validatedData);

    // Buscar empresa com relacionamentos
    return await empresaRepository.findByIdWithDetails(empresa.id);
  }

  /**
   * Atualiza uma empresa
   * @param {string} id - ID da empresa
   * @param {Object} empresaData - Dados para atualização
   * @returns {Promise<Object>} - Empresa atualizada
   */
  async update(id, empresaData) {
    const empresa = await empresaRepository.findById(id);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    // Validar dados
    const validatedData = validate(empresaData, empresaSchema);

    // Verificar se o CNPJ já existe em outra empresa
    if (validatedData.cnpj && validatedData.cnpj !== empresa.cnpj) {
      const existingEmpresa = await empresaRepository.findByCnpj(validatedData.cnpj);
      if (existingEmpresa) {
        throw new Error('CNPJ já cadastrado');
      }
    }

    // Atualizar empresa
    const updatedEmpresa = await empresaRepository.update(id, validatedData);

    // Buscar empresa atualizada
    return await empresaRepository.findByIdWithDetails(id);
  }

  /**
   * Exclui uma empresa (soft delete)
   * @param {string} id - ID da empresa
   * @returns {Promise<Object>} - Confirmação
   */
  async delete(id) {
    const empresa = await empresaRepository.findById(id);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    // Soft delete da empresa
    await empresaRepository.delete(id);

    return { message: 'Empresa excluída com sucesso' };
  }

  /**
   * Busca empresas com filtros
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Empresas encontradas
   */
  async search(filters = {}, options = {}) {
    // Validar filtros
    const validatedFilters = validate(filters, empresaFiltersSchema);

    return await empresaRepository.search(validatedFilters, options);
  }

  /**
   * Busca empresa por CNPJ
   * @param {string} cnpj - CNPJ da empresa
   * @returns {Promise<Object>} - Empresa encontrada
   */
  async findByCnpj(cnpj) {
    const empresa = await empresaRepository.findByCnpj(cnpj);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }
    return empresa;
  }

  /**
   * Ativa/desativa empresa
   * @param {string} id - ID da empresa
   * @param {boolean} ativo - Status ativo
   * @returns {Promise<Object>} - Empresa atualizada
   */
  async toggleActive(id, ativo) {
    const empresa = await empresaRepository.findById(id);
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    await empresaRepository.update(id, { ativo });

    return { message: `Empresa ${ativo ? 'ativada' : 'desativada'} com sucesso` };
  }

  /**
   * Estatísticas de uma empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(empresaId) {
    return await empresaRepository.getStats(empresaId);
  }

  /**
   * Busca empresas por período de criação
   * @param {Date} dataInicio - Data de início
   * @param {Date} dataFim - Data de fim
   * @returns {Promise<Array>} - Empresas criadas no período
   */
  async findByCreationPeriod(dataInicio, dataFim) {
    return await empresaRepository.findMany({
      ativo: true,
      createdAt: {
        gte: dataInicio,
        lte: dataFim,
      },
    }, {
      _count: {
        select: {
          colaboradores: true,
          processosSeletivos: true,
        },
      },
    });
  }

  /**
   * Busca empresas com mais colaboradores
   * @param {number} limit - Limite de resultados
   * @returns {Promise<Array>} - Empresas com mais colaboradores
   */
  async findTopByColaboradores(limit = 10) {
    const empresas = await empresaRepository.findMany({
      ativo: true,
    }, {
      _count: {
        select: {
          colaboradores: true,
        },
      },
    });

    return empresas
      .sort((a, b) => b._count.colaboradores - a._count.colaboradores)
      .slice(0, limit);
  }

  /**
   * Busca empresas com mais processos seletivos
   * @param {number} limit - Limite de resultados
   * @returns {Promise<Array>} - Empresas com mais processos seletivos
   */
  async findTopByProcessosSeletivos(limit = 10) {
    const empresas = await empresaRepository.findMany({
      ativo: true,
    }, {
      _count: {
        select: {
          processosSeletivos: true,
        },
      },
    });

    return empresas
      .sort((a, b) => b._count.processosSeletivos - a._count.processosSeletivos)
      .slice(0, limit);
  }
}

module.exports = new EmpresaService();
















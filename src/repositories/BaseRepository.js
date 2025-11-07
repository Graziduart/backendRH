const database = require('../config/database');

class BaseRepository {
  constructor(model) {
    this.model = model;
    this.prisma = database.getClient();
  }

  /**
   * Cria um novo registro
   * @param {Object} data - Dados para criação
   * @returns {Promise<Object>} - Registro criado
   */
  async create(data) {
    return await this.prisma[this.model].create({
      data,
    });
  }

  /**
   * Busca um registro por ID
   * @param {string} id - ID do registro
   * @param {Object} include - Relacionamentos para incluir
   * @returns {Promise<Object|null>} - Registro encontrado ou null
   */
  async findById(id, include = {}) {
    return await this.prisma[this.model].findUnique({
      where: { id },
      include,
    });
  }

  /**
   * Busca todos os registros com paginação
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Resultados paginados
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      where = {},
      include = {},
      orderBy = { createdAt: 'desc' },
    } = options;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma[this.model].findMany({
        where,
        include,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma[this.model].count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Atualiza um registro
   * @param {string} id - ID do registro
   * @param {Object} data - Dados para atualização
   * @returns {Promise<Object>} - Registro atualizado
   */
  async update(id, data) {
    return await this.prisma[this.model].update({
      where: { id },
      data,
    });
  }

  /**
   * Exclui um registro (soft delete)
   * @param {string} id - ID do registro
   * @returns {Promise<Object>} - Registro excluído
   */
  async delete(id) {
    return await this.prisma[this.model].update({
      where: { id },
      data: { ativo: false },
    });
  }

  /**
   * Exclui um registro permanentemente
   * @param {string} id - ID do registro
   * @returns {Promise<Object>} - Registro excluído
   */
  async hardDelete(id) {
    return await this.prisma[this.model].delete({
      where: { id },
    });
  }

  /**
   * Busca registros com filtros personalizados
   * @param {Object} where - Condições de busca
   * @param {Object} include - Relacionamentos para incluir
   * @returns {Promise<Array>} - Registros encontrados
   */
  async findMany(where = {}, include = {}) {
    return await this.prisma[this.model].findMany({
      where,
      include,
    });
  }

  /**
   * Busca o primeiro registro que atende às condições
   * @param {Object} where - Condições de busca
   * @param {Object} include - Relacionamentos para incluir
   * @returns {Promise<Object|null>} - Registro encontrado ou null
   */
  async findFirst(where = {}, include = {}) {
    return await this.prisma[this.model].findFirst({
      where,
      include,
    });
  }

  /**
   * Conta registros que atenden às condições
   * @param {Object} where - Condições de busca
   * @returns {Promise<number>} - Número de registros
   */
  async count(where = {}) {
    return await this.prisma[this.model].count({ where });
  }

  /**
   * Executa uma transação
   * @param {Function} callback - Função a ser executada na transação
   * @returns {Promise<any>} - Resultado da transação
   */
  async transaction(callback) {
    return await this.prisma.$transaction(callback);
  }
}

module.exports = BaseRepository;

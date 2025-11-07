const BaseRepository = require('./BaseRepository');

class EmpresaRepository extends BaseRepository {
  constructor() {
    super('empresa');
  }

  /**
   * Busca empresa por CNPJ
   * @param {string} cnpj - CNPJ da empresa
   * @returns {Promise<Object|null>} - Empresa encontrada ou null
   */
  async findByCnpj(cnpj) {
    return await this.prisma.empresa.findUnique({
      where: { cnpj },
      include: {
        colaboradores: {
          include: {
            usuario: true,
          },
        },
        processosSeletivos: true,
        avaliacoesDesempenho: true,
      },
    });
  }

  /**
   * Busca empresas com filtros de busca
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Empresas encontradas
   */
  async search(filters = {}, options = {}) {
    const {
      page = 1,
      limit = 10,
      orderBy = { createdAt: 'desc' },
    } = options;

    const skip = (page - 1) * limit;

    // Construir filtros de busca
    const whereClause = {
      ativo: filters.ativo !== undefined ? filters.ativo : true,
    };

    // Filtro por busca textual
    if (filters.search) {
      whereClause.OR = [
        { nomeFantasia: { contains: filters.search, mode: 'insensitive' } },
        { razaoSocial: { contains: filters.search, mode: 'insensitive' } },
        { cnpj: { contains: filters.search } },
      ];
    }

    // Filtro por data de criação
    if (filters.dataInicio || filters.dataFim) {
      whereClause.createdAt = {};
      if (filters.dataInicio) {
        whereClause.createdAt.gte = new Date(filters.dataInicio);
      }
      if (filters.dataFim) {
        whereClause.createdAt.lte = new Date(filters.dataFim);
      }
    }

    const [data, total] = await Promise.all([
      this.prisma.empresa.findMany({
        where: whereClause,
        include: {
          _count: {
            select: {
              colaboradores: true,
              processosSeletivos: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.empresa.count({ where: whereClause }),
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
   * Estatísticas de uma empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas da empresa
   */
  async getStats(empresaId) {
    const [
      totalColaboradores,
      colaboradoresAtivos,
      totalProcessosSeletivos,
      processosAtivos,
      totalAvaliacoes,
      avaliacoesConcluidas,
    ] = await Promise.all([
      this.prisma.colaborador.count({
        where: { empresaId },
      }),
      this.prisma.colaborador.count({
        where: { empresaId, ativo: true },
      }),
      this.prisma.processoSeletivo.count({
        where: { empresaId },
      }),
      this.prisma.processoSeletivo.count({
        where: { empresaId, ativo: true },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId, status: 'CONCLUIDA' },
      }),
    ]);

    return {
      colaboradores: {
        total: totalColaboradores,
        ativos: colaboradoresAtivos,
        inativos: totalColaboradores - colaboradoresAtivos,
      },
      processosSeletivos: {
        total: totalProcessosSeletivos,
        ativos: processosAtivos,
        inativos: totalProcessosSeletivos - processosAtivos,
      },
      avaliacoes: {
        total: totalAvaliacoes,
        concluidas: avaliacoesConcluidas,
        pendentes: totalAvaliacoes - avaliacoesConcluidas,
      },
    };
  }

  /**
   * Busca empresa com todos os relacionamentos
   * @param {string} id - ID da empresa
   * @returns {Promise<Object|null>} - Empresa com relacionamentos
   */
  async findByIdWithDetails(id) {
    return await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        colaboradores: {
          include: {
            usuario: true,
          },
          orderBy: { nome: 'asc' },
        },
        processosSeletivos: {
          orderBy: { createdAt: 'desc' },
        },
        avaliacoesDesempenho: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }
}

module.exports = new EmpresaRepository();
















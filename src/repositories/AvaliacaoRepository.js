const BaseRepository = require('./BaseRepository');

class AvaliacaoRepository extends BaseRepository {
  constructor() {
    super('avaliacaoDesempenho');
  }

  /**
   * Busca avaliações com filtros de busca
   * @param {Object} where - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async search(where = {}, options = {}) {
    const { page = 1, limit = 10, orderBy = { createdAt: 'desc' } } = options;
    const skip = (page - 1) * limit;

    // Construir filtros de busca
    const whereClause = { ...where };

    // Filtro por busca textual
    if (where.search) {
      whereClause.OR = [
        { titulo: { contains: where.search, mode: 'insensitive' } },
        { descricao: { contains: where.search, mode: 'insensitive' } },
        { observacoes: { contains: where.search, mode: 'insensitive' } },
      ];
      delete whereClause.search;
    }

    // Filtro por status
    if (where.status) {
      whereClause.status = where.status;
    }

    // Filtro por data de início
    if (where.dataInicio || where.dataFim) {
      whereClause.dataInicio = {};
      if (where.dataInicio) {
        whereClause.dataInicio.gte = new Date(where.dataInicio);
      }
      if (where.dataFim) {
        whereClause.dataInicio.lte = new Date(where.dataFim);
      }
    }

    // Filtro por avaliador
    if (where.avaliadorId) {
      whereClause.avaliadorId = where.avaliadorId;
    }

    // Filtro por avaliado
    if (where.avaliadoId) {
      whereClause.avaliadoId = where.avaliadoId;
    }

    const [data, total] = await Promise.all([
      this.prisma.avaliacaoDesempenho.findMany({
        where: whereClause,
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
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
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.avaliacaoDesempenho.count({ where: whereClause }),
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
   * Busca avaliações por colaborador (avaliado)
   * @param {string} colaboradorId - ID do colaborador
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async findByAvaliado(colaboradorId, options = {}) {
    const { page = 1, limit = 10, orderBy = { createdAt: 'desc' } } = options;
    const skip = (page - 1) * limit;

    const whereClause = {
      avaliadoId: colaboradorId,
      ...options.where,
    };

    const [data, total] = await Promise.all([
      this.prisma.avaliacaoDesempenho.findMany({
        where: whereClause,
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          avaliador: {
            select: {
              id: true,
              nome: true,
              cargo: true,
              departamento: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.avaliacaoDesempenho.count({ where: whereClause }),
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
   * Busca avaliações por avaliador
   * @param {string} avaliadorId - ID do avaliador
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Avaliações encontradas
   */
  async findByAvaliador(avaliadorId, options = {}) {
    const { page = 1, limit = 10, orderBy = { createdAt: 'desc' } } = options;
    const skip = (page - 1) * limit;

    const whereClause = {
      avaliadorId,
      ...options.where,
    };

    const [data, total] = await Promise.all([
      this.prisma.avaliacaoDesempenho.findMany({
        where: whereClause,
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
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
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.avaliacaoDesempenho.count({ where: whereClause }),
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
   * Estatísticas de avaliações por empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(empresaId) {
    const [
      total,
      pendentes,
      emAndamento,
      concluidas,
      canceladas,
      porStatus,
      porAvaliador,
      porAvaliado,
      mediaNotas,
      avaliacoesAtrasadas,
    ] = await Promise.all([
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId, status: 'PENDENTE' },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId, status: 'EM_ANDAMENTO' },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId, status: 'CONCLUIDA' },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: { empresaId, status: 'CANCELADA' },
      }),
      this.prisma.avaliacaoDesempenho.groupBy({
        by: ['status'],
        where: { empresaId },
        _count: { status: true },
      }),
      this.prisma.avaliacaoDesempenho.groupBy({
        by: ['avaliadorId'],
        where: { empresaId },
        _count: { avaliadorId: true },
        _avg: { nota: true },
      }),
      this.prisma.avaliacaoDesempenho.groupBy({
        by: ['avaliadoId'],
        where: { empresaId },
        _count: { avaliadoId: true },
        _avg: { nota: true },
      }),
      this.prisma.avaliacaoDesempenho.aggregate({
        where: {
          empresaId,
          status: 'CONCLUIDA',
          nota: { not: null }
        },
        _avg: { nota: true },
      }),
      this.prisma.avaliacaoDesempenho.count({
        where: {
          empresaId,
          status: { in: ['PENDENTE', 'EM_ANDAMENTO'] },
          dataFim: { lt: new Date() },
        },
      }),
    ]);

    return {
      total,
      porStatus: {
        pendentes,
        emAndamento,
        concluidas,
        canceladas,
      },
      distribuicaoStatus: porStatus,
      porAvaliador,
      porAvaliado,
      mediaNotas: mediaNotas._avg.nota || 0,
      avaliacoesAtrasadas,
    };
  }

  /**
   * Inicia uma avaliação
   * @param {string} id - ID da avaliação
   * @returns {Promise<Object>} - Avaliação atualizada
   */
  async iniciar(id) {
    return await this.prisma.avaliacaoDesempenho.update({
      where: { id },
      data: {
        status: 'EM_ANDAMENTO',
      },
      include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            razaoSocial: true,
          },
        },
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
      },
    });
  }

  /**
   * Conclui uma avaliação
   * @param {string} id - ID da avaliação
   * @param {Object} data - Dados da conclusão
   * @returns {Promise<Object>} - Avaliação atualizada
   */
  async concluir(id, data) {
    return await this.prisma.avaliacaoDesempenho.update({
      where: { id },
      data: {
        status: 'CONCLUIDA',
        feedback: data.feedback,
        nota: data.nota,
        observacoes: data.observacoes,
      },
          include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            razaoSocial: true,
          },
        },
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
      },
    });
  }

  /**
   * Cancela uma avaliação
   * @param {string} id - ID da avaliação
   * @param {string} observacoes - Motivo do cancelamento
   * @returns {Promise<Object>} - Avaliação atualizada
   */
  async cancelar(id, observacoes = null) {
    return await this.prisma.avaliacaoDesempenho.update({
      where: { id },
      data: {
        status: 'CANCELADA',
        observacoes: observacoes || undefined,
      },
      include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            razaoSocial: true,
          },
        },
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
      },
    });
  }

  /**
   * Ativa/desativa avaliação
   * @param {string} id - ID da avaliação
   * @param {boolean} ativo - Status ativo
   * @returns {Promise<Object>} - Avaliação atualizada
   */
  async toggleActive(id, ativo) {
    return await this.prisma.avaliacaoDesempenho.update({
      where: { id },
      data: { ativo },
    });
  }

  /**
   * Busca avaliações próximas do vencimento
   * @param {string} empresaId - ID da empresa
   * @param {number} days - Dias para vencimento
   * @returns {Promise<Array>} - Avaliações próximas do vencimento
   */
  async findUpcomingDeadlines(empresaId, days = 7) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return await this.prisma.avaliacaoDesempenho.findMany({
      where: {
        empresaId,
        status: { in: ['PENDENTE', 'EM_ANDAMENTO'] },
        dataFim: {
          lte: futureDate,
          gte: new Date(),
        },
      },
      include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            razaoSocial: true,
          },
        },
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
      },
      orderBy: { dataFim: 'asc' },
    });
  }

  /**
   * Busca avaliações atrasadas
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Array>} - Avaliações atrasadas
   */
  async findOverdue(empresaId) {
    return await this.prisma.avaliacaoDesempenho.findMany({
      where: {
        empresaId,
        status: { in: ['PENDENTE', 'EM_ANDAMENTO'] },
        dataFim: { lt: new Date() },
      },
      include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            razaoSocial: true,
          },
        },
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
      },
      orderBy: { dataFim: 'asc' },
    });
  }
}

module.exports = new AvaliacaoRepository();
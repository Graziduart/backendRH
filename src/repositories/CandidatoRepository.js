const BaseRepository = require('./BaseRepository');

class CandidatoRepository extends BaseRepository {
  constructor() {
    super('candidato');
  }

  /**
   * Busca candidatos por processo seletivo
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Candidatos encontrados
   */
  async findByProcessoSeletivo(processoSeletivoId, options = {}) {
    const {
      page = 1,
      limit = 10,
      where = {},
      orderBy = { dataInscricao: 'desc' },
    } = options;

    const skip = (page - 1) * limit;

    const whereClause = {
      ...where,
      processoSeletivoId,
    };

    const [data, total] = await Promise.all([
      this.prisma.candidato.findMany({
        where: whereClause,
        include: {
          processoSeletivo: {
            include: {
              empresa: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.candidato.count({ where: whereClause }),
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
   * Busca candidatos por status
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @param {string} status - Status do candidato
   * @returns {Promise<Array>} - Candidatos com o status
   */
  async findByStatus(processoSeletivoId, status) {
    return await this.prisma.candidato.findMany({
      where: { processoSeletivoId, status, ativo: true },
      include: {
        processoSeletivo: { include: { empresa: true } },
      },
      orderBy: { dataInscricao: 'asc' },
    });
  }

  /**
   * Busca candidatos com filtros de busca
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Candidatos encontrados
   */
  async search(processoSeletivoId, filters = {}, options = {}) {
    const {
      page = 1,
      limit = 10,
      orderBy = { dataInscricao: 'desc' },
    } = options;

    const skip = (page - 1) * limit;

    // Construir filtros de busca
    const whereClause = {
      processoSeletivoId,
      ativo: filters.ativo !== undefined ? filters.ativo : true,
    };

    // Filtro por busca textual
    if (filters.search) {
      whereClause.OR = [
        { nome: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { telefone: { contains: filters.search } },
      ];
    }

    // Filtro por status
    if (filters.status) {
      whereClause.status = filters.status;
    }

    // Filtro por data de inscrição
    if (filters.dataInicio || filters.dataFim) {
      whereClause.dataInscricao = {};
      if (filters.dataInicio) {
        whereClause.dataInscricao.gte = new Date(filters.dataInicio);
      }
      if (filters.dataFim) {
        whereClause.dataInscricao.lte = new Date(filters.dataFim);
      }
    }

    const [data, total] = await Promise.all([
      this.prisma.candidato.findMany({
        where: whereClause,
        include: {
          processoSeletivo: {
            include: {
              empresa: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.candidato.count({ where: whereClause }),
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
   * Atualiza status do candidato no funil
   * @param {string} id - ID do candidato
   * @param {string} status - Novo status
   * @param {string} observacoes - Observações da mudança
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async updateStatus(id, status, observacoes = null) {
    return await this.prisma.candidato.update({
      where: { id },
      data: {
        status,
        observacoes: observacoes || undefined,
      },
    });
  }

  /**
   * Move candidato para próxima etapa do funil
   * @param {string} id - ID do candidato
   * @param {string} observacoes - Observações da mudança
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async moveToNextStage(id, observacoes = null) {
    const candidato = await this.findById(id);
    
    if (!candidato) {
      throw new Error('Candidato não encontrado');
    }

    let novoStatus;
    switch (candidato.status) {
      case 'TRIAGEM':
        novoStatus = 'ENTREVISTA';
        break;
      case 'ENTREVISTA':
        novoStatus = 'APROVADO';
        break;
      case 'APROVADO':
        novoStatus = 'CONTRATADO';
        break;
      default:
        throw new Error('Status inválido para avanço');
    }

    return await this.updateStatus(id, novoStatus, observacoes);
  }

  /**
   * Rejeita candidato
   * @param {string} id - ID do candidato
   * @param {string} observacoes - Motivo da rejeição
   * @returns {Promise<Object>} - Candidato atualizado
   */
  async reject(id, observacoes = null) {
    return await this.updateStatus(id, 'REJEITADO', observacoes);
  }

  /**
   * Estatísticas de candidatos por processo seletivo
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(processoSeletivoId) {
    const [total, triagem, entrevista, aprovados, rejeitados, contratados] = await Promise.all([
      this.prisma.candidato.count({ where: { processoSeletivoId } }),
      this.prisma.candidato.count({ where: { processoSeletivoId, status: 'TRIAGEM' } }),
      this.prisma.candidato.count({ where: { processoSeletivoId, status: 'ENTREVISTA' } }),
      this.prisma.candidato.count({ where: { processoSeletivoId, status: 'APROVADO' } }),
      this.prisma.candidato.count({ where: { processoSeletivoId, status: 'REJEITADO' } }),
      this.prisma.candidato.count({ where: { processoSeletivoId, status: 'CONTRATADO' } }),
    ]);

    return {
      total,
      porStatus: { triagem, entrevista, aprovados, rejeitados, contratados },
      funil: { triagem, entrevista, aprovados, contratados },
    };
  }

  /**
   * Busca candidato por email em processo seletivo
   * @param {string} email - Email do candidato
   * @param {string} processoSeletivoId - ID do processo seletivo
   * @returns {Promise<Object|null>} - Candidato encontrado ou null
   */
  async findByEmailInProcess(email, processoSeletivoId) {
    return await this.prisma.candidato.findFirst({
      where: { email, processoSeletivoId },
      include: { processoSeletivo: { include: { empresa: true } } },
    });
  }

  // Métodos esperados pelo CandidatoService
  async findById(id) {
    const candidato = await this.prisma.candidato.findUnique({ where: { id } });
    return candidato ? candidato : null;
  }

  async findByEmail(email) {
    return await this.prisma.candidato.findFirst({ where: { email } });
  }

  async create(data) {
    return await this.prisma.candidato.create({ data });
  }

  async update(id, data) {
    return await this.prisma.candidato.update({ where: { id }, data });
  }

  async delete(id) {
    return await this.prisma.candidato.delete({ where: { id } });
  }

  async findByEmpresa(empresaId, where = {}) {
    return await this.prisma.candidato.findMany({
      where: { ...where, processoSeletivo: { empresaId } },
      include: { processoSeletivo: { include: { empresa: true } } },
      orderBy: { dataInscricao: 'desc' },
    });
  }

  async getStatistics(empresaId) {
    const total = await this.prisma.candidato.count({ where: { processoSeletivo: { empresaId } } });
    const porStatus = await this.prisma.candidato.groupBy({
      by: ['status'],
      where: { processoSeletivo: { empresaId } },
      _count: { status: true },
    });
    return { total, porStatus };
  }

  async addObservation(id, observacao) {
    return await this.prisma.candidato.update({
      where: { id },
      data: { observacoes: observacao },
    });
  }
}

module.exports = new CandidatoRepository();
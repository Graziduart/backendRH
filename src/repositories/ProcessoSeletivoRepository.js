const BaseRepository = require('./BaseRepository');
const ProcessoSeletivo = require('../entities/ProcessoSeletivo');

class ProcessoSeletivoRepository extends BaseRepository {
  constructor() {
    super('processoSeletivo');
  }

  // Retorna lista (sem paginação agregada) por empresa, respeitando filtros Prisma em "where"
  async findByEmpresa(empresaId, where = {}) {
    return await this.prisma.processoSeletivo.findMany({
      where: { ...where, empresaId },
        include: {
          empresa: true,
        _count: { select: { candidatos: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStatus(empresaId, status) {
    return await this.prisma.processoSeletivo.findMany({
      where: { empresaId, status },
      include: {
        empresa: true,
        _count: { select: { candidatos: true } },
      },
      orderBy: { dataAbertura: 'desc' },
    });
  }

  async findByDepartamento(empresaId, departamento) {
    return await this.prisma.processoSeletivo.findMany({
        where: {
          empresaId,
        departamento: { contains: departamento, mode: 'insensitive' },
        },
        include: {
        empresa: true,
        _count: { select: { candidatos: true } },
        },
        orderBy: { dataAbertura: 'desc' },
      });
  }

  async getStatistics(empresaId) {
    const [total, abertos, fechados, cancelados, comCandidatos, semCandidatos] = await Promise.all([
      this.prisma.processoSeletivo.count({ where: { empresaId } }),
      this.prisma.processoSeletivo.count({ where: { empresaId, status: 'ABERTO' } }),
      this.prisma.processoSeletivo.count({ where: { empresaId, status: 'FECHADO' } }),
      this.prisma.processoSeletivo.count({ where: { empresaId, status: 'CANCELADO' } }),
      this.prisma.processoSeletivo.count({ where: { empresaId, candidatos: { some: {} } } }),
      this.prisma.processoSeletivo.count({ where: { empresaId, candidatos: { none: {} } } }),
    ]);

    return {
      total,
      porStatus: { abertos, fechados, cancelados },
      porCandidatos: { comCandidatos, semCandidatos },
    };
  }

  // Alias para getStatistics para compatibilidade
  async getStats(empresaId) {
    return this.getStatistics(empresaId);
  }

  async close(id) {
    return await this.prisma.processoSeletivo.update({
      where: { id },
      data: { status: 'FECHADO', dataFechamento: new Date() },
    });
  }

  async cancel(id) {
    return await this.prisma.processoSeletivo.update({
      where: { id },
      data: { status: 'CANCELADO', dataFechamento: new Date() },
    });
  }

  async reopen(id) {
    return await this.prisma.processoSeletivo.update({
      where: { id },
      data: { status: 'ABERTO', dataFechamento: null },
    });
  }

  // Busca com paginação e filtros de texto/intervalos
  async search(empresaId, filters = {}, options = {}) {
    const { page = 1, limit = 10, orderBy = { createdAt: 'desc' } } = options;
    const skip = (page - 1) * limit;

    const whereClause = { empresaId, ativo: filters.ativo !== undefined ? filters.ativo : true };

    if (filters.search) {
      whereClause.OR = [
        { tituloVaga: { contains: filters.search, mode: 'insensitive' } },
        { descricao: { contains: filters.search, mode: 'insensitive' } },
        { departamento: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) whereClause.status = filters.status;
    if (filters.departamento) whereClause.departamento = filters.departamento;
    if (filters.salarioMin || filters.salarioMax) {
      whereClause.AND = [];
      if (filters.salarioMin) whereClause.AND.push({ salarioMin: { gte: filters.salarioMin } });
      if (filters.salarioMax) whereClause.AND.push({ salarioMax: { lte: filters.salarioMax } });
    }
    if (filters.dataInicio || filters.dataFim) {
      whereClause.dataAbertura = {};
      if (filters.dataInicio) whereClause.dataAbertura.gte = new Date(filters.dataInicio);
      if (filters.dataFim) whereClause.dataAbertura.lte = new Date(filters.dataFim);
    }

    const [data, total] = await Promise.all([
      this.prisma.processoSeletivo.findMany({
        where: whereClause,
        include: { empresa: true, _count: { select: { candidatos: true } } },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.processoSeletivo.count({ where: whereClause }),
    ]);

    return {
      data,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  // Sobrescrever o método findAll para converter objetos para entidades
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      where = {},
      include = {},
      orderBy = { createdAt: 'desc' },
    } = options;

    const skip = (page - 1) * limit;

    // Filtrar apenas campos válidos para o Prisma
    const validWhere = {};
    if (where && typeof where === 'object') {
      Object.keys(where).forEach(key => {
        if (key !== 'page' && key !== 'limit' && key !== 'where' && where[key] !== undefined) {
          validWhere[key] = where[key];
        }
      });
    }

    const [data, total] = await Promise.all([
      this.prisma.processoSeletivo.findMany({
        where: validWhere,
        include,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.processoSeletivo.count({ where: validWhere }),
    ]);

    return {
      data: data.map(processo => new ProcessoSeletivo(processo)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = new ProcessoSeletivoRepository();
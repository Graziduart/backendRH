const database = require('../config/database');
const Colaborador = require('../entities/Colaborador');

class ColaboradorRepository {
  constructor() {
    this.prisma = database.getClient();
  }

  async findAll(filters = {}) {
    try {
      const colaboradores = await this.prisma.colaborador.findMany({
        where: filters,
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          usuario: {
            select: {
              id: true,
              email: true,
              perfil: true,
              ultimoLogin: true,
            },
          },
        },
        orderBy: { nome: 'asc' },
      });

      return colaboradores.map(colaborador => new Colaborador(colaborador));
    } catch (error) {
      throw new Error(`Erro ao buscar colaboradores: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const colaborador = await this.prisma.colaborador.findUnique({
        where: { id },
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          usuario: {
            select: {
              id: true,
              email: true,
              perfil: true,
              ultimoLogin: true,
            },
          },
        },
      });

      return colaborador ? new Colaborador(colaborador) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar colaborador: ${error.message}`);
    }
  }

  async findByCpf(cpf) {
    try {
      const colaborador = await this.prisma.colaborador.findUnique({
        where: { cpf },
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          usuario: {
            select: {
              id: true,
              email: true,
              perfil: true,
              ultimoLogin: true,
            },
          },
        },
      });

      return colaborador ? new Colaborador(colaborador) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar colaborador por CPF: ${error.message}`);
    }
  }

  async create(data) {
    try {
      const colaborador = await this.prisma.colaborador.create({
        data: {
          nome: data.nome,
          cpf: data.cpf,
          dataNascimento: data.dataNascimento,
          cargo: data.cargo,
          departamento: data.departamento,
          salario: data.salario,
          dataAdmissao: data.dataAdmissao,
          dataDemissao: data.dataDemissao,
          ativo: data.ativo !== undefined ? data.ativo : true,
          empresaId: data.empresaId,
        },
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
        },
      });

      return new Colaborador(colaborador);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new Error('CPF já cadastrado');
      }
      throw new Error(`Erro ao criar colaborador: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      // Filtrar apenas campos que foram fornecidos (não undefined)
      const updateData = {};
      if (data.nome !== undefined) updateData.nome = data.nome;
      if (data.cpf !== undefined) updateData.cpf = data.cpf;
      if (data.dataNascimento !== undefined) updateData.dataNascimento = data.dataNascimento;
      if (data.cargo !== undefined) updateData.cargo = data.cargo;
      if (data.departamento !== undefined) updateData.departamento = data.departamento;
      if (data.salario !== undefined) updateData.salario = data.salario;
      if (data.dataAdmissao !== undefined) updateData.dataAdmissao = data.dataAdmissao;
      if (data.dataDemissao !== undefined) updateData.dataDemissao = data.dataDemissao;
      if (data.ativo !== undefined) updateData.ativo = data.ativo;

      const colaborador = await this.prisma.colaborador.update({
        where: { id },
        data: updateData,
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          usuario: {
            select: {
              id: true,
              email: true,
              perfil: true,
              ultimoLogin: true,
            },
          },
        },
      });

      return new Colaborador(colaborador);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new Error('CPF já cadastrado');
      }
      throw new Error(`Erro ao atualizar colaborador: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      // Verificar se há usuários associados
      const colaborador = await this.prisma.colaborador.findUnique({
        where: { id },
        include: {
          usuario: true,
        },
      });

      if (!colaborador) {
        throw new Error('Colaborador não encontrado');
      }

      // Se houver usuário associado, fazer soft delete
      if (colaborador.usuario) {
        await this.toggleActive(id, false);
        return { message: 'Colaborador desativado (possui usuário associado)' };
      }

      // Se não houver usuário, fazer hard delete
      await this.prisma.colaborador.delete({
        where: { id },
      });

      return { message: 'Colaborador excluído com sucesso' };
    } catch (error) {
      // Se for erro de foreign key, fazer soft delete
      if (error.message.includes('foreign key') || error.message.includes('violates')) {
        await this.toggleActive(id, false);
        return { message: 'Colaborador desativado (possui dependências)' };
      }
      throw new Error(`Erro ao deletar colaborador: ${error.message}`);
    }
  }

  async toggleActive(id, ativo) {
    try {
      const colaborador = await this.prisma.colaborador.update({
        where: { id },
        data: { ativo },
      });

      return colaborador;
    } catch (error) {
      throw new Error(`Erro ao alterar status do colaborador: ${error.message}`);
    }
  }

  async findByEmpresa(empresaId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        where = {},
        include = {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              razaoSocial: true,
            },
          },
          usuario: {
            select: {
              id: true,
              email: true,
              perfil: true,
              ultimoLogin: true,
            },
          },
        },
        orderBy = { nome: 'asc' },
      } = options;

      const skip = (page - 1) * limit;

      // Filtrar apenas campos válidos para o Prisma
      const validWhere = {};
      if (where && typeof where === 'object') {
        Object.keys(where).forEach(key => {
          // Skip invalid keys and empty objects
          if (key !== 'page' && key !== 'limit' && key !== 'where' && where[key] !== undefined) {
            // Se é um objeto, verificar se não está vazio
            if (typeof where[key] === 'object' && where[key] !== null && Object.keys(where[key]).length === 0) {
              return;
            }
            validWhere[key] = where[key];
          }
        });
      }

      const [data, total] = await Promise.all([
        this.prisma.colaborador.findMany({
          where: {
            empresaId,
            ...validWhere,
          },
          include,
          orderBy,
          skip,
          take: limit,
        }),
        this.prisma.colaborador.count({
          where: {
            empresaId,
            ...validWhere,
          },
        }),
      ]);

      return {
        data: data.map(colaborador => new Colaborador(colaborador)),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Erro ao buscar colaboradores da empresa: ${error.message}`);
    }
  }

  async findByDepartamento(empresaId, departamento) {
    try {
      const colaboradores = await this.prisma.colaborador.findMany({
        where: {
          empresaId,
          departamento: {
            contains: departamento,
            mode: 'insensitive',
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
        },
        orderBy: { nome: 'asc' },
      });

      return colaboradores.map(colaborador => new Colaborador(colaborador));
    } catch (error) {
      throw new Error(`Erro ao buscar colaboradores por departamento: ${error.message}`);
    }
  }

  async countByEmpresa(empresaId, filters = {}) {
    try {
      return await this.prisma.colaborador.count({
        where: {
          empresaId,
          ...filters,
        },
      });
    } catch (error) {
      throw new Error(`Erro ao contar colaboradores: ${error.message}`);
    }
  }

  async getStatistics(empresaId) {
    try {
      const [
        total,
        ativos,
        inativos,
        porDepartamento,
        porCargo,
        recentes,
      ] = await Promise.all([
        this.countByEmpresa(empresaId),
        this.countByEmpresa(empresaId, { ativo: true }),
        this.countByEmpresa(empresaId, { ativo: false }),
        this.prisma.colaborador.groupBy({
          by: ['departamento'],
          where: { empresaId, ativo: true },
          _count: { departamento: true },
          orderBy: { _count: { departamento: 'desc' } },
        }),
        this.prisma.colaborador.groupBy({
          by: ['cargo'],
          where: { empresaId, ativo: true },
          _count: { cargo: true },
          orderBy: { _count: { cargo: 'desc' } },
        }),
        this.prisma.colaborador.findMany({
          where: {
            empresaId,
            dataAdmissao: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // últimos 30 dias
            },
          },
          select: {
            id: true,
            nome: true,
            cargo: true,
            dataAdmissao: true,
          },
          orderBy: { dataAdmissao: 'desc' },
          take: 10,
        }),
      ]);

      return {
        total,
        ativos,
        inativos,
        porDepartamento,
        porCargo,
        recentes,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas: ${error.message}`);
    }
  }

  // Alias para getStatistics para compatibilidade
  async getStats(empresaId) {
    return this.getStatistics(empresaId);
  }

  async search(empresaId, filters = {}, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      // Filtrar apenas campos válidos para o Prisma
      const validFilters = {};
      if (filters && typeof filters === 'object') {
        Object.keys(filters).forEach(key => {
          if (key !== 'page' && key !== 'limit' && key !== 'where' && filters[key] !== undefined) {
            validFilters[key] = filters[key];
          }
        });
      }

      const where = {
        empresaId,
        ...validFilters,
      };

      // Adicionar filtros de busca por nome se especificado
      if (filters.search) {
        where.nome = {
          contains: filters.search,
          mode: 'insensitive',
        };
      }

      const [colaboradores, total] = await Promise.all([
        this.prisma.colaborador.findMany({
          where,
          include: {
            empresa: {
              select: {
                id: true,
                nomeFantasia: true,
                razaoSocial: true,
              },
            },
            usuario: {
              select: {
                id: true,
                email: true,
                perfil: true,
                ultimoLogin: true,
              },
            },
          },
          orderBy: { nome: 'asc' },
          skip,
          take: limit,
        }),
        this.prisma.colaborador.count({ where }),
      ]);

      return {
        data: colaboradores.map(colaborador => new Colaborador(colaborador)),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Erro ao buscar colaboradores: ${error.message}`);
    }
  }

  /**
   * Contar colaboradores por empresa
   */
  async countByEmpresa(empresaId, where = {}) {
    try {
      return await this.prisma.colaborador.count({
        where: {
          empresaId,
          ...where,
        },
      });
    } catch (error) {
      throw new Error(`Erro ao contar colaboradores da empresa: ${error.message}`);
    }
  }

  /**
   * Contar colaboradores
   */
  async count(where = {}) {
    try {
      // Filtrar apenas campos válidos para o Prisma
      const validWhere = {};
      if (where && typeof where === 'object') {
        Object.keys(where).forEach(key => {
          if (key !== 'page' && key !== 'limit' && key !== 'where' && where[key] !== undefined) {
            validWhere[key] = where[key];
          }
        });
      }
      
      return await this.prisma.colaborador.count({ where: validWhere });
    } catch (error) {
      throw new Error(`Erro ao contar colaboradores: ${error.message}`);
    }
  }
}

module.exports = new ColaboradorRepository();
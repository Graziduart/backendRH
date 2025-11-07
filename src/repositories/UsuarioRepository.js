const database = require('../config/database');
const Usuario = require('../entities/Usuario');

class UsuarioRepository {
  constructor() {
    this.prisma = database.getClient();
  }

  async findByIdWithDetails(id) {
    try {
      const usuario = await this.prisma.usuario.findUnique({
        where: { id },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: { id: true, nomeFantasia: true, razaoSocial: true },
              },
            },
          },
        },
      });
      return usuario ? new Usuario(usuario) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar usuário: ${error.message}`);
    }
  }

  async findAll(filters = {}) {
    try {
      const usuarios = await this.prisma.usuario.findMany({
        where: filters,
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
        orderBy: { email: 'asc' },
      });

      return usuarios.map(usuario => new Usuario(usuario));
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const usuario = await this.prisma.usuario.findUnique({
        where: { id },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return usuario ? new Usuario(usuario) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar usuário: ${error.message}`);
    }
  }

  async findByEmail(email) {
    try {
      const usuario = await this.prisma.usuario.findUnique({
        where: { email },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return usuario ? new Usuario(usuario) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por email: ${error.message}`);
    }
  }

  async findByColaboradorId(colaboradorId) {
    try {
      const usuario = await this.prisma.usuario.findUnique({
        where: { colaboradorId },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return usuario ? new Usuario(usuario) : null;
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por colaborador: ${error.message}`);
    }
  }

  async create(data) {
    try {
      const usuario = await this.prisma.usuario.create({
        data: {
          email: data.email,
          senha: data.senha,
          perfil: data.perfil,
          ativo: data.ativo !== undefined ? data.ativo : true,
          colaboradorId: data.colaboradorId,
        },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return new Usuario(usuario);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new Error('Email já cadastrado');
      }
      throw new Error(`Erro ao criar usuário: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updateData = {};
      if (data.email !== undefined) updateData.email = data.email;
      if (data.senha !== undefined) updateData.senha = data.senha;
      if (data.perfil !== undefined) updateData.perfil = data.perfil;
      if (data.ativo !== undefined) updateData.ativo = data.ativo;
      if (data.ultimoLogin !== undefined) updateData.ultimoLogin = data.ultimoLogin;
      if (data.colaboradorId !== undefined) updateData.colaboradorId = data.colaboradorId;

      const usuario = await this.prisma.usuario.update({
        where: { id },
        data: updateData,
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return new Usuario(usuario);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new Error('Email já cadastrado');
      }
      throw new Error(`Erro ao atualizar usuário: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      await this.prisma.usuario.delete({
        where: { id },
      });

      return true;
    } catch (error) {
      throw new Error(`Erro ao deletar usuário: ${error.message}`);
    }
  }

  async toggleActive(id, ativo) {
    try {
      await this.prisma.usuario.update({
        where: { id },
        data: { ativo },
      });
      return true;
    } catch (error) {
      throw new Error(`Erro ao atualizar status do usuário: ${error.message}`);
    }
  }

  async updateLastLogin(id) {
    try {
      const usuario = await this.prisma.usuario.update({
        where: { id },
        data: {
          ultimoLogin: new Date(),
        },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
      });

      return new Usuario(usuario);
    } catch (error) {
      throw new Error(`Erro ao atualizar último login: ${error.message}`);
    }
  }

  async findByPerfil(perfil, filters = {}) {
    try {
      const usuarios = await this.prisma.usuario.findMany({
        where: {
          perfil,
          ...filters,
        },
        include: {
          colaborador: {
            include: {
              empresa: {
                select: {
                  id: true,
                  nomeFantasia: true,
                  razaoSocial: true,
                },
              },
            },
          },
        },
        orderBy: { email: 'asc' },
      });

      return usuarios.map(usuario => new Usuario(usuario));
    } catch (error) {
      throw new Error(`Erro ao buscar usuários por perfil: ${error.message}`);
    }
  }

  async findByEmpresa(empresaId, options = {}) {
    try {
      const { page = 1, limit = 10, where = {} } = options;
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

      const whereClause = {
        colaborador: {
          empresaId,
        },
        ...validWhere,
      };

      const [usuarios, total] = await Promise.all([
        this.prisma.usuario.findMany({
          where: whereClause,
          include: {
            colaborador: {
              include: {
                empresa: {
                  select: {
                    id: true,
                    nomeFantasia: true,
                    razaoSocial: true,
                  },
                },
              },
            },
          },
          orderBy: { email: 'asc' },
          skip,
          take: limit,
        }),
        this.prisma.usuario.count({ where: whereClause }),
      ]);

      return {
        data: usuarios.map(usuario => new Usuario(usuario)),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Erro ao buscar usuários da empresa: ${error.message}`);
    }
  }

  async countByEmpresa(empresaId, filters = {}) {
    try {
      return await this.prisma.usuario.count({
        where: {
          colaborador: {
            empresaId,
          },
          ...filters,
        },
      });
    } catch (error) {
      throw new Error(`Erro ao contar usuários: ${error.message}`);
    }
  }

  async getStatistics(empresaId) {
    try {
      const [
        total,
        ativos,
        inativos,
        porPerfil,
        recentes,
      ] = await Promise.all([
        this.countByEmpresa(empresaId),
        this.countByEmpresa(empresaId, { ativo: true }),
        this.countByEmpresa(empresaId, { ativo: false }),
        this.prisma.usuario.groupBy({
          by: ['perfil'],
          where: {
            colaborador: {
              empresaId,
            },
            ativo: true,
          },
          _count: { perfil: true },
        }),
        this.prisma.usuario.findMany({
          where: {
            colaborador: {
              empresaId,
            },
            ultimoLogin: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // últimos 7 dias
            },
          },
          select: {
            id: true,
            email: true,
            perfil: true,
            ultimoLogin: true,
            colaborador: {
              select: {
                nome: true,
                cargo: true,
              },
            },
          },
          orderBy: { ultimoLogin: 'desc' },
          take: 10,
        }),
      ]);

      return {
        total,
        ativos,
        inativos,
        porPerfil,
        recentes,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de usuários: ${error.message}`);
    }
  }

  // Alias para getStatistics para compatibilidade
  async getStats(empresaId) {
    return this.getStatistics(empresaId);
  }

  // Métodos utilitários compatíveis com BaseRepository API, usados em UserService
  async findMany(where = {}, include = {}) {
    try {
      const usuarios = await this.prisma.usuario.findMany({ where, include });
      return usuarios.map(u => new Usuario(u));
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }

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
      
      return await this.prisma.usuario.count({ where: validWhere });
    } catch (error) {
      throw new Error(`Erro ao contar usuários: ${error.message}`);
    }
  }
}

module.exports = new UsuarioRepository();
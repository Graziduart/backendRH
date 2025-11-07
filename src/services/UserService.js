const usuarioRepository = require('../repositories/UsuarioRepository');
const colaboradorRepository = require('../repositories/ColaboradorRepository');
const { validate } = require('../utils/validation');
const { colaboradorSchema } = require('../validators/colaborador');

class UserService {
  /**
   * Busca todos os usuários com paginação
   * @param {string} empresaId - ID da empresa
   * @param {Object} options - Opções de busca
   * @returns {Promise<Object>} - Usuários encontrados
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
    
    return await usuarioRepository.findByEmpresa(empresaId, {
      page,
      limit,
      where: validWhere
    });
  }

  /**
   * Busca usuário por ID
   * @param {string} id - ID do usuário
   * @returns {Promise<Object>} - Usuário encontrado
   */
  async findById(id) {
    const usuario = await usuarioRepository.findByIdWithDetails(id);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }
    return usuario;
  }

  /**
   * Cria um novo usuário
   * @param {Object} userData - Dados do usuário
   * @param {string} empresaId - ID da empresa (opcional, para validação)
   * @returns {Promise<Object>} - Usuário criado
   */
  async create(userData, empresaId = null) {
    let colaboradorId = userData.colaboradorId;

    // Se colaboradorId foi fornecido, usar colaborador existente
    if (colaboradorId) {
      // Verificar se o colaborador existe e pertence à empresa
      const colaborador = await colaboradorRepository.findById(colaboradorId);
      if (!colaborador) {
        throw new Error('Colaborador não encontrado');
      }
      
      // Verificar se o colaborador já tem usuário
      const existingUsuario = await usuarioRepository.findByColaboradorId(colaboradorId);
      if (existingUsuario) {
        throw new Error('Este colaborador já possui um usuário associado');
      }

      // Verificar se o colaborador pertence à empresa do usuário logado
      if (empresaId && colaborador.empresaId !== empresaId) {
        throw new Error('Colaborador não pertence à sua empresa');
      }
    } else {
      // Se não há colaboradorId, precisa criar um novo colaborador
      // Verificar se os dados do colaborador foram fornecidos
      if (!userData.colaborador && !userData.nome) {
        throw new Error('É necessário fornecer colaboradorId ou dados completos do colaborador (nome, CPF, cargo, etc.)');
      }

      // Usar dados do colaborador (pode vir em userData.colaborador ou diretamente em userData)
      const colaboradorData = userData.colaborador || userData;
      
      // Garantir que empresaId está presente
      if (!colaboradorData.empresaId && empresaId) {
        colaboradorData.empresaId = empresaId;
      }
      
      // Validar dados do colaborador
      const validatedData = validate(colaboradorData, colaboradorSchema);

      // Verificar se o colaborador já existe pelo CPF
      const existingColaborador = await colaboradorRepository.findByCpf(validatedData.cpf);
      if (existingColaborador) {
        throw new Error('CPF já cadastrado');
      }

      // Criar colaborador primeiro
      const colaborador = await colaboradorRepository.create(validatedData);
      colaboradorId = colaborador.id;
    }

    // Verificar se o email já está em uso
    const existingUsuarioByEmail = await usuarioRepository.findByEmail(userData.email);
    if (existingUsuarioByEmail) {
      throw new Error('Email já cadastrado');
    }

    // Criar usuário
    const usuario = await usuarioRepository.create({
      email: userData.email,
      senha: userData.senha,
      perfil: userData.perfil,
      colaboradorId: colaboradorId,
    });

    // Buscar usuário completo
    return await usuarioRepository.findByIdWithDetails(usuario.id);
  }

  /**
   * Atualiza um usuário
   * @param {string} id - ID do usuário
   * @param {Object} userData - Dados para atualização
   * @returns {Promise<Object>} - Usuário atualizado
   */
  async update(id, userData) {
    const usuario = await usuarioRepository.findByIdWithDetails(id);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    // Atualizar dados do colaborador se fornecidos
    if (userData.colaborador) {
      const colaboradorData = validate(userData.colaborador, colaboradorSchema);
      await colaboradorRepository.update(usuario.colaboradorId, colaboradorData);
    }

    // Atualizar dados do usuário
    const updateData = {};
    if (userData.email) updateData.email = userData.email;
    if (userData.perfil) updateData.perfil = userData.perfil;
    if (userData.senha) {
      const { hashPassword } = require('../utils/encryption');
      updateData.senha = await hashPassword(userData.senha);
    }
    if (userData.colaboradorId !== undefined) {
      // Validar se o colaborador existe e não tem outro usuário associado
      if (userData.colaboradorId) {
        const colaborador = await colaboradorRepository.findById(userData.colaboradorId);
        if (!colaborador) {
          throw new Error('Colaborador não encontrado');
        }
        // Verificar se outro usuário já está associado a este colaborador
        const existingUsuario = await usuarioRepository.findByColaboradorId(userData.colaboradorId);
        if (existingUsuario && existingUsuario.id !== id) {
          throw new Error('Este colaborador já possui um usuário associado');
        }
      }
      updateData.colaboradorId = userData.colaboradorId || null;
    }

    if (Object.keys(updateData).length > 0) {
      await usuarioRepository.update(id, updateData);
    }

    // Buscar usuário atualizado
    return await usuarioRepository.findByIdWithDetails(id);
  }

  /**
   * Exclui um usuário (soft delete)
   * @param {string} id - ID do usuário
   * @returns {Promise<Object>} - Confirmação
   */
  async delete(id) {
    const usuario = await usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    // Soft delete do usuário
    await usuarioRepository.toggleActive(id, false);

    // Soft delete do colaborador se existir
    if (usuario.colaboradorId) {
      try {
        // Verificar se o método toggleActive existe
        if (typeof colaboradorRepository.toggleActive === 'function') {
          await colaboradorRepository.toggleActive(usuario.colaboradorId, false);
        } else {
          // Se não existir, atualizar diretamente
          await colaboradorRepository.update(usuario.colaboradorId, { ativo: false });
        }
      } catch (error) {
        console.warn('Erro ao desativar colaborador associado:', error.message);
        // Não falhar a exclusão do usuário se houver erro ao desativar colaborador
      }
    }

    return { message: 'Usuário excluído com sucesso' };
  }

  /**
   * Busca usuários por perfil
   * @param {string} empresaId - ID da empresa
   * @param {string} perfil - Perfil do usuário
   * @returns {Promise<Array>} - Usuários encontrados
   */
  async findByPerfil(empresaId, perfil) {
    return await usuarioRepository.findByPerfil(perfil, {
      colaborador: { empresaId },
    });
  }

  /**
   * Busca usuários com filtros
   * @param {string} empresaId - ID da empresa
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Usuários encontrados
   */
  async search(empresaId, filters = {}, options = {}) {
    const {
      page = 1,
      limit = 10,
      orderBy = { createdAt: 'desc' },
    } = options;

    // Construir filtros de busca
    const whereClause = {
      ativo: filters.ativo !== undefined ? filters.ativo : true,
    };

    // Filtro por busca textual
    if (filters.search) {
      whereClause.OR = [
        { email: { contains: filters.search, mode: 'insensitive' } },
        { colaborador: { nome: { contains: filters.search, mode: 'insensitive' } } },
      ];
    }

    // Filtro por perfil
    if (filters.perfil) {
      whereClause.perfil = filters.perfil;
    }

    // Filtro por departamento
    if (filters.departamento) {
      whereClause.colaborador = {
        departamento: filters.departamento,
      };
    }

    const result = await usuarioRepository.findByEmpresa(empresaId, {
      page,
      limit,
      where: whereClause,
    });

    return {
      data: result.data,
      pagination: result.pagination,
    };
  }

  /**
   * Ativa/desativa um usuário
   * @param {string} id - ID do usuário
   * @param {boolean} ativo - Status ativo/inativo
   * @returns {Promise<Object>} - Usuário atualizado
   */
  async toggleActive(id, ativo) {
    const usuario = await usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    await usuarioRepository.toggleActive(id, ativo);

    // Buscar usuário atualizado
    const usuarioAtualizado = await usuarioRepository.findByIdWithDetails(id);

    return {
      ...usuarioAtualizado,
      message: `Usuário ${ativo ? 'ativado' : 'desativado'} com sucesso`,
    };
  }

  /**
   * Estatísticas de usuários por empresa
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas
   */
  async getStats(empresaId) {
    const [
      total,
      ativos,
      inativos,
      porPerfil,
      porDepartamento,
    ] = await Promise.all([
      usuarioRepository.countByEmpresa(empresaId),
      usuarioRepository.countByEmpresa(empresaId, { ativo: true }),
      usuarioRepository.countByEmpresa(empresaId, { ativo: false }),
      usuarioRepository.findMany({
        colaborador: { empresaId },
        ativo: true,
      }, {}).then(usuarios => {
        const stats = {};
        usuarios.forEach(usuario => {
          stats[usuario.perfil] = (stats[usuario.perfil] || 0) + 1;
        });
        return stats;
      }),
      colaboradorRepository.getStats(empresaId).then(stats => stats.porDepartamento),
    ]);

    return {
      total,
      ativos,
      inativos,
      porPerfil,
      porDepartamento,
    };
  }
}

module.exports = new UserService();



const UsuarioRepository = require('../repositories/UsuarioRepository');
const ColaboradorRepository = require('../repositories/ColaboradorRepository');
const Usuario = require('../entities/Usuario');
const jwt = require('jsonwebtoken');

class UsuarioService {
  constructor() {
    this.usuarioRepository = UsuarioRepository;
    this.colaboradorRepository = ColaboradorRepository;
  }

  async getAllUsuarios(filters = {}) {
    try {
      const usuarios = await this.usuarioRepository.findAll(filters);
      return usuarios.map(usuario => usuario.toJSON());
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }

  async getUsuarioById(id) {
    try {
      const usuario = await this.usuarioRepository.findById(id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }
      return usuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao buscar usuário: ${error.message}`);
    }
  }

  async getUsuarioByEmail(email) {
    try {
      const usuario = await this.usuarioRepository.findByEmail(email);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }
      return usuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por email: ${error.message}`);
    }
  }

  async createUsuario(data) {
    try {
      // Validar dados
      const validationErrors = Usuario.validate(data);
      if (validationErrors.length > 0) {
        throw new Error(`Dados inválidos: ${validationErrors.join(', ')}`);
      }

      // Verificar se email já existe
      const existingUsuario = await this.usuarioRepository.findByEmail(data.email);
      if (existingUsuario) {
        throw new Error('Email já cadastrado');
      }

      // Verificar se colaborador existe
      const colaborador = await this.colaboradorRepository.findById(data.colaboradorId);
      if (!colaborador) {
        throw new Error('Colaborador não encontrado');
      }

      // Verificar se colaborador já tem usuário
      const existingUsuarioColaborador = await this.usuarioRepository.findByColaboradorId(data.colaboradorId);
      if (existingUsuarioColaborador) {
        throw new Error('Colaborador já possui usuário');
      }

      // Criar instância do usuário e hash da senha
      const usuario = new Usuario(data);
      await usuario.hashPassword();

      // Criar usuário
      const newUsuario = await this.usuarioRepository.create(usuario.toJSON());
      return newUsuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao criar usuário: ${error.message}`);
    }
  }

  async updateUsuario(id, data) {
    try {
      // Verificar se usuário existe
      const existingUsuario = await this.usuarioRepository.findById(id);
      if (!existingUsuario) {
        throw new Error('Usuário não encontrado');
      }

      // Validar dados
      const validationErrors = Usuario.validate(data);
      if (validationErrors.length > 0) {
        throw new Error(`Dados inválidos: ${validationErrors.join(', ')}`);
      }

      // Verificar se email já existe em outro usuário
      if (data.email !== existingUsuario.email) {
        const emailExists = await this.usuarioRepository.findByEmail(data.email);
        if (emailExists) {
          throw new Error('Email já cadastrado');
        }
      }

      // Hash da senha se fornecida
      if (data.senha) {
        const usuario = new Usuario(data);
        await usuario.hashPassword();
        data.senha = usuario.senha;
      }

      // Atualizar usuário
      const usuario = await this.usuarioRepository.update(id, data);
      return usuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao atualizar usuário: ${error.message}`);
    }
  }

  async deleteUsuario(id) {
    try {
      // Verificar se usuário existe
      const usuario = await this.usuarioRepository.findById(id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }

      // Deletar usuário
      await this.usuarioRepository.delete(id);
      return true;
    } catch (error) {
      throw new Error(`Erro ao deletar usuário: ${error.message}`);
    }
  }

  async authenticate(email, senha) {
    try {
      // Buscar usuário por email
      const usuario = await this.usuarioRepository.findByEmail(email);
      if (!usuario) {
        throw new Error('Credenciais inválidas');
      }

      // Verificar se usuário está ativo
      if (!usuario.ativo) {
        throw new Error('Usuário inativo');
      }

      // Verificar senha
      const isValidPassword = await usuario.verifyPassword(senha);
      if (!isValidPassword) {
        throw new Error('Credenciais inválidas');
      }

      // Atualizar último login
      await this.usuarioRepository.updateLastLogin(usuario.id);

      // Gerar token JWT
      const token = jwt.sign(
        { 
          userId: usuario.id, 
          email: usuario.email,
          perfil: usuario.perfil,
          colaboradorId: usuario.colaboradorId
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Gerar refresh token
      const refreshToken = jwt.sign(
        { userId: usuario.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      return {
        token,
        refreshToken,
        usuario: usuario.toJSON(),
      };
    } catch (error) {
      throw new Error(`Erro na autenticação: ${error.message}`);
    }
  }

  async refreshToken(refreshToken) {
    try {
      // Verificar refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      
      // Buscar usuário
      const usuario = await this.usuarioRepository.findById(decoded.userId);
      if (!usuario || !usuario.ativo) {
        throw new Error('Token inválido');
      }

      // Gerar novo token
      const newToken = jwt.sign(
        { 
          userId: usuario.id, 
          email: usuario.email,
          perfil: usuario.perfil,
          colaboradorId: usuario.colaboradorId
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      return {
        token: newToken,
        usuario: usuario.toJSON(),
      };
    } catch (error) {
      throw new Error(`Erro ao renovar token: ${error.message}`);
    }
  }

  async getUsuariosByEmpresa(empresaId, filters = {}) {
    try {
      const usuarios = await this.usuarioRepository.findByEmpresa(empresaId, filters);
      return usuarios.map(usuario => usuario.toJSON());
    } catch (error) {
      throw new Error(`Erro ao buscar usuários da empresa: ${error.message}`);
    }
  }

  async getUsuariosByPerfil(perfil, filters = {}) {
    try {
      const usuarios = await this.usuarioRepository.findByPerfil(perfil, filters);
      return usuarios.map(usuario => usuario.toJSON());
    } catch (error) {
      throw new Error(`Erro ao buscar usuários por perfil: ${error.message}`);
    }
  }

  async getUsuarioStatistics(empresaId) {
    try {
      const statistics = await this.usuarioRepository.getStatistics(empresaId);
      
      // Calcular métricas adicionais
      const totalUsuarios = statistics.total;
      const usuariosAtivos = statistics.ativos;
      const usuariosInativos = statistics.inativos;
      
      const taxaAtivacao = totalUsuarios > 0 ? (usuariosAtivos / totalUsuarios) * 100 : 0;
      const taxaInativacao = totalUsuarios > 0 ? (usuariosInativos / totalUsuarios) * 100 : 0;

      return {
        ...statistics,
        taxaAtivacao: Math.round(taxaAtivacao * 100) / 100,
        taxaInativacao: Math.round(taxaInativacao * 100) / 100,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de usuários: ${error.message}`);
    }
  }

  async activateUsuario(id) {
    try {
      const usuario = await this.usuarioRepository.findById(id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }

      const updatedUsuario = await this.usuarioRepository.update(id, {
        ...usuario.toJSON(),
        ativo: true,
      });

      return updatedUsuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao ativar usuário: ${error.message}`);
    }
  }

  async deactivateUsuario(id) {
    try {
      const usuario = await this.usuarioRepository.findById(id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }

      const updatedUsuario = await this.usuarioRepository.update(id, {
        ...usuario.toJSON(),
        ativo: false,
      });

      return updatedUsuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao desativar usuário: ${error.message}`);
    }
  }

  async changePassword(id, currentPassword, newPassword) {
    try {
      // Buscar usuário
      const usuario = await this.usuarioRepository.findById(id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }

      // Verificar senha atual
      const isValidPassword = await usuario.verifyPassword(currentPassword);
      if (!isValidPassword) {
        throw new Error('Senha atual incorreta');
      }

      // Validar nova senha
      if (newPassword.length < 6) {
        throw new Error('Nova senha deve ter pelo menos 6 caracteres');
      }

      // Hash da nova senha
      const usuarioWithNewPassword = new Usuario({ ...usuario.toJSON(), senha: newPassword });
      await usuarioWithNewPassword.hashPassword();

      // Atualizar senha
      const updatedUsuario = await this.usuarioRepository.update(id, {
        ...usuario.toJSON(),
        senha: usuarioWithNewPassword.senha,
      });

      return updatedUsuario.toJSON();
    } catch (error) {
      throw new Error(`Erro ao alterar senha: ${error.message}`);
    }
  }

  async searchUsuarios(empresaId, searchTerm) {
    try {
      const usuarios = await this.usuarioRepository.findByEmpresa(empresaId, {
        OR: [
          { email: { contains: searchTerm, mode: 'insensitive' } },
          { colaborador: { nome: { contains: searchTerm, mode: 'insensitive' } } },
          { colaborador: { cargo: { contains: searchTerm, mode: 'insensitive' } } },
        ],
      });

      return usuarios.map(usuario => usuario.toJSON());
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }
}

module.exports = UsuarioService;






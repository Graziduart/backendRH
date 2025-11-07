const UsuarioService = require('../services/UsuarioService');

class UsuarioController {
  constructor() {
    this.usuarioService = new UsuarioService();
  }

  async getAllUsuarios(req, res) {
    try {
      const { empresaId, perfil, ativo, search } = req.query;
      
      let filters = {};
      
      if (perfil) {
        filters.perfil = perfil;
      }
      
      if (ativo !== undefined) {
        filters.ativo = ativo === 'true';
      }

      let usuarios;
      
      if (empresaId) {
        if (search) {
          usuarios = await this.usuarioService.searchUsuarios(empresaId, search);
        } else {
          usuarios = await this.usuarioService.getUsuariosByEmpresa(empresaId, filters);
        }
      } else {
        usuarios = await this.usuarioService.getAllUsuarios(filters);
      }

      res.json({
        success: true,
        data: usuarios,
        total: usuarios.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getUsuarioById(req, res) {
    try {
      const { id } = req.params;
      const usuario = await this.usuarioService.getUsuarioById(id);
      
      res.json({
        success: true,
        data: usuario,
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async createUsuario(req, res) {
    try {
      const usuarioData = req.body;
      const usuario = await this.usuarioService.createUsuario(usuarioData);
      
      res.status(201).json({
        success: true,
        data: usuario,
        message: 'Usuário criado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('já cadastrado') || 
                        error.message.includes('inválidos') || 
                        error.message.includes('não encontrado') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateUsuario(req, res) {
    try {
      const { id } = req.params;
      const usuarioData = req.body;
      const usuario = await this.usuarioService.updateUsuario(id, usuarioData);
      
      res.json({
        success: true,
        data: usuario,
        message: 'Usuário atualizado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('já cadastrado') || error.message.includes('inválidos') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteUsuario(req, res) {
    try {
      const { id } = req.params;
      await this.usuarioService.deleteUsuario(id);
      
      res.json({
        success: true,
        message: 'Usuário deletado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async authenticate(req, res) {
    try {
      const { email, senha } = req.body;
      
      if (!email || !senha) {
        return res.status(400).json({
          success: false,
          message: 'Email e senha são obrigatórios',
        });
      }

      const result = await this.usuarioService.authenticate(email, senha);
      
      res.json({
        success: true,
        data: result,
        message: 'Login realizado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('inválidas') || error.message.includes('inativo') ? 401 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token é obrigatório',
        });
      }

      const result = await this.usuarioService.refreshToken(refreshToken);
      
      res.json({
        success: true,
        data: result,
        message: 'Token renovado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('inválido') ? 401 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getUsuariosByEmpresa(req, res) {
    try {
      const { empresaId } = req.params;
      const { perfil, ativo, search } = req.query;
      
      let filters = {};
      
      if (perfil) {
        filters.perfil = perfil;
      }
      
      if (ativo !== undefined) {
        filters.ativo = ativo === 'true';
      }

      let usuarios;
      
      if (search) {
        usuarios = await this.usuarioService.searchUsuarios(empresaId, search);
      } else {
        usuarios = await this.usuarioService.getUsuariosByEmpresa(empresaId, filters);
      }

      res.json({
        success: true,
        data: usuarios,
        total: usuarios.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getUsuariosByPerfil(req, res) {
    try {
      const { perfil } = req.params;
      const { ativo, search } = req.query;
      
      let filters = {};
      
      if (ativo !== undefined) {
        filters.ativo = ativo === 'true';
      }

      const usuarios = await this.usuarioService.getUsuariosByPerfil(perfil, filters);
      
      res.json({
        success: true,
        data: usuarios,
        total: usuarios.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getUsuarioStatistics(req, res) {
    try {
      const { empresaId } = req.params;
      const statistics = await this.usuarioService.getUsuarioStatistics(empresaId);
      
      res.json({
        success: true,
        data: statistics,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async activateUsuario(req, res) {
    try {
      const { id } = req.params;
      const usuario = await this.usuarioService.activateUsuario(id);
      
      res.json({
        success: true,
        data: usuario,
        message: 'Usuário ativado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deactivateUsuario(req, res) {
    try {
      const { id } = req.params;
      const usuario = await this.usuarioService.deactivateUsuario(id);
      
      res.json({
        success: true,
        data: usuario,
        message: 'Usuário desativado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Senha atual e nova senha são obrigatórias',
        });
      }

      const usuario = await this.usuarioService.changePassword(id, currentPassword, newPassword);
      
      res.json({
        success: true,
        data: usuario,
        message: 'Senha alterada com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('incorreta') || error.message.includes('caracteres') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getMe(req, res) {
    try {
      const userId = req.user.userId;
      const usuario = await this.usuarioService.getUsuarioById(userId);
      
      res.json({
        success: true,
        data: usuario,
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = UsuarioController;

















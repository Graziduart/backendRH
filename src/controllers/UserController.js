const userService = require('../services/UserService');
const { validatePagination, validateFilters } = require('../utils/validation');
const { getEmpresaId } = require('../utils/getEmpresaId');

class UserController {
  /**
   * Busca todos os usuários
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findAll(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await userService.findAll(empresaId, {
        ...pagination,
        where: filters,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Busca usuário por ID
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findById(req, res) {
    try {
      const { id } = req.params;

      const result = await userService.findById(id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Cria um novo usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async create(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const userData = {
        ...req.body,
        colaborador: req.body.colaboradorId ? undefined : {
          ...req.body,
          empresaId,
        },
      };

      const result = await userService.create(userData, empresaId);

      res.status(201).json({
        success: true,
        message: 'Usuário criado com sucesso',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Atualiza um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const result = await userService.update(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Usuário atualizado com sucesso',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Exclui um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const result = await userService.delete(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Busca usuários com filtros
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async search(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await userService.search(empresaId, filters, pagination);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Busca usuários por perfil
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByPerfil(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const { perfil } = req.params;

      const result = await userService.findByPerfil(empresaId, perfil);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Estatísticas de usuários
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getStats(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }

      const result = await userService.getStats(empresaId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Ativa/desativa usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async toggleActive(req, res) {
    try {
      const { id } = req.params;
      
      // Buscar usuário para verificar status atual
      const usuario = await userService.findById(id);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          error: 'Usuário não encontrado',
        });
      }

      // Alternar status (ativo -> inativo, inativo -> ativo)
      const novoStatus = !usuario.ativo;
      const result = await userService.toggleActive(id, novoStatus);

      res.status(200).json({
        success: true,
        data: result,
        message: result.message || `Usuário ${novoStatus ? 'ativado' : 'desativado'} com sucesso`,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new UserController();















const colaboradorService = require('../services/ColaboradorService');
const { validatePagination, validateFilters } = require('../utils/validation');
const AuditLogger = require('../utils/auditLogger');
const { getEmpresaId } = require('../utils/getEmpresaId');

class ColaboradorController {
  /**
   * Busca todos os colaboradores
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

      // Filtrar apenas campos válidos para o Prisma
      const validFilters = {};
      if (filters.nome) validFilters.nome = { contains: filters.nome, mode: 'insensitive' };
      if (filters.cargo) validFilters.cargo = { contains: filters.cargo, mode: 'insensitive' };
      if (filters.departamento) validFilters.departamento = { contains: filters.departamento, mode: 'insensitive' };
      if (filters.ativo !== undefined) {
        // Aceitar tanto string 'true'/'false' quanto boolean true/false
        if (typeof filters.ativo === 'string') {
          validFilters.ativo = filters.ativo === 'true' || filters.ativo === '1';
        } else {
          validFilters.ativo = Boolean(filters.ativo);
        }
      }



      const result = await colaboradorService.findAll(empresaId, {
        page: pagination.page,
        limit: pagination.limit,
        where: validFilters,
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
   * Busca colaborador por ID
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findById(req, res) {
    try {
      const { id } = req.params;

      // Validar se o ID é um UUID válido
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido - formato UUID esperado',
          statusCode: 400,
          timestamp: new Date().toISOString()
        });
      }

      const result = await colaboradorService.findById(id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      // Se for erro do Prisma (recurso não encontrado)
      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: 'Colaborador não encontrado',
          statusCode: 404,
          timestamp: new Date().toISOString()
        });
      }

      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Cria um novo colaborador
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
      const colaboradorData = {
        ...req.body,
        empresaId,
      };

      const result = await colaboradorService.create(colaboradorData);

      // Log de auditoria para criação
      try {
        await AuditLogger.logCreate('colaboradores', result.id, result, req);
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

      res.status(201).json({
        success: true,
        message: 'Colaborador criado com sucesso',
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
   * Atualiza um colaborador
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Buscar dados anteriores para o log
      const dadosAnteriores = await colaboradorService.findById(id);
      const result = await colaboradorService.update(id, updateData);

      // Log de auditoria para atualização
      try {
        await AuditLogger.logUpdate('colaboradores', id, dadosAnteriores, result, req);
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

      res.status(200).json({
        success: true,
        message: 'Colaborador atualizado com sucesso',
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
   * Exclui um colaborador
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      // Buscar dados antes da exclusão para o log
      const dadosAnteriores = await colaboradorService.findById(id);
      const result = await colaboradorService.delete(id);

      // Log de auditoria para exclusão
      try {
        await AuditLogger.logDelete('colaboradores', id, dadosAnteriores, req);
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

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
   * Busca colaboradores com filtros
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

      const result = await colaboradorService.search(empresaId, filters, pagination);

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
   * Busca colaboradores por departamento
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByDepartamento(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const { departamento } = req.params;

      const result = await colaboradorService.findByDepartamento(empresaId, departamento);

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
   * Busca colaboradores por cargo
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByCargo(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }
      const { cargo } = req.params;

      const result = await colaboradorService.findByCargo(empresaId, cargo);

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
   * Estatísticas de colaboradores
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

      const result = await colaboradorService.getStats(empresaId);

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
   * Ativa/desativa colaborador
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async toggleActive(req, res) {
    try {
      const { id } = req.params;
      const { ativo } = req.body;

      const result = await colaboradorService.toggleActive(id, ativo);

      res.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new ColaboradorController();
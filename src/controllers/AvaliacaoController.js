const avaliacaoService = require('../services/AvaliacaoService');
const { validatePagination, validateFilters } = require('../utils/validation');
const { getEmpresaId } = require('../utils/getEmpresaId');

class AvaliacaoController {
  /**
   * Busca todas as avaliações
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

      const result = await avaliacaoService.findAll(empresaId, {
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
   * Busca avaliação por ID
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findById(req, res) {
    try {
      const { id } = req.params;

      const result = await avaliacaoService.findById(id);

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
   * Cria uma nova avaliação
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

      const avaliacaoData = {
        ...req.body,
        empresaId,
      };

      const result = await avaliacaoService.create(avaliacaoData);

      res.status(201).json({
        success: true,
        message: 'Avaliação criada com sucesso',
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
   * Atualiza uma avaliação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const result = await avaliacaoService.update(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Avaliação atualizada com sucesso',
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
   * Conclui uma avaliação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async concluir(req, res) {
    try {
      const { id } = req.params;
      const { feedback, nota, observacoes } = req.body;

      const result = await avaliacaoService.concluir(id, {
        feedback,
        nota,
        observacoes,
      });

      res.status(200).json({
        success: true,
        message: 'Avaliação concluída com sucesso',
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
   * Exclui uma avaliação (soft delete)
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const result = await avaliacaoService.delete(id);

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
   * Busca avaliações de um colaborador
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByColaborador(req, res) {
    try {
      const { id } = req.params;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await avaliacaoService.findByColaborador(id, {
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
   * Busca avaliações de um avaliador
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByAvaliador(req, res) {
    try {
      const { id } = req.params;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await avaliacaoService.findByAvaliador(id, {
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
   * Busca avaliações com filtros
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async search(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await avaliacaoService.search(empresaId, filters, pagination);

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
   * Estatísticas de avaliações
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getStats(req, res) {
    try {
      const empresaId = req.user.empresa.id;

      const result = await avaliacaoService.getStats(empresaId);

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
   * Inicia uma avaliação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async iniciar(req, res) {
    try {
      const { id } = req.params;

      const result = await avaliacaoService.iniciar(id);

      res.status(200).json({
        success: true,
        message: 'Avaliação iniciada com sucesso',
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
   * Cancela uma avaliação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async cancelar(req, res) {
    try {
      const { id } = req.params;
      const { observacoes } = req.body;

      const result = await avaliacaoService.cancelar(id, observacoes);

      res.status(200).json({
        success: true,
        message: 'Avaliação cancelada com sucesso',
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
   * Ativa/desativa avaliação
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async toggleActive(req, res) {
    try {
      const { id } = req.params;
      const { ativo } = req.body;

      const result = await avaliacaoService.toggleActive(id, ativo);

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
}

module.exports = new AvaliacaoController();











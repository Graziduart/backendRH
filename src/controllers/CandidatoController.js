const candidatoService = require('../services/CandidatoService');
const { validatePagination, validateFilters } = require('../utils/validation');

class CandidatoController {
  /**
   * Busca todos os candidatos
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findAll(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await candidatoService.findAll(empresaId, {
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
   * Busca candidato por ID
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findById(req, res) {
    try {
      const { id } = req.params;

      const result = await candidatoService.findById(id);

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
   * Cria um novo candidato (inscrição)
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async create(req, res) {
    try {
      const candidatoData = req.body;

      const result = await candidatoService.create(candidatoData);

      res.status(201).json({
        success: true,
        message: 'Candidato inscrito com sucesso',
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
   * Atualiza um candidato
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const result = await candidatoService.update(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Candidato atualizado com sucesso',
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
   * Atualiza status do candidato no funil
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, observacoes } = req.body;

      const result = await candidatoService.updateStatus(id, status, observacoes);

      res.status(200).json({
        success: true,
        message: 'Status do candidato atualizado com sucesso',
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
   * Move candidato para próxima etapa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async moveToNextStage(req, res) {
    try {
      const { id } = req.params;
      const { observacoes } = req.body;

      const result = await candidatoService.moveToNextStage(id, observacoes);

      res.status(200).json({
        success: true,
        message: 'Candidato avançou para próxima etapa',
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
   * Rejeita candidato
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async reject(req, res) {
    try {
      const { id } = req.params;
      const { observacoes } = req.body;

      const result = await candidatoService.reject(id, observacoes);

      res.status(200).json({
        success: true,
        message: 'Candidato rejeitado',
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
   * Exclui um candidato (soft delete)
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const result = await candidatoService.delete(id);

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
   * Busca candidatos por processo seletivo
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByProcessoSeletivo(req, res) {
    try {
      const { processoSeletivoId } = req.params;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await candidatoService.findByProcessoSeletivo(processoSeletivoId, {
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
   * Busca candidatos por status
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByStatus(req, res) {
    try {
      const { processoSeletivoId, status } = req.params;

      const result = await candidatoService.findByStatus(processoSeletivoId, status);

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
   * Busca candidatos com filtros
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async search(req, res) {
    try {
      const empresaId = req.user.empresa.id;
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await candidatoService.search(empresaId, filters, pagination);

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
   * Estatísticas de candidatos
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getStats(req, res) {
    try {
      const { processoSeletivoId } = req.params;

      const result = await candidatoService.getStats(processoSeletivoId);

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
   * Upload de currículo
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async uploadCurriculo(req, res) {
    try {
      const { id } = req.params;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'Arquivo de currículo é obrigatório',
        });
      }

      const result = await candidatoService.uploadCurriculo(id, file);

      res.status(200).json({
        success: true,
        message: 'Currículo enviado com sucesso',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new CandidatoController();
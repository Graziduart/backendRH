const empresaService = require('../services/EmpresaService');
const { validatePagination, validateFilters } = require('../utils/validation');

class EmpresaController {
  /**
   * Busca todas as empresas
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findAll(req, res) {
    try {
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await empresaService.findAll({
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
   * Busca empresa por ID
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findById(req, res) {
    try {
      const { id } = req.params;

      const result = await empresaService.findById(id);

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
   * Cria uma nova empresa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async create(req, res) {
    try {
      const empresaData = req.body;

      const result = await empresaService.create(empresaData);

      res.status(201).json({
        success: true,
        message: 'Empresa criada com sucesso',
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
   * Atualiza uma empresa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const result = await empresaService.update(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Empresa atualizada com sucesso',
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
   * Exclui uma empresa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const result = await empresaService.delete(id);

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
   * Busca empresas com filtros
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async search(req, res) {
    try {
      const pagination = validatePagination(req.query);
      const filters = validateFilters(req.query);

      const result = await empresaService.search(filters, pagination);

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
   * Busca empresa por CNPJ
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async findByCnpj(req, res) {
    try {
      const { cnpj } = req.params;

      const result = await empresaService.findByCnpj(cnpj);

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
   * Estatísticas de uma empresa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getStats(req, res) {
    try {
      const { id } = req.params;

      const result = await empresaService.getStats(id);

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
   * Ativa/desativa empresa
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async toggleActive(req, res) {
    try {
      const { id } = req.params;
      const { ativo } = req.body;

      const result = await empresaService.toggleActive(id, ativo);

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

module.exports = new EmpresaController();
















const ProcessoSeletivoService = require('../services/ProcessoSeletivoService');
const { getEmpresaId } = require('../utils/getEmpresaId');

class ProcessoSeletivoController {
  constructor() {
    this.processoSeletivoService = new ProcessoSeletivoService();
  }

  async getAllProcessosSeletivos(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }

      const { status, departamento, ativo, search } = req.query;
      
      let filters = { empresaId };
      
      if (status) {
        filters.status = status;
      }
      
      if (departamento) {
        filters.departamento = { contains: departamento, mode: 'insensitive' };
      }
      
      if (ativo !== undefined) {
        filters.ativo = ativo === 'true';
      }

      let processos;
      
      if (search) {
        processos = await this.processoSeletivoService.searchProcessosSeletivos(empresaId, search);
      } else {
        processos = await this.processoSeletivoService.getAllProcessosSeletivos(filters);
      }

      res.json({
        success: true,
        data: processos.data || processos,
        pagination: processos.pagination,
        total: processos.data ? processos.data.length : processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessoSeletivoById(req, res) {
    try {
      const { id } = req.params;
      const processo = await this.processoSeletivoService.getProcessoSeletivoById(id);
      
      res.json({
        success: true,
        data: processo,
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async createProcessoSeletivo(req, res) {
    try {
      const empresaId = getEmpresaId(req.user);
      
      if (!empresaId) {
        return res.status(400).json({
          success: false,
          error: 'Usuário não possui empresa associada',
        });
      }

      const processoData = {
        ...req.body,
        empresaId,
      };
      
      const processo = await this.processoSeletivoService.createProcessoSeletivo(processoData);
      
      res.status(201).json({
        success: true,
        data: processo,
        message: 'Processo seletivo criado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('inválidos') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
      });
    }
  }

  async updateProcessoSeletivo(req, res) {
    try {
      const { id } = req.params;
      const processoData = req.body;
      const processo = await this.processoSeletivoService.updateProcessoSeletivo(id, processoData);
      
      res.json({
        success: true,
        data: processo,
        message: 'Processo seletivo atualizado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('inválidos') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteProcessoSeletivo(req, res) {
    try {
      const { id } = req.params;
      await this.processoSeletivoService.deleteProcessoSeletivo(id);
      
      res.json({
        success: true,
        message: 'Processo seletivo deletado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('candidatos') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosByEmpresa(req, res) {
    try {
      const { empresaId } = req.params;
      const { status, departamento, ativo, search } = req.query;
      
      let filters = {};
      
      if (status) {
        filters.status = status;
      }
      
      if (departamento) {
        filters.departamento = { contains: departamento, mode: 'insensitive' };
      }
      
      if (ativo !== undefined) {
        filters.ativo = ativo === 'true';
      }

      let processos;
      
      if (search) {
        processos = await this.processoSeletivoService.searchProcessosSeletivos(empresaId, search);
      } else {
        processos = await this.processoSeletivoService.getProcessosSeletivosByEmpresa(empresaId, filters);
      }

      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosByStatus(req, res) {
    try {
      const { empresaId, status } = req.params;
      const processos = await this.processoSeletivoService.getProcessosSeletivosByStatus(empresaId, status);
      
      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosByDepartamento(req, res) {
    try {
      const { empresaId, departamento } = req.params;
      const processos = await this.processoSeletivoService.getProcessosSeletivosByDepartamento(empresaId, departamento);
      
      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessoSeletivoStatistics(req, res) {
    try {
      const { empresaId } = req.params;
      const statistics = await this.processoSeletivoService.getProcessoSeletivoStatistics(empresaId);
      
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

  async closeProcessoSeletivo(req, res) {
    try {
      const { id } = req.params;
      const processo = await this.processoSeletivoService.closeProcessoSeletivo(id);
      
      res.json({
        success: true,
        data: processo,
        message: 'Processo seletivo fechado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('não está aberto') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async cancelProcessoSeletivo(req, res) {
    try {
      const { id } = req.params;
      const processo = await this.processoSeletivoService.cancelProcessoSeletivo(id);
      
      res.json({
        success: true,
        data: processo,
        message: 'Processo seletivo cancelado com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('não está aberto') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async reopenProcessoSeletivo(req, res) {
    try {
      const { id } = req.params;
      const processo = await this.processoSeletivoService.reopenProcessoSeletivo(id);
      
      res.json({
        success: true,
        data: processo,
        message: 'Processo seletivo reaberto com sucesso',
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 
                        error.message.includes('já está aberto') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessoSeletivoWithCandidatos(req, res) {
    try {
      const { id } = req.params;
      const result = await this.processoSeletivoService.getProcessoSeletivoWithCandidatos(id);
      
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessoSeletivoCandidatosStatistics(req, res) {
    try {
      const { id } = req.params;
      const statistics = await this.processoSeletivoService.getProcessoSeletivoCandidatosStatistics(id);
      
      res.json({
        success: true,
        data: statistics,
      });
    } catch (error) {
      const statusCode = error.message.includes('não encontrado') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosAbertos(req, res) {
    try {
      const { empresaId } = req.params;
      const processos = await this.processoSeletivoService.getProcessosSeletivosAbertos(empresaId);
      
      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosFechados(req, res) {
    try {
      const { empresaId } = req.params;
      const processos = await this.processoSeletivoService.getProcessosSeletivosFechados(empresaId);
      
      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getProcessosSeletivosCancelados(req, res) {
    try {
      const { empresaId } = req.params;
      const processos = await this.processoSeletivoService.getProcessosSeletivosCancelados(empresaId);
      
      res.json({
        success: true,
        data: processos,
        total: processos.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = ProcessoSeletivoController;






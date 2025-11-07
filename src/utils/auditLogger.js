const database = require('../config/database');

/**
 * Classe para gerenciar logs de auditoria
 */
class AuditLogger {
  /**
   * Criar log de auditoria
   * @param {Object} params - Parâmetros do log
   * @param {string} params.tabela - Nome da tabela
   * @param {string} params.operacao - Tipo de operação (INSERT, UPDATE, DELETE)
   * @param {string} params.registroId - ID do registro
   * @param {Object} params.dadosAnteriores - Dados antes da alteração
   * @param {Object} params.dadosNovos - Dados após a alteração
   * @param {string} params.usuarioId - ID do usuário que fez a operação
   * @param {string} params.ip - IP do usuário
   * @param {string} params.userAgent - User Agent do navegador
   * @returns {Promise<Object>} - Log criado
   */
  static async createLog({
    tabela,
    operacao,
    registroId,
    dadosAnteriores = null,
    dadosNovos = null,
    usuarioId = null,
    ip = null,
    userAgent = null,
  }) {
    try {
      const log = await database.getClient().logAuditoria.create({
        data: {
          tabela,
          operacao,
          registroId,
          dadosAnteriores,
          dadosNovos,
          usuarioId,
          ip,
          userAgent,
        },
      });

      return log;
    } catch (error) {
      console.error('Erro ao criar log de auditoria:', error);
      throw error;
    }
  }

  /**
   * Log de criação de registro
   * @param {string} tabela - Nome da tabela
   * @param {string} registroId - ID do registro
   * @param {Object} dados - Dados do registro
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logCreate(tabela, registroId, dados, req) {
    return await this.createLog({
      tabela,
      operacao: 'INSERT',
      registroId,
      dadosNovos: this.sanitizeData(dados),
      usuarioId: req.user?.id,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de atualização de registro
   * @param {string} tabela - Nome da tabela
   * @param {string} registroId - ID do registro
   * @param {Object} dadosAnteriores - Dados antes da alteração
   * @param {Object} dadosNovos - Dados após a alteração
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logUpdate(tabela, registroId, dadosAnteriores, dadosNovos, req) {
    return await this.createLog({
      tabela,
      operacao: 'UPDATE',
      registroId,
      dadosAnteriores: this.sanitizeData(dadosAnteriores),
      dadosNovos: this.sanitizeData(dadosNovos),
      usuarioId: req.user?.id,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de exclusão de registro
   * @param {string} tabela - Nome da tabela
   * @param {string} registroId - ID do registro
   * @param {Object} dados - Dados do registro excluído
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logDelete(tabela, registroId, dados, req) {
    return await this.createLog({
      tabela,
      operacao: 'DELETE',
      registroId,
      dadosAnteriores: this.sanitizeData(dados),
      usuarioId: req.user?.id,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de login
   * @param {string} usuarioId - ID do usuário
   * @param {boolean} sucesso - Se o login foi bem-sucedido
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logLogin(usuarioId, sucesso, req) {
    return await this.createLog({
      tabela: 'usuarios',
      operacao: sucesso ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED',
      registroId: usuarioId,
      dadosNovos: { sucesso, timestamp: new Date() },
      usuarioId,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de logout
   * @param {string} usuarioId - ID do usuário
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logLogout(usuarioId, req) {
    return await this.createLog({
      tabela: 'usuarios',
      operacao: 'LOGOUT',
      registroId: usuarioId,
      dadosNovos: { timestamp: new Date() },
      usuarioId,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de alteração de senha
   * @param {string} usuarioId - ID do usuário
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logPasswordChange(usuarioId, req) {
    return await this.createLog({
      tabela: 'usuarios',
      operacao: 'PASSWORD_CHANGE',
      registroId: usuarioId,
      dadosNovos: { timestamp: new Date() },
      usuarioId,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Log de acesso negado
   * @param {string} usuarioId - ID do usuário (se autenticado)
   * @param {string} recurso - Recurso que tentou acessar
   * @param {string} motivo - Motivo do acesso negado
   * @param {Object} req - Objeto de requisição
   * @returns {Promise<Object>} - Log criado
   */
  static async logAccessDenied(usuarioId, recurso, motivo, req) {
    return await this.createLog({
      tabela: 'acesso_negado',
      operacao: 'ACCESS_DENIED',
      registroId: recurso,
      dadosNovos: { 
        recurso, 
        motivo, 
        timestamp: new Date(),
        usuarioId: usuarioId || null,
      },
      usuarioId,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
  }

  /**
   * Buscar logs de auditoria
   * @param {Object} filtros - Filtros para busca
   * @param {string} filtros.tabela - Nome da tabela
   * @param {string} filtros.operacao - Tipo de operação
   * @param {string} filtros.usuarioId - ID do usuário
   * @param {Date} filtros.dataInicio - Data de início
   * @param {Date} filtros.dataFim - Data de fim
   * @param {number} filtros.page - Página
   * @param {number} filtros.limit - Limite por página
   * @returns {Promise<Object>} - Logs encontrados
   */
  static async getLogs(filtros = {}) {
    const {
      tabela,
      operacao,
      usuarioId,
      dataInicio,
      dataFim,
      page = 1,
      limit = 50,
    } = filtros;

    const where = {};

    if (tabela) where.tabela = tabela;
    if (operacao) where.operacao = operacao;
    if (usuarioId) where.usuarioId = usuarioId;
    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) where.createdAt.gte = dataInicio;
      if (dataFim) where.createdAt.lte = dataFim;
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      database.getClient().logAuditoria.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      database.getClient().logAuditoria.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Buscar logs de um registro específico
   * @param {string} tabela - Nome da tabela
   * @param {string} registroId - ID do registro
   * @returns {Promise<Array>} - Logs do registro
   */
  static async getLogsByRecord(tabela, registroId) {
    return await database.getClient().logAuditoria.findMany({
      where: {
        tabela,
        registroId,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Buscar logs de um usuário específico
   * @param {string} usuarioId - ID do usuário
   * @param {Object} filtros - Filtros adicionais
   * @returns {Promise<Array>} - Logs do usuário
   */
  static async getLogsByUser(usuarioId, filtros = {}) {
    const where = {
      usuarioId,
      ...filtros,
    };

    return await database.getClient().logAuditoria.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Limpar logs antigos
   * @param {number} dias - Número de dias para manter os logs
   * @returns {Promise<number>} - Número de logs removidos
   */
  static async cleanOldLogs(dias = 365) {
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() - dias);

    const result = await database.getClient().logAuditoria.deleteMany({
      where: {
        createdAt: {
          lt: dataLimite,
        },
      },
    });

    return result.count;
  }

  /**
   * Sanitizar dados para log (remover informações sensíveis)
   * @param {Object} dados - Dados para sanitizar
   * @returns {Object} - Dados sanitizados
   */
  static sanitizeData(dados) {
    if (!dados || typeof dados !== 'object') return dados;

    const dadosSanitizados = { ...dados };
    const camposSensiveis = ['senha', 'password', 'token', 'refreshToken', 'secret'];

    // Remover campos sensíveis
    camposSensiveis.forEach(campo => {
      if (dadosSanitizados[campo]) {
        dadosSanitizados[campo] = '[REDACTED]';
      }
    });

    // Sanitizar objetos aninhados
    Object.keys(dadosSanitizados).forEach(key => {
      if (typeof dadosSanitizados[key] === 'object' && dadosSanitizados[key] !== null) {
        dadosSanitizados[key] = this.sanitizeData(dadosSanitizados[key]);
      }
    });

    return dadosSanitizados;
  }

  /**
   * Gerar relatório de auditoria
   * @param {Object} filtros - Filtros para o relatório
   * @returns {Promise<Object>} - Relatório de auditoria
   */
  static async generateAuditReport(filtros = {}) {
    const { dataInicio, dataFim, usuarioId } = filtros;

    const where = {};
    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) where.createdAt.gte = dataInicio;
      if (dataFim) where.createdAt.lte = dataFim;
    }
    if (usuarioId) where.usuarioId = usuarioId;

    const [
      totalLogs,
      logsPorOperacao,
      logsPorTabela,
      logsPorUsuario,
      logsRecentes,
    ] = await Promise.all([
      // Total de logs
      database.getClient().logAuditoria.count({ where }),
      
      // Logs por operação
      database.getClient().logAuditoria.groupBy({
        by: ['operacao'],
        where,
        _count: { operacao: true },
      }),
      
      // Logs por tabela
      database.getClient().logAuditoria.groupBy({
        by: ['tabela'],
        where,
        _count: { tabela: true },
        orderBy: { _count: { tabela: 'desc' } },
        take: 10,
      }),
      
      // Logs por usuário
      database.getClient().logAuditoria.groupBy({
        by: ['usuarioId'],
        where: { ...where, usuarioId: { not: null } },
        _count: { usuarioId: true },
        orderBy: { _count: { usuarioId: 'desc' } },
        take: 10,
      }),
      
      // Logs recentes
      database.getClient().logAuditoria.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          tabela: true,
          operacao: true,
          registroId: true,
          usuarioId: true,
          ip: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      resumo: {
        totalLogs,
        periodo: {
          inicio: dataInicio,
          fim: dataFim,
        },
      },
      logsPorOperacao: logsPorOperacao.map(item => ({
        operacao: item.operacao,
        quantidade: item._count.operacao,
      })),
      logsPorTabela: logsPorTabela.map(item => ({
        tabela: item.tabela,
        quantidade: item._count.tabela,
      })),
      logsPorUsuario: logsPorUsuario.map(item => ({
        usuarioId: item.usuarioId,
        quantidade: item._count.usuarioId,
      })),
      logsRecentes,
    };
  }
}

module.exports = AuditLogger;


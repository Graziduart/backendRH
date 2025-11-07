const authService = require('../services/AuthService');
const { validate } = require('../utils/validation');
const { loginSchema, registerSchema, refreshTokenSchema, forgotPasswordSchema, resetPasswordSchema } = require('../validators/auth');
const AuditLogger = require('../utils/auditLogger');

class AuthController {
  /**
   * Registra um novo usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async register(req, res) {
    try {
      // Validar dados de entrada
      const validatedData = validate(req.body, registerSchema);

      // Registrar usuário
      const result = await authService.register(validatedData);

      res.status(201).json({
        success: true,
        message: 'Usuário registrado com sucesso',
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
   * Autentica um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async login(req, res) {
    try {
      // Validar dados de entrada
      const validatedData = validate(req.body, loginSchema);

      // Autenticar usuário
      const result = await authService.login(validatedData);

      // Log de auditoria para login bem-sucedido
      try {
        await AuditLogger.logLogin(result.usuario.id, true, req);
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

      res.status(200).json({
        success: true,
        message: 'Login realizado com sucesso',
        data: result,
      });
    } catch (error) {
      // Log de auditoria para login falhado
      try {
        // Tentar encontrar o usuário para registrar o log
        const user = await authService.findUserByEmail(req.body.email);
        if (user) {
          await AuditLogger.logLogin(user.id, false, req);
        }
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

      // Se for erro de validação, retornar 400
      if (error.message.includes('obrigatório') || error.message.includes('deve ter')) {
        return res.status(400).json({
          success: false,
          error: error.message,
          statusCode: 400,
          timestamp: new Date().toISOString()
        });
      }
      
      // Outros erros de autenticação retornam 401
      res.status(401).json({
        success: false,
        error: error.message,
        statusCode: 401,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Desautentica um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async logout(req, res) {
    try {
      // Log de auditoria para logout
      try {
        if (req.user && req.user.id) {
          await AuditLogger.logLogout(req.user.id, req);
        }
      } catch (auditError) {
        console.warn('Erro ao registrar log de auditoria:', auditError.message);
      }

      res.status(200).json({
        success: true,
        message: 'Logout realizado com sucesso',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Renova o token de acesso
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async refreshToken(req, res) {
    try {
      // Validar dados de entrada
      const validatedData = validate(req.body, refreshTokenSchema);

      // Renovar token
      const result = await authService.refreshToken(validatedData.refreshToken);

      res.status(200).json({
        success: true,
        message: 'Token renovado com sucesso',
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Altera a senha do usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async changePassword(req, res) {
    try {
      const { senhaAtual, novaSenha } = req.body;
      const userId = req.user.id;

      // Alterar senha
      const result = await authService.changePassword(userId, {
        senhaAtual,
        novaSenha,
      });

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
   * Gera token para recuperação de senha
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async forgotPassword(req, res) {
    try {
      // Validar dados de entrada
      const validatedData = validate(req.body, forgotPasswordSchema);

      // Gerar token de recuperação
      const result = await authService.forgotPassword(validatedData.email);

      res.status(200).json({
        success: true,
        message: result.message,
        // Em produção, remover o resetToken da resposta
        ...(process.env.NODE_ENV === 'development' && { resetToken: result.resetToken }),
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Reseta a senha usando token
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async resetPassword(req, res) {
    try {
      // Validar dados de entrada
      const validatedData = validate(req.body, resetPasswordSchema);

      // Resetar senha
      const result = await authService.resetPassword(validatedData);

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
   * Desativa um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async deactivateUser(req, res) {
    try {
      const { userId } = req.params;

      // Desativar usuário
      const result = await authService.deactivateUser(userId);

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
   * Ativa um usuário
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async activateUser(req, res) {
    try {
      const { userId } = req.params;

      // Ativar usuário
      const result = await authService.activateUser(userId);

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
   * Obtém perfil do usuário logado
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async getProfile(req, res) {
    try {
      const user = req.user;

      res.status(200).json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          perfil: user.perfil,
          colaborador: user.colaborador,
          empresa: user.empresa,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Atualiza perfil do usuário logado
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updateData = req.body;

      // Atualizar perfil
      const result = await authService.updateProfile(userId, updateData);

      res.status(200).json({
        success: true,
        message: 'Perfil atualizado com sucesso',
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
   * Rota para testar login com diferentes cenários
   * @param {Object} req - Request
   * @param {Object} res - Response
   */
  async testLogin(req, res) {
    try {
      const { email, senha, scenario } = req.body;

      // Cenários de teste pré-definidos
      const testScenarios = {
        admin: {
          email: 'admin@techcorp.com',
          senha: 'admin123',
          description: 'Login como Administrador'
        },
        gestor: {
          email: 'pedro@techcorp.com',
          senha: 'admin123',
          description: 'Login como Gestor'
        },
        colaborador: {
          email: 'maria@techcorp.com',
          senha: 'admin123',
          description: 'Login como Colaborador'
        },
        invalid_email: {
          email: 'invalid@test.com',
          senha: 'admin123',
          description: 'Email inválido'
        },
        invalid_password: {
          email: 'admin@techcorp.com',
          senha: 'wrongpassword',
          description: 'Senha inválida'
        },
        missing_email: {
          senha: 'admin123',
          description: 'Email ausente'
        },
        missing_password: {
          email: 'admin@techcorp.com',
          description: 'Senha ausente'
        },
        empty_data: {
          description: 'Dados vazios'
        }
      };

      let testData;
      if (scenario && testScenarios[scenario]) {
        testData = testScenarios[scenario];
      } else if (email && senha) {
        testData = { email, senha, description: 'Login personalizado' };
      } else {
        return res.status(400).json({
          success: false,
          error: 'Cenário de teste inválido ou dados insuficientes',
          availableScenarios: Object.keys(testScenarios),
          example: {
            scenario: 'admin',
            email: 'admin@techcorp.com',
            senha: 'admin123'
          }
        });
      }

      // Executar teste de login
      let result;
      let statusCode = 200;
      let error = null;

      try {
        if (!testData.email || !testData.senha) {
          throw new Error('Email e senha são obrigatórios');
        }

        const validatedData = validate(testData, loginSchema);
        result = await authService.login(validatedData);
        
      } catch (loginError) {
        error = loginError.message;
        statusCode = loginError.message.includes('obrigatório') || loginError.message.includes('deve ter') ? 400 : 401;
      }

      res.status(statusCode).json({
        success: !error,
        scenario: testData.description,
        data: result || null,
        error: error || null,
        statusCode: statusCode,
        timestamp: new Date().toISOString(),
        testInfo: {
          input: {
            email: testData.email || 'não fornecido',
            senha: testData.senha ? '***' : 'não fornecida'
          },
          expectedBehavior: error ? 'Falha esperada' : 'Sucesso esperado'
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        statusCode: 500,
        timestamp: new Date().toISOString()
      });
    }
  }
}

module.exports = new AuthController();







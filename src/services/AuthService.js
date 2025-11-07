const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const usuarioRepository = require('../repositories/UsuarioRepository');
const colaboradorRepository = require('../repositories/ColaboradorRepository');
const { hashPassword, comparePassword } = require('../utils/encryption');
const { generateTokens, verifyToken } = require('../utils/jwt');

class AuthService {
  /**
   * Registra um novo usuário
   * @param {Object} userData - Dados do usuário
   * @returns {Promise<Object>} - Usuário criado com tokens
   */
  async register(userData) {
    const { email, senha, perfil, colaboradorId } = userData;

    // Verificar se o email já existe
    const existingUser = await usuarioRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('Email já cadastrado');
    }

    // Verificar se o colaborador existe e está ativo
    const colaborador = await colaboradorRepository.findById(colaboradorId);
    if (!colaborador || !colaborador.ativo) {
      throw new Error('Colaborador não encontrado ou inativo');
    }

    // Verificar se o colaborador já tem usuário
    if (colaborador.usuario) {
      throw new Error('Colaborador já possui usuário cadastrado');
    }

    // Criptografar senha
    const senhaHash = await hashPassword(senha);

    // Criar usuário
    const usuario = await usuarioRepository.create({
      email,
      senha: senhaHash,
      perfil,
      colaboradorId,
    });

    // Buscar usuário com relacionamentos
    const usuarioCompleto = await usuarioRepository.findByIdWithDetails(usuario.id);

    // Gerar tokens
    const tokens = generateTokens(usuarioCompleto);

    return {
      usuario: {
        id: usuarioCompleto.id,
        email: usuarioCompleto.email,
        perfil: usuarioCompleto.perfil,
        colaborador: usuarioCompleto.colaborador || null,
        empresa: usuarioCompleto.colaborador?.empresa || null,
      },
      ...tokens,
    };
  }

  /**
   * Autentica um usuário
   * @param {Object} credentials - Credenciais de login
   * @returns {Promise<Object>} - Usuário autenticado com tokens
   */
  async login(credentials) {
    const { email, senha } = credentials;

    // Buscar usuário por email
    const usuario = await usuarioRepository.findByEmail(email);
    if (!usuario) {
      throw new Error('Credenciais inválidas');
    }

    // Verificar se usuário está ativo
    if (!usuario.ativo) {
      throw new Error('Usuário inativo');
    }

    // Verificar senha
    const senhaValida = await comparePassword(senha, usuario.senha);
    if (!senhaValida) {
      throw new Error('Credenciais inválidas');
    }

    // Atualizar último login
    await usuarioRepository.updateLastLogin(usuario.id);

    // Buscar usuário com relacionamentos completos
    const usuarioCompleto = await usuarioRepository.findByIdWithDetails(usuario.id);

    // Gerar tokens
    const tokens = generateTokens(usuarioCompleto);

    return {
      usuario: {
        id: usuarioCompleto.id,
        email: usuarioCompleto.email,
        perfil: usuarioCompleto.perfil,
        colaborador: usuarioCompleto.colaborador || null,
        empresa: usuarioCompleto.colaborador?.empresa || null,
      },
      ...tokens,
    };
  }

  /**
   * Renova o token de acesso
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<Object>} - Novos tokens
   */
  async refreshToken(refreshToken) {
    try {
      // Verificar refresh token
      const decoded = verifyToken(refreshToken, true);
      
      // Buscar usuário
      const usuario = await usuarioRepository.findByIdWithDetails(decoded.id);
      if (!usuario || !usuario.ativo) {
        throw new Error('Usuário não encontrado ou inativo');
      }

      // Gerar novos tokens
      const tokens = generateTokens(usuario);

      return tokens;
    } catch (error) {
      throw new Error('Refresh token inválido');
    }
  }

  /**
   * Altera a senha do usuário
   * @param {string} userId - ID do usuário
   * @param {Object} passwordData - Dados da senha
   * @returns {Promise<Object>} - Confirmação
   */
  async changePassword(userId, passwordData) {
    const { senhaAtual, novaSenha } = passwordData;

    // Buscar usuário
    const usuario = await usuarioRepository.findById(userId);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    // Verificar senha atual
    const senhaValida = await comparePassword(senhaAtual, usuario.senha);
    if (!senhaValida) {
      throw new Error('Senha atual incorreta');
    }

    // Criptografar nova senha
    const novaSenhaHash = await hashPassword(novaSenha);

    // Atualizar senha
    await usuarioRepository.update(userId, { senha: novaSenhaHash });

    return { message: 'Senha alterada com sucesso' };
  }

  /**
   * Gera token para recuperação de senha
   * @param {string} email - Email do usuário
   * @returns {Promise<Object>} - Token de recuperação
   */
  async forgotPassword(email) {
    const usuario = await usuarioRepository.findByEmail(email);
    if (!usuario) {
      throw new Error('Email não encontrado');
    }

    // Gerar token de recuperação (expira em 1 hora)
    const resetToken = jwt.sign(
      { id: usuario.id, type: 'password_reset' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );

    // TODO: Enviar email com token de recuperação
    // Por enquanto, retornar o token (em produção, enviar por email)
    return {
      message: 'Token de recuperação gerado',
      resetToken, // Remover em produção
    };
  }

  /**
   * Reseta a senha usando token
   * @param {Object} resetData - Dados do reset
   * @returns {Promise<Object>} - Confirmação
   */
  async resetPassword(resetData) {
    const { token, novaSenha } = resetData;

    try {
      // Verificar token
      const decoded = jwt.verify(token, config.jwt.secret);
      
      if (decoded.type !== 'password_reset') {
        throw new Error('Token inválido');
      }

      // Buscar usuário
      const usuario = await usuarioRepository.findById(decoded.id);
      if (!usuario) {
        throw new Error('Usuário não encontrado');
      }

      // Criptografar nova senha
      const novaSenhaHash = await hashPassword(novaSenha);

      // Atualizar senha
      await usuarioRepository.update(usuario.id, { senha: novaSenhaHash });

      return { message: 'Senha redefinida com sucesso' };
    } catch (error) {
      throw new Error('Token inválido ou expirado');
    }
  }

  /**
   * Desativa um usuário (soft delete)
   * @param {string} userId - ID do usuário
   * @returns {Promise<Object>} - Confirmação
   */
  async deactivateUser(userId) {
    const usuario = await usuarioRepository.findById(userId);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    await usuarioRepository.toggleActive(userId, false);

    return { message: 'Usuário desativado com sucesso' };
  }

  /**
   * Ativa um usuário
   * @param {string} userId - ID do usuário
   * @returns {Promise<Object>} - Confirmação
   */
  async activateUser(userId) {
    const usuario = await usuarioRepository.findById(userId);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    await usuarioRepository.toggleActive(userId, true);

    return { message: 'Usuário ativado com sucesso' };
  }

  /**
   * Busca usuário por email (para logs de auditoria)
   * @param {string} email - Email do usuário
   * @returns {Promise<Object|null>} - Usuário encontrado ou null
   */
  async findUserByEmail(email) {
    try {
      return await usuarioRepository.findByEmail(email);
    } catch (error) {
      return null;
    }
  }
}

module.exports = new AuthService();





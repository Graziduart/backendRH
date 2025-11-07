const bcrypt = require('bcryptjs');

class Usuario {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.senha = data.senha;
    this.perfil = data.perfil;
    this.ativo = data.ativo;
    this.ultimoLogin = data.ultimoLogin;
    this.colaboradorId = data.colaboradorId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    
    // Preservar relacionamentos
    this.colaborador = data.colaborador;
  }

  // Métodos de validação
  static validate(data) {
    const errors = [];

    if (!data.email || !this.isValidEmail(data.email)) {
      errors.push('Email é obrigatório e deve ser válido');
    }

    if (!data.senha || data.senha.length < 6) {
      errors.push('Senha é obrigatória e deve ter pelo menos 6 caracteres');
    }

    if (!data.perfil || !['ADMINISTRADOR', 'GESTOR', 'COLABORADOR'].includes(data.perfil)) {
      errors.push('Perfil deve ser ADMINISTRADOR, GESTOR ou COLABORADOR');
    }

    if (!data.colaboradorId) {
      errors.push('ID do colaborador é obrigatório');
    }

    return errors;
  }

  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Métodos de transformação
  toJSON() {
    return {
      id: this.id,
      email: this.email,
      perfil: this.perfil,
      ativo: this.ativo,
      ultimoLogin: this.ultimoLogin,
      colaboradorId: this.colaboradorId,
      colaborador: this.colaborador,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Métodos de negócio
  async hashPassword() {
    if (this.senha) {
      this.senha = await bcrypt.hash(this.senha, 12);
    }
  }

  async verifyPassword(password) {
    return await bcrypt.compare(password, this.senha);
  }

  isAdmin() {
    return this.perfil === 'ADMINISTRADOR';
  }

  isManager() {
    return this.perfil === 'GESTOR';
  }

  isEmployee() {
    return this.perfil === 'COLABORADOR';
  }

  canAccess(empresaId) {
    // Lógica para verificar se o usuário pode acessar uma empresa
    // Implementar conforme regras de negócio
    return true;
  }

  hasPermission(action) {
    const permissions = {
      'ADMINISTRADOR': ['read', 'write', 'delete', 'manage_users', 'manage_companies'],
      'GESTOR': ['read', 'write', 'delete', 'manage_employees'],
      'COLABORADOR': ['read', 'write_own']
    };

    return permissions[this.perfil]?.includes(action) || false;
  }
}

module.exports = Usuario;






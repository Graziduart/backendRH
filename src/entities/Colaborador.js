class Colaborador {
  constructor(data) {
    this.id = data.id;
    this.nome = data.nome;
    this.cpf = data.cpf;
    this.dataNascimento = data.dataNascimento;
    this.cargo = data.cargo;
    this.departamento = data.departamento;
    this.salario = data.salario;
    this.dataAdmissao = data.dataAdmissao;
    this.dataDemissao = data.dataDemissao;
    this.ativo = data.ativo;
    this.empresaId = data.empresaId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Métodos de validação
  static validate(data) {
    const errors = [];

    if (!data.nome || data.nome.trim().length < 2) {
      errors.push('Nome é obrigatório e deve ter pelo menos 2 caracteres');
    }

    if (!data.cpf || !this.isValidCPF(data.cpf)) {
      errors.push('CPF é obrigatório e deve ser válido');
    }

    if (!data.cargo || data.cargo.trim().length < 2) {
      errors.push('Cargo é obrigatório e deve ter pelo menos 2 caracteres');
    }

    if (!data.dataAdmissao) {
      errors.push('Data de admissão é obrigatória');
    }

    if (data.salario && data.salario < 0) {
      errors.push('Salário não pode ser negativo');
    }

    if (data.dataDemissao && data.dataAdmissao && data.dataDemissao < data.dataAdmissao) {
      errors.push('Data de demissão não pode ser anterior à data de admissão');
    }

    return errors;
  }

  static isValidCPF(cpf) {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/[^\d]/g, '');
    
    // Verifica se tem 11 dígitos
    if (cpf.length !== 11) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    
    // Validação do primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf.charAt(9))) return false;
    
    // Validação do segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf.charAt(10))) return false;
    
    return true;
  }

  // Métodos de transformação
  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      cpf: this.cpf,
      dataNascimento: this.dataNascimento,
      cargo: this.cargo,
      departamento: this.departamento,
      salario: this.salario,
      dataAdmissao: this.dataAdmissao,
      dataDemissao: this.dataDemissao,
      ativo: this.ativo,
      empresaId: this.empresaId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Métodos de negócio
  isActive() {
    return this.ativo && !this.dataDemissao;
  }

  getAge() {
    if (!this.dataNascimento) return null;
    const today = new Date();
    const birthDate = new Date(this.dataNascimento);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  getTimeInCompany() {
    if (!this.dataAdmissao) return null;
    const today = this.dataDemissao ? new Date(this.dataDemissao) : new Date();
    const admissionDate = new Date(this.dataAdmissao);
    const diffTime = Math.abs(today - admissionDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
}

module.exports = Colaborador;

















class ProcessoSeletivo {
  constructor(data) {
    this.id = data.id;
    this.tituloVaga = data.tituloVaga;
    this.descricao = data.descricao;
    this.requisitos = data.requisitos;
    this.departamento = data.departamento;
    this.salarioMin = data.salarioMin;
    this.salarioMax = data.salarioMax;
    this.status = data.status;
    this.dataAbertura = data.dataAbertura;
    this.dataFechamento = data.dataFechamento;
    this.ativo = data.ativo;
    this.empresaId = data.empresaId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Métodos de validação
  static validate(data) {
    const errors = [];

    if (!data.tituloVaga || data.tituloVaga.trim().length < 3) {
      errors.push('Título da vaga é obrigatório e deve ter pelo menos 3 caracteres');
    }

    if (!data.descricao || data.descricao.trim().length < 10) {
      errors.push('Descrição é obrigatória e deve ter pelo menos 10 caracteres');
    }

    if (!data.requisitos || data.requisitos.trim().length < 5) {
      errors.push('Requisitos são obrigatórios e devem ter pelo menos 5 caracteres');
    }

    if (data.salarioMin && data.salarioMax && data.salarioMin > data.salarioMax) {
      errors.push('Salário mínimo não pode ser maior que o salário máximo');
    }

    if (data.salarioMin && data.salarioMin < 0) {
      errors.push('Salário mínimo não pode ser negativo');
    }

    if (data.salarioMax && data.salarioMax < 0) {
      errors.push('Salário máximo não pode ser negativo');
    }

    if (data.dataFechamento && data.dataAbertura && data.dataFechamento < data.dataAbertura) {
      errors.push('Data de fechamento não pode ser anterior à data de abertura');
    }

    return errors;
  }

  // Métodos de transformação
  toJSON() {
    return {
      id: this.id,
      tituloVaga: this.tituloVaga,
      descricao: this.descricao,
      requisitos: this.requisitos,
      departamento: this.departamento,
      salarioMin: this.salarioMin,
      salarioMax: this.salarioMax,
      status: this.status,
      dataAbertura: this.dataAbertura,
      dataFechamento: this.dataFechamento,
      ativo: this.ativo,
      empresaId: this.empresaId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Métodos de negócio
  isOpen() {
    return this.status === 'ABERTO' && this.ativo;
  }

  isClosed() {
    return this.status === 'FECHADO';
  }

  isCancelled() {
    return this.status === 'CANCELADO';
  }

  canReceiveApplications() {
    return this.isOpen() && (!this.dataFechamento || new Date() <= new Date(this.dataFechamento));
  }

  getDurationInDays() {
    if (!this.dataAbertura) return null;
    
    const endDate = this.dataFechamento ? new Date(this.dataFechamento) : new Date();
    const startDate = new Date(this.dataAbertura);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  getSalaryRange() {
    if (!this.salarioMin && !this.salarioMax) return null;
    
    if (this.salarioMin && this.salarioMax) {
      return {
        min: this.salarioMin,
        max: this.salarioMax,
        range: `${this.salarioMin} - ${this.salarioMax}`
      };
    }
    
    if (this.salarioMin) {
      return {
        min: this.salarioMin,
        range: `A partir de ${this.salarioMin}`
      };
    }
    
    if (this.salarioMax) {
      return {
        max: this.salarioMax,
        range: `Até ${this.salarioMax}`
      };
    }
  }

  close() {
    this.status = 'FECHADO';
    this.dataFechamento = new Date();
  }

  cancel() {
    this.status = 'CANCELADO';
    this.dataFechamento = new Date();
  }

  reopen() {
    this.status = 'ABERTO';
    this.dataFechamento = null;
  }
}

module.exports = ProcessoSeletivo;

















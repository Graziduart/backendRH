class Candidato {
  constructor(data) {
    this.id = data.id;
    this.nome = data.nome;
    this.email = data.email;
    this.telefone = data.telefone;
    this.curriculoPath = data.curriculoPath;
    this.status = data.status;
    this.observacoes = data.observacoes;
    this.dataInscricao = data.dataInscricao;
    this.ativo = data.ativo;
    this.processoSeletivoId = data.processoSeletivoId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.processoSeletivo = data.processoSeletivo;
  }

  // Métodos de validação
  static validate(data) {
    const errors = [];

    if (!data.nome || data.nome.trim().length < 2) {
      errors.push('Nome é obrigatório e deve ter pelo menos 2 caracteres');
    }

    if (!data.email || !this.isValidEmail(data.email)) {
      errors.push('Email é obrigatório e deve ser válido');
    }

    if (data.telefone && !this.isValidPhone(data.telefone)) {
      errors.push('Telefone deve estar no formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX');
    }

    if (!data.processoSeletivoId) {
      errors.push('ID do processo seletivo é obrigatório');
    }

    if (data.status && !['TRIAGEM', 'ENTREVISTA', 'APROVADO', 'REJEITADO', 'CONTRATADO'].includes(data.status)) {
      errors.push('Status deve ser TRIAGEM, ENTREVISTA, APROVADO, REJEITADO ou CONTRATADO');
    }

    return errors;
  }

  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isValidPhone(phone) {
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return phoneRegex.test(phone);
  }

  // Métodos de transformação
  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      telefone: this.telefone,
      curriculoPath: this.curriculoPath,
      status: this.status,
      observacoes: this.observacoes,
      dataInscricao: this.dataInscricao,
      ativo: this.ativo,
      processoSeletivoId: this.processoSeletivoId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      processoSeletivo: this.processoSeletivo,
    };
  }

  // Métodos de negócio
  isInTriagem() {
    return this.status === 'TRIAGEM';
  }

  isInEntrevista() {
    return this.status === 'ENTREVISTA';
  }

  isAprovado() {
    return this.status === 'APROVADO';
  }

  isRejeitado() {
    return this.status === 'REJEITADO';
  }

  isContratado() {
    return this.status === 'CONTRATADO';
  }

  canAdvanceToNextStage() {
    const validStatuses = ['TRIAGEM', 'ENTREVISTA', 'APROVADO'];
    return validStatuses.includes(this.status);
  }

  getNextStage() {
    switch (this.status) {
      case 'TRIAGEM':
        return 'ENTREVISTA';
      case 'ENTREVISTA':
        return 'APROVADO';
      case 'APROVADO':
        return 'CONTRATADO';
      default:
        return null;
    }
  }

  getStatusLabel() {
    const labels = {
      'TRIAGEM': 'Em Triagem',
      'ENTREVISTA': 'Em Entrevista',
      'APROVADO': 'Aprovado',
      'REJEITADO': 'Rejeitado',
      'CONTRATADO': 'Contratado'
    };
    return labels[this.status] || this.status;
  }

  getStatusColor() {
    const colors = {
      'TRIAGEM': 'blue',
      'ENTREVISTA': 'orange',
      'APROVADO': 'green',
      'REJEITADO': 'red',
      'CONTRATADO': 'purple'
    };
    return colors[this.status] || 'gray';
  }

  hasCurriculo() {
    return !!this.curriculoPath;
  }

  getCurriculoFileName() {
    if (!this.curriculoPath) return null;
    return this.curriculoPath.split('/').pop();
  }

  getCurriculoExtension() {
    if (!this.curriculoPath) return null;
    const fileName = this.getCurriculoFileName();
    return fileName ? fileName.split('.').pop().toLowerCase() : null;
  }

  getDaysSinceInscription() {
    if (!this.dataInscricao) return null;
    
    const now = new Date();
    const inscriptionDate = new Date(this.dataInscricao);
    const diffTime = Math.abs(now - inscriptionDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  isRecentInscription(days = 7) {
    const daysSince = this.getDaysSinceInscription();
    return daysSince !== null && daysSince <= days;
  }

  // Métodos de atualização de status
  advanceToNextStage(observacoes = null) {
    if (!this.canAdvanceToNextStage()) {
      throw new Error('Candidato não pode avançar para próxima etapa');
    }

    this.status = this.getNextStage();
    if (observacoes) {
      this.observacoes = observacoes;
    }
  }

  reject(observacoes = null) {
    this.status = 'REJEITADO';
    if (observacoes) {
      this.observacoes = observacoes;
    }
  }

  approve(observacoes = null) {
    this.status = 'APROVADO';
    if (observacoes) {
      this.observacoes = observacoes;
    }
  }

  hire(observacoes = null) {
    if (this.status !== 'APROVADO') {
      throw new Error('Apenas candidatos aprovados podem ser contratados');
    }
    this.status = 'CONTRATADO';
    if (observacoes) {
      this.observacoes = observacoes;
    }
  }
}

module.exports = Candidato;
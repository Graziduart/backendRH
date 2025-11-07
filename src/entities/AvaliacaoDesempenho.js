class AvaliacaoDesempenho {
  constructor(data) {
    this.id = data.id;
    this.titulo = data.titulo;
    this.descricao = data.descricao;
    this.competencias = data.competencias;
    this.dataInicio = data.dataInicio;
    this.dataFim = data.dataFim;
    this.status = data.status;
    this.feedback = data.feedback;
    this.nota = data.nota;
    this.observacoes = data.observacoes;
    this.ativo = data.ativo;
    this.empresaId = data.empresaId;
    this.avaliadorId = data.avaliadorId;
    this.avaliadoId = data.avaliadoId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.avaliador = data.avaliador;
    this.avaliado = data.avaliado;
    this.empresa = data.empresa;
  }

  // Métodos de validação
  static validate(data) {
    const errors = [];

    if (!data.titulo || data.titulo.trim().length < 3) {
      errors.push('Título é obrigatório e deve ter pelo menos 3 caracteres');
    }

    if (!data.competencias || !Array.isArray(data.competencias) || data.competencias.length === 0) {
      errors.push('Pelo menos uma competência é obrigatória');
    }

    if (data.competencias && Array.isArray(data.competencias)) {
      data.competencias.forEach((competencia, index) => {
        if (!competencia.nome || competencia.nome.trim().length < 2) {
          errors.push(`Competência ${index + 1}: nome é obrigatório e deve ter pelo menos 2 caracteres`);
        }
        if (competencia.peso && (competencia.peso < 1 || competencia.peso > 10)) {
          errors.push(`Competência ${index + 1}: peso deve estar entre 1 e 10`);
        }
      });
    }

    if (!data.dataInicio) {
      errors.push('Data de início é obrigatória');
    }

    if (!data.dataFim) {
      errors.push('Data de fim é obrigatória');
    }

    if (data.dataInicio && data.dataFim && new Date(data.dataInicio) >= new Date(data.dataFim)) {
      errors.push('Data de início deve ser anterior à data de fim');
    }

    if (data.nota && (data.nota < 0 || data.nota > 10)) {
      errors.push('Nota deve estar entre 0 e 10');
    }

    if (!data.avaliadorId) {
      errors.push('ID do avaliador é obrigatório');
    }

    if (!data.avaliadoId) {
      errors.push('ID do avaliado é obrigatório');
    }

    if (data.avaliadorId === data.avaliadoId) {
      errors.push('Avaliador e avaliado não podem ser a mesma pessoa');
    }

    return errors;
  }

  // Métodos de transformação
  toJSON() {
    return {
      id: this.id,
      titulo: this.titulo,
      descricao: this.descricao,
      competencias: this.competencias,
      dataInicio: this.dataInicio,
      dataFim: this.dataFim,
      status: this.status,
      feedback: this.feedback,
      nota: this.nota,
      observacoes: this.observacoes,
      ativo: this.ativo,
      empresaId: this.empresaId,
      avaliadorId: this.avaliadorId,
      avaliadoId: this.avaliadoId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      avaliador: this.avaliador,
      avaliado: this.avaliado,
      empresa: this.empresa,
    };
  }

  // Métodos de negócio
  isPendente() {
    return this.status === 'PENDENTE';
  }

  isEmAndamento() {
    return this.status === 'EM_ANDAMENTO';
  }

  isConcluida() {
    return this.status === 'CONCLUIDA';
  }

  isCancelada() {
    return this.status === 'CANCELADA';
  }

  canBeStarted() {
    return this.status === 'PENDENTE' && this.ativo;
  }

  canBeCompleted() {
    return this.status === 'EM_ANDAMENTO';
  }

  canBeCancelled() {
    return ['PENDENTE', 'EM_ANDAMENTO'].includes(this.status);
  }

  canBeEdited() {
    return this.status !== 'CONCLUIDA';
  }

  getStatusLabel() {
    const labels = {
      'PENDENTE': 'Pendente',
      'EM_ANDAMENTO': 'Em Andamento',
      'CONCLUIDA': 'Concluída',
      'CANCELADA': 'Cancelada'
    };
    return labels[this.status] || this.status;
  }

  getStatusColor() {
    const colors = {
      'PENDENTE': 'gray',
      'EM_ANDAMENTO': 'blue',
      'CONCLUIDA': 'green',
      'CANCELADA': 'red'
    };
    return colors[this.status] || 'gray';
  }

  getDurationInDays() {
    if (!this.dataInicio || !this.dataFim) return null;
    
    const startDate = new Date(this.dataInicio);
    const endDate = new Date(this.dataFim);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  isOverdue() {
    if (!this.dataFim || this.isConcluida() || this.isCancelada()) return false;
    
    const endDate = new Date(this.dataFim);
    const now = new Date();
    
    return now > endDate;
  }

  getDaysUntilDeadline() {
    if (!this.dataFim || this.isConcluida() || this.isCancelada()) return null;
    
    const endDate = new Date(this.dataFim);
    const now = new Date();
    const diffTime = endDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  getProgressPercentage() {
    if (!this.dataInicio || !this.dataFim) return 0;
    
    const startDate = new Date(this.dataInicio);
    const endDate = new Date(this.dataFim);
    const now = new Date();
    
    if (now < startDate) return 0;
    if (now > endDate) return 100;
    
    const totalDuration = endDate - startDate;
    const elapsed = now - startDate;
    const percentage = (elapsed / totalDuration) * 100;
    
    return Math.min(Math.max(percentage, 0), 100);
  }

  getNotaFormatada() {
    if (this.nota === null || this.nota === undefined) return 'N/A';
    return this.nota.toFixed(2);
  }

  getNotaConceito() {
    if (this.nota === null || this.nota === undefined) return 'N/A';
    
    if (this.nota >= 9) return 'Excelente';
    if (this.nota >= 8) return 'Muito Bom';
    if (this.nota >= 7) return 'Bom';
    if (this.nota >= 6) return 'Regular';
    if (this.nota >= 4) return 'Ruim';
    return 'Muito Ruim';
  }

  getCompetenciasCount() {
    return this.competencias ? this.competencias.length : 0;
  }

  getCompetenciasWithWeights() {
    if (!this.competencias) return [];
    
    return this.competencias.map(competencia => ({
      ...competencia,
      peso: competencia.peso || 1
    }));
  }

  getTotalWeight() {
    if (!this.competencias) return 0;
    
    return this.competencias.reduce((total, competencia) => {
      return total + (competencia.peso || 1);
    }, 0);
  }

  // Métodos de atualização de status
  iniciar() {
    if (!this.canBeStarted()) {
      throw new Error('Avaliação não pode ser iniciada');
    }
    this.status = 'EM_ANDAMENTO';
  }

  concluir(feedback, nota, observacoes) {
    if (!this.canBeCompleted()) {
      throw new Error('Avaliação não pode ser concluída');
    }
    
    if (nota < 0 || nota > 10) {
      throw new Error('Nota deve estar entre 0 e 10');
    }
    
    this.status = 'CONCLUIDA';
    this.feedback = feedback;
    this.nota = nota;
    this.observacoes = observacoes;
  }

  cancelar(observacoes) {
    if (!this.canBeCancelled()) {
      throw new Error('Avaliação não pode ser cancelada');
    }
    
    this.status = 'CANCELADA';
    if (observacoes) {
      this.observacoes = observacoes;
    }
  }

  // Métodos de validação de competências
  validateCompetencias() {
    if (!this.competencias || !Array.isArray(this.competencias)) {
      return { valid: false, errors: ['Competências são obrigatórias'] };
    }

    const errors = [];
    const competencias = this.competencias;

    if (competencias.length === 0) {
      errors.push('Pelo menos uma competência é obrigatória');
    }

    competencias.forEach((competencia, index) => {
      if (!competencia.nome || competencia.nome.trim().length < 2) {
        errors.push(`Competência ${index + 1}: nome é obrigatório e deve ter pelo menos 2 caracteres`);
      }
      
      if (competencia.peso && (competencia.peso < 1 || competencia.peso > 10)) {
        errors.push(`Competência ${index + 1}: peso deve estar entre 1 e 10`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = AvaliacaoDesempenho;











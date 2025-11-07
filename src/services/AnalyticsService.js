const colaboradorRepository = require('../repositories/ColaboradorRepository');
const processoSeletivoRepository = require('../repositories/ProcessoSeletivoRepository');
const candidatoRepository = require('../repositories/CandidatoRepository');
const avaliacaoRepository = require('../repositories/AvaliacaoRepository');
const usuarioRepository = require('../repositories/UsuarioRepository');

class AnalyticsService {
  /**
   * Dados principais do dashboard
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Dados do dashboard
   */
  async getDashboardData(empresaId) {
    try {
      const [
        colaboradoresStats,
        recrutamentoStats,
        desempenhoStats,
        turnoverData,
      ] = await Promise.all([
        this.getColaboradoresStats(empresaId),
        this.getRecrutamentoStats(empresaId),
        this.getDistribuicaoNotas(empresaId),
        this.getTurnoverAnalysis(empresaId, 12),
      ]);

      return {
        colaboradores: colaboradoresStats,
        recrutamento: recrutamentoStats,
        desempenho: desempenhoStats,
        turnover: turnoverData,
        resumo: {
          totalColaboradores: colaboradoresStats.total,
          colaboradoresAtivos: colaboradoresStats.ativos,
          taxaTurnover: turnoverData.taxaTurnover,
          mediaNotas: desempenhoStats.mediaNotas,
          processosAtivos: recrutamentoStats.porStatus?.abertos ?? recrutamentoStats.total ?? 0,
          candidatosAtivos: recrutamentoStats.candidatos?.ativos ?? 0,
        },
      };
    } catch (error) {
      throw new Error(`Erro ao buscar dados do dashboard: ${error.message}`);
    }
  }

  /**
   * Estatísticas de colaboradores
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas de colaboradores
   */
  async getColaboradoresStats(empresaId) {
    try {
      const stats = await colaboradorRepository.getStatistics(empresaId);
      
      // Calcular métricas adicionais
      const taxaAtivacao = stats.total > 0 ? (stats.ativos / stats.total) * 100 : 0;
      const taxaInativacao = stats.total > 0 ? (stats.inativos / stats.total) * 100 : 0;

      return {
        ...stats,
        taxaAtivacao: Math.round(taxaAtivacao * 100) / 100,
        taxaInativacao: Math.round(taxaInativacao * 100) / 100,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de colaboradores: ${error.message}`);
    }
  }

  /**
   * Análise de turnover
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Object>} - Análise de turnover
   */
  async getTurnoverAnalysis(empresaId, periodo = 12) {
    try {
      const dataInicio = new Date();
      dataInicio.setMonth(dataInicio.getMonth() - periodo);

      const [
        totalColaboradores,
        demissoes,
        admissoes,
        colaboradoresPorMes,
      ] = await Promise.all([
        colaboradorRepository.countByEmpresa(empresaId),
        colaboradorRepository.countByEmpresa(empresaId, {
          dataDemissao: { gte: dataInicio },
        }),
        colaboradorRepository.countByEmpresa(empresaId, {
          dataAdmissao: { gte: dataInicio },
        }),
        this.getColaboradoresPorMes(empresaId, periodo),
      ]);

      const taxaTurnover = totalColaboradores > 0 ? (demissoes / totalColaboradores) * 100 : 0;
      const taxaAdmissao = totalColaboradores > 0 ? (admissoes / totalColaboradores) * 100 : 0;

      return {
        periodo,
        totalColaboradores,
        demissoes,
        admissoes,
        taxaTurnover: Math.round(taxaTurnover * 100) / 100,
        taxaAdmissao: Math.round(taxaAdmissao * 100) / 100,
        colaboradoresPorMes,
        tendencia: this.calcularTendencia(colaboradoresPorMes),
      };
    } catch (error) {
      throw new Error(`Erro ao analisar turnover: ${error.message}`);
    }
  }

  /**
   * Estatísticas de recrutamento
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Estatísticas de recrutamento
   */
  async getRecrutamentoStats(empresaId) {
    try {
      const [
        processosStats,
        candidatosStats,
        tempoMedioContratacao,
      ] = await Promise.all([
        processoSeletivoRepository.getStatistics(empresaId),
        this.getCandidatosStats(empresaId),
        this.getTempoContratacao(empresaId, 12),
      ]);

      return {
        ...processosStats,
        candidatos: candidatosStats,
        tempoMedioContratacao: tempoMedioContratacao.mediaDias,
        eficienciaRecrutamento: this.calcularEficienciaRecrutamento(processosStats, candidatosStats),
      };
    } catch (error) {
      throw new Error(`Erro ao buscar estatísticas de recrutamento: ${error.message}`);
    }
  }

  /**
   * Funil de conversão de candidatos
   * @param {string} empresaId - ID da empresa
   * @param {string} processoId - ID do processo (opcional)
   * @returns {Promise<Object>} - Funil de conversão
   */
  async getFunilConversao(empresaId, processoId = null) {
    try {
      let processos;
      
      if (processoId) {
        processos = [await processoSeletivoRepository.findById(processoId)];
      } else {
        const result = await processoSeletivoRepository.findByEmpresa(empresaId);
        processos = result.data || result;
      }

      const funilData = await Promise.all(
        processos.map(async (processo) => {
          const stats = await candidatoRepository.getStats(processo.id);
          return {
            processoId: processo.id,
            tituloVaga: processo.tituloVaga,
            funil: stats.funil,
            totalCandidatos: stats.total,
            taxaConversao: this.calcularTaxaConversao(stats.funil),
          };
        })
      );

      return {
        funilPorProcesso: funilData,
        funilGeral: this.agregarFunilGeral(funilData),
      };
    } catch (error) {
      throw new Error(`Erro ao buscar funil de conversão: ${error.message}`);
    }
  }

  /**
   * Distribuição de notas de desempenho
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Distribuição de notas
   */
  async getDistribuicaoNotas(empresaId) {
    try {
      const stats = await avaliacaoRepository.getStats(empresaId);
      
      // Buscar avaliações concluídas com notas
      const avaliacoes = await avaliacaoRepository.findMany({
        empresaId,
        status: 'CONCLUIDA',
        nota: { not: null },
      });

      const distribuicao = this.calcularDistribuicaoNotas(avaliacoes);
      const mediaNotas = stats.mediaNotas || 0;

      return {
        distribuicao,
        mediaNotas: Math.round(mediaNotas * 100) / 100,
        totalAvaliacoes: avaliacoes.length,
        conceitos: this.calcularConceitos(avaliacoes),
      };
    } catch (error) {
      throw new Error(`Erro ao buscar distribuição de notas: ${error.message}`);
    }
  }

  /**
   * Análise de competências
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Análise de competências
   */
  async getAnaliseCompetencias(empresaId) {
    try {
      const avaliacoes = await avaliacaoRepository.findMany({
        empresaId,
        status: 'CONCLUIDA',
      });

      const competencias = this.extrairCompetencias(avaliacoes);
      const analise = this.analisarCompetencias(competencias);

      return {
        competencias,
        analise,
        totalAvaliacoes: avaliacoes.length,
        competenciasMaisAvaliadas: analise.maisAvaliadas,
        competenciasMelhores: analise.melhores,
        competenciasPiores: analise.piores,
      };
    } catch (error) {
      throw new Error(`Erro ao analisar competências: ${error.message}`);
    }
  }

  /**
   * Métricas de tempo de contratação
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Object>} - Métricas de tempo
   */
  async getTempoContratacao(empresaId, periodo = 12) {
    try {
      const dataInicio = new Date();
      dataInicio.setMonth(dataInicio.getMonth() - periodo);

      const candidatosContratados = await candidatoRepository.findMany({
        status: 'CONTRATADO',
        processoSeletivo: {
          empresaId,
        },
        dataInscricao: { gte: dataInicio },
      });

      const tempos = candidatosContratados.map(candidato => {
        const dataInscricao = new Date(candidato.dataInscricao);
        const dataContratacao = new Date(candidato.updatedAt);
        const diffTime = dataContratacao - dataInscricao;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      });

      const mediaDias = tempos.length > 0 ? tempos.reduce((a, b) => a + b, 0) / tempos.length : 0;
      const medianaDias = this.calcularMediana(tempos);

      return {
        totalContratacoes: candidatosContratados.length,
        mediaDias: Math.round(mediaDias * 100) / 100,
        medianaDias,
        tempos,
        distribuicaoTempo: this.calcularDistribuicaoTempo(tempos),
      };
    } catch (error) {
      throw new Error(`Erro ao calcular tempo de contratação: ${error.message}`);
    }
  }

  /**
   * Análise de diversidade
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Análise de diversidade
   */
  async getAnaliseDiversidade(empresaId) {
    try {
      const result = await colaboradorRepository.findByEmpresa(empresaId, { ativo: true });
      const colaboradores = result.data || result;
      
      const diversidade = {
        porGenero: this.agruparPorGenero(colaboradores),
        porFaixaEtaria: this.agruparPorFaixaEtaria(colaboradores),
        porDepartamento: this.agruparPorDepartamento(colaboradores),
        porCargo: this.agruparPorCargo(colaboradores),
        indiceDiversidade: this.calcularIndiceDiversidade(colaboradores),
      };

      return diversidade;
    } catch (error) {
      throw new Error(`Erro ao analisar diversidade: ${error.message}`);
    }
  }

  /**
   * Engajamento e satisfação
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Métricas de engajamento
   */
  async getEngajamentoSatisfacao(empresaId) {
    try {
      const [
        avaliacoesStats,
        colaboradoresStats,
        ultimoLoginStats,
      ] = await Promise.all([
        avaliacaoRepository.getStats(empresaId),
        colaboradorRepository.getStatistics(empresaId),
        this.getUltimoLoginStats(empresaId),
      ]);

      return {
        participacaoAvaliacoes: this.calcularParticipacaoAvaliacoes(avaliacoesStats),
        engajamentoUsuarios: ultimoLoginStats,
        satisfacaoMedia: avaliacoesStats.mediaNotas || 0,
        colaboradoresAtivos: colaboradoresStats.ativos,
        totalColaboradores: colaboradoresStats.total,
        taxaEngajamento: this.calcularTaxaEngajamento(ultimoLoginStats),
      };
    } catch (error) {
      throw new Error(`Erro ao analisar engajamento: ${error.message}`);
    }
  }

  /**
   * Previsões e tendências
   * @param {string} empresaId - ID da empresa
   * @returns {Promise<Object>} - Previsões
   */
  async getPrevisoesTendencias(empresaId) {
    try {
      const [
        turnoverData,
        recrutamentoData,
        desempenhoData,
      ] = await Promise.all([
        this.getTurnoverAnalysis(empresaId, 24),
        this.getRecrutamentoStats(empresaId),
        this.getDistribuicaoNotas(empresaId),
      ]);

      return {
        previsaoTurnover: this.preverTurnover(turnoverData),
        previsaoContratacoes: this.preverContratacoes(recrutamentoData),
        tendenciaDesempenho: this.analisarTendenciaDesempenho(desempenhoData),
        recomendacoes: this.gerarRecomendacoes(turnoverData, recrutamentoData, desempenhoData),
      };
    } catch (error) {
      throw new Error(`Erro ao gerar previsões: ${error.message}`);
    }
  }

  /**
   * Relatório executivo
   * @param {string} empresaId - ID da empresa
   * @param {number} periodo - Período em meses
   * @returns {Promise<Object>} - Relatório executivo
   */
  async getRelatorioExecutivo(empresaId, periodo = 12) {
    try {
      const [
        dashboardData,
        turnoverData,
        recrutamentoData,
        desempenhoData,
        diversidadeData,
        engajamentoData,
        previsoesData,
      ] = await Promise.all([
        this.getDashboardData(empresaId),
        this.getTurnoverAnalysis(empresaId, periodo),
        this.getRecrutamentoStats(empresaId),
        this.getDistribuicaoNotas(empresaId),
        this.getAnaliseDiversidade(empresaId),
        this.getEngajamentoSatisfacao(empresaId),
        this.getPrevisoesTendencias(empresaId),
      ]);

      return {
        periodo,
        resumo: dashboardData.resumo,
        colaboradores: {
          ...dashboardData.colaboradores,
          turnover: turnoverData,
          diversidade: diversidadeData,
        },
        recrutamento: {
          ...recrutamentoData,
          engajamento: engajamentoData,
        },
        desempenho: {
          ...desempenhoData,
          engajamento: engajamentoData,
        },
        previsoes: previsoesData,
        insights: this.gerarInsights(dashboardData, turnoverData, recrutamentoData, desempenhoData),
        recomendacoes: previsoesData.recomendacoes,
      };
    } catch (error) {
      throw new Error(`Erro ao gerar relatório executivo: ${error.message}`);
    }
  }

  // Métodos auxiliares privados
  async getColaboradoresPorMes(empresaId, periodo) {
    const result = await colaboradorRepository.findByEmpresa(empresaId, { ativo: true });
    const colaboradores = result.data || result;
    const meses = {};
    
    for (let i = 0; i < periodo; i++) {
      const data = new Date();
      data.setMonth(data.getMonth() - i);
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      
      const colaboradoresMes = colaboradores.filter(c => {
        const dataAdmissao = new Date(c.dataAdmissao);
        return dataAdmissao.getFullYear() === data.getFullYear() && 
               dataAdmissao.getMonth() === data.getMonth();
      });
      
      meses[mes] = colaboradoresMes.length;
    }
    
    return meses;
  }

  calcularTendencia(dados) {
    const valores = Object.values(dados);
    if (valores.length < 2) return 'estavel';
    
    const primeiro = valores[0];
    const ultimo = valores[valores.length - 1];
    
    if (ultimo > primeiro * 1.1) return 'crescimento';
    if (ultimo < primeiro * 0.9) return 'declinio';
    return 'estavel';
  }

  async getCandidatosStats(empresaId) {
    const result = await processoSeletivoRepository.findByEmpresa(empresaId);
    const processos = result.data || result;
    const processoIds = processos.map(p => p.id);
    
    if (processoIds.length === 0) {
      return { total: 0, ativos: 0, contratados: 0 };
    }

    const candidatos = await candidatoRepository.findMany({
      processoSeletivoId: { in: processoIds },
    });

    return {
      total: candidatos.length,
      ativos: candidatos.filter(c => c.ativo).length,
      contratados: candidatos.filter(c => c.status === 'CONTRATADO').length,
    };
  }

  calcularEficienciaRecrutamento(processosStats, candidatosStats) {
    if (processosStats.total === 0) return 0;
    return Math.round((candidatosStats.contratados / processosStats.total) * 100) / 100;
  }

  calcularTaxaConversao(funil) {
    if (!funil || funil.triagem === 0) return 0;
    return Math.round((funil.contratados / funil.triagem) * 100) / 100;
  }

  agregarFunilGeral(funilData) {
    return funilData.reduce((acc, item) => {
      acc.triagem += item.funil.triagem;
      acc.entrevista += item.funil.entrevista;
      acc.aprovados += item.funil.aprovados;
      acc.contratados += item.funil.contratados;
      return acc;
    }, { triagem: 0, entrevista: 0, aprovados: 0, contratados: 0 });
  }

  calcularDistribuicaoNotas(avaliacoes) {
    const distribuicao = {
      '0-2': 0, '2-4': 0, '4-6': 0, '6-8': 0, '8-10': 0
    };

    avaliacoes.forEach(avaliacao => {
      const nota = avaliacao.nota;
      if (nota >= 0 && nota < 2) distribuicao['0-2']++;
      else if (nota >= 2 && nota < 4) distribuicao['2-4']++;
      else if (nota >= 4 && nota < 6) distribuicao['4-6']++;
      else if (nota >= 6 && nota < 8) distribuicao['6-8']++;
      else if (nota >= 8 && nota <= 10) distribuicao['8-10']++;
    });

    return distribuicao;
  }

  calcularConceitos(avaliacoes) {
    const conceitos = {
      'Excelente': 0,
      'Muito Bom': 0,
      'Bom': 0,
      'Regular': 0,
      'Ruim': 0,
      'Muito Ruim': 0
    };

    avaliacoes.forEach(avaliacao => {
      const nota = avaliacao.nota;
      if (nota >= 9) conceitos['Excelente']++;
      else if (nota >= 8) conceitos['Muito Bom']++;
      else if (nota >= 7) conceitos['Bom']++;
      else if (nota >= 6) conceitos['Regular']++;
      else if (nota >= 4) conceitos['Ruim']++;
      else conceitos['Muito Ruim']++;
    });

    return conceitos;
  }

  extrairCompetencias(avaliacoes) {
    const competencias = {};
    
    avaliacoes.forEach(avaliacao => {
      if (avaliacao.competencias && Array.isArray(avaliacao.competencias)) {
        avaliacao.competencias.forEach(comp => {
          if (!competencias[comp.nome]) {
            competencias[comp.nome] = {
              nome: comp.nome,
              descricao: comp.descricao,
              peso: comp.peso || 1,
              avaliacoes: [],
              media: 0
            };
          }
          competencias[comp.nome].avaliacoes.push(avaliacao.nota);
        });
      }
    });

    // Calcular médias
    Object.values(competencias).forEach(comp => {
      if (comp.avaliacoes.length > 0) {
        comp.media = comp.avaliacoes.reduce((a, b) => a + b, 0) / comp.avaliacoes.length;
      }
    });

    return competencias;
  }

  analisarCompetencias(competencias) {
    const competenciasArray = Object.values(competencias);
    
    return {
      maisAvaliadas: competenciasArray
        .sort((a, b) => b.avaliacoes.length - a.avaliacoes.length)
        .slice(0, 5),
      melhores: competenciasArray
        .filter(c => c.avaliacoes.length >= 3)
        .sort((a, b) => b.media - a.media)
        .slice(0, 5),
      piores: competenciasArray
        .filter(c => c.avaliacoes.length >= 3)
        .sort((a, b) => a.media - b.media)
        .slice(0, 5),
    };
  }

  calcularMediana(array) {
    const sorted = array.slice().sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[middle - 1] + sorted[middle]) / 2 
      : sorted[middle];
  }

  calcularDistribuicaoTempo(tempos) {
    const distribuicao = {
      '0-7': 0, '8-15': 0, '16-30': 0, '31-60': 0, '60+': 0
    };

    tempos.forEach(tempo => {
      if (tempo <= 7) distribuicao['0-7']++;
      else if (tempo <= 15) distribuicao['8-15']++;
      else if (tempo <= 30) distribuicao['16-30']++;
      else if (tempo <= 60) distribuicao['31-60']++;
      else distribuicao['60+']++;
    });

    return distribuicao;
  }

  agruparPorGenero(colaboradores) {
    // Implementar lógica de agrupamento por gênero
    // Por enquanto, retornar dados mockados
    return { 'Masculino': 0, 'Feminino': 0, 'Outros': 0 };
  }

  agruparPorFaixaEtaria(colaboradores) {
    const faixas = {
      '18-25': 0, '26-35': 0, '36-45': 0, '46-55': 0, '56+': 0
    };

    colaboradores.forEach(colaborador => {
      const idade = this.calcularIdade(colaborador.dataNascimento);
      if (idade >= 18 && idade <= 25) faixas['18-25']++;
      else if (idade >= 26 && idade <= 35) faixas['26-35']++;
      else if (idade >= 36 && idade <= 45) faixas['36-45']++;
      else if (idade >= 46 && idade <= 55) faixas['46-55']++;
      else if (idade >= 56) faixas['56+']++;
    });

    return faixas;
  }

  agruparPorDepartamento(colaboradores) {
    const departamentos = {};
    colaboradores.forEach(colaborador => {
      const dept = colaborador.departamento || 'Sem departamento';
      departamentos[dept] = (departamentos[dept] || 0) + 1;
    });
    return departamentos;
  }

  agruparPorCargo(colaboradores) {
    const cargos = {};
    colaboradores.forEach(colaborador => {
      cargos[colaborador.cargo] = (cargos[colaborador.cargo] || 0) + 1;
    });
    return cargos;
  }

  calcularIdade(dataNascimento) {
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  }

  calcularIndiceDiversidade(colaboradores) {
    // Implementar cálculo do índice de diversidade
    // Por enquanto, retornar valor mockado
    return 0.75;
  }

  async getUltimoLoginStats(empresaId) {
    const result = await usuarioRepository.findByEmpresa(empresaId);
    const usuarios = result.data || result;
    const agora = new Date();
    const ultimos7Dias = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
    const ultimos30Dias = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats = {
      totalUsuarios: usuarios.length,
      ativos7Dias: 0,
      ativos30Dias: 0,
      inativos: 0,
    };

    usuarios.forEach(usuario => {
      if (usuario.ultimoLogin) {
        const ultimoLogin = new Date(usuario.ultimoLogin);
        if (ultimoLogin >= ultimos7Dias) stats.ativos7Dias++;
        if (ultimoLogin >= ultimos30Dias) stats.ativos30Dias++;
      } else {
        stats.inativos++;
      }
    });

    return stats;
  }

  calcularParticipacaoAvaliacoes(stats) {
    if (stats.total === 0) return 0;
    return Math.round((stats.concluidas / stats.total) * 100) / 100;
  }

  calcularTaxaEngajamento(ultimoLoginStats) {
    if (ultimoLoginStats.totalUsuarios === 0) return 0;
    return Math.round((ultimoLoginStats.ativos30Dias / ultimoLoginStats.totalUsuarios) * 100) / 100;
  }

  preverTurnover(turnoverData) {
    // Implementar lógica de previsão de turnover
    return {
      proximos3Meses: turnoverData.taxaTurnover * 0.8,
      proximos6Meses: turnoverData.taxaTurnover * 1.1,
      proximos12Meses: turnoverData.taxaTurnover * 1.2,
    };
  }

  preverContratacoes(recrutamentoData) {
    // Implementar lógica de previsão de contratações
    return {
      proximos3Meses: Math.round(recrutamentoData.candidatos.contratados * 0.3),
      proximos6Meses: Math.round(recrutamentoData.candidatos.contratados * 0.6),
      proximos12Meses: recrutamentoData.candidatos.contratados,
    };
  }

  analisarTendenciaDesempenho(desempenhoData) {
    // Implementar análise de tendência de desempenho
    return {
      tendencia: 'melhoria',
      variacao: 0.1,
      previsao: desempenhoData.mediaNotas * 1.05,
    };
  }

  gerarRecomendacoes(turnoverData, recrutamentoData, desempenhoData) {
    const recomendacoes = [];

    if (turnoverData.taxaTurnover > 15) {
      recomendacoes.push({
        categoria: 'Retenção',
        prioridade: 'Alta',
        descricao: 'Taxa de turnover elevada. Implementar programas de retenção.',
      });
    }

    if (recrutamentoData.tempoMedioContratacao > 45) {
      recomendacoes.push({
        categoria: 'Recrutamento',
        prioridade: 'Média',
        descricao: 'Tempo de contratação longo. Otimizar processo seletivo.',
      });
    }

    if (desempenhoData.mediaNotas < 7) {
      recomendacoes.push({
        categoria: 'Desempenho',
        prioridade: 'Alta',
        descricao: 'Média de desempenho baixa. Investir em desenvolvimento.',
      });
    }

    return recomendacoes;
  }

  gerarInsights(dashboardData, turnoverData, recrutamentoData, desempenhoData) {
    const insights = [];

    if (turnoverData.taxaTurnover < 5) {
      insights.push('Excelente retenção de talentos!');
    }

    if (recrutamentoData.eficienciaRecrutamento > 0.8) {
      insights.push('Processo de recrutamento muito eficiente.');
    }

    if (desempenhoData.mediaNotas > 8) {
      insights.push('Alto nível de desempenho da equipe.');
    }

    return insights;
  }
}

module.exports = new AnalyticsService();



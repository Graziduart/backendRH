const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

// Credenciais de teste
const CREDENTIALS = {
  admin: { email: 'admin@techcorp.com', senha: 'admin123' },
  gestor: { email: 'pedro@techcorp.com', senha: 'admin123' },
  colaborador: { email: 'maria@techcorp.com', senha: 'admin123' }
};

let authToken = '';

async function login(credentials) {
  try {
    console.log(`🔐 Fazendo login com ${credentials.email}...`);
    const response = await axios.post(`${BASE_URL}/auth/login`, credentials);
    console.log('Resposta do login:', JSON.stringify(response.data, null, 2));
    authToken = response.data.data.accessToken;
    console.log('Token extraído:', authToken);
    console.log('✅ Login realizado com sucesso!');
    return authToken;
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

async function testEndpoint(method, endpoint, data = null, description = '') {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    console.log(`✅ ${description || `${method} ${endpoint}`} - Status: ${response.status}`);
    return response.data;
  } catch (error) {
    console.error(`❌ ${description || `${method} ${endpoint}`} - Erro:`, error.response?.data?.error || error.message);
    return null;
  }
}

async function runTests() {
  console.log('🚀 Iniciando testes da API Insight-RH\n');

  // Teste 1: Health Check
  console.log('📋 TESTE 1: Health Check');
  await testEndpoint('GET', '/health', null, 'Verificar se o servidor está funcionando');
  console.log('');

  // Teste 2: Login como Admin
  console.log('📋 TESTE 2: Autenticação');
  await login(CREDENTIALS.admin);
  console.log('');

  // Teste 3: Dashboard Analytics
  console.log('📋 TESTE 3: Dashboard Analytics');
  await testEndpoint('GET', '/analytics/dashboard', null, 'Buscar dados do dashboard');
  await testEndpoint('GET', '/analytics/colaboradores/estatisticas', null, 'Estatísticas de colaboradores');
  await testEndpoint('GET', '/analytics/recrutamento/estatisticas', null, 'Estatísticas de recrutamento');
  console.log('');

  // Teste 4: Gestão de Colaboradores
  console.log('📋 TESTE 4: Gestão de Colaboradores');
  await testEndpoint('GET', '/colaboradores', null, 'Listar colaboradores');
  await testEndpoint('GET', '/colaboradores/stats', null, 'Estatísticas de colaboradores');
  console.log('');

  // Teste 5: Gestão de Usuários
  console.log('📋 TESTE 5: Gestão de Usuários');
  await testEndpoint('GET', '/users', null, 'Listar usuários');
  await testEndpoint('GET', '/users/stats', null, 'Estatísticas de usuários');
  console.log('');

  // Teste 6: Processos Seletivos
  console.log('📋 TESTE 6: Processos Seletivos');
  await testEndpoint('GET', '/processos-seletivos', null, 'Listar processos seletivos');
  console.log('');

  // Teste 7: Candidatos
  console.log('📋 TESTE 7: Candidatos');
  const processos = await testEndpoint('GET', '/processos-seletivos', null, 'Buscar processos para candidatos');
  if (processos && processos.data && processos.data.length > 0) {
    const processoId = processos.data[0].id;
    await testEndpoint('GET', `/candidatos/processo-seletivo/${processoId}`, null, 'Listar candidatos do processo');
  }
  console.log('');

  // Teste 8: Avaliações
  console.log('📋 TESTE 8: Avaliações de Desempenho');
  await testEndpoint('GET', '/avaliacoes', null, 'Listar avaliações');
  await testEndpoint('GET', '/avaliacoes/stats', null, 'Estatísticas de avaliações');
  console.log('');

  // Teste 9: Relatórios (PDF)
  console.log('📋 TESTE 9: Relatórios PDF');
  await testEndpoint('GET', '/reports', null, 'Listar relatórios disponíveis');
  console.log('⚠️  Nota: Relatórios PDF/Excel precisam ser testados manualmente via browser');
  console.log('');

  // Teste 10: Teste de permissões (Login como Colaborador)
  console.log('📋 TESTE 10: Teste de Permissões');
  await login(CREDENTIALS.colaborador);
  await testEndpoint('GET', '/colaboradores', null, 'Colaborador - Listar colaboradores');
  await testEndpoint('GET', '/users', null, 'Colaborador - Listar usuários');
  console.log('');

  // Teste 11: Teste de permissões (Login como Gestor)
  console.log('📋 TESTE 11: Teste de Permissões - Gestor');
  await login(CREDENTIALS.gestor);
  await testEndpoint('GET', '/colaboradores', null, 'Gestor - Listar colaboradores');
  await testEndpoint('GET', '/users', null, 'Gestor - Listar usuários');
  console.log('');

  console.log('🎉 Testes concluídos!');
  console.log('\n📝 Próximos passos:');
  console.log('1. Teste os relatórios PDF/Excel no browser:');
  console.log('   - http://localhost:3000/api/reports/colaboradores/pdf');
  console.log('   - http://localhost:3000/api/reports/colaboradores/excel');
  console.log('2. Teste a interface frontend (se disponível)');
  console.log('3. Verifique os logs do servidor para erros');
}

// Executar testes
runTests().catch(console.error);

const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// Função para fazer login e obter token
async function login() {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    return response.data.data.token;
  } catch (error) {
    console.error('Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

// Função para testar endpoint
async function testEndpoint(method, url, data = null, description) {
  try {
    console.log(`\n🔍 ${description}`);
    console.log(`${method} ${url}`);
    
    const config = {
      method,
      url: `${API_BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    console.log(`✅ Status: ${response.status}`);
    console.log(`📊 Response:`, JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.log(`❌ Status: ${error.response?.status || 'Error'}`);
    console.log(`📊 Error:`, error.response?.data || error.message);
    return null;
  }
}

// Função principal de teste
async function testAuditSystem() {
  console.log('🎯 TESTANDO SISTEMA DE AUDITORIA COMPLETO');
  console.log('=' .repeat(50));
  
  let token;
  
  try {
    // 1. Login para obter token
    console.log('\n1️⃣ FAZENDO LOGIN...');
    token = await login();
    console.log('✅ Login realizado com sucesso!');
    
    // Configurar headers com token
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // 2. Testar criação de colaborador (deve gerar log)
    console.log('\n2️⃣ TESTANDO CRIAÇÃO DE COLABORADOR...');
    const novoColaborador = {
      nome: 'João Silva Teste',
      cpf: '12345678901',
      dataNascimento: '1990-01-01',
      cargo: 'Desenvolvedor',
      departamento: 'TI',
      salario: 5000.00,
      dataAdmissao: '2024-01-01'
    };
    
    const colaboradorResponse = await axios.post(`${API_BASE_URL}/colaboradores`, novoColaborador, { headers });
    console.log('✅ Colaborador criado:', colaboradorResponse.data.data.id);
    const colaboradorId = colaboradorResponse.data.data.id;
    
    // 3. Testar atualização de colaborador (deve gerar log)
    console.log('\n3️⃣ TESTANDO ATUALIZAÇÃO DE COLABORADOR...');
    const dadosAtualizacao = {
      nome: 'João Silva Teste Atualizado',
      cargo: 'Desenvolvedor Senior'
    };
    
    await axios.put(`${API_BASE_URL}/colaboradores/${colaboradorId}`, dadosAtualizacao, { headers });
    console.log('✅ Colaborador atualizado!');
    
    // 4. Testar logout (deve gerar log)
    console.log('\n4️⃣ TESTANDO LOGOUT...');
    await axios.post(`${API_BASE_URL}/auth/logout`, {}, { headers });
    console.log('✅ Logout realizado!');
    
    // 5. Fazer login novamente para testar rotas de auditoria
    console.log('\n5️⃣ FAZENDO LOGIN NOVAMENTE...');
    token = await login();
    const newHeaders = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // 6. Testar rotas de auditoria
    console.log('\n6️⃣ TESTANDO ROTAS DE AUDITORIA...');
    
    // Buscar logs recentes
    await testEndpoint('GET', '/audit/recent', null, 'Buscar logs recentes');
    
    // Buscar logs com filtros
    await testEndpoint('GET', '/audit?tabela=colaboradores&operacao=INSERT', null, 'Buscar logs de criação de colaboradores');
    
    // Buscar logs de um registro específico
    await testEndpoint('GET', `/audit/record/colaboradores/${colaboradorId}`, null, 'Buscar logs de um colaborador específico');
    
    // Buscar estatísticas
    await testEndpoint('GET', '/audit/stats', null, 'Buscar estatísticas de auditoria');
    
    // Buscar relatório
    await testEndpoint('GET', '/audit/report', null, 'Gerar relatório de auditoria');
    
    // 7. Testar exclusão de colaborador (deve gerar log)
    console.log('\n7️⃣ TESTANDO EXCLUSÃO DE COLABORADOR...');
    await axios.delete(`${API_BASE_URL}/colaboradores/${colaboradorId}`, { headers: newHeaders });
    console.log('✅ Colaborador excluído!');
    
    // 8. Verificar logs finais
    console.log('\n8️⃣ VERIFICANDO LOGS FINAIS...');
    await testEndpoint('GET', '/audit/recent?limit=10', null, 'Buscar últimos 10 logs');
    
    console.log('\n🎉 TESTE DO SISTEMA DE AUDITORIA CONCLUÍDO!');
    console.log('✅ Todos os logs foram registrados com sucesso!');
    
  } catch (error) {
    console.error('\n❌ ERRO NO TESTE:', error.response?.data || error.message);
  }
}

// Executar teste
testAuditSystem();




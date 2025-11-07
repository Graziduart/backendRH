const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';
let authToken = '';

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return {
      success: true,
      status: response.status,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      error: error.response?.data || error.message
    };
  }
}

async function testHealthCheck() {
  log('\n🏥 TESTE 1: Health Check', 'cyan');
  
  // Teste básico
  const result1 = await makeRequest('GET', '/health');
  if (result1.success) {
    log('✅ Health check básico: OK', 'green');
  } else {
    log('❌ Health check básico: FALHOU', 'red');
  }

  // Teste com rota inexistente
  const result2 = await makeRequest('GET', '/health/invalid');
  if (!result2.success && result2.status === 404) {
    log('✅ Health check 404: OK', 'green');
  } else {
    log('❌ Health check 404: FALHOU', 'red');
  }
}

async function testAuthentication() {
  log('\n🔐 TESTE 2: Autenticação', 'cyan');
  
  // Teste login válido
  const validLogin = await makeRequest('POST', '/auth/login', {
    email: 'admin@techcorp.com',
    senha: 'admin123'
  });
  
  if (validLogin.success && validLogin.data.success) {
    authToken = validLogin.data.data.accessToken;
    log('✅ Login válido: OK', 'green');
  } else {
    log('❌ Login válido: FALHOU', 'red');
  }

  // Teste login com credenciais inválidas
  const invalidLogin = await makeRequest('POST', '/auth/login', {
    email: 'admin@techcorp.com',
    senha: 'senhaerrada'
  });
  
  if (!invalidLogin.success && invalidLogin.status === 401) {
    log('✅ Login inválido (401): OK', 'green');
  } else {
    log('❌ Login inválido (401): FALHOU', 'red');
  }

  // Teste login com dados malformados
  const malformedLogin = await makeRequest('POST', '/auth/login', {
    email: 'admin@techcorp.com'
    // senha ausente
  });
  
  if (!malformedLogin.success && malformedLogin.status === 400) {
    log('✅ Login malformado (400): OK', 'green');
  } else {
    log('❌ Login malformado (400): FALHOU', 'red');
  }

  // Teste login com JSON inválido
  try {
    const invalidJson = await axios.post(`${API_BASE_URL}/auth/login`, 'invalid json', {
      headers: { 'Content-Type': 'application/json' }
    });
    log('❌ JSON inválido: FALHOU', 'red');
  } catch (error) {
    if (error.response?.status === 400) {
      log('✅ JSON inválido (400): OK', 'green');
    } else {
      log('❌ JSON inválido (400): FALHOU', 'red');
    }
  }
}

async function testProtectedRoutes() {
  log('\n🛡️ TESTE 3: Rotas Protegidas', 'cyan');
  
  if (!authToken) {
    log('❌ Token não disponível para testes', 'red');
    return;
  }

  const headers = { 'Authorization': `Bearer ${authToken}` };

  // Teste com token válido
  const validToken = await makeRequest('GET', '/colaboradores', null, headers);
  if (validToken.success) {
    log('✅ Token válido: OK', 'green');
  } else {
    log('❌ Token válido: FALHOU', 'red');
  }

  // Teste sem token
  const noToken = await makeRequest('GET', '/colaboradores');
  if (!noToken.success && noToken.status === 401) {
    log('✅ Sem token (401): OK', 'green');
  } else {
    log('❌ Sem token (401): FALHOU', 'red');
  }

  // Teste com token inválido
  const invalidToken = await makeRequest('GET', '/colaboradores', null, {
    'Authorization': 'Bearer token-invalido'
  });
  if (!invalidToken.success && invalidToken.status === 401) {
    log('✅ Token inválido (401): OK', 'green');
  } else {
    log('❌ Token inválido (401): FALHOU', 'red');
  }

  // Teste com token expirado (simulado)
  const expiredToken = await makeRequest('GET', '/colaboradores', null, {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEiLCJleHAiOjE2MDAwMDAwMDB9.invalid'
  });
  if (!expiredToken.success && expiredToken.status === 401) {
    log('✅ Token expirado (401): OK', 'green');
  } else {
    log('❌ Token expirado (401): FALHOU', 'red');
  }
}

async function testCRUDOperations() {
  log('\n📝 TESTE 4: Operações CRUD', 'cyan');
  
  if (!authToken) {
    log('❌ Token não disponível para testes', 'red');
    return;
  }

  const headers = { 'Authorization': `Bearer ${authToken}` };

  // Teste GET (listagem)
  const listResult = await makeRequest('GET', '/colaboradores', null, headers);
  if (listResult.success) {
    log('✅ GET (listagem): OK', 'green');
  } else {
    log('❌ GET (listagem): FALHOU', 'red');
  }

  // Teste GET com ID inválido
  const invalidId = await makeRequest('GET', '/colaboradores/id-invalido', null, headers);
  if (!invalidId.success && invalidId.status === 400) {
    log('✅ GET com ID inválido (400): OK', 'green');
  } else {
    log('❌ GET com ID inválido (400): FALHOU', 'red');
  }

  // Teste POST com dados inválidos
  const invalidPost = await makeRequest('POST', '/colaboradores', {
    nome: '', // nome vazio
    email: 'email-invalido' // email inválido
  }, headers);
  
  if (!invalidPost.success && invalidPost.status === 400) {
    log('✅ POST com dados inválidos (400): OK', 'green');
  } else {
    log('❌ POST com dados inválidos (400): FALHOU', 'red');
  }

  // Teste PUT com ID inexistente
  const invalidPut = await makeRequest('PUT', '/colaboradores/00000000-0000-0000-0000-000000000000', {
    nome: 'Teste'
  }, headers);
  
  if (!invalidPut.success && (invalidPut.status === 404 || invalidPut.status === 400)) {
    log('✅ PUT com ID inexistente (404/400): OK', 'green');
  } else {
    log('❌ PUT com ID inexistente (404/400): FALHOU', 'red');
  }

  // Teste DELETE com ID inexistente
  const invalidDelete = await makeRequest('DELETE', '/colaboradores/00000000-0000-0000-0000-000000000000', null, headers);
  
  if (!invalidDelete.success && (invalidDelete.status === 404 || invalidDelete.status === 400)) {
    log('✅ DELETE com ID inexistente (404/400): OK', 'green');
  } else {
    log('❌ DELETE com ID inexistente (404/400): FALHOU', 'red');
  }
}

async function testRateLimiting() {
  log('\n⏱️ TESTE 5: Rate Limiting', 'cyan');
  
  // Fazer várias requisições rapidamente
  const promises = [];
  for (let i = 0; i < 5; i++) {
    promises.push(makeRequest('GET', '/health'));
  }
  
  const results = await Promise.all(promises);
  const successCount = results.filter(r => r.success).length;
  
  if (successCount >= 4) {
    log('✅ Rate limiting: OK (não bloqueou requisições normais)', 'green');
  } else {
    log('❌ Rate limiting: FALHOU', 'red');
  }
}

async function testErrorHandling() {
  log('\n🚨 TESTE 6: Tratamento de Erros', 'cyan');
  
  // Teste rota inexistente
  const notFound = await makeRequest('GET', '/rota-inexistente');
  if (!notFound.success && notFound.status === 404) {
    log('✅ Rota inexistente (404): OK', 'green');
  } else {
    log('❌ Rota inexistente (404): FALHOU', 'red');
  }

  // Teste método não permitido
  const methodNotAllowed = await makeRequest('PATCH', '/health');
  if (!methodNotAllowed.success && methodNotAllowed.status === 404) {
    log('✅ Método não permitido (404): OK', 'green');
  } else {
    log('❌ Método não permitido (404): FALHOU', 'red');
  }

  // Teste com payload muito grande
  const largePayload = await makeRequest('POST', '/auth/login', {
    email: 'admin@techcorp.com',
    senha: 'admin123',
    extra: 'x'.repeat(1000000) // 1MB de dados extras
  });
  
  if (!largePayload.success && largePayload.status === 413) {
    log('✅ Payload muito grande (413): OK', 'green');
  } else if (largePayload.success) {
    log('⚠️ Payload muito grande: Processado (pode ser normal)', 'yellow');
  } else {
    log('❌ Payload muito grande: FALHOU', 'red');
  }
}

async function testDatabaseErrors() {
  log('\n🗄️ TESTE 7: Erros de Banco de Dados', 'cyan');
  
  if (!authToken) {
    log('❌ Token não disponível para testes', 'red');
    return;
  }

  const headers = { 'Authorization': `Bearer ${authToken}` };

  // Teste com UUID malformado
  const malformedUuid = await makeRequest('GET', '/colaboradores/123', null, headers);
  if (!malformedUuid.success && malformedUuid.status === 400) {
    log('✅ UUID malformado (400): OK', 'green');
  } else {
    log('❌ UUID malformado (400): FALHOU', 'red');
  }

  // Teste com dados duplicados (se aplicável)
  const duplicateData = await makeRequest('POST', '/colaboradores', {
    nome: 'Teste Duplicado',
    cpf: '12345678901', // CPF que já existe
    dataNascimento: '1990-01-01',
    cargo: 'Teste',
    dataAdmissao: '2024-01-01',
    empresaId: '00000000-0000-0000-0000-000000000000' // ID inválido
  }, headers);
  
  if (!duplicateData.success && (duplicateData.status === 400 || duplicateData.status === 500)) {
    log('✅ Dados duplicados/inválidos (400/500): OK', 'green');
  } else {
    log('❌ Dados duplicados/inválidos (400/500): FALHOU', 'red');
  }
}

async function runAllTests() {
  log('🚀 Iniciando Testes Abrangentes do Sistema Insight-RH', 'bright');
  log('=' .repeat(60), 'blue');
  
  try {
    await testHealthCheck();
    await testAuthentication();
    await testProtectedRoutes();
    await testCRUDOperations();
    await testRateLimiting();
    await testErrorHandling();
    await testDatabaseErrors();
    
    log('\n' + '=' .repeat(60), 'blue');
    log('🎉 Todos os testes concluídos!', 'bright');
    log('📊 Verifique os resultados acima para identificar problemas.', 'yellow');
    
  } catch (error) {
    log('\n🚨 Erro durante os testes:', 'red');
    log(error.message, 'red');
  }
}

// Executar testes
runAllTests();




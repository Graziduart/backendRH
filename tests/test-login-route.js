const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// Função para testar a rota de login
async function testLoginRoute() {
  console.log('🧪 TESTANDO ROTA DE TESTE DE LOGIN');
  console.log('=====================================\n');

  // Cenários de teste
  const testCases = [
    {
      name: 'Login Admin (Sucesso)',
      data: { scenario: 'admin' },
      expectedStatus: 200
    },
    {
      name: 'Login Gestor (Sucesso)',
      data: { scenario: 'gestor' },
      expectedStatus: 200
    },
    {
      name: 'Login Colaborador (Sucesso)',
      data: { scenario: 'colaborador' },
      expectedStatus: 200
    },
    {
      name: 'Email Inválido (Falha)',
      data: { scenario: 'invalid_email' },
      expectedStatus: 401
    },
    {
      name: 'Senha Inválida (Falha)',
      data: { scenario: 'invalid_password' },
      expectedStatus: 401
    },
    {
      name: 'Email Ausente (Falha)',
      data: { scenario: 'missing_email' },
      expectedStatus: 400
    },
    {
      name: 'Senha Ausente (Falha)',
      data: { scenario: 'missing_password' },
      expectedStatus: 400
    },
    {
      name: 'Dados Vazios (Falha)',
      data: { scenario: 'empty_data' },
      expectedStatus: 400
    },
    {
      name: 'Login Personalizado (Sucesso)',
      data: { 
        email: 'admin@techcorp.com', 
        senha: 'admin123' 
      },
      expectedStatus: 200
    },
    {
      name: 'Login Personalizado (Falha)',
      data: { 
        email: 'test@test.com', 
        senha: 'wrongpass' 
      },
      expectedStatus: 401
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    try {
      console.log(`🔍 ${testCase.name}...`);
      
      const response = await axios.post(`${API_BASE_URL}/auth/test-login`, testCase.data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const success = response.status === testCase.expectedStatus;
      
      if (success) {
        console.log(`✅ ${testCase.name}: OK (Status ${response.status})`);
        if (response.data.success) {
          console.log(`   📊 Perfil: ${response.data.data?.user?.perfil || 'N/A'}`);
          console.log(`   👤 Usuário: ${response.data.data?.user?.email || 'N/A'}`);
        } else {
          console.log(`   ❌ Erro: ${response.data.error}`);
        }
        passed++;
      } else {
        console.log(`❌ ${testCase.name}: FALHOU`);
        console.log(`   Esperado: ${testCase.expectedStatus}, Recebido: ${response.status}`);
        failed++;
      }

    } catch (error) {
      const status = error.response?.status || 500;
      const success = status === testCase.expectedStatus;
      
      if (success) {
        console.log(`✅ ${testCase.name}: OK (Status ${status})`);
        console.log(`   ❌ Erro esperado: ${error.response?.data?.error || error.message}`);
        passed++;
      } else {
        console.log(`❌ ${testCase.name}: FALHOU`);
        console.log(`   Esperado: ${testCase.expectedStatus}, Recebido: ${status}`);
        console.log(`   Erro: ${error.response?.data?.error || error.message}`);
        failed++;
      }
    }

    console.log(''); // Linha em branco
  }

  console.log('=====================================');
  console.log(`📊 RESULTADO FINAL:`);
  console.log(`✅ Testes aprovados: ${passed}`);
  console.log(`❌ Testes falharam: ${failed}`);
  console.log(`📈 Taxa de sucesso: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed === 0) {
    console.log('🎉 TODOS OS TESTES PASSARAM!');
  } else {
    console.log('⚠️  Alguns testes falharam. Verifique os logs acima.');
  }
}

// Função para mostrar exemplos de uso
function showUsageExamples() {
  console.log('\n📖 EXEMPLOS DE USO DA ROTA DE TESTE:');
  console.log('=====================================\n');

  console.log('1. Testar cenário pré-definido:');
  console.log('   POST /api/auth/test-login');
  console.log('   { "scenario": "admin" }');
  console.log('');

  console.log('2. Testar login personalizado:');
  console.log('   POST /api/auth/test-login');
  console.log('   { "email": "admin@techcorp.com", "senha": "admin123" }');
  console.log('');

  console.log('3. Cenários disponíveis:');
  console.log('   - admin: Login como administrador');
  console.log('   - gestor: Login como gestor');
  console.log('   - colaborador: Login como colaborador');
  console.log('   - invalid_email: Email inválido');
  console.log('   - invalid_password: Senha inválida');
  console.log('   - missing_email: Email ausente');
  console.log('   - missing_password: Senha ausente');
  console.log('   - empty_data: Dados vazios');
  console.log('');

  console.log('4. Testar com curl:');
  console.log('   curl -X POST http://localhost:3000/api/auth/test-login \\');
  console.log('     -H "Content-Type: application/json" \\');
  console.log('     -d \'{"scenario": "admin"}\'');
  console.log('');
}

// Executar testes
async function main() {
  try {
    showUsageExamples();
    await testLoginRoute();
  } catch (error) {
    console.error('❌ Erro ao executar testes:', error.message);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = { testLoginRoute, showUsageExamples };




const axios = require('axios');

// Configurar axios com timeout maior
axios.defaults.timeout = 10000;

async function testLoginFinal() {
  console.log('🧪 TESTE FINAL DA ROTA DE LOGIN');
  console.log('================================\n');

  const scenarios = [
    { name: 'Admin', data: { scenario: 'admin' }, expectSuccess: true },
    { name: 'Gestor', data: { scenario: 'gestor' }, expectSuccess: true },
    { name: 'Colaborador', data: { scenario: 'colaborador' }, expectSuccess: true },
    { name: 'Email Inválido', data: { scenario: 'invalid_email' }, expectSuccess: false },
    { name: 'Senha Inválida', data: { scenario: 'invalid_password' }, expectSuccess: false },
    { name: 'Email Ausente', data: { scenario: 'missing_email' }, expectSuccess: false },
    { name: 'Senha Ausente', data: { scenario: 'missing_password' }, expectSuccess: false },
    { name: 'Dados Vazios', data: { scenario: 'empty_data' }, expectSuccess: false }
  ];

  let passed = 0;
  let failed = 0;

  for (const scenario of scenarios) {
    try {
      console.log(`🔍 Testando: ${scenario.name}`);
      
      const response = await axios.post('http://localhost:3000/api/auth/test-login', scenario.data, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      const success = response.data.success === scenario.expectSuccess;
      const status = response.status;
      
      if (success) {
        console.log(`✅ ${scenario.name}: OK (Status ${status})`);
        if (response.data.data) {
          console.log(`   👤 Usuário: ${response.data.data.usuario?.email}`);
          console.log(`   🎭 Perfil: ${response.data.data.usuario?.perfil}`);
        } else {
          console.log(`   ❌ Erro: ${response.data.error}`);
        }
        passed++;
      } else {
        console.log(`❌ ${scenario.name}: FALHOU`);
        console.log(`   Esperado sucesso: ${scenario.expectSuccess}, Recebido: ${response.data.success}`);
        failed++;
      }
      
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data;
      
      if (scenario.expectSuccess) {
        console.log(`❌ ${scenario.name}: FALHOU (Status ${status})`);
        console.log(`   Erro: ${data?.error || error.message}`);
        failed++;
      } else {
        console.log(`✅ ${scenario.name}: OK (Status ${status})`);
        console.log(`   Erro esperado: ${data?.error || error.message}`);
        passed++;
      }
    }
    
    console.log(''); // Linha em branco
  }

  console.log('================================');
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

// Executar testes
testLoginFinal().catch(console.error);




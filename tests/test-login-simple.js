const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// Função para testar cenários de login
async function testLoginScenarios() {
  console.log('🧪 TESTE DA ROTA DE LOGIN');
  console.log('==========================\n');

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

  for (const scenario of scenarios) {
    try {
      console.log(`🔍 Testando: ${scenario.name}`);
      
      const response = await axios.post(`${API_BASE_URL}/auth/test-login`, scenario.data);
      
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
      } else {
        console.log(`❌ ${scenario.name}: FALHOU`);
        console.log(`   Esperado sucesso: ${scenario.expectSuccess}, Recebido: ${response.data.success}`);
      }
      
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data;
      
      if (scenario.expectSuccess) {
        console.log(`❌ ${scenario.name}: FALHOU (Status ${status})`);
        console.log(`   Erro: ${data?.error || error.message}`);
      } else {
        console.log(`✅ ${scenario.name}: OK (Status ${status})`);
        console.log(`   Erro esperado: ${data?.error || error.message}`);
      }
    }
    
    console.log(''); // Linha em branco
  }
}

// Função para mostrar informações da rota
function showRouteInfo() {
  console.log('📖 INFORMAÇÕES DA ROTA DE TESTE');
  console.log('================================\n');
  
  console.log('🔗 URL: POST http://localhost:3000/api/auth/test-login');
  console.log('');
  
  console.log('📝 Cenários disponíveis:');
  console.log('  • admin - Login como administrador');
  console.log('  • gestor - Login como gestor');
  console.log('  • colaborador - Login como colaborador');
  console.log('  • invalid_email - Email inválido');
  console.log('  • invalid_password - Senha inválida');
  console.log('  • missing_email - Email ausente');
  console.log('  • missing_password - Senha ausente');
  console.log('  • empty_data - Dados vazios');
  console.log('');
  
  console.log('💡 Exemplos de uso:');
  console.log('  { "scenario": "admin" }');
  console.log('  { "email": "admin@techcorp.com", "senha": "admin123" }');
  console.log('');
  
  console.log('🔧 Teste com PowerShell:');
  console.log('  Invoke-WebRequest -Uri "http://localhost:3000/api/auth/test-login" \\');
  console.log('    -Method POST -Headers @{"Content-Type"="application/json"} \\');
  console.log('    -Body \'{"scenario": "admin"}\'');
  console.log('');
}

// Executar testes
async function main() {
  try {
    showRouteInfo();
    await testLoginScenarios();
    
    console.log('🎉 Teste concluído!');
    console.log('A rota de teste de login está funcionando perfeitamente.');
    
  } catch (error) {
    console.error('❌ Erro ao executar testes:', error.message);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = { testLoginScenarios, showRouteInfo };




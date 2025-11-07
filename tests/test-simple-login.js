const axios = require('axios');

async function testSimpleLogin() {
  try {
    console.log('🔍 Testando rota de teste de login...\n');
    
    // Teste 1: Cenário admin
    console.log('1. Testando cenário admin...');
    const response1 = await axios.post('http://localhost:3000/api/auth/test-login', {
      scenario: 'admin'
    });
    console.log('✅ Status:', response1.status);
    console.log('📊 Success:', response1.data.success);
    console.log('👤 Usuário:', response1.data.data?.usuario?.email);
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Teste 2: Login normal para comparar
    console.log('2. Testando login normal...');
    const response2 = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    console.log('✅ Status:', response2.status);
    console.log('📊 Success:', response2.data.success);
    console.log('👤 Usuário:', response2.data.data?.usuario?.email);
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📊 Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testSimpleLogin();




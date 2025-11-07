const axios = require('axios');

async function debugSpecific() {
  try {
    console.log('🔍 Debug específico...\n');
    
    // Teste 1: Login normal (que funciona)
    console.log('1. Login normal:');
    try {
      const response1 = await axios.post('http://localhost:3000/api/auth/login', {
        email: 'admin@techcorp.com',
        senha: 'admin123'
      });
      console.log('✅ Status:', response1.status);
      console.log('✅ Success:', response1.data.success);
    } catch (error) {
      console.log('❌ Erro:', error.response?.status, error.message);
    }
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Teste 2: Rota de teste com dados diretos
    console.log('2. Rota de teste com dados diretos:');
    try {
      const response2 = await axios.post('http://localhost:3000/api/auth/test-login', {
        email: 'admin@techcorp.com',
        senha: 'admin123'
      });
      console.log('✅ Status:', response2.status);
      console.log('✅ Success:', response2.data.success);
    } catch (error) {
      console.log('❌ Erro:', error.response?.status, error.message);
      if (error.response?.data) {
        console.log('📊 Data:', JSON.stringify(error.response.data, null, 2));
      }
    }
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Teste 3: Rota de teste com cenário
    console.log('3. Rota de teste com cenário:');
    try {
      const response3 = await axios.post('http://localhost:3000/api/auth/test-login', {
        scenario: 'admin'
      });
      console.log('✅ Status:', response3.status);
      console.log('✅ Success:', response3.data.success);
    } catch (error) {
      console.log('❌ Erro:', error.response?.status, error.message);
      if (error.response?.data) {
        console.log('📊 Data:', JSON.stringify(error.response.data, null, 2));
      }
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error.message);
  }
}

debugSpecific();




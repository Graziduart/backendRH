const axios = require('axios');

async function debugLogin() {
  try {
    const response = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    console.log('🔍 ESTRUTURA DA RESPOSTA:');
    console.log(JSON.stringify(response.data, null, 2));
    
    if (response.data.data && response.data.data.token) {
      console.log('\n✅ Token encontrado!');
      console.log('🔑 Token:', response.data.data.token.substring(0, 20) + '...');
    } else {
      console.log('\n❌ Token não encontrado!');
      console.log('📊 Estrutura disponível:', Object.keys(response.data));
    }
    
  } catch (error) {
    console.error('❌ ERRO:', error.response?.data || error.message);
  }
}

debugLogin();
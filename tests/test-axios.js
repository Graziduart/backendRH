const axios = require('axios');

async function testAxios() {
  try {
    console.log('🔍 Testando axios...');
    
    const response = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    console.log('✅ Resposta recebida!');
    console.log('📊 Status:', response.status);
    console.log('📊 Success:', response.data.success);
    
    if (response.data.success) {
      console.log('✅ Login bem-sucedido!');
      console.log('🔑 Token:', response.data.data.accessToken ? 'Presente' : 'Ausente');
    }
    
  } catch (error) {
    console.error('❌ ERRO:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📊 Data:', error.response.data);
    }
  }
}

testAxios();




const axios = require('axios');

async function testSimple() {
  try {
    console.log('🧪 Teste Simples do Sistema');
    
    // Teste 1: Health Check
    console.log('\n1️⃣ Testando Health Check...');
    const health = await axios.get('http://localhost:3000/health');
    console.log('✅ Health Check:', health.data);
    
    // Teste 2: Login
    console.log('\n2️⃣ Testando Login...');
    const login = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    console.log('✅ Login:', login.data.success ? 'Sucesso' : 'Falhou');
    
    if (login.data.success) {
      const token = login.data.data.accessToken;
      
      // Teste 3: Colaboradores
      console.log('\n3️⃣ Testando Colaboradores...');
      const colaboradores = await axios.get('http://localhost:3000/api/colaboradores', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('✅ Colaboradores:', colaboradores.data.success ? 'Sucesso' : 'Falhou');
      
      // Teste 4: UUID inválido
      console.log('\n4️⃣ Testando UUID inválido...');
      try {
        await axios.get('http://localhost:3000/api/colaboradores/123', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('❌ UUID inválido: Deveria ter falhado');
      } catch (error) {
        if (error.response?.status === 400) {
          console.log('✅ UUID inválido (400): Sucesso');
        } else {
          console.log('❌ UUID inválido: Status incorreto', error.response?.status);
        }
      }
      
      // Teste 5: Rota inexistente
      console.log('\n5️⃣ Testando rota inexistente...');
      try {
        await axios.get('http://localhost:3000/api/rota-inexistente', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('❌ Rota inexistente: Deveria ter falhado');
      } catch (error) {
        if (error.response?.status === 404) {
          console.log('✅ Rota inexistente (404): Sucesso');
        } else {
          console.log('❌ Rota inexistente: Status incorreto', error.response?.status);
        }
      }
    }
    
    console.log('\n🎉 Teste concluído!');
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testSimple();




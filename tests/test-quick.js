const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testQuick() {
  try {
    console.log('🧪 Teste rápido do sistema...\n');
    
    // 1. Teste de health
    console.log('1️⃣ Testando health check...');
    const health = await axios.get('http://localhost:3000/health');
    console.log('✅ Health check OK:', health.data);
    
    // 2. Teste de login
    console.log('\n2️⃣ Testando login...');
    const login = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    console.log('✅ Login OK');
    const token = login.data.data.accessToken;
    
    // 3. Teste colaboradores
    console.log('\n3️⃣ Testando colaboradores...');
    const colaboradores = await axios.get(`${API_BASE_URL}/colaboradores`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Colaboradores OK:', colaboradores.data.data.length, 'registros');
    
    // 4. Teste processos seletivos
    console.log('\n4️⃣ Testando processos seletivos...');
    const processos = await axios.get(`${API_BASE_URL}/processos-seletivos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Processos seletivos OK:', processos.data.data.length, 'registros');
    
    console.log('\n🎉 Todos os testes passaram!');
    
  } catch (error) {
    console.log('❌ Erro:', error.response?.data || error.message);
  }
}

testQuick();

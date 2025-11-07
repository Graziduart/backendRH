const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testFinalSystem() {
  console.log('🧪 Testando sistema final após correções...\n');
  
  let token = null;
  
  try {
    // 1. Testar login
    console.log('1️⃣ Testando login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    if (loginResponse.data.success) {
      console.log('✅ Login realizado com sucesso');
      token = loginResponse.data.data.accessToken;
    } else {
      console.log('❌ Erro no login');
      return;
    }
    
    // 2. Testar colaboradores
    console.log('\n2️⃣ Testando colaboradores...');
    try {
      const colaboradoresResponse = await axios.get(`${API_BASE_URL}/colaboradores`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Colaboradores:', colaboradoresResponse.data.data.length, 'encontrados');
      console.log('   Paginação:', colaboradoresResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em colaboradores:', error.response?.data?.error || error.message);
    }
    
    // 3. Testar processos seletivos
    console.log('\n3️⃣ Testando processos seletivos...');
    try {
      const processosResponse = await axios.get(`${API_BASE_URL}/processos-seletivos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Processos seletivos:', processosResponse.data.data.length, 'encontrados');
      console.log('   Paginação:', processosResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em processos seletivos:', error.response?.data?.error || error.message);
    }
    
    // 4. Testar candidatos
    console.log('\n4️⃣ Testando candidatos...');
    try {
      const candidatosResponse = await axios.get(`${API_BASE_URL}/candidatos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Candidatos:', candidatosResponse.data.data.length, 'encontrados');
      console.log('   Paginação:', candidatosResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em candidatos:', error.response?.data?.error || error.message);
    }
    
    // 5. Testar avaliações
    console.log('\n5️⃣ Testando avaliações...');
    try {
      const avaliacoesResponse = await axios.get(`${API_BASE_URL}/avaliacoes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Avaliações:', avaliacoesResponse.data.data.length, 'encontradas');
      console.log('   Paginação:', avaliacoesResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em avaliações:', error.response?.data?.error || error.message);
    }
    
    // 6. Testar analytics
    console.log('\n6️⃣ Testando analytics...');
    try {
      const analyticsResponse = await axios.get(`${API_BASE_URL}/analytics/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Dashboard analytics:', Object.keys(analyticsResponse.data.data).length, 'métricas');
    } catch (error) {
      console.log('❌ Erro em analytics:', error.response?.data?.error || error.message);
    }
    
    // 7. Testar usuários
    console.log('\n7️⃣ Testando usuários...');
    try {
      const usuariosResponse = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Usuários:', usuariosResponse.data.data.length, 'encontrados');
      console.log('   Paginação:', usuariosResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em usuários:', error.response?.data?.error || error.message);
    }
    
    // 8. Testar empresas
    console.log('\n8️⃣ Testando empresas...');
    try {
      const empresasResponse = await axios.get(`${API_BASE_URL}/empresas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Empresas:', empresasResponse.data.data.length, 'encontradas');
      console.log('   Paginação:', empresasResponse.data.pagination);
    } catch (error) {
      console.log('❌ Erro em empresas:', error.response?.data?.error || error.message);
    }
    
    console.log('\n🎉 Teste final concluído!');
    
  } catch (error) {
    console.log('\n❌ Erro geral:', error.message);
  }
}

testFinalSystem();







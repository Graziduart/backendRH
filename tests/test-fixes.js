const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  try {
    console.log('🧪 Testando correções do sistema...\n');

    // 1. Testar login
    console.log('1. Testando login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    if (loginResponse.data.success) {
      console.log('✅ Login realizado com sucesso');
      const token = loginResponse.data.data.accessToken;
      
      // 2. Testar colaboradores
      console.log('\n2. Testando colaboradores...');
      try {
        const colaboradoresResponse = await axios.get(`${API_BASE_URL}/colaboradores`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Colaboradores carregados com sucesso');
        console.log(`   Total: ${colaboradoresResponse.data.data.length} colaboradores`);
      } catch (error) {
        console.log('❌ Erro em colaboradores:', error.response?.data?.error || error.message);
      }

      // 3. Testar usuários
      console.log('\n3. Testando usuários...');
      try {
        const usuariosResponse = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Usuários carregados com sucesso');
        console.log(`   Total: ${usuariosResponse.data.data.length} usuários`);
      } catch (error) {
        console.log('❌ Erro em usuários:', error.response?.data?.error || error.message);
      }

      // 4. Testar processos seletivos
      console.log('\n4. Testando processos seletivos...');
      try {
        const processosResponse = await axios.get(`${API_BASE_URL}/processos-seletivos`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Processos seletivos carregados com sucesso');
        console.log(`   Total: ${processosResponse.data.data.length} processos`);
      } catch (error) {
        console.log('❌ Erro em processos seletivos:', error.response?.data?.error || error.message);
      }

      // 5. Testar analytics
      console.log('\n5. Testando analytics...');
      try {
        const analyticsResponse = await axios.get(`${API_BASE_URL}/analytics/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Analytics carregados com sucesso');
        console.log(`   Colaboradores: ${analyticsResponse.data.data.colaboradores.total}`);
      } catch (error) {
        console.log('❌ Erro em analytics:', error.response?.data?.error || error.message);
      }

      // 6. Testar candidatos
      console.log('\n6. Testando candidatos...');
      try {
        const candidatosResponse = await axios.get(`${API_BASE_URL}/candidatos`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Candidatos carregados com sucesso');
        console.log(`   Total: ${candidatosResponse.data.data.length} candidatos`);
      } catch (error) {
        console.log('❌ Erro em candidatos:', error.response?.data?.error || error.message);
      }

      // 7. Testar avaliações
      console.log('\n7. Testando avaliações...');
      try {
        const avaliacoesResponse = await axios.get(`${API_BASE_URL}/avaliacoes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Avaliações carregadas com sucesso');
        console.log(`   Total: ${avaliacoesResponse.data.data.length} avaliações`);
      } catch (error) {
        console.log('❌ Erro em avaliações:', error.response?.data?.error || error.message);
      }

      // 8. Testar relatórios
      console.log('\n8. Testando relatórios...');
      try {
        const relatoriosResponse = await axios.get(`${API_BASE_URL}/reports/colaboradores`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Relatórios carregados com sucesso');
      } catch (error) {
        console.log('❌ Erro em relatórios:', error.response?.data?.error || error.message);
      }

      // 9. Testar import
      console.log('\n9. Testando import...');
      try {
        const importResponse = await axios.get(`${API_BASE_URL}/import/templates`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Import carregado com sucesso');
      } catch (error) {
        console.log('❌ Erro em import:', error.response?.data?.error || error.message);
      }

      // 10. Testar health check
      console.log('\n10. Testando health check...');
      try {
        const healthResponse = await axios.get(`${API_BASE_URL}/health`);
        console.log('✅ Health check funcionando');
      } catch (error) {
        console.log('❌ Erro em health check:', error.response?.data?.error || error.message);
      }

    } else {
      console.log('❌ Falha no login');
    }

  } catch (error) {
    console.log('❌ Erro geral:', error.message);
  }
}

testAPI();







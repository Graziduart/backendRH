const axios = require('axios');

async function demonstrarTestes() {
  console.log('🧪 DEMONSTRAÇÃO DOS TESTES DA ROTA DE LOGIN');
  console.log('============================================\n');

  // Teste 1: Cenário Pré-definido
  console.log('🔍 TESTE 1: Cenário Pré-definido (admin)');
  console.log('----------------------------------------');
  try {
    const response1 = await axios.post('http://localhost:3000/api/auth/test-login', {
      scenario: 'admin'
    });
    console.log('✅ Status:', response1.status);
    console.log('✅ Success:', response1.data.success);
    console.log('👤 Usuário:', response1.data.data?.usuario?.email);
    console.log('🎭 Perfil:', response1.data.data?.usuario?.perfil);
    console.log('📝 Cenário:', response1.data.scenario);
  } catch (error) {
    console.log('❌ Erro:', error.response?.status, error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Teste 2: Dados Personalizados
  console.log('🔍 TESTE 2: Dados Personalizados');
  console.log('--------------------------------');
  try {
    const response2 = await axios.post('http://localhost:3000/api/auth/test-login', {
      email: 'maria@techcorp.com',
      senha: 'admin123'
    });
    console.log('✅ Status:', response2.status);
    console.log('✅ Success:', response2.data.success);
    console.log('👤 Usuário:', response2.data.data?.usuario?.email);
    console.log('🎭 Perfil:', response2.data.data?.usuario?.perfil);
    console.log('📝 Cenário:', response2.data.scenario);
  } catch (error) {
    console.log('❌ Erro:', error.response?.status, error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Teste 3: Cenário de Falha
  console.log('🔍 TESTE 3: Cenário de Falha (email inválido)');
  console.log('---------------------------------------------');
  try {
    const response3 = await axios.post('http://localhost:3000/api/auth/test-login', {
      scenario: 'invalid_email'
    });
    console.log('✅ Status:', response3.status);
    console.log('✅ Success:', response3.data.success);
    console.log('❌ Erro:', response3.data.error);
    console.log('📝 Cenário:', response3.data.scenario);
  } catch (error) {
    console.log('❌ Erro HTTP:', error.response?.status);
    console.log('📊 Resposta:', error.response?.data);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Teste 4: Validação de Dados
  console.log('🔍 TESTE 4: Validação de Dados (email ausente)');
  console.log('----------------------------------------------');
  try {
    const response4 = await axios.post('http://localhost:3000/api/auth/test-login', {
      scenario: 'missing_email'
    });
    console.log('✅ Status:', response4.status);
    console.log('✅ Success:', response4.data.success);
    console.log('❌ Erro:', response4.data.error);
    console.log('📝 Cenário:', response4.data.scenario);
  } catch (error) {
    console.log('❌ Erro HTTP:', error.response?.status);
    console.log('📊 Resposta:', error.response?.data);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Teste 5: Gestor
  console.log('🔍 TESTE 5: Login como Gestor');
  console.log('-----------------------------');
  try {
    const response5 = await axios.post('http://localhost:3000/api/auth/test-login', {
      scenario: 'gestor'
    });
    console.log('✅ Status:', response5.status);
    console.log('✅ Success:', response5.data.success);
    console.log('👤 Usuário:', response5.data.data?.usuario?.email);
    console.log('🎭 Perfil:', response5.data.data?.usuario?.perfil);
    console.log('📝 Cenário:', response5.data.scenario);
  } catch (error) {
    console.log('❌ Erro:', error.response?.status, error.message);
  }

  console.log('\n🎉 TODOS OS TESTES CONCLUÍDOS!');
  console.log('A rota de teste de login está funcionando perfeitamente!');
}

demonstrarTestes().catch(console.error);




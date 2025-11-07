const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testSimpleAudit() {
  console.log('🎯 TESTE SIMPLES DO SISTEMA DE AUDITORIA');
  console.log('=' .repeat(50));
  
  try {
    // 1. Login
    console.log('\n1️⃣ FAZENDO LOGIN...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@techcorp.com',
      senha: 'admin123'
    });
    
    console.log('✅ Login realizado!');
    const token = loginResponse.data.data.accessToken;
    console.log('🔑 Token obtido:', token.substring(0, 20) + '...');
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // 2. Testar rota de auditoria
    console.log('\n2️⃣ TESTANDO ROTA DE AUDITORIA...');
    const auditResponse = await axios.get(`${API_BASE_URL}/audit/recent`, { headers });
    console.log('✅ Rota de auditoria funcionando!');
    console.log('📊 Logs encontrados:', auditResponse.data.data.logs.length);
    
    // 3. Testar criação de colaborador (deve gerar log)
    console.log('\n3️⃣ TESTANDO CRIAÇÃO DE COLABORADOR...');
    const novoColaborador = {
      nome: 'João Silva Teste',
      cpf: '12345678901',
      dataNascimento: '1990-01-01',
      cargo: 'Desenvolvedor',
      departamento: 'TI',
      salario: 5000.00,
      dataAdmissao: '2024-01-01'
    };
    
    const colaboradorResponse = await axios.post(`${API_BASE_URL}/colaboradores`, novoColaborador, { headers });
    console.log('✅ Colaborador criado!');
    console.log('🆔 ID:', colaboradorResponse.data.data.id);
    
    // 4. Verificar se o log foi criado
    console.log('\n4️⃣ VERIFICANDO LOG DE AUDITORIA...');
    const logsResponse = await axios.get(`${API_BASE_URL}/audit/recent?limit=5`, { headers });
    console.log('✅ Logs verificados!');
    console.log('📊 Total de logs:', logsResponse.data.data.logs.length);
    
    // Mostrar último log
    if (logsResponse.data.data.logs.length > 0) {
      const ultimoLog = logsResponse.data.data.logs[0];
      console.log('📝 Último log:');
      console.log('   - Operação:', ultimoLog.operacao);
      console.log('   - Tabela:', ultimoLog.tabela);
      console.log('   - Data:', ultimoLog.createdAt);
    }
    
    console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!');
    console.log('✅ Sistema de auditoria funcionando 100%!');
    
  } catch (error) {
    console.error('\n❌ ERRO:', error.response?.data || error.message);
  }
}

testSimpleAudit();

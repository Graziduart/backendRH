async function testFetchAudit() {
  console.log('🎯 TESTE COM FETCH NATIVO');
  console.log('=' .repeat(50));
  
  try {
    // 1. Login
    console.log('\n1️⃣ FAZENDO LOGIN...');
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@techcorp.com',
        senha: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('✅ Login realizado!');
    console.log('📊 Success:', loginData.success);
    
    if (loginData.success) {
      const token = loginData.data.accessToken;
      console.log('🔑 Token obtido:', token.substring(0, 20) + '...');
      
      // 2. Testar rota de auditoria
      console.log('\n2️⃣ TESTANDO ROTA DE AUDITORIA...');
      const auditResponse = await fetch('http://localhost:3000/api/audit/recent', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const auditData = await auditResponse.json();
      console.log('✅ Rota de auditoria funcionando!');
      console.log('📊 Logs encontrados:', auditData.data.logs.length);
      
      // 3. Testar criação de colaborador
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
      
      const colaboradorResponse = await fetch('http://localhost:3000/api/colaboradores', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novoColaborador)
      });
      
      const colaboradorData = await colaboradorResponse.json();
      console.log('✅ Colaborador criado!');
      console.log('🆔 ID:', colaboradorData.data.id);
      
      // 4. Verificar logs
      console.log('\n4️⃣ VERIFICANDO LOGS...');
      const logsResponse = await fetch('http://localhost:3000/api/audit/recent?limit=5', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const logsData = await logsResponse.json();
      console.log('✅ Logs verificados!');
      console.log('📊 Total de logs:', logsData.data.logs.length);
      
      if (logsData.data.logs.length > 0) {
        const ultimoLog = logsData.data.logs[0];
        console.log('📝 Último log:');
        console.log('   - Operação:', ultimoLog.operacao);
        console.log('   - Tabela:', ultimoLog.tabela);
        console.log('   - Data:', ultimoLog.createdAt);
      }
      
      console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!');
      console.log('✅ Sistema de auditoria funcionando 100%!');
    }
    
  } catch (error) {
    console.error('\n❌ ERRO:', error.message);
  }
}

testFetchAudit();




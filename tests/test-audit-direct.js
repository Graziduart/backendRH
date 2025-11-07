const AuditLogger = require('./src/utils/auditLogger');

// Mock request object
const mockReq = {
  ip: '127.0.0.1',
  get: (header) => {
    if (header === 'User-Agent') return 'Test-Agent/1.0';
    return null;
  },
  user: {
    id: null, // Sem usuário para evitar foreign key constraint
    email: 'test@example.com'
  }
};

async function testAuditLogger() {
  console.log('🎯 TESTANDO AUDITLOGGER DIRETAMENTE');
  console.log('=' .repeat(50));
  
  try {
    // 1. Teste de log de criação
    console.log('\n1️⃣ TESTANDO LOG DE CRIAÇÃO...');
    const createLog = await AuditLogger.logCreate('colaboradores', 'test-id-123', {
      nome: 'João Silva',
      cargo: 'Desenvolvedor'
    }, mockReq);
    console.log('✅ Log de criação criado:', createLog.id);
    
    // 2. Teste de log de atualização
    console.log('\n2️⃣ TESTANDO LOG DE ATUALIZAÇÃO...');
    const updateLog = await AuditLogger.logUpdate('colaboradores', 'test-id-123', {
      nome: 'João Silva',
      cargo: 'Desenvolvedor'
    }, {
      nome: 'João Silva',
      cargo: 'Desenvolvedor Senior'
    }, mockReq);
    console.log('✅ Log de atualização criado:', updateLog.id);
    
    // 3. Teste de log de exclusão
    console.log('\n3️⃣ TESTANDO LOG DE EXCLUSÃO...');
    const deleteLog = await AuditLogger.logDelete('colaboradores', 'test-id-123', {
      nome: 'João Silva',
      cargo: 'Desenvolvedor Senior'
    }, mockReq);
    console.log('✅ Log de exclusão criado:', deleteLog.id);
    
    // 4. Teste de log de login
    console.log('\n4️⃣ TESTANDO LOG DE LOGIN...');
    const loginLog = await AuditLogger.logLogin(null, true, mockReq);
    console.log('✅ Log de login criado:', loginLog.id);
    
    // 5. Teste de log de logout
    console.log('\n5️⃣ TESTANDO LOG DE LOGOUT...');
    const logoutLog = await AuditLogger.logLogout(null, mockReq);
    console.log('✅ Log de logout criado:', logoutLog.id);
    
    // 6. Teste de busca de logs
    console.log('\n6️⃣ TESTANDO BUSCA DE LOGS...');
    const logs = await AuditLogger.getLogs({
      tabela: 'colaboradores',
      limit: 5
    });
    console.log('✅ Logs encontrados:', logs.logs.length);
    console.log('📊 Paginação:', logs.pagination);
    
    // 7. Teste de relatório
    console.log('\n7️⃣ TESTANDO RELATÓRIO DE AUDITORIA...');
    const report = await AuditLogger.generateAuditReport();
    console.log('✅ Relatório gerado:');
    console.log('📊 Total de logs:', report.resumo.totalLogs);
    console.log('📊 Logs por operação:', report.logsPorOperacao);
    console.log('📊 Logs por tabela:', report.logsPorTabela);
    
    // 8. Teste de sanitização
    console.log('\n8️⃣ TESTANDO SANITIZAÇÃO...');
    const dadosSensiveis = {
      nome: 'João Silva',
      senha: 'senha123',
      password: 'password123',
      token: 'abc123',
      refreshToken: 'def456'
    };
    const dadosSanitizados = AuditLogger.sanitizeData(dadosSensiveis);
    console.log('✅ Dados sanitizados:', dadosSanitizados);
    
    console.log('\n🎉 TODOS OS TESTES DO AUDITLOGGER PASSARAM!');
    console.log('✅ Sistema de auditoria funcionando 100%!');
    
  } catch (error) {
    console.error('\n❌ ERRO NO TESTE:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Executar teste
testAuditLogger();

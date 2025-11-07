require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function diagnoseSystem() {
  console.log('🔍 DIAGNÓSTICO DO SISTEMA\n');
  console.log('=' .repeat(50));
  
  // 1. Verificar variáveis de ambiente
  console.log('\n📋 1. VARIÁVEIS DE AMBIENTE:');
  console.log('-'.repeat(50));
  
  const envVars = {
    'NODE_ENV': process.env.NODE_ENV,
    'PORT': process.env.PORT,
    'DATABASE_URL': process.env.DATABASE_URL ? '***CONFIGURADO***' : '❌ NÃO CONFIGURADO',
    'JWT_SECRET': process.env.JWT_SECRET ? '***CONFIGURADO***' : '❌ NÃO CONFIGURADO',
    'JWT_REFRESH_SECRET': process.env.JWT_REFRESH_SECRET ? '***CONFIGURADO***' : '❌ NÃO CONFIGURADO',
    'CORS_ORIGIN': process.env.CORS_ORIGIN || 'Usando padrão',
  };
  
  Object.entries(envVars).forEach(([key, value]) => {
    const status = value.includes('❌') ? '❌' : '✅';
    console.log(`${status} ${key}: ${value}`);
  });
  
  // 2. Verificar conexão com banco de dados
  console.log('\n🗄️  2. CONEXÃO COM BANCO DE DADOS:');
  console.log('-'.repeat(50));
  
  if (!process.env.DATABASE_URL) {
    console.log('❌ DATABASE_URL não configurado!');
    console.log('   Crie um arquivo .env na pasta backend/ com:');
    console.log('   DATABASE_URL="postgresql://usuario:senha@localhost:5432/nome_banco"');
    return;
  }
  
  const prisma = new PrismaClient();
  
  try {
    await prisma.$connect();
    console.log('✅ Conexão com banco de dados: OK');
    
    // Verificar se as tabelas existem
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    
    console.log(`✅ Tabelas encontradas: ${tables.length}`);
    
    // Verificar usuários
    const userCount = await prisma.usuario.count();
    console.log(`✅ Usuários no banco: ${userCount}`);
    
    if (userCount === 0) {
      console.log('⚠️  Nenhum usuário encontrado! Execute: npm run db:seed');
    } else {
      // Listar usuários
      const usuarios = await prisma.usuario.findMany({
        select: {
          email: true,
          perfil: true,
          ativo: true,
        },
        take: 5,
      });
      
      console.log('\n📋 Usuários cadastrados:');
      usuarios.forEach(usuario => {
        console.log(`   - ${usuario.email} (${usuario.perfil}) - ${usuario.ativo ? 'Ativo' : 'Inativo'}`);
      });
    }
    
    // Verificar colaboradores
    const colaboradorCount = await prisma.colaborador.count();
    console.log(`✅ Colaboradores no banco: ${colaboradorCount}`);
    
  } catch (error) {
    console.log('❌ Erro ao conectar com banco de dados:');
    console.log(`   ${error.message}`);
    
    if (error.code === 'P1001') {
      console.log('\n💡 Possíveis soluções:');
      console.log('   1. Verifique se o PostgreSQL está rodando');
      console.log('   2. Verifique se o DATABASE_URL está correto');
      console.log('   3. Se usar Docker: docker-compose up -d');
    }
  } finally {
    await prisma.$disconnect();
  }
  
  // 3. Verificar configuração JWT
  console.log('\n🔐 3. CONFIGURAÇÃO JWT:');
  console.log('-'.repeat(50));
  
  if (process.env.JWT_SECRET && process.env.JWT_SECRET !== 'your-super-secret-jwt-key-here') {
    console.log('✅ JWT_SECRET configurado');
  } else {
    console.log('⚠️  JWT_SECRET usando valor padrão (não recomendado para produção)');
  }
  
  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET !== 'your-super-secret-refresh-key-here') {
    console.log('✅ JWT_REFRESH_SECRET configurado');
  } else {
    console.log('⚠️  JWT_REFRESH_SECRET usando valor padrão (não recomendado para produção)');
  }
  
  // 4. Resumo
  console.log('\n📊 RESUMO:');
  console.log('=' .repeat(50));
  
  const hasDb = !!process.env.DATABASE_URL;
  const hasJwt = process.env.JWT_SECRET && process.env.JWT_SECRET !== 'your-super-secret-jwt-key-here';
  
  if (hasDb && hasJwt) {
    console.log('✅ Sistema pronto para uso!');
    console.log('\n🚀 Para iniciar o servidor:');
    console.log('   npm run dev');
  } else {
    console.log('⚠️  Algumas configurações precisam ser ajustadas');
    console.log('\n📝 Próximos passos:');
    if (!hasDb) {
      console.log('   1. Configure DATABASE_URL no arquivo .env');
    }
    if (!hasJwt) {
      console.log('   2. Configure JWT_SECRET e JWT_REFRESH_SECRET no arquivo .env');
    }
    console.log('   3. Execute: npm run db:seed (para criar usuários iniciais)');
  }
  
  console.log('\n' + '='.repeat(50));
}

diagnoseSystem()
  .catch(console.error)
  .finally(() => process.exit(0));



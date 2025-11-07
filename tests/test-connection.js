const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔄 Testando conexão com o banco...');
    await prisma.$connect();
    console.log('✅ Banco conectado com sucesso!');
    
    // Testar uma query simples
    const userCount = await prisma.usuario.count();
    console.log(`📊 Usuários no banco: ${userCount}`);
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();





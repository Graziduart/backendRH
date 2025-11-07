const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function fixAllPasswords() {
  try {
    console.log('🔧 Corrigindo todas as senhas...\n');

    const usuarios = await prisma.usuario.findMany();
    
    for (const usuario of usuarios) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await prisma.usuario.update({
        where: { id: usuario.id },
        data: { senha: hashedPassword }
      });
      console.log(`✅ Senha corrigida para: ${usuario.email}`);
    }

    console.log('\n🎉 Todas as senhas foram corrigidas!');
    console.log('   Email: admin@techcorp.com');
    console.log('   Senha: admin123');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

fixAllPasswords();







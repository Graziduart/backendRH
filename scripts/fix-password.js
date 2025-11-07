const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function fixPassword() {
  try {
    console.log('🔧 Corrigindo senhas...\n');

    // Buscar usuário admin
    const admin = await prisma.usuario.findUnique({
      where: { email: 'admin@techcorp.com' }
    });

    if (admin) {
      console.log('👤 Usuário admin encontrado');
      console.log('   Email:', admin.email);
      console.log('   Senha atual (hash):', admin.senha);
      
      // Verificar se a senha está correta
      const isValid = await bcrypt.compare('admin123', admin.senha);
      console.log('   Senha válida:', isValid);
      
      if (!isValid) {
        // Corrigir a senha
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await prisma.usuario.update({
          where: { id: admin.id },
          data: { senha: hashedPassword }
        });
        console.log('✅ Senha corrigida com sucesso');
      } else {
        console.log('✅ Senha já está correta');
      }
    } else {
      console.log('❌ Usuário admin não encontrado');
    }

    // Verificar outros usuários
    const usuarios = await prisma.usuario.findMany();
    console.log(`\n📊 Total de usuários: ${usuarios.length}`);
    
    for (const usuario of usuarios) {
      const isValid = await bcrypt.compare('admin123', usuario.senha);
      console.log(`   ${usuario.email}: ${isValid ? '✅' : '❌'}`);
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

fixPassword();







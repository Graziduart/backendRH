const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('🔍 Verificando banco de dados...\n');

    // Verificar usuários
    const usuarios = await prisma.usuario.findMany({
      include: {
        colaborador: {
          include: {
            empresa: true
          }
        }
      }
    });

    console.log(`📊 Usuários encontrados: ${usuarios.length}`);
    usuarios.forEach(usuario => {
      console.log(`   - ${usuario.email} (${usuario.perfil}) - ${usuario.colaborador?.nome || 'Sem colaborador'}`);
    });

    // Verificar colaboradores
    const colaboradores = await prisma.colaborador.findMany({
      include: {
        empresa: true
      }
    });

    console.log(`\n👥 Colaboradores encontrados: ${colaboradores.length}`);
    colaboradores.forEach(colaborador => {
      console.log(`   - ${colaborador.nome} (${colaborador.cargo}) - ${colaborador.empresa.nomeFantasia}`);
    });

    // Verificar empresas
    const empresas = await prisma.empresa.findMany();
    console.log(`\n🏢 Empresas encontradas: ${empresas.length}`);
    empresas.forEach(empresa => {
      console.log(`   - ${empresa.nomeFantasia} (${empresa.razaoSocial})`);
    });

    // Verificar processos seletivos
    const processos = await prisma.processoSeletivo.findMany();
    console.log(`\n📋 Processos seletivos encontrados: ${processos.length}`);

    // Verificar candidatos
    const candidatos = await prisma.candidato.findMany();
    console.log(`\n🎯 Candidatos encontrados: ${candidatos.length}`);

    // Verificar avaliações
    const avaliacoes = await prisma.avaliacaoDesempenho.findMany();
    console.log(`\n⭐ Avaliações encontradas: ${avaliacoes.length}`);

  } catch (error) {
    console.error('❌ Erro ao verificar banco de dados:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();







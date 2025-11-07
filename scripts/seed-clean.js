const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Limpando dados existentes...');
  
  // Limpar dados na ordem correta (respeitando foreign keys)
  await prisma.avaliacaoDesempenho.deleteMany();
  await prisma.candidato.deleteMany();
  await prisma.processoSeletivo.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.colaborador.deleteMany();
  await prisma.empresa.deleteMany();
  
  console.log('✅ Dados limpos com sucesso');
  
  console.log('🌱 Iniciando seed do banco de dados...');

  // 1. Criar empresa
  const empresa = await prisma.empresa.create({
    data: {
      nomeFantasia: 'TechCorp Solutions',
      razaoSocial: 'TechCorp Solutions Ltda',
      cnpj: '12345678000195',
      endereco: 'Rua das Flores, 123 - Centro, São Paulo - SP',
      telefone: '(11) 99999-9999',
      email: 'contato@techcorp.com',
      ativo: true,
    },
  });

  console.log('✅ Empresa criada:', empresa.nomeFantasia);

  // 2. Criar colaboradores
  const colaboradores = await Promise.all([
    prisma.colaborador.create({
      data: {
        nome: 'João Silva',
        cpf: '12345678901',
        dataNascimento: new Date('1985-05-15'),
        cargo: 'Desenvolvedor Senior',
        departamento: 'TI',
        salario: 8000.00,
        dataAdmissao: new Date('2020-01-15'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.colaborador.create({
      data: {
        nome: 'Maria Santos',
        cpf: '98765432100',
        dataNascimento: new Date('1990-08-22'),
        cargo: 'Analista de RH',
        departamento: 'Recursos Humanos',
        salario: 5500.00,
        dataAdmissao: new Date('2021-03-10'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.colaborador.create({
      data: {
        nome: 'Pedro Oliveira',
        cpf: '11122233344',
        dataNascimento: new Date('1988-12-03'),
        cargo: 'Gerente de Projetos',
        departamento: 'TI',
        salario: 12000.00,
        dataAdmissao: new Date('2019-06-01'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
  ]);

  console.log('✅ Colaboradores criados:', colaboradores.length);

  // 3. Criar usuários
  const senhaHash = await bcrypt.hash('123456', 10);
  
  const usuarios = await Promise.all([
    prisma.usuario.create({
      data: {
        email: 'admin@techcorp.com',
        senha: senhaHash,
        perfil: 'ADMINISTRADOR',
        ativo: true,
        colaboradorId: colaboradores[0].id,
      },
    }),
    prisma.usuario.create({
      data: {
        email: 'maria@techcorp.com',
        senha: senhaHash,
        perfil: 'GESTOR',
        ativo: true,
        colaboradorId: colaboradores[1].id,
      },
    }),
    prisma.usuario.create({
      data: {
        email: 'pedro@techcorp.com',
        senha: senhaHash,
        perfil: 'COLABORADOR',
        ativo: true,
        colaboradorId: colaboradores[2].id,
      },
    }),
  ]);

  console.log('✅ Usuários criados:', usuarios.length);

  // 4. Criar processos seletivos
  const processos = await Promise.all([
    prisma.processoSeletivo.create({
      data: {
        tituloVaga: 'Desenvolvedor Full Stack',
        descricao: 'Vaga para desenvolvedor full stack com experiência em React e Node.js',
        departamento: 'TI',
        salarioMin: 6000.00,
        salarioMax: 10000.00,
        dataAbertura: new Date('2024-01-15'),
        dataFechamento: new Date('2024-02-15'),
        status: 'ABERTO',
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.processoSeletivo.create({
      data: {
        tituloVaga: 'Analista de Marketing',
        descricao: 'Vaga para analista de marketing digital',
        departamento: 'Marketing',
        salarioMin: 4000.00,
        salarioMax: 7000.00,
        dataAbertura: new Date('2024-01-20'),
        dataFechamento: new Date('2024-02-20'),
        status: 'ABERTO',
        ativo: true,
        empresaId: empresa.id,
      },
    }),
  ]);

  console.log('✅ Processos seletivos criados:', processos.length);

  // 5. Criar candidatos
  const candidatos = await Promise.all([
    prisma.candidato.create({
      data: {
        nome: 'Carlos Mendes',
        email: 'carlos@email.com',
        telefone: '(11) 99999-1111',
        status: 'TRIAGEM',
        ativo: true,
        processoSeletivoId: processos[0].id,
      },
    }),
    prisma.candidato.create({
      data: {
        nome: 'Fernanda Lima',
        email: 'fernanda@email.com',
        telefone: '(11) 99999-2222',
        status: 'TRIAGEM',
        ativo: true,
        processoSeletivoId: processos[1].id,
      },
    }),
  ]);

  console.log('✅ Candidatos criados:', candidatos.length);

  // 6. Criar avaliações de desempenho
  const avaliacoes = await Promise.all([
    prisma.avaliacaoDesempenho.create({
      data: {
        titulo: 'Avaliação Q1 2024',
        descricao: 'Avaliação de desempenho do primeiro trimestre',
        dataInicio: new Date('2024-01-01'),
        dataFim: new Date('2024-03-31'),
        status: 'CONCLUIDA',
        nota: 8.5,
        feedback: 'Excelente desempenho no período',
        ativo: true,
        empresaId: empresa.id,
        avaliadorId: colaboradores[1].id,
        avaliadoId: colaboradores[0].id,
      },
    }),
    prisma.avaliacaoDesempenho.create({
      data: {
        titulo: 'Avaliação Q2 2024',
        descricao: 'Avaliação de desempenho do segundo trimestre',
        dataInicio: new Date('2024-04-01'),
        dataFim: new Date('2024-06-30'),
        status: 'EM_ANDAMENTO',
        ativo: true,
        empresaId: empresa.id,
        avaliadorId: colaboradores[1].id,
        avaliadoId: colaboradores[2].id,
      },
    }),
  ]);

  console.log('✅ Avaliações criadas:', avaliacoes.length);

  console.log('🎉 Seed concluído com sucesso!');
  console.log('📊 Dados criados:');
  console.log(`   - 1 empresa`);
  console.log(`   - ${colaboradores.length} colaboradores`);
  console.log(`   - ${usuarios.length} usuários`);
  console.log(`   - ${processos.length} processos seletivos`);
  console.log(`   - ${candidatos.length} candidatos`);
  console.log(`   - ${avaliacoes.length} avaliações`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // 1. Criar ou atualizar empresa
  const empresa = await prisma.empresa.upsert({
    where: { cnpj: '12345678000195' },
    update: {},
    create: {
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

  // 2. Criar colaboradores (usando upsert para evitar duplicatas)
  const colaboradores = await Promise.all([
    prisma.colaborador.upsert({
      where: { cpf: '12345678901' },
      update: {},
      create: {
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
    prisma.colaborador.upsert({
      where: { cpf: '98765432109' },
      update: {},
      create: {
        nome: 'Maria Santos',
        cpf: '98765432109',
        dataNascimento: new Date('1990-08-22'),
        cargo: 'Gerente de RH',
        departamento: 'RH',
        salario: 12000.00,
        dataAdmissao: new Date('2019-03-10'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.colaborador.upsert({
      where: { cpf: '11122233344' },
      update: {},
      create: {
        nome: 'Pedro Oliveira',
        cpf: '11122233344',
        dataNascimento: new Date('1988-12-03'),
        cargo: 'Analista de Sistemas',
        departamento: 'TI',
        salario: 6000.00,
        dataAdmissao: new Date('2021-06-01'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.colaborador.upsert({
      where: { cpf: '55566677788' },
      update: {},
      create: {
        nome: 'Ana Costa',
        cpf: '55566677788',
        dataNascimento: new Date('1992-04-18'),
        cargo: 'Assistente Administrativo',
        departamento: 'Administrativo',
        salario: 4000.00,
        dataAdmissao: new Date('2022-02-14'),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
  ]);

  console.log('✅ Colaboradores criados:', colaboradores.length);

  // 3. Criar usuários (usando upsert para evitar duplicatas)
  const senhaHash = await bcrypt.hash('admin123', 10);
  
  const usuarios = await Promise.all([
    prisma.usuario.upsert({
      where: { email: 'admin@techcorp.com' },
      update: { senha: senhaHash, perfil: 'ADMINISTRADOR', ativo: true, colaboradorId: colaboradores[1].id },
      create: {
        email: 'admin@techcorp.com',
        senha: senhaHash,
        perfil: 'ADMINISTRADOR',
        ativo: true,
        colaboradorId: colaboradores[1].id, // Maria Santos
        ultimoLogin: new Date(),
      },
    }),
    prisma.usuario.upsert({
      where: { email: 'joao@techcorp.com' },
      update: { senha: senhaHash, perfil: 'COLABORADOR', ativo: true, colaboradorId: colaboradores[0].id },
      create: {
        email: 'joao@techcorp.com',
        senha: senhaHash,
        perfil: 'COLABORADOR',
        ativo: true,
        colaboradorId: colaboradores[0].id, // João Silva
        ultimoLogin: new Date(),
      },
    }),
    prisma.usuario.upsert({
      where: { email: 'pedro@techcorp.com' },
      update: { senha: senhaHash, perfil: 'GESTOR', ativo: true, colaboradorId: colaboradores[2].id },
      create: {
        email: 'pedro@techcorp.com',
        senha: senhaHash,
        perfil: 'GESTOR',
        ativo: true,
        colaboradorId: colaboradores[2].id, // Pedro Oliveira
        ultimoLogin: new Date(),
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
        requisitos: 'Experiência em JavaScript, React, Node.js, PostgreSQL',
        departamento: 'TI',
        salarioMin: 6000.00,
        salarioMax: 10000.00,
        status: 'ABERTO',
        dataAbertura: new Date(),
        ativo: true,
        empresaId: empresa.id,
      },
    }),
    prisma.processoSeletivo.create({
      data: {
        tituloVaga: 'Analista de Marketing',
        descricao: 'Vaga para analista de marketing digital',
        requisitos: 'Experiência em marketing digital, Google Ads, Facebook Ads',
        departamento: 'Marketing',
        salarioMin: 4000.00,
        salarioMax: 7000.00,
        status: 'ABERTO',
        dataAbertura: new Date(),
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
        telefone: '(11) 88888-8888',
        status: 'TRIAGEM',
        dataInscricao: new Date(),
        ativo: true,
        processoSeletivoId: processos[0].id,
      },
    }),
    prisma.candidato.create({
      data: {
        nome: 'Fernanda Lima',
        email: 'fernanda@email.com',
        telefone: '(11) 77777-7777',
        status: 'ENTREVISTA',
        dataInscricao: new Date(),
        ativo: true,
        processoSeletivoId: processos[0].id,
      },
    }),
    prisma.candidato.create({
      data: {
        nome: 'Roberto Alves',
        email: 'roberto@email.com',
        telefone: '(11) 66666-6666',
        status: 'APROVADO',
        dataInscricao: new Date(),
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
        titulo: 'Avaliação Trimestral Q1 2024',
        descricao: 'Avaliação de desempenho do primeiro trimestre',
        competencias: [
          { nome: 'Comunicação', peso: 2 },
          { nome: 'Trabalho em Equipe', peso: 3 },
          { nome: 'Conhecimento Técnico', peso: 4 },
          { nome: 'Proatividade', peso: 1 }
        ],
        dataInicio: new Date('2024-01-01'),
        dataFim: new Date('2024-03-31'),
        status: 'CONCLUIDA',
        feedback: 'Excelente desempenho no período',
        nota: 8.5,
        observacoes: 'Colaborador demonstrou grande evolução',
        ativo: true,
        empresaId: empresa.id,
        avaliadorId: colaboradores[1].id, // Maria Santos
        avaliadoId: colaboradores[0].id, // João Silva
      },
    }),
    prisma.avaliacaoDesempenho.create({
      data: {
        titulo: 'Avaliação Semestral 2024',
        descricao: 'Avaliação de desempenho semestral',
        competencias: [
          { nome: 'Liderança', peso: 3 },
          { nome: 'Gestão de Projetos', peso: 4 },
          { nome: 'Inovação', peso: 2 },
          { nome: 'Resultados', peso: 4 }
        ],
        dataInicio: new Date('2024-01-01'),
        dataFim: new Date('2024-06-30'),
        status: 'EM_ANDAMENTO',
        ativo: true,
        empresaId: empresa.id,
        avaliadorId: colaboradores[1].id, // Maria Santos
        avaliadoId: colaboradores[2].id, // Pedro Oliveira
      },
    }),
  ]);

  console.log('✅ Avaliações criadas:', avaliacoes.length);

  console.log('🎉 Seed concluído com sucesso!');
  console.log('\n📊 Dados criados:');
  console.log(`- 1 Empresa: ${empresa.nomeFantasia}`);
  console.log(`- ${colaboradores.length} Colaboradores`);
  console.log(`- ${usuarios.length} Usuários`);
  console.log(`- ${processos.length} Processos Seletivos`);
  console.log(`- ${candidatos.length} Candidatos`);
  console.log(`- ${avaliacoes.length} Avaliações`);
  
  console.log('\n🔑 Credenciais de teste:');
  console.log('Admin: admin@techcorp.com / admin123');
  console.log('Gestor: pedro@techcorp.com / admin123');
  console.log('Colaborador: joao@techcorp.com / admin123');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
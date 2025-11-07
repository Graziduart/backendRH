# Insight-RH Backend

Backend para o sistema Insight-RH - Inteligência Estratégica para Recursos Humanos.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Prisma** - ORM para banco de dados
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Joi** - Validação de dados
- **Multer** - Upload de arquivos
- **ExcelJS** - Geração de relatórios Excel
- **Puppeteer** - Geração de relatórios PDF
- **Docker** - Containerização

## 📋 Pré-requisitos

- Node.js 18+ 
- Docker e Docker Compose
- npm ou yarn

## 🛠️ Instalação

### 1. Clone o repositório
```bash
git clone <repository-url>
cd insight-rh-backend
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL="postgresql://postgres:password@localhost:5432/insight_rh?schema=public"
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
CORS_ORIGIN=http://localhost:3000
```

### 4. Inicie o banco de dados
```bash
docker-compose up -d
```

### 5. Execute as migrações
```bash
npm run db:push
```

### 6. Execute o seed (dados iniciais)
```bash
npm run db:seed
```

### 7. Inicie o servidor
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 📊 Banco de Dados

O sistema usa PostgreSQL com Prisma ORM. O banco é gerenciado via Docker Compose.

### Comandos úteis:
```bash
# Visualizar banco no Prisma Studio
npm run db:studio

# Gerar cliente Prisma
npm run db:generate

# Aplicar mudanças no schema
npm run db:push

# Executar migrações
npm run db:migrate
```

## 🔐 Autenticação

O sistema usa JWT para autenticação com refresh tokens.

### Endpoints de autenticação:
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Dados do usuário logado

### Perfis de usuário:
- **ADMINISTRADOR** - Acesso total ao sistema
- **GESTOR** - Acesso a dados da empresa
- **COLABORADOR** - Acesso limitado aos próprios dados

## 📚 API Endpoints

### Colaboradores
- `GET /api/colaboradores` - Listar colaboradores
- `GET /api/colaboradores/:id` - Obter colaborador
- `POST /api/colaboradores` - Criar colaborador
- `PUT /api/colaboradores/:id` - Atualizar colaborador
- `DELETE /api/colaboradores/:id` - Desativar colaborador

### Empresas
- `GET /api/empresas` - Listar empresas
- `GET /api/empresas/:id` - Obter empresa
- `POST /api/empresas` - Criar empresa
- `PUT /api/empresas/:id` - Atualizar empresa
- `DELETE /api/empresas/:id` - Desativar empresa
- `GET /api/empresas/:id/estatisticas` - Estatísticas da empresa

### Processos Seletivos
- `GET /api/processos-seletivos` - Listar processos
- `GET /api/processos-seletivos/:id` - Obter processo
- `POST /api/processos-seletivos` - Criar processo
- `PUT /api/processos-seletivos/:id` - Atualizar processo
- `DELETE /api/processos-seletivos/:id` - Desativar processo
- `GET /api/processos-seletivos/:id/candidatos` - Candidatos do processo

### Candidatos
- `GET /api/candidatos` - Listar candidatos
- `GET /api/candidatos/:id` - Obter candidato
- `POST /api/candidatos` - Criar candidato (inscrição)
- `PUT /api/candidatos/:id` - Atualizar candidato
- `PUT /api/candidatos/:id/status` - Atualizar status
- `POST /api/candidatos/:id/upload-curriculo` - Upload de currículo
- `DELETE /api/candidatos/:id` - Desativar candidato

### Avaliações de Desempenho
- `GET /api/avaliacoes` - Listar avaliações
- `GET /api/avaliacoes/:id` - Obter avaliação
- `POST /api/avaliacoes` - Criar avaliação
- `PUT /api/avaliacoes/:id` - Atualizar avaliação
- `POST /api/avaliacoes/:id/concluir` - Concluir avaliação
- `GET /api/avaliacoes/colaborador/:id` - Avaliações do colaborador
- `DELETE /api/avaliacoes/:id` - Desativar avaliação

### Analytics
- `GET /api/analytics/dashboard` - Dados do dashboard
- `GET /api/analytics/colaboradores/estatisticas` - Estatísticas de colaboradores
- `GET /api/analytics/colaboradores/turnover` - Análise de turnover
- `GET /api/analytics/recrutamento/estatisticas` - Estatísticas de recrutamento
- `GET /api/analytics/recrutamento/funil` - Funil de conversão
- `GET /api/analytics/desempenho/notas` - Distribuição de notas
- `GET /api/analytics/desempenho/competencias` - Análise de competências

### Relatórios
- `POST /api/reports/colaboradores` - Relatório de colaboradores (Excel/PDF)
- `POST /api/reports/processos-seletivos` - Relatório de processos seletivos
- `POST /api/reports/avaliacoes` - Relatório de avaliações

### Importação
- `POST /api/import/colaboradores` - Importar colaboradores (Excel/CSV)
- `POST /api/import/candidatos` - Importar candidatos (Excel/CSV)
- `GET /api/import/templates/:type` - Baixar template de importação

## 📊 Dados Iniciais

O sistema vem com dados de exemplo para demonstração:

### Usuários de teste:
- **Administrador**: marina@techcorp.com / 123456
- **Gestor**: ana.silva@techcorp.com / 123456
- **Colaborador**: carlos.oliveira@techcorp.com / 123456

### Empresa de exemplo:
- **TechCorp Solutions** - Empresa fictícia com colaboradores, processos seletivos e avaliações

## 🔧 Desenvolvimento

### Estrutura do projeto:
```
backend/
├── src/
│   ├── config/          # Configurações
│   ├── controllers/     # Controladores (futuro)
│   ├── middleware/      # Middlewares
│   ├── models/          # Modelos (futuro)
│   ├── repositories/    # Repositórios
│   ├── routes/          # Rotas da API
│   ├── services/        # Serviços (futuro)
│   ├── utils/           # Utilitários
│   └── validators/      # Validadores (futuro)
├── prisma/
│   ├── schema.prisma    # Schema do banco
│   └── seed.js          # Dados iniciais
├── docker-compose.yml   # Configuração Docker
└── package.json
```

### Scripts disponíveis:
```bash
npm run dev          # Desenvolvimento com nodemon
npm start            # Produção
npm run db:generate  # Gerar cliente Prisma
npm run db:push      # Aplicar mudanças no banco
npm run db:migrate   # Executar migrações
npm run db:seed      # Executar seed
npm run db:studio    # Abrir Prisma Studio
npm test             # Executar testes
```

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Executar testes em modo watch
npm run test:watch
```

## 📝 Logs

O sistema possui logs de auditoria para todas as operações importantes:
- Criação, atualização e exclusão de registros
- Logins e logouts
- Alterações de senha
- Tentativas de acesso negado

## 🔒 Segurança

- Autenticação JWT com refresh tokens
- Controle de acesso por perfil de usuário
- Isolamento de dados por empresa
- Rate limiting para prevenir ataques
- Validação rigorosa de dados de entrada
- Sanitização de dados sensíveis nos logs
- Headers de segurança com Helmet

## 🚀 Deploy

### Variáveis de ambiente para produção:
```env
NODE_ENV=production
PORT=3001
DATABASE_URL="postgresql://user:password@host:port/database"
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
CORS_ORIGIN=https://your-frontend-domain.com
```

### Docker para produção:
```bash
# Build da imagem
docker build -t insight-rh-backend .

# Executar container
docker run -d \
  --name insight-rh-backend \
  -p 3001:3001 \
  -e DATABASE_URL="postgresql://user:password@host:port/database" \
  -e JWT_SECRET="your-secret" \
  insight-rh-backend
```

## 📞 Suporte

Para dúvidas ou problemas, entre em contato com a equipe de desenvolvimento.

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

#   b a c k e n d R H  
 
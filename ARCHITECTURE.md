# Arquitetura de Camadas - Insight-RH Backend

## Visão Geral

O backend do Insight-RH foi implementado seguindo uma arquitetura de camadas (Layered Architecture), que separa as responsabilidades em diferentes níveis de abstração. Esta arquitetura promove a manutenibilidade, testabilidade e escalabilidade do sistema.

## Estrutura das Camadas

### 1. Camada de Entidades (Entities)
**Localização:** `src/entities/`

As entidades representam os objetos de domínio do sistema e contêm:
- Propriedades dos objetos
- Validações de negócio
- Métodos de transformação (toJSON)
- Lógica de domínio específica

**Entidades Implementadas:**
- `Colaborador.js` - Representa um colaborador da empresa
- `Usuario.js` - Representa um usuário do sistema
- `ProcessoSeletivo.js` - Representa um processo seletivo
- `Candidato.js` - Representa um candidato a vaga

**Características:**
- Validação de dados usando métodos estáticos
- Métodos de negócio específicos (ex: `isActive()`, `canAdvanceToNextStage()`)
- Transformação para JSON
- Validações de CPF, email, etc.

### 2. Camada de Repositórios (Repositories)
**Localização:** `src/repositories/`

Os repositórios são responsáveis pelo acesso aos dados e encapsulam a lógica de persistência:
- Operações CRUD básicas
- Consultas complexas
- Agregações e estatísticas
- Relacionamentos entre entidades

**Repositórios Implementados:**
- `ColaboradorRepository.js` - Acesso aos dados de colaboradores
- `UsuarioRepository.js` - Acesso aos dados de usuários
- `ProcessoSeletivoRepository.js` - Acesso aos dados de processos seletivos
- `CandidatoRepository.js` - Acesso aos dados de candidatos

**Características:**
- Uso do Prisma ORM para acesso ao banco
- Tratamento de erros específicos
- Inclusão de relacionamentos
- Métodos de busca e filtros
- Estatísticas e agregações

### 3. Camada de Serviços (Services)
**Localização:** `src/services/`

Os serviços contêm a lógica de negócio e orquestram as operações entre repositórios:
- Regras de negócio complexas
- Validações de negócio
- Orquestração de operações
- Transformação de dados

**Serviços Implementados:**
- `ColaboradorService.js` - Lógica de negócio para colaboradores
- `UsuarioService.js` - Lógica de negócio para usuários
- `ProcessoSeletivoService.js` - Lógica de negócio para processos seletivos
- `CandidatoService.js` - Lógica de negócio para candidatos

**Características:**
- Validação de regras de negócio
- Tratamento de erros específicos
- Cálculos e métricas
- Orquestração de operações complexas

### 4. Camada de Controladores (Controllers)
**Localização:** `src/controllers/`

Os controladores são responsáveis por:
- Receber requisições HTTP
- Validar dados de entrada
- Chamar os serviços apropriados
- Retornar respostas HTTP

**Controladores Implementados:**
- `ColaboradorController.js` - Endpoints para colaboradores
- `UsuarioController.js` - Endpoints para usuários
- `ProcessoSeletivoController.js` - Endpoints para processos seletivos
- `CandidatoController.js` - Endpoints para candidatos

**Características:**
- Tratamento de requisições HTTP
- Validação de parâmetros
- Tratamento de erros HTTP
- Formatação de respostas

### 5. Camada de Rotas (Routes)
**Localização:** `src/routes/`

As rotas definem os endpoints da API e conectam os controladores:
- Definição de rotas HTTP
- Middleware de autenticação
- Mapeamento de controladores

**Rotas Implementadas:**
- `colaboradores.js` - Rotas para colaboradores
- `users.js` - Rotas para usuários
- `processos-seletivos.js` - Rotas para processos seletivos
- `candidatos.js` - Rotas para candidatos

## Fluxo de Dados

```
HTTP Request → Routes → Controllers → Services → Repositories → Database
                ↓
HTTP Response ← Routes ← Controllers ← Services ← Repositories ← Database
```

## Benefícios da Arquitetura

### 1. Separação de Responsabilidades
- Cada camada tem uma responsabilidade específica
- Facilita a manutenção e evolução do código
- Reduz o acoplamento entre componentes

### 2. Testabilidade
- Cada camada pode ser testada independentemente
- Facilita a criação de testes unitários
- Permite mocking de dependências

### 3. Reutilização
- Serviços podem ser reutilizados por diferentes controladores
- Repositórios podem ser reutilizados por diferentes serviços
- Entidades podem ser reutilizadas em diferentes contextos

### 4. Manutenibilidade
- Mudanças em uma camada não afetam outras
- Código mais organizado e legível
- Facilita a identificação de problemas

### 5. Escalabilidade
- Fácil adição de novas funcionalidades
- Possibilidade de otimização por camada
- Suporte a diferentes tipos de clientes

## Padrões Utilizados

### 1. Repository Pattern
- Encapsula a lógica de acesso aos dados
- Abstrai a fonte de dados
- Facilita testes e manutenção

### 2. Service Layer Pattern
- Centraliza a lógica de negócio
- Orquestra operações complexas
- Facilita reutilização

### 3. Entity Pattern
- Representa objetos de domínio
- Contém validações e regras de negócio
- Facilita manutenção e evolução

### 4. Controller Pattern
- Gerencia requisições HTTP
- Valida dados de entrada
- Formata respostas

## Exemplo de Uso

```javascript
// 1. Rota recebe requisição
router.get('/colaboradores', (req, res) => 
  colaboradorController.getAllColaboradores(req, res)
);

// 2. Controller processa requisição
async getAllColaboradores(req, res) {
  const colaboradores = await this.colaboradorService.getAllColaboradores(filters);
  res.json({ success: true, data: colaboradores });
}

// 3. Service aplica lógica de negócio
async getAllColaboradores(filters = {}) {
  const colaboradores = await this.colaboradorRepository.findAll(filters);
  return colaboradores.map(colaborador => colaborador.toJSON());
}

// 4. Repository acessa dados
async findAll(filters = {}) {
  const colaboradores = await this.prisma.colaborador.findMany({
    where: filters,
    include: { empresa: true, usuario: true }
  });
  return colaboradores.map(colaborador => new Colaborador(colaborador));
}

// 5. Entity valida e transforma dados
toJSON() {
  return {
    id: this.id,
    nome: this.nome,
    cpf: this.cpf,
    // ... outros campos
  };
}
```

## Próximos Passos

1. **Implementar testes unitários** para cada camada
2. **Adicionar validações** mais robustas
3. **Implementar cache** na camada de serviços
4. **Adicionar logs** estruturados
5. **Implementar métricas** de performance
6. **Adicionar documentação** da API com Swagger

## Considerações de Performance

- **Lazy Loading**: Relacionamentos são carregados sob demanda
- **Pagination**: Implementada para listagens grandes
- **Filtering**: Filtros otimizados para consultas
- **Caching**: Preparado para implementação de cache
- **Indexing**: Índices de banco otimizados

## Segurança

- **Autenticação**: JWT em todas as rotas
- **Autorização**: Middleware de permissões
- **Validação**: Validação em múltiplas camadas
- **Sanitização**: Dados sanitizados antes do processamento
- **Rate Limiting**: Proteção contra ataques de força bruta

















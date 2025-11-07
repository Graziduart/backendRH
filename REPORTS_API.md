# API de Relatórios - Insight-RH

## Visão Geral
Sistema completo de geração de relatórios em PDF e Excel para análise de dados de RH.

## Endpoints Disponíveis

### 1. Listar Relatórios Disponíveis
```
GET /api/reports
```
Retorna lista de todos os relatórios disponíveis com suas opções de filtros.

### 2. Relatórios de Colaboradores

#### PDF
```
GET /api/reports/colaboradores/pdf?departamento=TI&status=ativo
```

#### Excel
```
GET /api/reports/colaboradores/excel?departamento=TI&status=ativo
```

**Filtros disponíveis:**
- `departamento` - Filtrar por departamento
- `cargo` - Filtrar por cargo
- `status` - Filtrar por status (ativo/inativo)
- `dataAdmissaoInicio` - Data de admissão inicial
- `dataAdmissaoFim` - Data de admissão final
- `salarioMin` - Salário mínimo
- `salarioMax` - Salário máximo

### 3. Relatórios de Recrutamento

#### PDF
```
GET /api/reports/recrutamento/pdf?status=ABERTO&departamento=TI
```

#### Excel
```
GET /api/reports/recrutamento/excel?status=ABERTO&departamento=TI
```

**Filtros disponíveis:**
- `status` - Status do processo (ABERTO/FECHADO/CANCELADO)
- `departamento` - Departamento da vaga
- `dataAberturaInicio` - Data de abertura inicial
- `dataAberturaFim` - Data de abertura final

### 4. Relatórios de Avaliações

#### PDF
```
GET /api/reports/avaliacoes/pdf?status=CONCLUIDA&avaliadorId=uuid
```

#### Excel
```
GET /api/reports/avaliacoes/excel?status=CONCLUIDA&avaliadorId=uuid
```

**Filtros disponíveis:**
- `status` - Status da avaliação (PENDENTE/EM_ANDAMENTO/CONCLUIDA/CANCELADA)
- `avaliadorId` - ID do avaliador
- `avaliadoId` - ID do avaliado
- `dataInicioPeriodo` - Período inicial
- `dataFimPeriodo` - Período final

### 5. Relatórios Executivos (Apenas ADMINISTRADOR e GESTOR)

#### PDF
```
GET /api/reports/executivo/pdf?periodo=12
```

#### Excel
```
GET /api/reports/executivo/excel?periodo=12
```

**Parâmetros:**
- `periodo` - Período em meses (padrão: 12)

### 6. Relatórios de Turnover

#### PDF
```
GET /api/reports/turnover/pdf?periodo=12
```

#### Excel
```
GET /api/reports/turnover/excel?periodo=12
```

**Parâmetros:**
- `periodo` - Período em meses (padrão: 12)

### 7. Relatórios de Diversidade

#### PDF
```
GET /api/reports/diversidade/pdf
```

#### Excel
```
GET /api/reports/diversidade/excel
```

### 8. Relatório Personalizado (Apenas ADMINISTRADOR e GESTOR)

```
POST /api/reports/custom
Content-Type: application/json

{
  "reportType": "colaboradores",
  "format": "PDF",
  "filters": {
    "departamento": "TI",
    "status": "ativo"
  },
  "customFields": ["nome", "cargo", "salario"]
}
```

**Tipos de relatório disponíveis:**
- `colaboradores`
- `recrutamento`
- `avaliacoes`
- `executivo`
- `turnover`
- `diversidade`

**Formatos disponíveis:**
- `PDF`
- `Excel`

## Exemplos de Uso

### 1. Relatório de Colaboradores Ativos em PDF
```bash
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/colaboradores/pdf?status=ativo"
```

### 2. Relatório de Recrutamento em Excel
```bash
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/recrutamento/excel?status=ABERTO" \
  -o relatorio-recrutamento.xlsx
```

### 3. Relatório Executivo Personalizado
```bash
curl -X POST \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reportType": "executivo",
    "format": "PDF",
    "filters": {
      "periodo": "6"
    }
  }' \
  "http://localhost:3000/api/reports/custom"
```

## Características dos Relatórios

### PDF
- Formato A4
- Cabeçalhos e rodapés personalizados
- Tabelas formatadas
- Cores e estilos para melhor legibilidade
- Margens otimizadas para impressão

### Excel
- Múltiplas planilhas quando necessário
- Cabeçalhos formatados
- Colunas com largura automática
- Filtros aplicáveis
- Formatação condicional

## Permissões

- **Todos os usuários**: Relatórios básicos (colaboradores, recrutamento, avaliações, turnover, diversidade)
- **ADMINISTRADOR e GESTOR**: Relatórios executivos e personalizados

## Dependências

- `puppeteer` - Geração de PDF
- `exceljs` - Geração de Excel
- `joi` - Validação de dados
- `express` - Framework web

## Notas Técnicas

1. **Performance**: Relatórios grandes podem demorar alguns segundos para serem gerados
2. **Memória**: Puppeteer usa memória significativa para geração de PDF
3. **Formato**: Todos os relatórios são otimizados para impressão e visualização digital
4. **Filtros**: Todos os filtros são opcionais e podem ser combinados
5. **Paginação**: Relatórios grandes são paginados automaticamente no PDF











-- Script de inicialização do banco de dados
-- Este arquivo é executado automaticamente quando o container PostgreSQL é criado

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Configurações de timezone
SET timezone = 'America/Sao_Paulo';

-- Comentário para documentação
COMMENT ON DATABASE insight_rh IS 'Banco de dados para o sistema Insight-RH - Inteligência Estratégica para Recursos Humanos';

// Teste simples do servidor
console.log('🔍 Testando configuração do servidor...');

try {
  // Testar se as dependências estão disponíveis
  console.log('📦 Testando dependências...');
  
  const express = require('express');
  console.log('✅ Express carregado');
  
  const cors = require('cors');
  console.log('✅ CORS carregado');
  
  const config = require('./src/config');
  console.log('✅ Config carregado:', config.port, config.cors.origin);
  
  const database = require('./src/config/database');
  console.log('✅ Database config carregado');
  
  console.log('🎉 Todas as dependências estão OK!');
  
} catch (error) {
  console.error('❌ Erro ao carregar dependências:', error.message);
  process.exit(1);
}


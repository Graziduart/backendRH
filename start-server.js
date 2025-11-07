#!/usr/bin/env node

// Script simples para iniciar o servidor
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Iniciando servidor Insight-RH...');

// Caminho para o arquivo server.js
const serverPath = path.join(__dirname, 'src', 'server.js');

console.log('📁 Caminho do servidor:', serverPath);

// Iniciar o servidor
const server = spawn('node', [serverPath], {
  stdio: 'inherit',
  cwd: __dirname
});

server.on('error', (error) => {
  console.error('❌ Erro ao iniciar servidor:', error);
});

server.on('close', (code) => {
  console.log(`🛑 Servidor encerrado com código: ${code}`);
});

// Capturar Ctrl+C para encerrar graciosamente
process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  server.kill('SIGINT');
  process.exit(0);
});







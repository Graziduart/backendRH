// Script para testar e iniciar o servidor
const path = require('path');
const fs = require('fs');

console.log('🔍 Verificando estrutura do projeto...');

// Verificar se estamos no diretório correto
const currentDir = process.cwd();
console.log('📁 Diretório atual:', currentDir);

// Verificar se o arquivo server.js existe
const serverPath = path.join(currentDir, 'src', 'server.js');
console.log('📄 Caminho do servidor:', serverPath);

if (fs.existsSync(serverPath)) {
  console.log('✅ Arquivo server.js encontrado!');
  
  // Tentar carregar o servidor
  try {
    console.log('🚀 Iniciando servidor...');
    require(serverPath);
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error.message);
    console.error('📋 Stack trace:', error.stack);
  }
} else {
  console.log('❌ Arquivo server.js não encontrado!');
  console.log('📋 Arquivos no diretório atual:');
  
  try {
    const files = fs.readdirSync(currentDir);
    files.forEach(file => {
      console.log('  -', file);
    });
  } catch (error) {
    console.error('❌ Erro ao listar arquivos:', error.message);
  }
}


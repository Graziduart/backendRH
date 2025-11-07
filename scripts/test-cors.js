require('dotenv').config();
const http = require('http');

const testOrigin = 'http://localhost:3001';
const testUrl = 'http://localhost:3000/api/auth/login';

console.log('🧪 Testando CORS...\n');
console.log(`Origem: ${testOrigin}`);
console.log(`URL: ${testUrl}\n`);

// Teste de preflight (OPTIONS)
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'OPTIONS',
  headers: {
    'Origin': testOrigin,
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'Content-Type',
  },
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log('\nHeaders de resposta:');
  Object.keys(res.headers).forEach(key => {
    if (key.toLowerCase().includes('access-control') || key.toLowerCase().includes('cors')) {
      console.log(`  ${key}: ${res.headers[key]}`);
    }
  });

  if (res.statusCode === 200 || res.statusCode === 204) {
    console.log('\n✅ Preflight (OPTIONS) funcionando!');
    
    // Verificar headers CORS
    const acao = res.headers['access-control-allow-origin'];
    const acam = res.headers['access-control-allow-methods'];
    const acah = res.headers['access-control-allow-headers'];
    
    if (acao) {
      console.log(`✅ Access-Control-Allow-Origin: ${acao}`);
    } else {
      console.log('❌ Access-Control-Allow-Origin não encontrado');
    }
    
    if (acam) {
      console.log(`✅ Access-Control-Allow-Methods: ${acam}`);
    } else {
      console.log('⚠️  Access-Control-Allow-Methods não encontrado');
    }
    
    if (acah) {
      console.log(`✅ Access-Control-Allow-Headers: ${acah}`);
    } else {
      console.log('⚠️  Access-Control-Allow-Headers não encontrado');
    }
  } else {
    console.log(`\n❌ Preflight falhou com status ${res.statusCode}`);
  }
});

req.on('error', (error) => {
  console.error('❌ Erro na requisição:', error.message);
  console.log('\n💡 Verifique se o backend está rodando em http://localhost:3000');
});

req.end();



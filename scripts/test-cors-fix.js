require('dotenv').config();
const http = require('http');

const testOrigin = 'http://localhost:3001';
const testUrl = 'http://localhost:3000/api/auth/login';

console.log('🧪 Testando CORS após correção...\n');
console.log(`Origem: ${testOrigin}`);
console.log(`URL: ${testUrl}\n`);

// Teste de preflight (OPTIONS)
console.log('1️⃣ Testando requisição OPTIONS (preflight)...\n');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'OPTIONS',
  headers: {
    'Origin': testOrigin,
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'Content-Type, Authorization',
  },
};

const req = http.request(options, (res) => {
  console.log(`   Status: ${res.statusCode}`);
  console.log('\n   Headers de resposta CORS:');
  
  const corsHeaders = {
    'Access-Control-Allow-Origin': res.headers['access-control-allow-origin'],
    'Access-Control-Allow-Methods': res.headers['access-control-allow-methods'],
    'Access-Control-Allow-Headers': res.headers['access-control-allow-headers'],
    'Access-Control-Allow-Credentials': res.headers['access-control-allow-credentials'],
  };
  
  let allOk = true;
  Object.entries(corsHeaders).forEach(([key, value]) => {
    if (value) {
      console.log(`   ✅ ${key}: ${value}`);
    } else {
      console.log(`   ❌ ${key}: NÃO ENCONTRADO`);
      allOk = false;
    }
  });

  if (res.statusCode === 200 || res.statusCode === 204) {
    console.log('\n   ✅ Preflight (OPTIONS) funcionando!');
  } else {
    console.log(`\n   ❌ Preflight falhou com status ${res.statusCode}`);
    allOk = false;
  }

  if (allOk) {
    console.log('\n🎉 CORS configurado corretamente!');
  } else {
    console.log('\n⚠️  Alguns headers CORS estão faltando.');
  }
});

req.on('error', (error) => {
  console.error('❌ Erro na requisição:', error.message);
  console.log('\n💡 Verifique se o backend está rodando em http://localhost:3000');
  console.log('   Execute: cd backend && npm run dev');
});

req.end();



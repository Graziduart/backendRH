async function testWithFetch() {
  try {
    console.log('🧪 Teste com Fetch Nativo');
    
    // Teste 1: Health Check
    console.log('\n1️⃣ Testando Health Check...');
    const healthResponse = await fetch('http://localhost:3000/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health Check:', healthData);
    
    // Teste 2: Login
    console.log('\n2️⃣ Testando Login...');
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@techcorp.com',
        senha: 'admin123'
      })
    });
    const loginData = await loginResponse.json();
    console.log('✅ Login:', loginData.success ? 'Sucesso' : 'Falhou');
    
    if (loginData.success) {
      const token = loginData.data.accessToken;
      
      // Teste 3: Colaboradores
      console.log('\n3️⃣ Testando Colaboradores...');
      const colaboradoresResponse = await fetch('http://localhost:3000/api/colaboradores', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const colaboradoresData = await colaboradoresResponse.json();
      console.log('✅ Colaboradores:', colaboradoresData.success ? 'Sucesso' : 'Falhou');
      
      // Teste 4: UUID inválido
      console.log('\n4️⃣ Testando UUID inválido...');
      const invalidUuidResponse = await fetch('http://localhost:3000/api/colaboradores/123', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const invalidUuidData = await invalidUuidResponse.json();
      if (invalidUuidResponse.status === 400) {
        console.log('✅ UUID inválido (400): Sucesso');
      } else {
        console.log('❌ UUID inválido: Status incorreto', invalidUuidResponse.status);
      }
      
      // Teste 5: Rota inexistente
      console.log('\n5️⃣ Testando rota inexistente...');
      const notFoundResponse = await fetch('http://localhost:3000/api/rota-inexistente', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (notFoundResponse.status === 404) {
        console.log('✅ Rota inexistente (404): Sucesso');
      } else {
        console.log('❌ Rota inexistente: Status incorreto', notFoundResponse.status);
      }
      
      // Teste 6: Login com dados inválidos
      console.log('\n6️⃣ Testando login com dados inválidos...');
      const invalidLoginResponse = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'admin@techcorp.com'
          // senha ausente
        })
      });
      const invalidLoginData = await invalidLoginResponse.json();
      if (invalidLoginResponse.status === 400) {
        console.log('✅ Login inválido (400): Sucesso');
      } else {
        console.log('❌ Login inválido: Status incorreto', invalidLoginResponse.status);
      }
    }
    
    console.log('\n🎉 Teste concluído!');
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  }
}

testWithFetch();




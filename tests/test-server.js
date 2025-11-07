const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware básico
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    message: 'Servidor de teste funcionando!'
  });
});

// Rota de teste de login
app.post('/api/auth/login', (req, res) => {
  const { email, senha } = req.body;
  
  console.log('🔐 Tentativa de login:', { email, senha });
  
  // Credenciais de teste
  const validCredentials = {
    'admin@techcorp.com': 'admin123',
    'pedro@techcorp.com': 'admin123',
    'maria@techcorp.com': 'admin123'
  };
  
  if (validCredentials[email] && validCredentials[email] === senha) {
    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        usuario: {
          id: '1',
          email: email,
          perfil: email === 'admin@techcorp.com' ? 'ADMINISTRADOR' : 'COLABORADOR'
        },
        accessToken: 'test-token-123',
        refreshToken: 'test-refresh-123'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Credenciais inválidas'
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor de teste rodando na porta ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Login: http://localhost:${PORT}/api/auth/login`);
});





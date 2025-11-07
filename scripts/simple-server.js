const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    message: 'Servidor funcionando!'
  });
});

// Login endpoint
app.post('/api/auth/login', (req, res) => {
  const { email, senha } = req.body;
  
  console.log('Login attempt:', { email, senha });
  
  const validUsers = {
    'admin@techcorp.com': { senha: 'admin123', perfil: 'ADMINISTRADOR' },
    'pedro@techcorp.com': { senha: 'admin123', perfil: 'GESTOR' },
    'maria@techcorp.com': { senha: 'admin123', perfil: 'COLABORADOR' }
  };
  
  if (validUsers[email] && validUsers[email].senha === senha) {
    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        usuario: {
          id: '1',
          email: email,
          perfil: validUsers[email].perfil
        },
        accessToken: 'test-token-' + Date.now(),
        refreshToken: 'test-refresh-' + Date.now()
      }
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Credenciais inválidas'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`🔗 Health: http://localhost:${PORT}/health`);
  console.log(`🔐 Login: http://localhost:${PORT}/api/auth/login`);
});





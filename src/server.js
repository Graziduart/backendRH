const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const database = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const colaboradorRoutes = require('./routes/colaboradores');
const empresaRoutes = require('./routes/empresas');
const processoSeletivoRoutes = require('./routes/processos-seletivos');
const candidatoRoutes = require('./routes/candidatos');
const avaliacaoRoutes = require('./routes/avaliacoes');
const analyticsRoutes = require('./routes/analytics');
const reportsRoutes = require('./routes/reports');
const importRoutes = require('./routes/import');
const auditRoutes = require('./routes/audit');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const { authMiddleware } = require('./middleware/auth');

const app = express();

// CORS deve vir ANTES de tudo para lidar com preflight
// Configuração explícita de CORS
const corsOptions = {
  origin: (origin, callback) => {
    // Em desenvolvimento, aceitar qualquer localhost ou sem origin
    if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
      if (!origin || 
          origin.startsWith('http://localhost:') || 
          origin.startsWith('http://127.0.0.1:') ||
          origin.startsWith('http://0.0.0.0:')) {
        return callback(null, true);
      }
    }
    
    // Verificar origem permitida
    const allowedOrigins = config.cors.origin;
    if (Array.isArray(allowedOrigins)) {
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
    } else if (allowedOrigins === true) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: config.cors.credentials,
  methods: config.cors.methods,
  allowedHeaders: config.cors.allowedHeaders,
  exposedHeaders: config.cors.exposedHeaders,
  preflightContinue: config.cors.preflightContinue,
  optionsSuccessStatus: config.cors.optionsSuccessStatus,
};

// Aplicar CORS
app.use(cors(corsOptions));

// Tratamento explícito de OPTIONS para garantir preflight
app.options('*', cors(corsOptions));

// Middleware para adicionar headers CORS em todas as respostas (fallback adicional)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  // Permitir localhost em desenvolvimento
  if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
    if (origin && (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Credentials', 'true');
    }
  }
  
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  
  next();
});

// Security middleware (após CORS)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false, // Desabilitar CSP temporariamente para debug
}));

// Rate limiting (não aplicar em OPTIONS para não bloquear preflight)
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    error: 'Muitas requisições deste IP, tente novamente mais tarde.',
  },
  skip: (req) => req.method === 'OPTIONS', // Pular rate limit em OPTIONS
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});

// Health check para API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/colaboradores', authMiddleware, colaboradorRoutes);
app.use('/api/empresas', authMiddleware, empresaRoutes);
app.use('/api/processos-seletivos', authMiddleware, processoSeletivoRoutes);
app.use('/api/candidatos', authMiddleware, candidatoRoutes);
app.use('/api/avaliacoes', authMiddleware, avaliacaoRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/reports', authMiddleware, reportsRoutes);
app.use('/api/import', authMiddleware, importRoutes);
app.use('/api/audit', auditRoutes);

// Global error handling
process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await database.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down server...');
  await database.disconnect();
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    await database.connect();
    
    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`📊 Environment: ${config.nodeEnv}`);
      console.log(`🔗 Health check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');
const { getDb } = require('./src/config/database');

const authRoutes = require('./src/routes/auth.routes');
const notesRoutes = require('./src/routes/notes.routes');

const app = express();

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (dev)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Notes API Docs',
  swaggerOptions: { persistAuthorization: true }
}));

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Notes API is running', version: '1.0.0' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// Initialize DB then start server
const PORT = process.env.PORT || 3000;

getDb().then(() => {
  app.listen(PORT, () => {
    console.log('\n================================================');
    console.log('        NOTES MANAGEMENT API - STARTED         ');
    console.log('================================================');
    console.log(`🚀 Server     : http://localhost:${PORT}`);
    console.log(`📚 Swagger UI : http://localhost:${PORT}/api-docs`);
    console.log(`❤️  Health     : http://localhost:${PORT}/health`);
    console.log('------------------------------------------------');
    console.log(`🔐 Auth       : http://localhost:${PORT}/api/auth`);
    console.log(`📝 Notes      : http://localhost:${PORT}/api/notes`);
    console.log('================================================\n');
  });
}).catch(err => {
  console.error('❌ Failed to initialize database:', err);
  process.exit(1);
});

module.exports = app;
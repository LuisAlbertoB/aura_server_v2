/**
 * AURA Messaging Service
 * Main Entry Point
 */

require('dotenv').config();

const http = require('http');
const createServer = require('./infrastructure/http/server');
const { testConnection, disconnect } = require('./infrastructure/database/prisma.service');
const { initializeWebSocket } = require('./infrastructure/websocket/socketServer');
const { RabbitMQPublisher } = require('./infrastructure/messaging/rabbitmq.provider');

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  console.log('🚀 Iniciando AURA Messaging Service...');
  console.log('─'.repeat(50));

  // Probar conexión a base de datos
  console.log('📦 Conectando a base de datos PostgreSQL con Prisma...');
  const dbConnected = await testConnection();

  if (!dbConnected) {
    console.error('❌ No se pudo conectar a la base de datos. Abortando...');
    process.exit(1);
  }

  // Inicializar RabbitMQ Publisher
  console.log('📡 Inicializando RabbitMQ Publisher...');
  try {
    await RabbitMQPublisher.getInstance().connect();
  } catch (error) {
    console.error('⚠️ No se pudo conectar a RabbitMQ (continuando sin eventos):', error.message);
  }

  // Crear servidor Express
  const app = createServer();
  const httpServer = http.createServer(app);

  // Inicializar WebSocket
  console.log('🔌 Inicializando servidor WebSocket...');
  initializeWebSocket(httpServer);

  // Iniciar servidor
  httpServer.listen(PORT, () => {
    console.log('─'.repeat(50));
    console.log(`✅ AURA Messaging Service corriendo en puerto ${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api/v1`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    console.log('─'.repeat(50));
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('🛑 Cerrando servidor...');

    // Cerrar RabbitMQ
    try {
      await RabbitMQPublisher.getInstance().close();
      console.log('✅ RabbitMQ cerrado');
    } catch (error) {
      console.error('⚠️ Error cerrando RabbitMQ:', error);
    }

    // Cerrar Prisma
    try {
      await disconnect();
    } catch (error) {
      console.error('⚠️ Error desconectando Prisma:', error);
    }

    httpServer.close(() => {
      console.log('✅ Servidor cerrado');
      process.exit(0);
    });
  });
};

startServer();
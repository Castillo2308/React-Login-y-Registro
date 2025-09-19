const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

const connectDB = async () => {
  const maxRetries = 5;
  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔌 Conectando a MongoDB (intento ${attempt}/${maxRetries})...`);
      const conn = await mongoose.connect(uri);
      console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
      if (conn.connection.readyState === 1) {
        console.log('📡 Estado de conexión: OK');
      }
      return;
    } catch (error) {
      console.error(`❌ Falló intento ${attempt}: ${error.message}`);
      if (attempt === maxRetries) {
        console.error('⛔ No se pudo establecer conexión con MongoDB. Abortando.');
        process.exit(1);
      } else {
        const waitMs = attempt * 2000;
        console.log(`⏳ Reintentando en ${(waitMs/1000).toFixed(1)}s...`);
        await delay(waitMs);
      }
    }
  }
};

module.exports = connectDB;
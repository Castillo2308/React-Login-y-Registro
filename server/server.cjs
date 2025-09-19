const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/database');
const authRoutes = require('./routes/authRoutes');

const REQUIRED_ENV = ['MONGODB_URI','JWT_SECRET','JWT_REFRESH_SECRET'];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length) {
  console.error(`❌ Faltan variables de entorno: ${missing.join(', ')}`);
}

if (!process.env.MONGODB_URI) {
  console.error('No se definió MONGODB_URI. Edita server/.env');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(helmet());

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success:false, message:'Demasiadas solicitudes, intenta luego.' }
});
app.use(generalLimiter);

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true
};
app.use(cors(corsOptions));
app.use(express.json({ limit:'10mb' }));
app.use(express.urlencoded({ extended:true, limit:'10mb' }));

app.use('/api/auth', authRoutes);

app.get('/api/health', (_,res)=>{
  res.json({ success:true, message:'OK', ts:new Date().toISOString() });
});

app.use('*', (req,res)=>{
  res.status(404).json({ success:false, message:'Ruta no encontrada' });
});

app.use((err,req,res,next)=>{
  console.error('Error no manejado:', err);
  res.status(err.status||500).json({ success:false, message: err.message || 'Error interno' });
});

app.listen(PORT, ()=>{
  console.log(`🚀 Servidor en puerto ${PORT}`);
});

module.exports = app;

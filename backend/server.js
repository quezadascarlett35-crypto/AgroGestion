import express from 'express';
import cors from 'cors';
import productosRoutes from './routes/productoRoutes.js';
import inventarioRoutes from './routes/inventarioRoutes.js';
import { getPool } from './config/db.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-user-id'],
  })
);

app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await getPool();
    res.json({ ok: true, database: 'AgroGestionDB', status: 'connected' });
  } catch (error) {
    console.error('Healthcheck SQL Server falló:', error);
    res.status(500).json({ ok: false, database: 'AgroGestionDB', status: 'disconnected' });
  }
});

app.use('/api/productos', productosRoutes);
app.use('/api/inventario', inventarioRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error('Error no controlado en Express:', err);
  res.status(500).json({ message: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor AgroGestión escuchando en http://localhost:${PORT}`);
});
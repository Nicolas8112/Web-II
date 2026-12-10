import express from 'express';
import morgan from 'morgan';
import { manejadorErrores } from './middlewares/errores.js';
import productosRouter from './routes/productos.routes.js';
import pedidosRouter from './routes/pedidos.routes.js';
import reportesRouter from './routes/reportes.routes.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use('/imagenes/productos', express.static('uploads/productos'));
app.use('/api/productos', productosRouter);
app.use('/api/pedidos', pedidosRouter);
app.use('/api/reportes', reportesRouter);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.json({ nombre: 'CampusEats API', version: '1.0' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use(manejadorErrores);

export default app;
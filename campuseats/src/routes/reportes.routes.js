import { Router } from 'express';
import { autenticar, permitirRoles } from '../middlewares/auth.js';
import * as controlador from '../controllers/reportes.controller.js';

const router = Router();
router.get('/ventas-dia', autenticar, permitirRoles('ADMIN'), controlador.ventasDia);

export default router;
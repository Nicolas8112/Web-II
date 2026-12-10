import { Router } from 'express';
import { param } from 'express-validator';
import * as controlador from '../controllers/productos.controller.js';
import { autenticar, permitirRoles } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { subirImagen } from '../middlewares/subirImagen.js';

const router = Router();

router.get(
  '/:id/precio-usd',
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
  validar,
  controlador.precioUsd
);

router.post(
  '/:id/imagen',
  autenticar,
  permitirRoles('ADMIN'),
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
  validar,
  subirImagen.single('imagen'),
  controlador.subirFoto
);

export default router;
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { ErrorHttp } from '../errores.js';

const almacenamiento = multer.diskStorage({
  destination: 'uploads/productos',
  filename: (req, file, cb) => {
    const nombre = crypto.randomUUID() + path.extname(file.originalname).toLowerCase();
    cb(null, nombre);
  },
});

export const subirImagen = multer({
  storage: almacenamiento,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const permitidos = ['image/jpeg', 'image/png', 'image/webp'];
    if (!permitidos.includes(file.mimetype)) {
      return cb(new ErrorHttp(415, 'Solo se permiten imágenes JPG, PNG o WebP'));
    }
    cb(null, true);
  },
});
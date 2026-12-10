import * as servicio from '../services/productos.service.js';
import { precioEnDolares } from '../services/tasas.service.js';

export async function subirFoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Adjunta un archivo en el campo "imagen"' });
    }
    const producto = await servicio.cambiarImagen(
      Number(req.params.id),
      `/imagenes/productos/${req.file.filename}`
    );
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

export async function precioUsd(req, res, next) {
  try {
    const producto = await servicio.buscarPorId(Number(req.params.id));
    const precio = await precioEnDolares(producto.precio);
    res.json({
      id: producto.id,
      nombre: producto.nombre,
      ...precio,
    });
  } catch (error) {
    next(error);
  }
}
import { prisma } from '../db.js';
   import { noEncontrado } from '../errores.js';

   export async function buscarPorId(id) {
     const producto = await prisma.producto.findUnique({ where: { id } });
     if (!producto) throw noEncontrado('Producto no encontrado');
     return producto;
   }

   export async function cambiarImagen(id, imagenUrl) {
     await buscarPorId(id);
     return prisma.producto.update({
       where: { id },
       data: { imagenUrl },
     });
   }
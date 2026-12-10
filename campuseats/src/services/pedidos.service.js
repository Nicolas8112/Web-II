import { prisma } from '../db.js';
import { conflicto, noEncontrado } from '../errores.js';
import { enviarConfirmacionPedido } from './email.service.js';
import { enviarSms } from './sms/index.js';

// Qué relaciones acompañan a un pedido al leerlo.
// El usuario va SIEMPRE con select: el passwordHash nunca sale en una respuesta.
const conDetalle = {
  usuario: { select: { id: true, nombre: true, email: true } },
  items: { include: { producto: { select: { id: true, nombre: true } } } },
};

export async function crearPedido(usuarioId, items) {
  const pedido = await prisma.$transaction(async (tx) => {
    const usuario = await tx.usuario.findUnique({ where: { id: usuarioId } });
    if (!usuario) throw noEncontrado(`Usuario ${usuarioId} no existe`);

    let total = 0;
    const itemsParaCrear = [];

    for (const item of items) {
      const producto = await tx.producto.findUnique({ where: { id: item.productoId } });
      if (!producto) throw noEncontrado(`Producto ${item.productoId} no existe`);

      const { count } = await tx.producto.updateMany({
        where: { id: producto.id, stock: { gte: item.cantidad } },
        data: { stock: { decrement: item.cantidad } },
      });

      if (count === 0) {
        throw conflicto(`Stock insuficiente de "${producto.nombre}": se piden ${item.cantidad}`);
      }

      total += producto.precio * item.cantidad;
      itemsParaCrear.push({
        productoId: producto.id,
        cantidad: item.cantidad,
        precioUnitario: producto.precio,
      });
    }

    return tx.pedido.create({
      data: {
        usuarioId,
        total,
        items: { create: itemsParaCrear },
      },
      include: {
        usuario: { select: { nombre: true, email: true } },
        items: { include: { producto: { select: { nombre: true } } } },
      },
    });
  });

  // El correo va DESPUÉS del commit, sin await y con .catch() para no tumbar la venta
  enviarConfirmacionPedido(pedido.usuario.email, pedido).catch((err) => {
    console.error('No se pudo enviar el email de confirmación:', err.message || err.code);
  });

  return pedido;
}

export async function obtenerPedido(id, usuario) {
  const pedido = await prisma.pedido.findUnique({ where: { id }, include: conDetalle });
  if (!pedido) throw noEncontrado('Pedido no encontrado');

  // Un CLIENTE solo puede ver sus propios pedidos; el pedido ajeno "no existe" para él
  if (usuario.rol !== 'ADMIN' && pedido.usuarioId !== usuario.id) {
    throw noEncontrado('Pedido no encontrado');
  }

  return pedido;
}

export async function listarPedidos({ usuarioId, estado, pagina, porPagina, desde }) {
  const where = {
    usuarioId: usuarioId || undefined,
    estado: estado || undefined, // undefined = "sin filtro"
    creadoEn: desde ? { gte: new Date(desde) } : undefined,
  };

  const [datos, total] = await Promise.all([
    prisma.pedido.findMany({
      where,
      orderBy: { creadoEn: 'desc' },
      skip: (pagina - 1) * porPagina,
      take: porPagina,
      include: { usuario: { select: { nombre: true } }, items: true },
    }),
    prisma.pedido.count({ where }),
  ]);

  return {
    datos,
    paginacion: { pagina, porPagina, total, totalPaginas: Math.ceil(total / porPagina) },
  };
}

const ESTADOS_FINALES = ['ENTREGADO', 'CANCELADO'];

export async function cambiarEstado(id, estado) {
  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: { usuario: { select: { telefono: true } } },
  });
  if (!pedido) throw noEncontrado('Pedido no encontrado');
  if (ESTADOS_FINALES.includes(pedido.estado)) {
    throw conflicto(`Un pedido ${pedido.estado} ya no puede cambiar de estado`);
  }

  const actualizado = await prisma.pedido.update({
    where: { id },
    data: { estado },
  });

  if (estado === 'LISTO' && pedido.usuario.telefono) {
    enviarSms(pedido.usuario.telefono, `CampusEats: tu pedido #${id} está listo para recoger`)
      .catch((err) => console.error('No se pudo enviar el SMS:', err.message));
  }

  return actualizado;
}
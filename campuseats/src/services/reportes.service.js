import { prisma } from '../db.js';

export async function ventasDelDia() {
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);

  const where = {
    creadoEn: { gte: inicio },
    estado: { not: 'CANCELADO' },
  };

  const [resumen, agrupado] = await Promise.all([
    prisma.pedido.aggregate({
      _sum: { total: true },
      _count: true,
      where,
    }),
    prisma.pedidoItem.groupBy({
      by: ['productoId'],
      _sum: { cantidad: true },
      where: { pedido: where },
    }),
  ]);

  const ids = agrupado.map((g) => g.productoId);
  const productos = ids.length
    ? await prisma.producto.findMany({
        where: { id: { in: ids } },
        select: { id: true, nombre: true },
      })
    : [];

  const nombresPorId = Object.fromEntries(productos.map((p) => [p.id, p.nombre]));

  return {
    fecha: inicio.toISOString().slice(0, 10),
    totalVendido: resumen._sum.total ?? 0,
    pedidos: resumen._count,
    unidadesPorProducto: agrupado.map((g) => ({
      productoId: g.productoId,
      nombre: nombresPorId[g.productoId] ?? 'Desconocido',
      unidades: g._sum.cantidad ?? 0,
    })),
  };
}
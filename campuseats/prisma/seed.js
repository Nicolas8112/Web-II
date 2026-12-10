import bcrypt from 'bcrypt';
import { prisma } from '../src/db.js';

async function main() {
  const hashCliente = await bcrypt.hash('Cliente123!', 10);
  const hashAdmin = await bcrypt.hash('Admin123!', 10);

  await prisma.usuario.upsert({
    where: { email: 'ana@ucaldas.edu.co' },
    update: {
      passwordHash: hashCliente,
      telefono: '+573001234567',
    },
    create: {
      nombre: 'Ana Estudiante',
      email: 'ana@ucaldas.edu.co',
      passwordHash: hashCliente,
      rol: 'CLIENTE',
      telefono: '+573001234567',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'admin@ucaldas.edu.co' },
    update: { passwordHash: hashAdmin },
    create: {
      nombre: 'Admin CampusEats',
      email: 'admin@ucaldas.edu.co',
      passwordHash: hashAdmin,
      rol: 'ADMIN',
    },
  });

  const productos = [
    { nombre: 'Almuerzo del día', precio: 12000, stock: 25, categoria: 'Almuerzos' },
    { nombre: 'Jugo natural', precio: 4000, stock: 50, categoria: 'Bebidas' },
    { nombre: 'Café campesino', precio: 2500, stock: 100, categoria: 'Bebidas' },
    { nombre: 'Empanada', precio: 2000, stock: 40, categoria: 'Snacks' },
    { nombre: 'Sandwich de pollo', precio: 9500, stock: 15, categoria: 'Almuerzos' },
  ];

  for (const p of productos) {
    await prisma.producto.upsert({
      where: { nombre: p.nombre },
      update: { precio: p.precio, stock: p.stock },
      create: p,
    });
  }

  console.log('Seed completado: 2 usuarios y 5 productos');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
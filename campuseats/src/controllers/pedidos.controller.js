import * as servicio from '../services/pedidos.service.js';

export async function crear(req, res, next) {
  try {
    const pedido = await servicio.crearPedido(req.usuario.id, req.body.items);
    res.status(201).json(pedido);
  } catch (error) {
    next(error);
  }
}

export async function obtener(req, res, next) {
  try {
    const pedido = await servicio.obtenerPedido(Number(req.params.id), req.usuario);
    res.json(pedido);
  } catch (error) {
    next(error);
  }
}

export async function listar(req, res, next) {
  try {
    const resultado = await servicio.listarPedidos({
      estado: req.query.estado,
      pagina: Number(req.query.pagina) || 1,
      porPagina: Number(req.query.porPagina) || 10,
      desde: req.query.desde,
    });
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function cambiarEstado(req, res, next) {
  try {
    const pedido = await servicio.cambiarEstado(Number(req.params.id), req.body.estado);
    res.json(pedido);
  } catch (error) {
    next(error);
  }
}

export async function mios(req, res, next) {
  try {
    const resultado = await servicio.listarPedidos({
      usuarioId: req.usuario.id,
      estado: req.query.estado,
      pagina: Number(req.query.pagina) || 1,
      porPagina: Number(req.query.porPagina) || 10,
      desde: req.query.desde,
    });
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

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
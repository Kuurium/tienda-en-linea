const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const devolverStock = (items) =>
  Promise.all(items.map((i) =>
    Producto.updateOne({ _id: i.producto }, { $inc: { stock: i.cantidad } })));

// POST /pedidos  (solo cliente)
exports.crear = async (req, res) => {
  const descontados = [];
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido no tiene productos' });
    }

    // Se suman las cantidades repetidas para validar el stock contra el total pedido
    const cantidades = new Map();
    for (const item of items) {
      if (!item || !mongoose.isValidObjectId(item.producto)) {
        return res.status(400).json({ mensaje: 'Hay un producto no válido en el pedido' });
      }
      if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
        return res.status(400).json({ mensaje: 'Cada cantidad debe ser un entero mayor que 0' });
      }
      const id = String(item.producto).toLowerCase();
      cantidades.set(id, (cantidades.get(id) || 0) + item.cantidad);
    }

    // Primero se revisan TODOS los productos; todavía no se descuenta nada
    const lineas = [];
    for (const [id, cantidad] of cantidades) {
      const producto = await Producto.findById(id);
      if (!producto) {
        return res.status(404).json({ mensaje: 'Uno de los productos ya no existe' });
      }
      if (producto.stock < cantidad) {
        return res.status(400).json({ mensaje: `Stock insuficiente para ${producto.nombre}` });
      }
      lineas.push({ producto: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad });
    }

    // El filtro por stock evita vender de más si llegan dos pedidos al mismo tiempo
    for (const linea of lineas) {
      const resultado = await Producto.updateOne(
        { _id: linea.producto, stock: { $gte: linea.cantidad } },
        { $inc: { stock: -linea.cantidad } }
      );
      if (resultado.modifiedCount === 0) {
        await devolverStock(descontados);
        return res.status(400).json({ mensaje: `Stock insuficiente para ${linea.nombre}` });
      }
      descontados.push(linea);
    }

    const suma = lineas.reduce((acumulado, l) => acumulado + l.precio * l.cantidad, 0);
    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: lineas,
      total: Math.round(suma * 100) / 100
    });

    res.status(201).json(pedido);
  } catch (error) {
    console.error(error);
    await devolverStock(descontados).catch(console.error);
    res.status(500).json({ mensaje: 'Error al crear el pedido' });
  }
};

const ESTADOS_VALIDOS = ['pendiente', 'enviado', 'entregado'];

// GET /pedidos  (solo admin)
exports.listarTodos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los pedidos' });
  }
};

// PUT /pedidos/:id/estado  (solo admin)
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado } = req.body;

    if (!ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado inválido. Usa: pendiente, enviado o entregado' });
    }
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ mensaje: 'El id del pedido no es válido' });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true, runValidators: true }
    ).populate('usuario', 'nombre email');

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }
    res.status(200).json(pedido);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar el estado del pedido' });
  }
};

// GET /pedidos/mis-pedidos  (solo cliente)
exports.misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener los pedidos' });
  }
};

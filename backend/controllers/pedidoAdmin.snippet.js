// ============================================================
// PEGAR en controllers/pedidoController.js (junto a crear y misPedidos)
// Arriba del archivo asegúrate de tener:
//   const mongoose = require('mongoose');
//   const Pedido = require('../models/Pedido');
// ============================================================

const ESTADOS_VALIDOS = ['pendiente', 'enviado', 'entregado'];

// GET /pedidos  (solo admin)
const listarTodos = async (req, res) => {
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
const cambiarEstado = async (req, res) => {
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

// Agregar al module.exports:  listarTodos, cambiarEstado

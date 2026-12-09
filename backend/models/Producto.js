const mongoose = require('mongoose');

// Modelo de producto (Integrante 2).
// Los mensajes de las validaciones son los que recibe el frontend en { mensaje } cuando algo falla.
const productoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    validate: {
      validator: (valor) => valor > 0,
      message: 'El precio debe ser mayor que 0'
    }
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    trim: true
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    validate: {
      validator: Number.isInteger,
      message: 'El stock debe ser un número entero'
    }
  },
  // Ruta relativa de la foto, por ejemplo "uploads/1733700000000-123.jpg"
  imagen: {
    type: String,
    default: ''
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Producto', productoSchema);

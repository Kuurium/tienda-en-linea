const mongoose = require('mongoose');

// OJO: el password se encripta en el controlador (y en el seed) con bcryptjs.
// No se encripta aquí con un hook para evitar encriptarlo dos veces.
const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: [true, 'El password es obligatorio'] },
  rol: { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
  fechaRegistro: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Usuario', usuarioSchema);

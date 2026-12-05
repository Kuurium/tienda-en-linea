const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const generarToken = (usuario) =>
  jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '7d' });

const datosPublicos = (usuario) => ({
  id: usuario._id,
  nombre: usuario.nombre,
  email: usuario.email,
  rol: usuario.rol
});

// POST /auth/registro  (siempre crea un cliente)
exports.registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'El password debe tener al menos 6 caracteres' });
    }

    const existe = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existe) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({ nombre, email, password: passwordHash, rol: 'cliente' });

    res.status(201).json({ mensaje: 'Usuario registrado', usuario: datosPublicos(usuario) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar el usuario' });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y password son obligatorios' });
    }

    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() });
    const valido = usuario && (await bcrypt.compare(password, usuario.password));
    if (!valido) {
      return res.status(401).json({ mensaje: 'Email o password incorrectos' });
    }

    res.status(200).json({ token: generarToken(usuario), usuario: datosPublicos(usuario) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
};

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Producto = require('../models/Producto');

// ---------- Funciones de apoyo ----------

// Escapa los caracteres especiales para usar el texto del usuario dentro de una expresión regular
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ruta que se guarda en la base de datos, por ejemplo "uploads/1733700000000-123.jpg"
const rutaImagen = (archivo) => (archivo ? `uploads/${archivo.filename}` : null);

// Borra del disco una foto subida desde la API.
// Solo borra nombres creados por multer (fecha-número.ext): así nunca se borran
// las fotos del seed (mouse.jpg, teclado.png...), que el seed vuelve a usar.
const borrarImagen = (ruta) => {
  if (!ruta || !/^uploads\/\d+-\d+\.(jpg|png|webp)$/.test(ruta)) return;
  fs.unlink(path.join(__dirname, '..', ruta), () => {});
};

// Convierte los errores de Mongoose en un 400 con un mensaje claro.
// Devuelve true si ya respondió.
const responderErrorValidacion = (error, res) => {
  if (error.name === 'ValidationError') {
    const primero = Object.values(error.errors)[0];
    const mensaje = primero.name === 'CastError'
      ? `El campo ${primero.path} no tiene un valor válido`
      : primero.message;
    res.status(400).json({ mensaje });
    return true;
  }
  return false;
};

const idValido = (id) => mongoose.isValidObjectId(id);

// Campos que el administrador puede enviar
const CAMPOS = ['nombre', 'descripcion', 'precio', 'categoria', 'stock'];

// ---------- Controladores ----------

// GET /productos?buscar=texto&categoria=nombre   (pública)
exports.listar = async (req, res) => {
  try {
    const { buscar, categoria } = req.query;
    const filtro = {};

    // Texto dentro del nombre, sin distinguir mayúsculas
    if (typeof buscar === 'string' && buscar.trim()) {
      filtro.nombre = { $regex: escaparRegex(buscar.trim()), $options: 'i' };
    }
    // Categoría exacta, sin distinguir mayúsculas
    if (typeof categoria === 'string' && categoria.trim()) {
      filtro.categoria = { $regex: `^${escaparRegex(categoria.trim())}$`, $options: 'i' };
    }

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });
    res.status(200).json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener los productos' });
  }
};

// GET /productos/categorias   (pública) -> ["accesorios", "computadoras", ...]
exports.categorias = async (req, res) => {
  try {
    const categorias = await Producto.distinct('categoria');
    categorias.sort((a, b) => a.localeCompare(b, 'es'));
    res.status(200).json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las categorías' });
  }
};

// GET /productos/:id   (pública)
exports.obtener = async (req, res) => {
  try {
    if (!idValido(req.params.id)) {
      return res.status(400).json({ mensaje: 'El id del producto no es válido' });
    }
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.status(200).json(producto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener el producto' });
  }
};

// POST /productos   (solo admin, FormData con campo "imagen")
exports.crear = async (req, res) => {
  const nuevaImagen = rutaImagen(req.file);
  try {
    if (!nuevaImagen) {
      return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' });
    }

    const body = req.body || {};
    const datos = {};
    CAMPOS.forEach((campo) => { datos[campo] = body[campo]; });
    datos.imagen = nuevaImagen;

    const producto = await Producto.create(datos);
    res.status(201).json(producto);
  } catch (error) {
    borrarImagen(nuevaImagen); // si no se guardó el producto, la foto sobra
    if (responderErrorValidacion(error, res)) return;
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear el producto' });
  }
};

// PUT /productos/:id   (solo admin; la foto es opcional)
exports.actualizar = async (req, res) => {
  const nuevaImagen = rutaImagen(req.file);
  try {
    if (!idValido(req.params.id)) {
      borrarImagen(nuevaImagen);
      return res.status(400).json({ mensaje: 'El id del producto no es válido' });
    }

    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      borrarImagen(nuevaImagen);
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    // Solo se cambian los campos que llegan
    const body = req.body || {};
    CAMPOS.forEach((campo) => {
      if (body[campo] !== undefined) producto[campo] = body[campo];
    });

    // Si llega una foto nueva se reemplaza; si no, se conserva la anterior
    const imagenAnterior = producto.imagen;
    if (nuevaImagen) producto.imagen = nuevaImagen;

    await producto.save(); // save() vuelve a correr las validaciones del modelo

    if (nuevaImagen) borrarImagen(imagenAnterior);
    res.status(200).json(producto);
  } catch (error) {
    borrarImagen(nuevaImagen);
    if (responderErrorValidacion(error, res)) return;
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar el producto' });
  }
};

// DELETE /productos/:id   (solo admin)
exports.eliminar = async (req, res) => {
  try {
    if (!idValido(req.params.id)) {
      return res.status(400).json({ mensaje: 'El id del producto no es válido' });
    }
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    borrarImagen(producto.imagen);
    res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar el producto' });
  }
};

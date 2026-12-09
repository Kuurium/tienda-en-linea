const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Subida de fotos de productos con multer (Integrante 2).
// Uso en las rutas: upload.single('imagen')

const CARPETA = path.join(__dirname, '..', 'uploads');
const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB

// Tipos permitidos y la extensión con la que se guarda cada uno
const TIPOS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];

// Por si alguien borra la carpeta uploads/
fs.mkdirSync(CARPETA, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CARPETA),
  // Nombre único: fecha en milisegundos + número al azar + extensión
  filename: (req, file, cb) => {
    const aleatorio = Math.round(Math.random() * 1e9);
    cb(null, `${Date.now()}-${aleatorio}${TIPOS[file.mimetype]}`);
  }
});

// Solo deja pasar jpg, png y webp (se revisan el tipo y la extensión)
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (TIPOS[file.mimetype] && EXTENSIONES.includes(extension)) {
    cb(null, true);
  } else {
    const error = new Error('Solo se permiten imágenes JPG, PNG o WEBP');
    error.status = 400;
    cb(error);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: TAMANO_MAXIMO, files: 1 }
});

// Convierte los errores de la subida en un 400 con { mensaje }.
// Se pone al final del router de productos: router.use(manejarErrorUpload)
const manejarErrorUpload = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let mensaje = 'No se pudo subir la imagen';
    if (err.code === 'LIMIT_FILE_SIZE') mensaje = 'La imagen no puede pesar más de 2 MB';
    if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
      mensaje = 'Envía una sola foto en el campo "imagen"';
    }
    return res.status(400).json({ mensaje });
  }
  if (err.status === 400) {
    return res.status(400).json({ mensaje: err.message });
  }
  next(err); // cualquier otro error lo maneja app.js
};

module.exports = { upload, manejarErrorUpload };

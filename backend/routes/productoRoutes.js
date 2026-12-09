const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth');
const { soloAdmin } = require('../middlewares/rol');
const { upload, manejarErrorUpload } = require('../middlewares/upload');
const {
  listar,
  categorias,
  obtener,
  crear,
  actualizar,
  eliminar
} = require('../controllers/productoController');

// Públicas
router.get('/', listar);
router.get('/categorias', categorias); // antes de /:id, si no "categorias" se toma como id
router.get('/:id', obtener);

// Solo admin. El orden importa: token -> rol -> foto
router.post('/', verificarToken, soloAdmin, upload.single('imagen'), crear);
router.put('/:id', verificarToken, soloAdmin, upload.single('imagen'), actualizar);
router.delete('/:id', verificarToken, soloAdmin, eliminar);

// Errores de la foto (tipo o tamaño no permitido) -> 400 con { mensaje }
router.use(manejarErrorUpload);

module.exports = router;

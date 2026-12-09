const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth');
const { soloCliente } = require('../middlewares/rol');
const { crear, misPedidos } = require('../controllers/pedidoController');
const { soloCliente, soloAdmin } = require('../middlewares/rol');
const { crear, misPedidos, listarTodos, cambiarEstado } = require('../controllers/pedidoController');

router.post('/', verificarToken, soloCliente, crear);
router.get('/mis-pedidos', verificarToken, soloCliente, misPedidos); // antes de cualquier /:id

router.get('/', verificarToken, soloAdmin, listarTodos);
router.put('/:id/estado', verificarToken, soloAdmin, cambiarEstado);

module.exports = router;

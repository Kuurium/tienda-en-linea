const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth');
const { soloCliente } = require('../middlewares/rol');
const { crear, misPedidos } = require('../controllers/pedidoController');

router.post('/', verificarToken, soloCliente, crear);
router.get('/mis-pedidos', verificarToken, soloCliente, misPedidos); // antes de cualquier /:id

// TODO (Integrante 4): GET /, PUT /:id/estado

module.exports = router;

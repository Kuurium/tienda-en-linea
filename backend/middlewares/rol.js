// Usar SIEMPRE después de verificarToken.
// 403 si el rol del usuario no está permitido.
const permitirRoles = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' });
  }
  next();
};

module.exports = {
  permitirRoles,
  soloAdmin: permitirRoles('admin'),
  soloCliente: permitirRoles('cliente')
};

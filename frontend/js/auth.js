// Manejo de sesion en el navegador (token y usuario en localStorage).
const Sesion = {
  guardar(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  },
  token() { return localStorage.getItem('token'); },
  usuario() {
    try { return JSON.parse(localStorage.getItem('usuario')); } catch (e) { return null; }
  },
  esAdmin() { const u = this.usuario(); return !!u && u.rol === 'admin'; },
  cerrar() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
  },
  // Para paginas que exigen sesion (carrito al pedir, mis pedidos).
  // Uso: if (!Sesion.requiereLogin()) { /* se esta redirigiendo */ }
  requiereLogin() {
    if (!this.token()) { window.location.href = 'login.html'; return false; }
    return true;
  },
  // Para admin.html: sin sesion -> login; cliente -> inicio
  requiereAdmin() {
    if (!this.requiereLogin()) return false;
    if (!this.esAdmin()) { window.location.href = 'index.html'; return false; }
    return true;
  }
};

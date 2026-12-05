// Barra de navegacion segun el rol. Cada pagina incluye <nav id="navbar" class="navbar"></nav>
// y llama renderNavbar() al final.
function renderNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const usuario = Sesion.usuario();
  let html = '<a class="marca" href="index.html">Mi Tienda</a><a href="index.html">Catálogo</a>';

  if (!usuario) {
    html += '<a href="login.html">Iniciar sesión</a><a href="registro.html">Registrarse</a>';
  } else if (usuario.rol === 'admin') {
    html += '<a href="admin.html">Panel de administración</a>';
  } else {
    let cantidad = 0;
    try {
      cantidad = (JSON.parse(localStorage.getItem('carrito')) || []).reduce((s, i) => s + i.cantidad, 0);
    } catch (e) { /* carrito vacio o corrupto */ }
    html += '<a href="carrito.html">Carrito (' + cantidad + ')</a><a href="mis-pedidos.html">Mis pedidos</a>';
  }

  if (usuario) {
    html += '<span class="saludo">Hola, ' + escapeHtml(usuario.nombre) + '</span><button id="btn-salir">Salir</button>';
  }
  nav.innerHTML = html;
  const salir = document.getElementById('btn-salir');
  if (salir) salir.addEventListener('click', () => Sesion.cerrar());
}

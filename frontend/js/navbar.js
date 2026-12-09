const dibujarNavbar = () => {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const usuario = obtenerUsuario();
  let enlaces = '<a href="index.html">Catálogo</a>';

  if (!usuario){
    enlaces += '<a href="login.html">Iniciar sesión</a>';
    enlaces += '<a href="registro.html">Registrarse</a>';
  } else if (usuario.rol === 'admin'){
    enlaces += '<a href="admin.html">Panel de administración</a>';
    enlaces += '<span id="nombre-usuario"></span>';
    enlaces += '<button id="btn-salir">Cerrar sesión</button>';
  } else {
    enlaces += '<a href="carrito.html">Carrito</a>';
    enlaces += '<a href="mis-pedidos.html">Mis pedidos</a>';
    enlaces += '<span id="nombre-usuario"></span>';
    enlaces += '<button id="btn-salir">Cerrar sesión</button>';
  }
  nav.innerHTML = enlaces;

  if (usuario) {
    document.getElementById('nombre-usuario').textContent = usuario.nombre;
    document.getElementById('btn-salir').addEventListener('click', cerrarSesion);
  }
};

dibujarNavbar();
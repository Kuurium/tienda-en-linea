const formulario = document.getElementById('form-login');
const mensaje = document.getElementById('mensaje');
const boton = document.getElementById('btn-login');

const mostrarMensaje = (texto, tipo) => {
  mensaje.textContent = texto;
  mensaje.className = tipo;
};

const destinoSegunRol = (usuario) =>
  usuario.rol === 'admin' ? 'admin.html' : 'index.html';

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarMensaje('', '');

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email || !password) {
    mostrarMensaje('Escribe tu correo y tu contraseña', 'error');
    return;
  }

  boton.disabled = true;
  localStorage.removeItem('token');
  try {
    const datos = await apiFetch('/auth/login', {
      method: 'POST',
      cuerpo: { email, password }
    });
    guardarSesion(datos.token, datos.usuario);
    window.location.href = destinoSegunRol(datos.usuario);
  } catch (err) {
    mostrarMensaje(err.message, 'error');
    boton.disabled = false;
  }
});

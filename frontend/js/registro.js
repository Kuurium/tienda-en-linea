const formulario = document.getElementById('form-registro');
const mensaje = document.getElementById('mensaje');
const boton = document.getElementById('btn-registro');

const mostrarMensaje = (texto, tipo) => {
  mensaje.textContent = texto;
  mensaje.className = tipo;
};

const validar = (nombre, email, password, confirmar) => {
  if (!nombre || !email || !password || !confirmar) {
    return 'Todos los campos son obligatorios';
  }
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formatoEmail.test(email)) {
    return 'Escribe un correo electrónico válido';
  }
  if (password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres';
  }
  if (password !== confirmar) {
    return 'Las contraseñas no coinciden';
  }
  return null;
};

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarMensaje('', '');

  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmar = document.getElementById('confirmar').value;

  const error = validar(nombre, email, password, confirmar);
  if (error) {
    mostrarMensaje(error, 'error');
    return;
  }

  boton.disabled = true;
  try {
    await apiFetch('/auth/registro', {
      method: 'POST',
      cuerpo: { nombre, email, password }
    });
    mostrarMensaje('Cuenta creada. Redirigiendo al inicio de sesión...', 'exito');
    setTimeout(() => { window.location.href = 'login.html'; }, 1500);
  } catch (err) {
    mostrarMensaje(err.message, 'error');
    boton.disabled = false;
  }
});
renderNavbar();

document.getElementById('form-registro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = document.getElementById('error');
  error.textContent = '';
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmar = document.getElementById('confirmar').value;

  if (!nombre || !email || !password) { error.textContent = 'Todos los campos son obligatorios'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = 'El email no es válido'; return; }
  if (password.length < 6) { error.textContent = 'La contraseña debe tener al menos 6 caracteres'; return; }
  if (password !== confirmar) { error.textContent = 'Las contraseñas no coinciden'; return; }

  try {
    await apiFetch('/auth/registro', { method: 'POST', body: { nombre, email, password } });
    window.location.href = 'login.html?registrado=1';
  } catch (err) {
    error.textContent = err.message;
  }
});

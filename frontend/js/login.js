renderNavbar();

if (new URLSearchParams(window.location.search).get('registrado')) {
  document.getElementById('aviso').textContent = 'Cuenta creada. Ya puedes iniciar sesión.';
}

document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = document.getElementById('error');
  error.textContent = '';
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email || !password) { error.textContent = 'Completa el email y la contraseña'; return; }

  try {
    const { token, usuario } = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
    Sesion.guardar(token, usuario);
    window.location.href = usuario.rol === 'admin' ? 'admin.html' : 'index.html';
  } catch (err) {
    error.textContent = err.message;
  }
});

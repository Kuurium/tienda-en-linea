// Utilidades comunes del frontend (Integrante 1). Se carga en TODAS las páginas:
// <script src="js/api.js"></script>
const API_URL = 'http://localhost:3000';

const guardarSesion = (token, usuario) => {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
};

const obtenerToken = () => localStorage.getItem('token');

const obtenerUsuario = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch (error) {
    return null;
  }
};

const cerrarSesion = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = 'login.html';
};

// Redirige al login si no hay sesión. Si se pasa un rol, también verifica el rol.
// Uso: requiereSesion();  o  requiereSesion('admin');
const requiereSesion = (rol) => {
  const usuario = obtenerUsuario();
  if (!obtenerToken() || !usuario) {
    window.location.href = 'login.html';
    return false;
  }
  if (rol && usuario.rol !== rol) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
};

// Wrapper de fetch: agrega el token y convierte los errores en excepciones con mensaje.
// - Si "cuerpo" es FormData (subida de fotos) NO se pone Content-Type.
// Uso: const datos = await apiFetch('/productos'); 
//      await apiFetch('/pedidos', { method: 'POST', cuerpo: { items } });
const apiFetch = async (ruta, { method = 'GET', cuerpo } = {}) => {
  const headers = {};
  const token = obtenerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const opciones = { method, headers };
  if (cuerpo instanceof FormData) {
    opciones.body = cuerpo;
  } else if (cuerpo !== undefined) {
    headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, opciones);
  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      cerrarSesion();
    }
    throw new Error(datos.mensaje || 'Error en la petición');
  }
  return datos;
};

const urlImagen = (ruta) => {
  if (!ruta) return '';
  if (ruta.startsWith('http')) return ruta;
  return `${API_URL}/${ruta}`;
};

const escapeHtml = (texto) =>
  String(texto ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

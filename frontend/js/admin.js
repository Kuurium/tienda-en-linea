(function () {
  // Solo admin: si no hay sesión va al login; si es cliente lo redirige.
  if (requiereSesion('admin') === false) return;

  const ESTADOS = ['pendiente', 'enviado', 'entregado'];
  let productos = [];
  let editandoId = null;
  let idPorEliminar = null;

  // ---------- Utilidades ----------
  const $ = (id) => document.getElementById(id);

  function esc(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function dinero(n) { return '$' + Number(n || 0).toFixed(2); }

  function mostrarMensaje(el, texto, tipo) {
    el.textContent = texto;
    el.className = 'admin-mensaje ' + (tipo === 'ok' ? 'admin-ok' : 'admin-error');
    el.hidden = false;
    if (tipo === 'ok') setTimeout(() => { el.hidden = true; }, 4000);
  }

  function ocultarMensaje(el) { el.hidden = true; }

  // ---------- Pestañas ----------
  document.querySelectorAll('.admin-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach((b) => b.classList.remove('activa'));
      btn.classList.add('activa');
      const seccion = btn.dataset.seccion;
      $('seccion-productos').hidden = seccion !== 'productos';
      $('seccion-pedidos').hidden = seccion !== 'pedidos';
      if (seccion === 'pedidos') cargarPedidos();
    });
  });

  // ---------- Productos: listar ----------
  async function cargarProductos() {
    try {
      productos = await apiFetch('/productos');
      renderProductos();
      cargarCategorias();
    } catch (error) {
      mostrarMensaje($('msg-producto'), error.message || 'No se pudieron cargar los productos', 'error');
    }
  }

  function renderProductos() {
    const tbody = $('tabla-productos');
    if (!productos.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="admin-vacio">No hay productos registrados.</td></tr>';
      return;
    }
    tbody.innerHTML = productos.map((p) => `
      <tr>
        <td><img class="admin-miniatura" src="${esc(urlImagen(p.imagen))}" alt="${esc(p.nombre)}"></td>
        <td>${esc(p.nombre)}</td>
        <td>${esc(p.categoria)}</td>
        <td>${dinero(p.precio)}</td>
        <td>${esc(p.stock)}</td>
        <td class="admin-acciones">
          <button type="button" class="admin-btn" data-accion="editar" data-id="${esc(p._id)}">Editar</button>
          <button type="button" class="admin-btn admin-btn-peligro" data-accion="eliminar" data-id="${esc(p._id)}">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  async function cargarCategorias() {
    try {
      const categorias = await apiFetch('/productos/categorias');
      $('lista-categorias').innerHTML = categorias.map((c) => `<option value="${esc(c)}">`).join('');
    } catch (e) {
      // Endpoint opcional: si no existe, el campo sigue funcionando como texto libre.
      const unicas = [...new Set(productos.map((p) => p.categoria))];
      $('lista-categorias').innerHTML = unicas.map((c) => `<option value="${esc(c)}">`).join('');
    }
  }

  // ---------- Productos: crear / editar ----------
  const form = $('form-producto');

  function salirDeEdicion() {
    editandoId = null;
    form.reset();
    $('form-titulo').textContent = 'Nuevo producto';
    $('btn-guardar').textContent = 'Crear producto';
    $('btn-cancelar').hidden = true;
    $('foto-ayuda').textContent = '(obligatoria al crear)';
  }

  function entrarEnEdicion(producto) {
    editandoId = producto._id;
    form.nombre.value = producto.nombre;
    form.categoria.value = producto.categoria;
    form.precio.value = producto.precio;
    form.stock.value = producto.stock;
    form.descripcion.value = producto.descripcion;
    form.imagen.value = '';
    $('form-titulo').textContent = 'Editar producto';
    $('btn-guardar').textContent = 'Guardar cambios';
    $('btn-cancelar').hidden = false;
    $('foto-ayuda').textContent = '(opcional: si no eliges una, se conserva la actual)';
    ocultarMensaje($('msg-producto'));
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('btn-cancelar').addEventListener('click', salirDeEdicion);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('msg-producto');
    ocultarMensaje(msg);

    const archivo = form.imagen.files[0];
    if (!editandoId && !archivo) {
      return mostrarMensaje(msg, 'Debes seleccionar una foto para el producto', 'error');
    }

    const datos = new FormData(form);
    if (!archivo) datos.delete('imagen'); // al editar la foto es opcional

    const btn = $('btn-guardar');
    btn.disabled = true;
    try {
      if (editandoId) {
        await apiFetch('/productos/' + editandoId, { method: 'PUT', cuerpo: datos });
        mostrarMensaje(msg, 'Producto actualizado correctamente', 'ok');
      } else {
        await apiFetch('/productos', { method: 'POST', cuerpo: datos });
        mostrarMensaje(msg, 'Producto creado correctamente', 'ok');
      }
      salirDeEdicion();
      await cargarProductos();
    } catch (error) {
      mostrarMensaje(msg, error.message || 'No se pudo guardar el producto', 'error');
    } finally {
      btn.disabled = false;
    }
  });

  // ---------- Productos: editar / eliminar (delegación) ----------
  $('tabla-productos').addEventListener('click', (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;
    const producto = productos.find((p) => p._id === boton.dataset.id);
    if (!producto) return;

    if (boton.dataset.accion === 'editar') {
      entrarEnEdicion(producto);
    } else {
      idPorEliminar = producto._id;
      $('confirmar-texto').textContent = `¿Seguro que quieres eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`;
      $('confirmar').hidden = false;
    }
  });

  $('confirmar-no').addEventListener('click', () => {
    idPorEliminar = null;
    $('confirmar').hidden = true;
  });

  $('confirmar-si').addEventListener('click', async () => {
    const msg = $('msg-producto');
    const id = idPorEliminar;
    idPorEliminar = null;
    $('confirmar').hidden = true;
    if (!id) return;
    try {
      const resp = await apiFetch('/productos/' + id, { method: 'DELETE' });
      if (editandoId === id) salirDeEdicion();
      mostrarMensaje(msg, (resp && resp.mensaje) || 'Producto eliminado', 'ok');
      await cargarProductos();
    } catch (error) {
      mostrarMensaje(msg, error.message || 'No se pudo eliminar el producto', 'error');
    }
  });

  // ---------- Pedidos ----------
  async function cargarPedidos() {
    const tbody = $('tabla-pedidos');
    try {
      const pedidos = await apiFetch('/pedidos');
      if (!pedidos.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="admin-vacio">Todavía no hay pedidos.</td></tr>';
        return;
      }
      tbody.innerHTML = pedidos.map((p) => {
        const cliente = p.usuario
          ? `${esc(p.usuario.nombre)}<br><small>${esc(p.usuario.email)}</small>`
          : '<em>Usuario eliminado</em>';
        const items = (p.items || []).map((i) => `${esc(i.nombre)} × ${esc(i.cantidad)}`).join('<br>');
        const opciones = ESTADOS.map((est) =>
          `<option value="${est}"${est === p.estado ? ' selected' : ''}>${est}</option>`).join('');
        return `
          <tr>
            <td>${cliente}</td>
            <td>${esc(new Date(p.fecha).toLocaleString('es-DO'))}</td>
            <td>${items}</td>
            <td>${dinero(p.total)}</td>
            <td><select class="admin-estado estado-${esc(p.estado)}" data-id="${esc(p._id)}">${opciones}</select></td>
          </tr>`;
      }).join('');
    } catch (error) {
      mostrarMensaje($('msg-pedido'), error.message || 'No se pudieron cargar los pedidos', 'error');
    }
  }

  $('tabla-pedidos').addEventListener('change', async (e) => {
    const select = e.target.closest('select.admin-estado');
    if (!select) return;
    const msg = $('msg-pedido');
    select.disabled = true;
    try {
      await apiFetch(`/pedidos/${select.dataset.id}/estado`, {
        method: 'PUT',
        cuerpo: { estado: select.value }
      });
      select.className = 'admin-estado estado-' + select.value;
      mostrarMensaje(msg, 'Estado actualizado a "' + select.value + '"', 'ok');
    } catch (error) {
      mostrarMensaje(msg, error.message || 'No se pudo cambiar el estado', 'error');
      await cargarPedidos(); // restaura el valor real
    } finally {
      select.disabled = false;
    }
  });

  // ---------- Inicio ----------
  cargarProductos();
})();

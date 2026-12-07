// Historial de pedidos del cliente (Integrante 3)
const contenedor = document.getElementById('lista-pedidos');
const mensaje = document.getElementById('mensaje');

const cargarPedidos = async () => {
  try {
    const pedidos = await apiFetch('/pedidos/mis-pedidos');

    if (pedidos.length === 0) {
      contenedor.innerHTML = '<p>Todavía no tienes pedidos. <a href="index.html">Ver catálogo</a></p>';
      return;
    }

    contenedor.innerHTML = pedidos.map((p) => `
      <article class="pedido">
        <header>
          <h2>${escapeHtml(new Date(p.fecha).toLocaleString('es'))}</h2>
          <span class="pedido-estado ${escapeHtml(p.estado)}">${escapeHtml(p.estado)}</span>
        </header>
        <ul>
          ${p.items.map((i) => `<li>${escapeHtml(i.nombre)} × ${Number(i.cantidad)}</li>`).join('')}
        </ul>
        <p class="pedido-total">Total: $${Number(p.total).toFixed(2)}</p>
      </article>`).join('');
  } catch (error) {
    mensaje.textContent = error.message;
  }
};

if (requiereSesion('cliente')) {
  cargarPedidos();
}

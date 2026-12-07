// Pantalla del carrito (Integrante 3)
const lista = document.getElementById('lista-carrito');
const resumen = document.getElementById('resumen-carrito');
const mensaje = document.getElementById('mensaje');
const boton = document.getElementById('btn-pedido');

const dibujarCarrito = () => {
  const carrito = leerCarrito();
  resumen.hidden = carrito.length === 0;

  if (carrito.length === 0) {
    lista.innerHTML = '<p>Tu carrito está vacío. <a href="index.html">Ver catálogo</a></p>';
    return;
  }

  lista.innerHTML = carrito.map((i) => `
    <article class="carrito-item" data-id="${escapeHtml(i.producto)}">
      <img src="${escapeHtml(urlImagen(i.imagen))}" alt="${escapeHtml(i.nombre)}">
      <div>
        <h2>${escapeHtml(i.nombre)}</h2>
        <p>$${Number(i.precio).toFixed(2)}</p>
      </div>
      <label>Cantidad
        <input type="number" min="1" step="1" value="${Number(i.cantidad)}">
      </label>
      <button type="button" class="carrito-quitar">Quitar</button>
    </article>`).join('');

  document.getElementById('total').textContent = `$${totalCarrito().toFixed(2)}`;
};

lista.addEventListener('change', (evento) => {
  const item = evento.target.closest('.carrito-item');
  if (!item) return;
  mensaje.textContent = '';
  cambiarCantidad(item.dataset.id, Number(evento.target.value)); // un valor no válido se ignora
  dibujarCarrito();
});

lista.addEventListener('click', (evento) => {
  if (!evento.target.matches('.carrito-quitar')) return;
  mensaje.textContent = '';
  quitarDelCarrito(evento.target.closest('.carrito-item').dataset.id);
  dibujarCarrito();
});

boton.addEventListener('click', async () => {
  mensaje.textContent = '';
  boton.disabled = true;
  try {
    const items = leerCarrito().map(({ producto, cantidad }) => ({ producto, cantidad }));
    await apiFetch('/pedidos', { method: 'POST', cuerpo: { items } });
    vaciarCarrito();
    window.location.href = 'mis-pedidos.html';
  } catch (error) {
    mensaje.textContent = error.message;
    boton.disabled = false;
  }
});

if (requiereSesion('cliente')) {
  dibujarCarrito();
}

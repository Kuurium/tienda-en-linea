// Detalle del producto: lee ?id= de la URL (Integrante 2)
const aviso = document.getElementById('aviso');
const articulo = document.getElementById('producto');
const campoCantidad = document.getElementById('cantidad');
const botonAgregar = document.getElementById('btn-agregar');
const mensajeCompra = document.getElementById('mensaje-compra');

let producto = null;

const mostrarAviso = (texto) => {
  articulo.hidden = true;
  aviso.textContent = texto;
  aviso.hidden = false;
};

const mostrarMensaje = (texto, clase) => {
  mensajeCompra.className = clase;
  mensajeCompra.textContent = texto;
};

const dibujarProducto = () => {
  document.title = `${producto.nombre} - Tienda en línea`;
  const imagen = document.getElementById('detalle-imagen');
  imagen.src = urlImagen(producto.imagen);
  imagen.alt = producto.nombre;
  document.getElementById('detalle-categoria').textContent = producto.categoria;
  document.getElementById('detalle-nombre').textContent = producto.nombre;
  document.getElementById('detalle-precio').textContent = `$${Number(producto.precio).toFixed(2)}`;
  document.getElementById('detalle-descripcion').textContent = producto.descripcion;

  const stock = document.getElementById('detalle-stock');
  const disponible = producto.stock > 0;
  stock.textContent = disponible ? `Stock disponible: ${producto.stock}` : 'Producto agotado';
  stock.classList.toggle('sin-stock', !disponible);

  const usuario = obtenerUsuario();
  if (usuario && usuario.rol === 'admin') {
    // El admin no compra: solo ve la información
    document.getElementById('zona-compra').hidden = true;
  } else if (!disponible) {
    campoCantidad.disabled = true;
    botonAgregar.disabled = true;
    botonAgregar.textContent = 'Agotado';
    mostrarMensaje('Este producto no tiene stock por ahora.', 'error');
  } else {
    campoCantidad.max = producto.stock;
  }

  aviso.hidden = true;
  articulo.hidden = false;
};

const cargarProducto = async () => {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    mostrarAviso('No se indicó qué producto mostrar.');
    return;
  }
  try {
    producto = await apiFetch(`/productos/${encodeURIComponent(id)}`);
    dibujarProducto();
  } catch (error) {
    mostrarAviso(error.message);
  }
};

botonAgregar.addEventListener('click', () => {
  if (!producto) return;
  if (!obtenerToken()) {
    window.location.href = 'login.html';
    return;
  }

  const cantidad = Number(campoCantidad.value);
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mostrarMensaje('La cantidad debe ser un número entero mayor que 0.', 'error');
    return;
  }

  const enCarrito = leerCarrito().find((i) => i.producto === producto._id);
  const yaTiene = enCarrito ? enCarrito.cantidad : 0;
  if (yaTiene + cantidad > producto.stock) {
    mostrarMensaje(
      yaTiene >= producto.stock
        ? 'Ya tienes en el carrito todo el stock disponible.'
        : `Solo puedes agregar ${producto.stock - yaTiene} más (stock: ${producto.stock}).`,
      'error'
    );
    return;
  }

  agregarAlCarrito(producto, cantidad);
  mostrarMensaje(`Se agregaron ${cantidad} al carrito.`, 'exito');
});

cargarProducto();

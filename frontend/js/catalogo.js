// Catálogo: tarjetas, buscador por nombre y filtro por categoría (Integrante 2)
const lista = document.getElementById('lista-productos');
const aviso = document.getElementById('aviso');
const mensajeCarrito = document.getElementById('mensaje-carrito');
const campoBuscar = document.getElementById('buscar');
const selectCategoria = document.getElementById('categoria');

const usuarioActual = obtenerUsuario();
const esAdmin = !!usuarioActual && usuarioActual.rol === 'admin';

let productos = [];
let temporizador = null;
let numeroPeticion = 0; // evita que una respuesta lenta pise a una más nueva

const formatoPrecio = (n) => `$${Number(n).toFixed(2)}`;

const dibujarProductos = () => {
  if (productos.length === 0) {
    lista.innerHTML = '';
    aviso.textContent = 'No se encontraron productos con esos filtros.';
    aviso.hidden = false;
    return;
  }
  aviso.hidden = true;

  lista.innerHTML = productos.map((p) => {
    const agotado = !(p.stock > 0);
    const boton = esAdmin
      ? ''
      : `<button type="button" class="boton" data-id="${escapeHtml(p._id)}"${agotado ? ' disabled' : ''}>
           ${agotado ? 'Agotado' : 'Agregar al carrito'}
         </button>`;
    return `
      <article class="tarjeta">
        <a href="detalle.html?id=${encodeURIComponent(p._id)}" class="tarjeta-enlace">
          <img src="${escapeHtml(urlImagen(p.imagen))}" alt="${escapeHtml(p.nombre)}" loading="lazy">
          <span class="tarjeta-categoria">${escapeHtml(p.categoria)}</span>
          <h2>${escapeHtml(p.nombre)}</h2>
        </a>
        <p class="tarjeta-precio">${formatoPrecio(p.precio)}</p>
        <p class="tarjeta-stock${agotado ? ' sin-stock' : ''}">${agotado ? 'Sin stock' : `${Number(p.stock)} disponibles`}</p>
        ${boton}
      </article>`;
  }).join('');
};

const cargarProductos = async () => {
  const miPeticion = ++numeroPeticion;
  const params = new URLSearchParams();
  const texto = campoBuscar.value.trim();
  if (texto) params.set('buscar', texto);
  if (selectCategoria.value) params.set('categoria', selectCategoria.value);
  const consulta = params.toString();

  try {
    const datos = await apiFetch(`/productos${consulta ? `?${consulta}` : ''}`);
    if (miPeticion !== numeroPeticion) return;
    productos = datos;
    dibujarProductos();
  } catch (error) {
    if (miPeticion !== numeroPeticion) return;
    productos = [];
    lista.innerHTML = '';
    aviso.textContent = `No se pudieron cargar los productos: ${error.message}`;
    aviso.hidden = false;
  }
};

const cargarCategorias = async () => {
  try {
    const categorias = await apiFetch('/productos/categorias');
    categorias.forEach((c) => {
      const opcion = document.createElement('option');
      opcion.value = c;
      opcion.textContent = c;
      selectCategoria.appendChild(opcion);
    });
  } catch (error) {
    // Sin categorías el catálogo sigue funcionando, solo sin ese filtro
    selectCategoria.disabled = true;
  }
};

campoBuscar.addEventListener('input', () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(cargarProductos, 300);
});

selectCategoria.addEventListener('change', cargarProductos);

document.getElementById('filtros').addEventListener('submit', (e) => {
  e.preventDefault();
  clearTimeout(temporizador);
  cargarProductos();
});

document.getElementById('btn-limpiar').addEventListener('click', () => {
  campoBuscar.value = '';
  selectCategoria.value = '';
  cargarProductos();
});

lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-id]');
  if (!boton) return;

  if (!obtenerToken()) {
    window.location.href = 'login.html';
    return;
  }

  const producto = productos.find((p) => p._id === boton.dataset.id);
  if (!producto) return;

  const enCarrito = leerCarrito().find((i) => i.producto === producto._id);
  if (enCarrito && enCarrito.cantidad >= producto.stock) {
    mensajeCarrito.className = 'catalogo-mensaje error';
    mensajeCarrito.textContent = `Ya tienes en el carrito todo el stock disponible de ${producto.nombre}.`;
    return;
  }

  agregarAlCarrito(producto);
  mensajeCarrito.className = 'catalogo-mensaje exito';
  mensajeCarrito.textContent = `${producto.nombre} se agregó al carrito.`;
});

cargarCategorias();
cargarProductos();

// Carrito en localStorage (Integrante 3). No toca el DOM: se puede cargar en cualquier página.
// <script src="js/carrito.js"></script>  (después de api.js)
// Cada elemento: { producto, nombre, precio, imagen, cantidad }

const leerCarrito = () => {
  try {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    return Array.isArray(carrito) ? carrito : [];
  } catch (error) {
    return [];
  }
};

const guardarCarrito = (carrito) => localStorage.setItem('carrito', JSON.stringify(carrito));

// producto: el objeto que devuelve la API (con _id y stock)
const agregarAlCarrito = (producto, cantidad = 1) => {
  const carrito = leerCarrito();
  const existente = carrito.find((i) => i.producto === producto._id);
  const nueva = Math.min((existente ? existente.cantidad : 0) + cantidad, producto.stock ?? Infinity);
  if (!Number.isInteger(nueva) || nueva <= 0) return;

  if (existente) {
    existente.cantidad = nueva;
  } else {
    const { _id, nombre, precio, imagen } = producto;
    carrito.push({ producto: _id, nombre, precio, imagen, cantidad: nueva });
  }
  guardarCarrito(carrito);
};

const cambiarCantidad = (id, cantidad) => {
  if (!Number.isInteger(cantidad) || cantidad <= 0) return;
  guardarCarrito(leerCarrito().map((i) => (i.producto === id ? { ...i, cantidad } : i)));
};

const quitarDelCarrito = (id) => guardarCarrito(leerCarrito().filter((i) => i.producto !== id));

const vaciarCarrito = () => localStorage.removeItem('carrito');

const totalCarrito = () => leerCarrito().reduce((total, i) => total + i.precio * i.cantidad, 0);

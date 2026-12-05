# Guía del equipo

## 1. Cómo arrancar (todos)

```bash
git clone <URL_DEL_REPO>
cd <carpeta-del-repo>/backend
npm install
cp .env.example .env      # completar MONGODB_URI, PORT, JWT_SECRET
npm run dev
```

Abrir http://localhost:3000. El `JWT_SECRET` puede ser distinto en cada computadora.
**Nunca subir el archivo `.env`.**

## 2. Flujo de Git (obligatorio: cada uno debe tener commits propios)

1. `main` solo tiene código que funciona. **Nadie hace push directo a `main`.**
2. Cada integrante trabaja en su rama:
   - Integrante 1: `feature/auth`
   - Integrante 2: `feature/productos`
   - Integrante 3: `feature/pedidos`
   - Integrante 4: `feature/admin-docs`
3. Crear la rama: `git checkout -b feature/tu-rama`
4. Commits pequeños y frecuentes, con mensajes claros: `git commit -m "Agrega filtro por categoria en GET /productos"`
5. Subir: `git push -u origin feature/tu-rama`
6. Abrir Pull Request hacia `main` en GitHub; otro integrante lo revisa y lo aprueba.
7. Antes de empezar a trabajar cada día: `git checkout main && git pull`, luego `git checkout tu-rama && git merge main`.

Para evitar conflictos, **cada quien edita solo sus archivos**. Si necesitas cambiar un archivo de otra persona, avísale.

## 3. Contrato entre todos (no cambiar sin avisar al grupo)

- **Errores:** `{ "mensaje": "texto claro" }` con el código HTTP correcto (400, 401, 403, 404, 409).
- **Token:** header `Authorization: Bearer <token>`. El frontend ya lo agrega con `apiFetch()`.
- **Middlewares:** `verificarToken` (`middlewares/auth.js`) y `permitirRoles('admin')` (`middlewares/rol.js`). Después de `verificarToken`, el usuario queda en `req.usuario = { id, rol }`.
  ```js
  router.post('/', verificarToken, permitirRoles('admin'), crearProducto);
  router.post('/', verificarToken, permitirRoles('cliente'), crearPedido);
  ```
- **Producto en JSON:** `_id, nombre, descripcion, precio, categoria, stock, imagen, fechaCreacion`.
  `imagen` guarda una ruta como `uploads/mouse.jpg` (o una URL pública). En el frontend usar `urlImagen(producto.imagen)`.
- **Crear pedido:** el frontend envía `{ "items": [ { "producto": "<id>", "cantidad": 2 } ] }`. El backend toma nombre y precio de la base de datos y calcula el total.
- **localStorage:** `token`, `usuario` (JSON con id, nombre, email, rol) y `carrito` (arreglo de `{ productoId, nombre, precio, imagen, cantidad }`).
- **Frontend compartido** (ya hecho, solo usarlo): `js/api.js` (`apiFetch`, `urlImagen`, `escapeHtml`), `js/auth.js` (`Sesion`), `js/navbar.js` (`renderNavbar`), `css/styles.css`. Cada página incluye los tres scripts y llama a `renderNavbar()`.
- **Estilos:** cada quien agrega los suyos al final de `styles.css` en una sección con su nombre, o crea su propio CSS (por ejemplo `css/catalogo.css`).

## 4. Tareas por integrante

### Integrante 1: Autenticación y usuarios — `feature/auth`
Ya incluido en el repo base: modelo Usuario, registro, login, middlewares y pantallas de login/registro.
Pendiente: probar todo con Postman (401 sin token, 403 con rol incorrecto) y pulir validaciones.

### Integrante 2: Productos y catálogo — `feature/productos`
Archivos propios: `models/Producto.js`, `controllers/productoController.js`, `routes/productoRoutes.js`, `middlewares/upload.js`, `frontend/index.html`, `frontend/producto.html` y sus JS.
- Modelo: nombre, descripcion, precio (> 0), categoria, stock (entero ≥ 0), imagen, fechaCreacion.
- CRUD completo; `GET /productos?buscar=&categoria=`; POST y PUT con foto usando multer (carpeta `backend/uploads/`).
- Catálogo con tarjetas (foto, nombre, precio, botón agregar), buscador y filtro; detalle con foto, descripción, precio y stock.
- **Entregable para el commit:** CRUD probado en Postman con foto, búsqueda y filtro funcionando, catálogo y detalle visibles.

### Integrante 3: Carrito y pedidos — `feature/pedidos`
Archivos propios: `models/Pedido.js`, `controllers/pedidoController.js` (crear y mis-pedidos), `frontend/carrito.html`, `frontend/mis-pedidos.html` y sus JS.
- Modelo: usuario (ref), items (producto, nombre, precio, cantidad), total, estado (`pendiente` | `enviado` | `entregado`), fecha.
- `POST /pedidos`: recalcular el total con precios de la BD, descontar stock, 400 con mensaje claro si no hay stock.
- `GET /pedidos/mis-pedidos`: solo los del usuario logueado.
- Carrito en localStorage (cantidad editable, quitar, total, realizar pedido). Debe exponer una función global (por ejemplo `agregarAlCarrito(producto)`) que el Integrante 2 usará en el catálogo y el detalle: **acordarla desde el día 1**.
- **Entregable:** pedido creado, stock descontado, rechazo por falta de stock, historial correcto.

### Integrante 4: Panel de administración y documentación — `feature/admin-docs`
Archivos propios: `seed.js`, `frontend/admin.html` y su JS, `README.md`, informe PDF.
- Agregar en `pedidoController` (coordinar con el Integrante 3): `GET /pedidos` y `PUT /pedidos/:id/estado` (admin).
- `seed.js`: borrar productos, usuarios y pedidos; crear 6+ productos (2+ categorías, stock > 0, con imagen), un admin y un cliente con bcrypt. Fotos en `backend/uploads/`.
- Panel: tabla de productos con foto, formulario de crear/editar con foto, eliminar, lista de pedidos con cambio de estado. Usar `Sesion.requiereAdmin()`.
- README completo e informe PDF (portada con matrículas, links de GitHub y YouTube, división del trabajo, endpoints, credenciales). Coordinar el video (5 a 7 min, con los 4).
- **Entregable:** `npm run seed` repetible sin duplicar datos, admin crea producto con foto y cambia estado de pedidos.

## 5. Orden recomendado

1. Hoy: el Integrante 1 sube el repo base y todos hacen `clone` y arrancan el servidor.
2. Semana 1: cada uno en su rama. El frontend puede avanzar con datos de prueba mientras la API se termina.
3. Semana 2: integración, pruebas cruzadas y arreglo de errores en consola.
4. Final: descomprimir el `.zip` en otra carpeta y seguir el README paso a paso; grabar el video.

## 6. Entrega (recordatorio)

- `.zip` SIN `node_modules` ni `.env`, con `README.md`, `backend/` y `frontend/` en la raíz.
- Informe PDF con portada, links, división del trabajo, endpoints y credenciales.
- Repo de GitHub público con commits de los 4.

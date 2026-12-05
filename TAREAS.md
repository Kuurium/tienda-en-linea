# Guía del equipo

Docente: Luis Soto · Programación Web Full Stack · Proyecto Final

## Reglas de trabajo
1. Nunca se hace commit directo a `main`. Cada quien trabaja en su rama y abre un Pull Request.
2. Ramas: `feature/auth` (Int. 1), `feature/productos` (Int. 2), `feature/pedidos` (Int. 3), `feature/admin-docs` (Int. 4).
3. Commits pequeños y frecuentes, con mensajes claros ("Agrega filtro por categoría"). Todos deben tener commits propios.
4. Antes de empezar cada día: en GitHub Desktop, `Branch > Update from main` para traer lo nuevo.
5. `.env` NUNCA se sube. Cada quien crea el suyo copiando `.env.example`.
6. Cada integrante solo edita sus archivos. Si necesitas tocar `app.js` o `styles.css`, avisa al grupo.
7. Respuestas de la API: siempre JSON; errores con `{ "mensaje": "..." }`. El token va en `Authorization: Bearer <token>`.

## Ya está hecho (en main)
- `app.js` con todas las rutas montadas, `package.json`, `.env.example`.
- Modelo Usuario, `/auth/registro` y `/auth/login`.
- Middlewares: `verificarToken` (middlewares/auth.js) y `soloAdmin` / `soloCliente` / `permitirRoles` (middlewares/rol.js). Quedan en `req.usuario = { id, rol }`.
- `frontend/js/api.js` con `apiFetch`, `obtenerUsuario`, `requiereSesion`, `cerrarSesion`.

Ejemplo de ruta protegida:
```js
const verificarToken = require('../middlewares/auth');
const { soloAdmin } = require('../middlewares/rol');
router.post('/', verificarToken, soloAdmin, crearProducto);
```

## Integrante 1 · Autenticación y usuarios (rama feature/auth)
Backend (ya incluido): modelo Usuario, registro, login, JWT, middlewares.
Pendiente: `login.html` y `registro.html` con validación y mensajes de error; barra de navegación según rol; probar 401/403.

## Integrante 2 · Productos y catálogo (rama feature/productos)
- `models/Producto.js`, `controllers/productoController.js`, completar `routes/productoRoutes.js`.
- `middlewares/upload.js` (multer, guarda en `uploads/`, en la BD queda la ruta).
- `GET /productos?buscar=&categoria=`, `GET /:id`, y POST/PUT/DELETE solo admin.
- Frontend: catálogo (tarjetas, buscador, filtro) y detalle del producto.
- Listo cuando: el CRUD funciona en Postman con foto y el catálogo se ve en el navegador.

## Integrante 3 · Carrito y pedidos (rama feature/pedidos)
- `models/Pedido.js`, `controllers/pedidoController.js` (crear y mis-pedidos), completar `routes/pedidoRoutes.js`.
- Al crear pedido: recalcular total con precios de la BD, descontar stock, 400 si no alcanza.
- Frontend: carrito (localStorage, cantidad editable, total, hacer pedido) y "Mis pedidos".
- Expone una función global para agregar al carrito (ej. `agregarAlCarrito(producto)`) que usa el Integrante 2.
- Listo cuando: un pedido baja el stock, sin stock da 400, el historial solo muestra los del usuario.

## Integrante 4 · Panel admin y documentación (rama feature/admin-docs)
- `seed.js` completo (borra productos, usuarios y pedidos; 6+ productos, 2+ categorías; admin y cliente con bcryptjs) y fotos en `backend/uploads/`.
- En `pedidoController`: `GET /pedidos` y `PUT /pedidos/:id/estado` (solo admin). Coordinar con el Int. 3.
- Frontend: panel admin (tabla de productos con foto, crear/editar/eliminar, lista de pedidos con cambio de estado).
- README final, informe PDF y coordinar el video.

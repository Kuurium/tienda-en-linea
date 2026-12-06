# Guía del equipo

Proyecto Final: Tienda en línea con panel de administración · Programación Web Full Stack · Docente: Luis Soto

> Esta guía es solo para trabajar en equipo. **No va dentro del `.zip` de entrega.**

## 1. Cómo arrancar (todos)

1. Clona el repositorio (GitHub Desktop: *File > Clone repository*).
2. En la terminal, dentro de la carpeta del proyecto:

```bash
cd backend
npm install
copy .env.example .env      # en Mac/Linux: cp .env.example .env
npm run dev
```

3. Abre `backend/.env` y completa las tres variables:

```
MONGODB_URI=
PORT=3000
JWT_SECRET=
```

- `MONGODB_URI`: tu MongoDB local (`mongodb://127.0.0.1:27017/tienda`) o la cadena de tu cluster de Atlas. Cada quien puede usar su propia base de datos.
- `JWT_SECRET`: cualquier texto largo. Puede ser distinto en cada computadora. Para generar uno:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Cada vez que cambies el `.env`, reinicia el servidor (escribe `rs` y Enter en la terminal de nodemon). Nodemon no vigila ese archivo.

4. Abre http://localhost:3000. El backend también sirve el frontend.

**Reglas del `.env`:**

- Se **copia** desde `.env.example`; no se renombra ni se borra el original.
- **Nunca se sube a GitHub.** En GitHub Desktop no debe aparecer en la lista de cambios.

## 2. Flujo de Git (obligatorio: cada uno debe tener commits propios)

### Reglas

1. `main` solo tiene código que funciona. Se actualiza **únicamente por Pull Request**.
2. **Una rama por cada Pull Request, y no se reutiliza.** Cuando el PR se fusiona, la rama se borra y la siguiente pieza va en una rama nueva.
3. Nombres de rama: `feature/<area>-<tema>`, por ejemplo `feature/productos-modelo`, `feature/pedidos-carrito`, `feature/admin-seed`.
4. Commits pequeños y frecuentes, con mensajes claros: `Agrega filtro por categoría en GET /productos`.
5. **Cada quien edita solo sus archivos.** Si necesitas cambiar un archivo de otra persona, avísale antes.
6. Todos los integrantes deben tener commits en el repositorio.

### Rutina (GitHub Desktop)

**Antes de empezar una pieza nueva**

1. Cambia a `main`.
2. **Fetch origin** y luego **Pull origin**. Siempre, aunque creas que ya lo hiciste.
3. *Branch > New branch* con el nombre de la pieza, basada en `main`.

**Mientras trabajas**

- Mira el nombre de la rama (arriba, *Current branch*) antes de editar cualquier archivo.
- Haz commit solo de los archivos de esa pieza (marca y desmarca las casillas).
- Si necesitas lo último de `main`: *Branch > Update from main*.

**Al terminar**

1. **Push** (o *Publish branch* la primera vez).
2. **Create Pull Request** y llena el título y la descripción (qué incluye y cómo probarlo).
3. El PR lo revisa otro integrante cuando sea posible. El dueño del repositorio hace el merge.
4. Tras el merge: **Delete branch** en GitHub y en GitHub Desktop (*Branch > Delete*).
5. Vuelve a `main`, **Fetch origin** y **Pull origin**.

### Equivalente con comandos

```bash
git checkout main && git pull
git checkout -b feature/tu-pieza
git add <archivos>
git commit -m "Mensaje claro"
git push -u origin feature/tu-pieza
```

### Señales de que estás en una base vieja

- GitHub Desktop te muestra como "agregado" algo que ya está en `main`.
- Aparece un error como `renderNavbar is not defined` o `Sesion is not defined`.
- Falta un archivo que sí está en GitHub.

Si pasa algo de esto: para, cambia a `main`, haz *Pull origin* y vuelve a crear tu rama desde ahí.

## 3. Contrato entre todos (no cambiar sin avisar al grupo)

### API

- **Errores:** `{ "mensaje": "texto claro" }` con el código HTTP correcto (400, 401, 403, 404, 409).
- **Token:** header `Authorization: Bearer <token>`. El frontend lo agrega solo con `apiFetch()`.
- **Rutas ya montadas en `app.js`:** `/auth`, `/productos` y `/pedidos`. No hace falta tocar `app.js`; cada quien rellena su archivo de rutas.
- **401 vs 403:** 401 es "no sé quién eres" (sin token o token inválido); 403 es "sé quién eres, pero no tienes permiso" (rol incorrecto).

### Middlewares (ya hechos)

```js
const verificarToken = require('../middlewares/auth');
const { soloAdmin, soloCliente, permitirRoles } = require('../middlewares/rol');

router.post('/', verificarToken, soloAdmin, crearProducto);
router.post('/', verificarToken, soloCliente, crearPedido);
```

- Primero va siempre `verificarToken` y luego el de rol.
- Después de `verificarToken`, el usuario queda en `req.usuario = { id, rol }`.
- Para un rol distinto o varios: `permitirRoles('admin', 'cliente')`.

### Datos

- **Producto en JSON:** `_id, nombre, descripcion, precio, categoria, stock, imagen, fechaCreacion`.
- **Pedido:** `usuario` (referencia), `items` (lista de `{ producto, nombre, precio, cantidad }`), `total`, `estado` (`pendiente`, `enviado` o `entregado`; por defecto `pendiente`), `fecha`.
- **Imágenes (Opción A, multer):** el campo del formulario se llama **`imagen`**. En la base de datos se guarda la ruta relativa, como `uploads/mouse.jpg`. En el frontend se muestra con `urlImagen(producto.imagen)`.
- **Respuestas:** `GET /productos` devuelve un **arreglo**; `GET /productos/:id` devuelve un **objeto**; `GET /pedidos/mis-pedidos` y `GET /pedidos` devuelven un arreglo.
- **Crear pedido:** el frontend envía `{ "items": [ { "producto": "<id>", "cantidad": 2 } ] }`. El navegador **no** envía precios: el backend toma nombre y precio de la base de datos y calcula el total.
- **Cambiar estado:** `PUT /pedidos/:id/estado` con `{ "estado": "enviado" }`.
- **Orden de rutas:** una ruta fija como `/mis-pedidos` o `/categorias` va **antes** de cualquier ruta con `/:id`.

### localStorage

| Clave | Contenido |
|---|---|
| `token` | El JWT (texto). |
| `usuario` | JSON con `{ id, nombre, email, rol }`. |
| `carrito` | Arreglo de `{ producto, nombre, precio, imagen, cantidad }`, donde `producto` es el id. El precio es solo para mostrar: el backend lo recalcula. |

### Frontend compartido (ya hecho, solo usarlo)

**`js/api.js`**

| Función | Para qué sirve |
|---|---|
| `apiFetch(ruta, { method, cuerpo })` | Hace la petición, agrega el token y lanza un `Error` con el mensaje del backend si la respuesta no es correcta. **Usa `cuerpo`, no `body`.** Si `cuerpo` es un `FormData` (fotos), no pone `Content-Type`. |
| `obtenerUsuario()` | Devuelve el usuario guardado, o `null` si no hay sesión. |
| `obtenerToken()` | Devuelve el token guardado. |
| `guardarSesion(token, usuario)` | Guarda la sesión (solo la usa el login). |
| `cerrarSesion()` | Borra la sesión y manda a `login.html`. |
| `requiereSesion(rol)` | Redirige al login si no hay sesión; si se pasa un rol, redirige a `index.html` cuando no coincide. Devuelve `true` o `false`. |
| `urlImagen(ruta)` | Arma la URL de la foto de un producto. |
| `escapeHtml(texto)` | Escapa texto para meterlo de forma segura dentro de HTML armado con plantillas. |

**`js/navbar.js`:** dibuja la barra según el rol. **Se ejecuta sola** al cargarse; no hay que llamarla. Solo necesita el `<nav id="navbar"></nav>` en la página.

**`css/styles.css`:** estilos globales y variables de color (`--color-primario`, `--color-fondo`, `--color-texto`, `--color-borde`). Las clases `.error` (rojo) y `.exito` (verde) sirven para mensajes.

### Plantilla de cada página

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" href="data:,">
  <title>Nombre de la página - Tienda en línea</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <nav id="navbar"></nav>

  <main>
    <!-- contenido de tu página -->
  </main>

  <script src="js/api.js"></script>
  <script src="js/navbar.js"></script>
  <script src="js/tu-pagina.js"></script>
</body>
</html>
```

- El orden de los scripts importa: `api.js` primero, luego `navbar.js`, y al final el tuyo.
- **No se usan** `js/auth.js`, `Sesion`, `renderNavbar()` ni `class="navbar"`. Eran de la primera versión y ya no existen. Si tu página todavía los trae, bórralos.
- El favicon vacío (`data:,`) evita un error 404 en la consola.

### Proteger páginas

Al principio de tu script, antes de pedir datos:

```js
// Páginas de cliente (carrito, mis pedidos)
if (requiereSesion()) {
  iniciar();
}

// Panel de administración
if (requiereSesion('admin')) {
  iniciar();
}
```

Esto es solo comodidad. La protección real está en los middlewares del backend (401 y 403), que ya están probados.

### Seguridad al pintar datos

El texto que viene de la base de datos (nombres, descripciones, categorías) se inserta con `textContent`. Si armas HTML con plantillas, envuélvelo en `escapeHtml()`:

```js
tarjeta.innerHTML = `<h3>${escapeHtml(producto.nombre)}</h3>`;
```

### Estilos

- Cada quien agrega los suyos al final de `styles.css`, en una sección con su nombre (`/* Catálogo */`, `/* Carrito */`, `/* Admin */`), o crea su propio archivo (`css/catalogo.css`) y lo enlaza en sus páginas.
- Usa las variables de color para que todo el sitio se vea coherente.
- La clase `.auth` es solo de login y registro; no la uses en otras páginas.
- Los estilos deben ser escritos por el grupo (no se permiten plantillas ya hechas).

### Nombres de las páginas

| Archivo | Pantalla | Responsable |
|---|---|---|
| `index.html` | Catálogo | Integrante 2 |
| `detalle.html?id=<id>` | Detalle del producto | Integrante 2 |
| `carrito.html` | Carrito | Integrante 3 |
| `mis-pedidos.html` | Historial del cliente | Integrante 3 |
| `admin.html` | Panel de administración | Integrante 4 |
| `login.html`, `registro.html` | Acceso | Integrante 1 |

## 4. Tareas por integrante

### Integrante 1: Autenticación y usuarios

**Ya está en `main`:** modelo Usuario, `POST /auth/registro` y `POST /auth/login`, middlewares, `api.js`, `navbar.js`, `login.html`, `registro.html` y los estilos de la barra y de los formularios de acceso.

**Pendiente:**

- Quitar `js/auth.js` cuando ninguna página lo cargue.
- Prueba de punta a punta: registro, login, barra, cerrar sesión, con la consola limpia.
- Revisar los Pull Requests del grupo y hacer los merges.

### Integrante 2: Productos y catálogo

**Archivos propios:** `models/Producto.js`, `controllers/productoController.js`, `routes/productoRoutes.js`, `middlewares/upload.js`, `frontend/index.html`, `frontend/detalle.html` y sus JS.

**Backend**

- Modelo: `nombre`, `descripcion`, `precio` (mayor que 0), `categoria`, `stock` (entero, no negativo), `imagen`, `fechaCreacion`.
- `middlewares/upload.js` con multer: guarda en `backend/uploads/` con un nombre único, acepta solo imágenes y usa el campo `imagen`.
- Controlador:
  - `listar`: acepta `?buscar=` (texto dentro del nombre, sin distinguir mayúsculas) y `?categoria=`, combinables.
  - `obtener`: 404 si no existe, 400 si el id no es válido.
  - `crear`: responde 201 y guarda la ruta de la imagen.
  - `actualizar`: si llega foto nueva se reemplaza; si no, se conserva la anterior.
  - `eliminar`: 200 con mensaje, o 404.
- Rutas: `GET /` y `GET /:id` públicas; `POST`, `PUT /:id` y `DELETE /:id` con `verificarToken` y `soloAdmin` (y `upload.single('imagen')` en crear y editar).
- Recomendado: `GET /productos/categorias` para llenar el filtro. Va **antes** de `/:id`.

**Frontend**

- `index.html` (catálogo): tarjetas con foto, nombre, precio y botón "Agregar al carrito"; buscador por nombre; filtro por categoría; mensaje cuando no hay resultados.
- `detalle.html`: lee el `id` de la URL; muestra foto, descripción, precio, stock y botón de agregar. Si el stock es 0, deshabilita el botón y avisa.
- El botón de agregar llama a `agregarAlCarrito(producto)` del Integrante 3. Mientras no exista, deja una función temporal con `console.log` y quítala al integrar.
- Renombra `producto.html` a `detalle.html`. Reescribe `index.html` conservando el `<nav id="navbar">` y los scripts de la plantilla.

**Listo para el commit**

- [ ] CRUD completo probado en Postman o Thunder Client, con foto.
- [ ] `POST`, `PUT` y `DELETE` dan **401 sin token** y **403 con un cliente**.
- [ ] `GET /productos?buscar=mouse&categoria=accesorios` filtra bien.
- [ ] Catálogo y detalle se ven en el navegador, con foto y sin errores en la consola.

### Integrante 3: Carrito y pedidos

**Archivos propios:** `models/Pedido.js`, `controllers/pedidoController.js` (crear y mis-pedidos), `frontend/carrito.html`, `frontend/mis-pedidos.html`, `frontend/js/carrito.js` y sus JS.

**Backend**

- Modelo `Pedido` con los campos del contrato.
- `POST /pedidos` (solo cliente):
  - Valida que `items` exista, no esté vacío y que cada cantidad sea un entero mayor que 0 (400).
  - Busca cada producto en la base de datos (404 si alguno no existe).
  - **Recalcula el total con los precios de la base de datos.**
  - Comprueba el stock de **todos** los productos **antes** de descontar. Si algo no alcanza, 400 con un mensaje claro (por ejemplo, "Stock insuficiente para Mouse inalambrico") y no se descuenta nada.
  - Descuenta el stock, guarda el pedido con `nombre` y `precio` copiados del producto, y responde 201.
- `GET /pedidos/mis-pedidos` (solo cliente): solo los pedidos de `req.usuario.id`, del más reciente al más antiguo.
- En `pedidoRoutes.js`, `/mis-pedidos` va antes de cualquier `/:id`. Las rutas de admin las agrega el Integrante 4 en el mismo archivo: coordínense para no pisarse al fusionar.

**Frontend**

- `js/carrito.js`: guarda y lee el carrito en `localStorage` (clave `carrito`) y expone **`agregarAlCarrito(producto, cantidad = 1)`**. Si el producto ya está, suma la cantidad sin pasar del stock. Incluye funciones para cambiar cantidad, quitar, vaciar y calcular el total. **Avisa al Integrante 2 cuando esté en `main`.**
- `carrito.html`: foto, nombre, precio, cantidad editable, quitar, total y "Realizar pedido". Usa `requiereSesion()`. Al crear el pedido con éxito, vacía el carrito y lleva a "Mis pedidos". Si el backend responde 400 por stock, muestra ese mensaje.
- `mis-pedidos.html`: historial con fecha, productos, total y estado.

**Listo para el commit**

- [ ] Un pedido normal baja el stock.
- [ ] Un pedido que pide más de lo disponible da 400 y **no** descuenta nada.
- [ ] Con un precio falso desde el navegador, el total guardado usa el de la base de datos.
- [ ] Un cliente solo ve sus pedidos; un admin recibe 403 en `/pedidos/mis-pedidos` y en `POST /pedidos`.
- [ ] El carrito sobrevive a recargar la página.

### Integrante 4: Panel de administración y documentación

**Archivos propios:** `seed.js`, `frontend/admin.html` y su JS, `README.md`, informe PDF.

**Backend**

- En `pedidoController` y `pedidoRoutes` (coordinar con el Integrante 3):
  - `GET /pedidos`: todos los pedidos, con nombre y email del usuario (`populate`). Solo admin.
  - `PUT /pedidos/:id/estado`: acepta solo `pendiente`, `enviado` o `entregado` (400 si es otro valor, 404 si no existe). Solo admin.
- `seed.js`:
  - Lee `MONGODB_URI` del `.env`.
  - Borra productos, usuarios **y pedidos** antes de crear.
  - Crea 6 o más productos con todos sus campos, 2 o más categorías, stock mayor que 0 e imagen existente.
  - Crea un admin (`admin@tienda.com` / `admin123`) y un cliente (`cliente@tienda.com` / `cliente123`) con la contraseña encriptada con `bcrypt.hash`, igual que el registro.
  - Muestra un mensaje al terminar y cierra la conexión.
- Fotos de prueba en `backend/uploads/`, con los nombres que usa el seed.

**Frontend**

- `admin.html`: empieza con `requiereSesion('admin')`.
  - Tabla de productos con foto, nombre, categoría, precio, stock, Editar y Eliminar (con confirmación dentro de la página, no con `confirm()`).
  - Formulario para crear y editar **con foto**, enviado como `FormData` (campo `imagen`). Al editar, la foto es opcional.
  - Lista de pedidos con cliente, fecha, productos, total y un selector para cambiar el estado.

**Documentación**

- `README.md` final con integrantes y área de cada uno, instalación (`npm install`, `npm run seed`, `npm run dev`), variables de entorno, credenciales de prueba y endpoints.
- Informe PDF con portada (nombre del proyecto, integrantes con nombre y matrícula, links de GitHub y YouTube), división del trabajo, endpoints y credenciales.
- Coordinar el video de YouTube de 5 a 7 minutos con los 4 integrantes. Sin el link se descuenta el 50% de la nota total.

**Listo para el commit**

- [ ] `npm run seed` funciona dos veces seguidas sin duplicar datos.
- [ ] El admin crea un producto con foto, lo edita y lo elimina desde el panel.
- [ ] El admin cambia el estado de un pedido y el cliente lo ve en "Mis pedidos".
- [ ] Un cliente que abre `admin.html` es redirigido; sin sesión va al login.

## 5. Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `renderNavbar is not defined` o `Sesion is not defined` | Tienes código de la primera versión. Haz *Pull origin* en `main`, actualiza tu rama y quita `js/auth.js` y `renderNavbar()` de tu página. |
| La barra no aparece y no hay errores | Falta el `<nav id="navbar"></nav>` en el HTML, o el `<script src="js/navbar.js">` (debe ir después de `api.js`). Recarga con Ctrl+F5. |
| `querySrv ECONNREFUSED` al conectar con Atlas | Node no resuelve el DNS de `mongodb+srv://`. Usa la cadena estándar de Atlas (la que empieza con `mongodb://` y lista los tres servidores, con `authSource=admin`) o cambia el DNS de Windows a 8.8.8.8. |
| `bad auth: authentication failed` | Usuario o contraseña incorrectos en `MONGODB_URI`. Usa una contraseña solo con letras y números y reinicia el servidor. |
| 401 al enviar el login o el registro | Es normal con credenciales malas. El navegador anota toda respuesta con error en la consola. |
| Mi petición no envía los datos | Usa `cuerpo`, no `body`, en `apiFetch`. |
| Mi foto no se muestra | Usa `urlImagen(producto.imagen)`; no concatenes la URL a mano. |
| `.env` aparece en GitHub Desktop | Revisa que `.gitignore` tenga `.env` y que no lo hayas renombrado desde `.env.example`. |
| Aviso de `LF` y `CRLF` | Es normal en Windows. No afecta nada. |
| Una petición sale como 404 en `/productos/categorias` o `/pedidos/mis-pedidos` | La ruta fija está después de `/:id`. Muévela antes. |

## 6. Orden recomendado

1. Todos clonan el repositorio, arrancan el servidor y leen esta guía.
2. Cada quien trabaja en su rama. El frontend puede avanzar con datos de ejemplo mientras la API se termina.
3. PR pequeños y frecuentes. Integración y pruebas cruzadas (cada uno prueba la parte de otro).
4. Corregir errores de consola, comprobar que no haya `auth.js` ni `renderNavbar` en ninguna página.
5. Descomprimir el `.zip` en otra carpeta y seguir el README paso a paso. Grabar el video.

## 7. Entrega

- **`.zip` sin `node_modules` ni `.env`**, con `README.md`, `backend/` y `frontend/` en la raíz. Sin `docs/` ni esta guía.
- `backend/.env.example` incluido (sin valores) y `backend/uploads/` con las fotos del seed.
- `backend/package.json` con los scripts `start`, `dev` y `seed`.
- Informe PDF con portada, links, división del trabajo, endpoints y credenciales de prueba.
- Repositorio de GitHub **público**, con commits de los 4 integrantes.
- Video de YouTube de 5 a 7 minutos con los 4 integrantes; el link va en la portada del informe.
- Dos archivos en la plataforma: el PDF y el `.zip`. Un solo integrante los sube.

# DeskLab - Tienda en línea con panel de administración

Proyecto Final · Programación Web Full Stack · Docente: Luis Soto Mirambeaux

Aplicación web de tienda en línea con dos tipos de usuario. El **cliente** se registra, explora el catálogo, arma su carrito, hace pedidos y consulta su historial. El **administrador** gestiona los productos (con foto) y cambia el estado de los pedidos desde un panel.

- Repositorio: https://github.com/Kuurium/tienda-en-linea
- Video: (pegar aquí el link de YouTube)

## Integrantes

| Integrante | Matrícula | Área desarrollada |
| --- | --- | --- |
| Joseph Alexander Torres Jones | 2025-0991 | Autenticación y usuarios: modelo Usuario, registro, login, JWT, roles, middlewares, navbar, pantallas de registro e inicio de sesión |
| Franchesca Lebron Custodio | 2025-0976 | Productos y catálogo: modelo Producto, CRUD con foto (multer), búsqueda y filtro, pantallas de catálogo y detalle |
| Arian Ernesto Romero Piron | 2025-0896 | Carrito y pedidos: modelo Pedido, creación de pedidos, control de stock, historial, pantallas de carrito y Mis pedidos |
| Carlos Adolfo Carmona Adonis | 2025-1392 | Panel de administración y documentación: panel admin, estado de pedidos, seed, README e informe |

## Tecnologías

- **Backend:** Node.js, Express, MongoDB con Mongoose, arquitectura MVC (models, controllers, routes, middlewares).
- **Autenticación:** JSON Web Tokens (jsonwebtoken) y contraseñas encriptadas con bcryptjs.
- **Fotos:** multer, guardadas en `backend/uploads/` y servidas como archivos estáticos.
- **Frontend:** HTML, CSS y JavaScript puro, con estilos propios. El mismo servidor de Express lo sirve.

## Requisitos

- Node.js 18 o superior
- MongoDB instalado en tu computadora o una cuenta de MongoDB Atlas

## Instalación y ejecución

Desde la carpeta del proyecto:

```bash
cd backend
npm install
cp .env.example .env      # en Windows (CMD): copy .env.example .env
```

Abre el archivo `backend/.env` y llena las tres variables (ver la sección siguiente). Después:

```bash
npm run seed              # llena la base de datos con datos de prueba
npm run dev               # inicia el servidor con nodemon
```

Cuando veas `Conectado a MongoDB` y `Servidor en http://localhost:3000`, abre **http://localhost:3000** en el navegador (usa el puerto que pusiste en `PORT`). El backend sirve el frontend, así que no hay que abrir los archivos HTML por separado.

Otros comandos: `npm start` inicia el servidor sin nodemon.

`npm run seed` se puede ejecutar todas las veces que haga falta: borra productos, usuarios y pedidos antes de crear los datos, así que no duplica nada.

## Variables de entorno (`backend/.env`)

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb://127.0.0.1:27017/tienda` |
| `PORT` | Puerto del servidor | `3000` |
| `JWT_SECRET` | Clave secreta para firmar los tokens | una frase larga y difícil de adivinar |

El archivo `.env` no se sube al repositorio. `backend/.env.example` trae los nombres de las variables sin valores.

## Credenciales de prueba

Se crean al ejecutar `npm run seed`.

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

El seed también crea 6 productos en 3 categorías (Accesorios, Audio y Monitores), todos con foto y stock.

## Pantallas

| Página | Descripción | Acceso |
| --- | --- | --- |
| `index.html` | Catálogo con buscador por nombre y filtro por categoría | Público |
| `detalle.html?id=<id>` | Foto, descripción, precio, stock y botón de agregar | Público |
| `login.html`, `registro.html` | Acceso con validación y mensajes de error | Público |
| `carrito.html` | Carrito con cantidades editables, total y botón de realizar pedido | Cliente |
| `mis-pedidos.html` | Historial con fecha, productos, total y estado | Cliente |
| `admin.html` | Gestión de productos y de pedidos | Admin |

La barra de navegación cambia según el rol. Si alguien entra a una página protegida sin sesión, se le redirige al login. Un cliente que abre `admin.html` vuelve al catálogo.

## Endpoints

Los errores siempre responden JSON con la forma `{ "mensaje": "..." }`. Las rutas protegidas necesitan el header `Authorization: Bearer <token>`.

### Autenticación

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Público | Registra un cliente. Devuelve 409 si el correo ya existe |
| POST | `/auth/login` | Público | Inicia sesión y devuelve el token |

### Productos

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/productos` | Público | Lista productos. Acepta `?buscar=` y `?categoria=` combinables |
| GET | `/productos/categorias` | Público | Lista de categorías distintas |
| GET | `/productos/:id` | Público | Detalle de un producto |
| POST | `/productos` | Admin | Crea un producto (FormData, campo de la foto: `imagen`) |
| PUT | `/productos/:id` | Admin | Edita un producto. La foto es opcional |
| DELETE | `/productos/:id` | Admin | Elimina un producto |

Ejemplo: `GET /productos?buscar=mouse&categoria=accesorios`

### Pedidos

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/pedidos` | Cliente | Crea un pedido con `{ "items": [ { "producto": "<id>", "cantidad": 2 } ] }` |
| GET | `/pedidos/mis-pedidos` | Cliente | Historial del cliente que inició sesión |
| GET | `/pedidos` | Admin | Todos los pedidos, con nombre y correo del usuario |
| PUT | `/pedidos/:id/estado` | Admin | Cambia el estado: `pendiente`, `enviado` o `entregado` |

### Códigos de respuesta

| Código | Cuándo se usa |
| --- | --- |
| 200 | Consulta, edición o eliminación correcta |
| 201 | Recurso creado (usuario, producto o pedido) |
| 400 | Datos inválidos, id mal formado, estado inválido o stock insuficiente |
| 401 | Falta el token o es inválido o expiró |
| 403 | El rol no tiene permiso para esa ruta |
| 404 | El producto, el pedido o la ruta no existen |
| 409 | El correo ya está registrado |

## Reglas de negocio

- Al crear un pedido, el servidor **recalcula el total** con los precios de la base de datos. No confía en los precios que envía el navegador.
- Se **descuenta el stock** de cada producto. Si algún producto no tiene stock suficiente, el pedido completo se rechaza con 400 y no se descuenta nada.
- Cada item del pedido guarda una copia del nombre y del precio, para que el historial no cambie si el administrador edita el producto después.
- Un cliente solo ve sus propios pedidos. Solo el administrador ve todos.
- Las rutas de administración se protegen en el backend con los middlewares de JWT y de rol, y no solo ocultando botones en el frontend.
- Ninguna contraseña se guarda ni se devuelve en texto plano.
- Las fotos aceptan JPG, PNG y WEBP de hasta 2 MB.

## Estructura del proyecto

```
README.md
backend/
├── app.js                 servidor Express y rutas
├── seed.js                datos de prueba
├── package.json           scripts: start, dev y seed
├── .env.example           nombres de las variables de entorno
├── models/                Usuario, Producto, Pedido
├── controllers/           authController, productoController, pedidoController
├── routes/                authRoutes, productoRoutes, pedidoRoutes
├── middlewares/           auth (JWT), rol, upload (multer)
└── uploads/               fotos de los productos
frontend/
├── index.html, detalle.html, carrito.html, mis-pedidos.html
├── login.html, registro.html, admin.html
├── css/styles.css
└── js/                    api, navbar, carrito, catalogo, detalle, admin, etc.
```

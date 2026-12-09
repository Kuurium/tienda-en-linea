# Tienda en línea con panel de administración

Proyecto Final · Programación Web Full Stack · Docente: Luis Soto

## Integrantes

| Integrante | Matrícula | Área |
| --- | --- | --- |
| (Nombre 1) | (matrícula) | Autenticación y usuarios |
| (Nombre 2) | (matrícula) | Productos y catálogo |
| (Nombre 3) | (matrícula) | Carrito y pedidos |
| (Nombre 4) | (matrícula) | Panel de administración y documentación |

Repositorio: https://github.com/Kuurium/tienda-en-linea
Video: (pegar link de YouTube)

## Requisitos

- Node.js 18 o superior
- MongoDB (local o Atlas)

## Instalación

```bash
cd backend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npm run seed
npm run dev
```

Abre http://localhost:PORT en el navegador (el backend sirve el frontend).

## Variables de entorno (`backend/.env`)

| Variable | Descripción |
| --- | --- |
| MONGODB_URI | Cadena de conexión a MongoDB |
| PORT | Puerto del servidor (ej. 3000) |
| JWT_SECRET | Clave secreta para firmar los tokens |

## Credenciales de prueba

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Endpoints

Los errores siempre responden JSON con la forma `{ "mensaje": "..." }`.

### Autenticación
| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | /auth/registro | Público | Registra un cliente |
| POST | /auth/login | Público | Inicia sesión y devuelve el token |

### Productos
| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | /productos | Público | Lista productos (`?buscar=` y `?categoria=`) |
| GET | /productos/categorias | Público | Categorías distintas |
| GET | /productos/:id | Público | Detalle de un producto |
| POST | /productos | Admin | Crea producto (FormData, campo `imagen`) |
| PUT | /productos/:id | Admin | Edita producto (foto opcional) |
| DELETE | /productos/:id | Admin | Elimina producto |

### Pedidos
| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | /pedidos | Cliente | Crea pedido `{ items: [{ producto, cantidad }] }` |
| GET | /pedidos/mis-pedidos | Cliente | Historial del cliente |
| GET | /pedidos | Admin | Todos los pedidos (con nombre y email del usuario) |
| PUT | /pedidos/:id/estado | Admin | Cambia estado: pendiente, enviado o entregado |

## Estructura

```
README.md
backend/   (app.js, models, controllers, routes, middlewares, uploads, seed.js)
frontend/  (HTML, css/, js/)
```

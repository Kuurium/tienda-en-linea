# Tienda en línea con panel de administración

Proyecto final de Programación Web — Full Stack (Docente: Luis Soto).

## Integrantes y áreas
| Integrante | Matrícula | Área |
|---|---|---|
| (nombre) | (matrícula) | Autenticación y usuarios |
| (nombre) | (matrícula) | Productos y catálogo |
| (nombre) | (matrícula) | Carrito y pedidos |
| (nombre) | (matrícula) | Panel de administración y documentación |

## Instalación
```bash
cd backend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
# Edita .env: MONGODB_URI, PORT y JWT_SECRET
npm run seed             # llena la base de datos con datos de prueba
npm run dev              # servidor en http://localhost:3000
```
Abre http://localhost:3000 en el navegador (el backend también sirve el frontend).

## Variables de entorno
- `MONGODB_URI`: cadena de conexión de MongoDB (local o Atlas)
- `PORT`: puerto del servidor (ej. 3000)
- `JWT_SECRET`: texto secreto para firmar los tokens

## Credenciales de prueba
(Se completan cuando esté listo el seed)
- Admin: admin@tienda.com / admin123
- Cliente: (pendiente)

## Endpoints
(Se completan al avanzar el proyecto)

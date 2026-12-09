require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); // si tu registro usa bcryptjs, cambia aquí también

const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');
const Pedido = require('./models/Pedido');

const productos = [
  { nombre: 'Mouse inalambrico', descripcion: 'Mouse inalámbrico ergonómico de 2.4 GHz con receptor USB y 1600 DPI.', precio: 15.99, categoria: 'Accesorios', stock: 25, imagen: 'uploads/mouse.jpg' },
  { nombre: 'Teclado mecanico', descripcion: 'Teclado mecánico con switches azules y retroiluminación LED.', precio: 49.9, categoria: 'Accesorios', stock: 15, imagen: 'uploads/teclado.jpg' },
  { nombre: 'Audifonos Bluetooth', descripcion: 'Audífonos inalámbricos con cancelación de ruido y 20 horas de batería.', precio: 39.5, categoria: 'Audio', stock: 20, imagen: 'uploads/audifonos.jpg' },
  { nombre: 'Bocina portatil', descripcion: 'Bocina Bluetooth resistente al agua con sonido de 360 grados.', precio: 29.99, categoria: 'Audio', stock: 12, imagen: 'uploads/bocina.jpg' },
  { nombre: 'Monitor 24 pulgadas', descripcion: 'Monitor Full HD IPS de 24 pulgadas, 75 Hz, entradas HDMI y VGA.', precio: 139.0, categoria: 'Monitores', stock: 8, imagen: 'uploads/monitor.jpg' },
  { nombre: 'Webcam HD', descripcion: 'Cámara web 1080p con micrófono integrado, ideal para clases y reuniones.', precio: 24.75, categoria: 'Monitores', stock: 18, imagen: 'uploads/webcam.jpg' }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    // Avisa si falta alguna foto
    productos.forEach((p) => {
      if (!fs.existsSync(path.join(__dirname, p.imagen))) {
        console.warn(`Aviso: no existe la foto ${p.imagen}`);
      }
    });

    // Limpiar (así ejecutarlo varias veces no duplica datos)
    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});

    await Producto.insertMany(productos);

    const hashAdmin = await bcrypt.hash('admin123', 10);
    const hashCliente = await bcrypt.hash('cliente123', 10);

    await Usuario.create([
      { nombre: 'Administrador', email: 'admin@tienda.com', password: hashAdmin, rol: 'admin' },
      { nombre: 'Cliente Demo', email: 'cliente@tienda.com', password: hashCliente, rol: 'cliente' }
    ]);

    console.log(`Seed completado: ${productos.length} productos y 2 usuarios (admin y cliente).`);
  } catch (error) {
    console.error('Error en el seed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();

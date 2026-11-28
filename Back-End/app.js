const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
// 1. GET ALL
app.get('/api/productos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM productos');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});
// 2. GET ONE BY ID
app.get('/api/productos/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM productos WHERE id_producto = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});
// 3. CREATE PRODUCT
app.post('/api/productos', async (req, res) => {
  const { nombre, descripcion, precio, stock } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  if (precio <= 0) return res.status(400).json({ error: 'Precio inválido' });
  if (stock < 0) return res.status(400).json({ error: 'Stock inválido' });
  try {
    await db.query(
      'INSERT INTO productos (nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?)',
      [nombre, descripcion, precio, stock]
    );
    res.status(201).json({ mensaje: 'Producto agregado' });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 4. UPDATE PRODUCT
app.put('/api/productos/:id', async (req, res) => {
  const { nombre, descripcion, precio, stock } = req.body;

  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  if (precio <= 0) return res.status(400).json({ error: 'Precio inválido' });
  if (stock < 0) return res.status(400).json({ error: 'Stock inválido' });
  try {
    await db.query(
      'UPDATE productos SET nombre=?, descripcion=?, precio=?, stock=? WHERE id_producto=?',
      [nombre, descripcion, precio, stock, req.params.id]
    );
    res.json({ mensaje: 'Producto actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});
// 5. DELETE PRODUCT
app.delete('/api/productos/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM productos WHERE id_producto = ?', [req.params.id]);
    res.json({ mensaje: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});
app.listen(3000, () => {
  console.log('Servidor ejecutándose en http://localhost:3000');
});
// ==================== RUTAS DE AUTENTICACIÓN (LOGIN) ====================

// Iniciar sesión
app.post('/api/login', async (req, res) => {
  const { correo, password } = req.body;
  try {
    const [users] = await db.query(
      'SELECT id_usuario, nombre, correo, rol FROM usuarios WHERE correo = ? AND password = ?',
      [correo, password]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas (correo o contraseña incorrectos)' });
    }

    // Devuelve los datos del usuario (sin exponer el password)
    res.json({
      mensaje: 'Autenticación exitosa',
      usuario: users[0]
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// ==================== RUTAS DE PEDIDOS (HISTORIAL Y COMPRA) ====================

// Crear pedido y descontar stock automáticamente
app.post('/api/pedidos', async (req, res) => {
  const { id_usuario, id_producto, total } = req.body;

  if (!id_usuario || !id_producto || !total) {
    return res.status(400).json({ error: 'Faltan datos obligatorios para el pedido' });
  }

  try {
    // 1. Verificar si hay stock suficiente
    const [prod] = await db.query('SELECT stock FROM productos WHERE id_producto = ?', [id_producto]);
    if (prod.length === 0 || prod[0].stock <= 0) {
      return res.status(400).json({ error: 'Prenda agotada' });
    }

    // 2. Insertar el pedido
    const [result] = await db.query(
      'INSERT INTO pedidos (fecha, total, id_usuario) VALUES (NOW(), ?, ?)',
      [total, id_usuario]
    );

    // 3. Descontar 1 del stock
    await db.query('UPDATE productos SET stock = stock - 1 WHERE id_producto = ?', [id_producto]);

    res.status(201).json({
      mensaje: 'Pedido completado con éxito',
      id_pedido: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar el pedido' });
  }
});

// Obtener historial de pedidos de un usuario
app.get('/api/pedidos/usuario/:id_usuario', async (req, res) => {
  try {
    const [pedidos] = await db.query(
      'SELECT * FROM pedidos WHERE id_usuario = ? ORDER BY fecha DESC',
      [req.params.id_usuario]
    );
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar historial' });
  }
});
// ==========================================
// REGISTRO DE NUEVO USUARIO (CREAR CUENTA)
// ==========================================
app.post('/api/register', async (req, res) => {
  const { nombre, correo, password } = req.body;

  if (!nombre || !correo || !password) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    // 1. Verificar si el correo ya está registrado en la base de datos
    const [existing] = await db.query('SELECT id_usuario FROM usuarios WHERE correo = ?', [correo]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Este correo electrónico ya está registrado' });
    }

    // 2. Insertar nuevo usuario con rol 'cliente' por defecto (seguridad)
    const [result] = await db.query(
      'INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, "cliente")',
      [nombre, correo, password]
    );

    // 3. Responder con los datos del nuevo usuario para iniciar sesión automáticamente
    res.status(201).json({
      mensaje: '¡Cuenta creada con éxito!',
      usuario: {
        id_usuario: result.insertId,
        nombre,
        correo,
        rol: 'cliente'
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al registrar usuario en la base de datos' });
  }
});
// ==========================================
// CHECKOUT MULTI-PRODUCTO (CARRITO DE COMPRAS)
// ==========================================
app.post('/api/pedidos/checkout', async (req, res) => {
  const { id_usuario, items } = req.body;

  if (!id_usuario || !items || items.length === 0) {
    return res.status(400).json({ error: 'El carrito está vacío o faltan datos' });
  }

  try {
    // 1. Calcular el total y validar stock de cada producto
    let totalGeneral = 0;

    for (const item of items) {
      const [prod] = await db.query('SELECT stock, precio FROM productos WHERE id_producto = ?', [item.id_producto]);
      if (prod.length === 0) {
        return res.status(404).json({ error: `Producto #${item.id_producto} no encontrado` });
      }
      if (prod[0].stock < item.cantidad) {
        return res.status(400).json({ error: `Stock insuficiente para el producto #${item.id_producto}` });
      }
      totalGeneral += prod[0].precio * item.cantidad;
    }

    // 2. Registrar el pedido en la tabla pedidos
    const [pedidoRes] = await db.query(
      'INSERT INTO pedidos (fecha, total, id_usuario) VALUES (NOW(), ?, ?)',
      [totalGeneral, id_usuario]
    );

    // 3. Descontar el stock de cada producto comprado
    for (const item of items) {
      await db.query(
        'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
        [item.cantidad, item.id_producto]
      );
    }

    res.status(201).json({
      mensaje: '¡Compra completada con éxito!',
      id_pedido: pedidoRes.insertId,
      total: totalGeneral
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar el checkout del carrito' });
  }
});
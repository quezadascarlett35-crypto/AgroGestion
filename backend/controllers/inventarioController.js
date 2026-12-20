import { getPool, sql } from '../config/db.js';

async function resolverUsuarioId(transaction, req) {
  const headerUser = Number(req.headers['x-user-id'] || req.body?.id_usuario || process.env.DEFAULT_USER_ID);
  if (Number.isInteger(headerUser) && headerUser > 0) {
    const check = await new sql.Request(transaction)
      .input('id_usuario', sql.Int, headerUser)
      .query('SELECT TOP 1 id_usuario FROM dbo.Usuario WHERE id_usuario = @id_usuario');
    if (check.recordset.length > 0) return headerUser;
  }

  const fallback = await new sql.Request(transaction)
    .query('SELECT TOP 1 id_usuario FROM dbo.Usuario ORDER BY id_usuario ASC');
  return fallback.recordset[0]?.id_usuario ?? 1;
}

export async function getInventario(req, res) {
  try {
    const pool = await getPool();

    const resumenResult = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.Producto) AS total_productos,
        (SELECT COUNT(*) FROM dbo.Producto WHERE cantidad_actual <= cantidad_minima) AS existencias_bajas,
        (
          SELECT COUNT(*)
          FROM dbo.MovimientoInventario
          WHERE fecha_movimiento >= DATEFROMPARTS(YEAR(SYSDATETIME()), MONTH(SYSDATETIME()), 1)
        ) AS movimientos_mes,
        (
          SELECT COUNT(*)
          FROM dbo.Perdida
          WHERE fecha_perdida >= DATEFROMPARTS(YEAR(SYSDATETIME()), MONTH(SYSDATETIME()), 1)
        ) AS perdidas_mes
    `);

    const movimientosResult = await pool.request().query(`
      SELECT TOP 100
        m.id_movimiento,
        m.id_producto,
        p.nombre AS producto,
        p.unidad_medida,
        m.tipo_movimiento,
        m.cantidad,
        m.fecha_movimiento,
        COALESCE(m.descripcion, per.motivo, 'Movimiento de inventario') AS descripcion,
        m.id_perdida
      FROM dbo.MovimientoInventario m
      INNER JOIN dbo.Producto p ON p.id_producto = m.id_producto
      LEFT JOIN dbo.Perdida per ON per.id_perdida = m.id_perdida
      ORDER BY m.fecha_movimiento DESC, m.id_movimiento DESC
    `);

    res.json({
      resumen: resumenResult.recordset[0] || {
        total_productos: 0,
        existencias_bajas: 0,
        movimientos_mes: 0,
        perdidas_mes: 0,
      },
      movimientos: movimientosResult.recordset || [],
    });
  } catch (error) {
    console.error('Error al obtener inventario:', error);
    res.status(500).json({ message: 'Error al consultar el control de inventario.' });
  }
}

export async function crearMovimiento(req, res) {
  const { id_producto, tipo_movimiento, cantidad, descripcion } = req.body || {};
  const idProductoNum = Number(id_producto);
  const cantidadNum = Number(cantidad);
  const tipoNormalizado = String(tipo_movimiento || '').trim();

  const tiposValidos = ['Entrada', 'Salida', 'Ajuste', 'Perdida'];
  if (!Number.isInteger(idProductoNum) || idProductoNum <= 0) {
    return res.status(400).json({ message: 'Debes seleccionar un producto válido.' });
  }
  if (!tiposValidos.includes(tipoNormalizado)) {
    return res.status(400).json({ message: 'Tipo de movimiento no válido.' });
  }
  if (!Number.isFinite(cantidadNum) || cantidadNum <= 0) {
    return res.status(400).json({ message: 'La cantidad debe ser mayor que 0.' });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    const prodResult = await new sql.Request(transaction)
      .input('id_producto', sql.Int, idProductoNum)
      .query(`
        SELECT id_producto, nombre, unidad_medida, cantidad_actual, cantidad_minima
        FROM dbo.Producto
        WHERE id_producto = @id_producto
      `);

    const producto = prodResult.recordset[0];
    if (!producto) {
      await transaction.rollback();
      return res.status(404).json({ message: 'El producto indicado no existe.' });
    }

    const idUsuario = await resolverUsuarioId(transaction, req);
    const actual = Number(producto.cantidad_actual);

    let nuevoStock = actual;
    if (tipoNormalizado === 'Entrada') {
      nuevoStock = actual + cantidadNum;
    } else if (tipoNormalizado === 'Salida' || tipoNormalizado === 'Perdida') {
      nuevoStock = actual - cantidadNum;
      if (nuevoStock < 0) {
        await transaction.rollback();
        return res.status(400).json({
          message: `Stock insuficiente para ${producto.nombre} (disponible: ${actual} ${producto.unidad_medida}).`,
        });
      }
    } else if (tipoNormalizado === 'Ajuste') {
      // En Ajuste, cantidad representa el nuevo stock objetivo o diferencia; aquí ajustamos a la cantidad ingresada
      nuevoStock = cantidadNum;
    }

    await new sql.Request(transaction)
      .input('id_producto', sql.Int, idProductoNum)
      .input('cantidad_actual', sql.Decimal(18, 2), nuevoStock)
      .query(`
        UPDATE dbo.Producto
        SET cantidad_actual = @cantidad_actual
        WHERE id_producto = @id_producto
      `);

    let idPerdida = null;
    if (tipoNormalizado === 'Perdida') {
      const motivo = String(descripcion || '').trim() || 'Pérdida registrada en inventario';
      const perdidaInsert = await new sql.Request(transaction)
        .input('id_producto', sql.Int, idProductoNum)
        .input('id_usuario', sql.Int, idUsuario)
        .input('cantidad', sql.Decimal(18, 2), cantidadNum)
        .input('motivo', sql.VarChar(255), motivo)
        .query(`
          INSERT INTO dbo.Perdida (id_producto, id_usuario, fecha_perdida, cantidad, motivo)
          OUTPUT INSERTED.id_perdida
          VALUES (@id_producto, @id_usuario, SYSDATETIME(), @cantidad, @motivo)
        `);
      idPerdida = perdidaInsert.recordset[0].id_perdida;
    }

    const textoDesc =
      String(descripcion || '').trim() ||
      (tipoNormalizado === 'Entrada'
        ? 'Entrada de inventario'
        : tipoNormalizado === 'Salida'
          ? 'Salida de inventario'
          : tipoNormalizado === 'Ajuste'
            ? `Ajuste de existencia a ${nuevoStock} ${producto.unidad_medida}`
            : 'Pérdida registrada');

    const movInsert = await new sql.Request(transaction)
      .input('id_producto', sql.Int, idProductoNum)
      .input('id_usuario', sql.Int, idUsuario)
      .input('tipo_movimiento', sql.VarChar(40), tipoNormalizado)
      .input('cantidad', sql.Decimal(18, 2), cantidadNum)
      .input('descripcion', sql.VarChar(255), textoDesc)
      .input('id_perdida', sql.Int, idPerdida)
      .query(`
        INSERT INTO dbo.MovimientoInventario
          (id_producto, id_usuario, tipo_movimiento, cantidad, fecha_movimiento, descripcion, id_perdida)
        OUTPUT INSERTED.id_movimiento
        VALUES
          (@id_producto, @id_usuario, @tipo_movimiento, @cantidad, SYSDATETIME(), @descripcion, @id_perdida)
      `);

    await transaction.commit();

    const productosActualizados = await pool.request().query(`
      SELECT id_producto, nombre, categoria, unidad_medida, cantidad_actual, cantidad_minima, precio_referencia
      FROM dbo.Producto
      ORDER BY id_producto DESC
    `);

    res.status(201).json({
      id_movimiento: movInsert.recordset[0].id_movimiento,
      id_perdida: idPerdida,
      nuevo_stock: nuevoStock,
      stock_bajo: nuevoStock <= Number(producto.cantidad_minima),
      producto,
      productos: productosActualizados.recordset || [],
    });
  } catch (error) {
    try {
      await transaction.rollback();
    } catch {
      // Ignorar si ya no hay transacción activa
    }
    console.error('Error al registrar movimiento:', error);
    res.status(500).json({ message: 'No se pudo registrar el movimiento de inventario.' });
  }
}
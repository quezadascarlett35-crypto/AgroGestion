import { getPool, sql } from '../config/db.js';

export const ProductoModel = {
  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        id_producto,
        nombre,
        categoria,
        unidad_medida,
        cantidad_actual,
        cantidad_minima,
        precio_referencia
      FROM Producto
      ORDER BY id_producto DESC
    `);
    return result.recordset;
  },

  async findById(id) {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query(`
        SELECT
          id_producto,
          nombre,
          categoria,
          unidad_medida,
          cantidad_actual,
          cantidad_minima,
          precio_referencia
        FROM Producto
        WHERE id_producto = @id
      `);
    return result.recordset[0] || null;
  },

  async create({ nombre, categoria, unidad_medida, cantidad_actual, cantidad_minima, precio_referencia }) {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('nombre', sql.VarChar(100), nombre)
      .input('categoria', sql.VarChar(60), categoria)
      .input('unidad_medida', sql.VarChar(30), unidad_medida)
      .input('cantidad_actual', sql.Decimal(10, 2), cantidad_actual)
      .input('cantidad_minima', sql.Decimal(10, 2), cantidad_minima)
      .input('precio_referencia', sql.Decimal(10, 2), precio_referencia)
      .query(`
        INSERT INTO Producto (
          nombre,
          categoria,
          unidad_medida,
          cantidad_actual,
          cantidad_minima,
          precio_referencia
        )
        OUTPUT
          INSERTED.id_producto,
          INSERTED.nombre,
          INSERTED.categoria,
          INSERTED.unidad_medida,
          INSERTED.cantidad_actual,
          INSERTED.cantidad_minima,
          INSERTED.precio_referencia
        VALUES (
          @nombre,
          @categoria,
          @unidad_medida,
          @cantidad_actual,
          @cantidad_minima,
          @precio_referencia
        )
      `);
    return result.recordset[0];
  },

  async update(id, { nombre, categoria, unidad_medida, cantidad_actual, cantidad_minima, precio_referencia }) {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .input('nombre', sql.VarChar(100), nombre)
      .input('categoria', sql.VarChar(60), categoria)
      .input('unidad_medida', sql.VarChar(30), unidad_medida)
      .input('cantidad_actual', sql.Decimal(10, 2), cantidad_actual)
      .input('cantidad_minima', sql.Decimal(10, 2), cantidad_minima)
      .input('precio_referencia', sql.Decimal(10, 2), precio_referencia)
      .query(`
        UPDATE Producto
        SET
          nombre = @nombre,
          categoria = @categoria,
          unidad_medida = @unidad_medida,
          cantidad_actual = @cantidad_actual,
          cantidad_minima = @cantidad_minima,
          precio_referencia = @precio_referencia
        OUTPUT
          INSERTED.id_producto,
          INSERTED.nombre,
          INSERTED.categoria,
          INSERTED.unidad_medida,
          INSERTED.cantidad_actual,
          INSERTED.cantidad_minima,
          INSERTED.precio_referencia
        WHERE id_producto = @id
      `);
    return result.recordset[0] || null;
  },

  async remove(id) {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query(`
        DELETE FROM Producto
        OUTPUT DELETED.id_producto
        WHERE id_producto = @id
      `);
    return Boolean(result.recordset[0]);
  },
};
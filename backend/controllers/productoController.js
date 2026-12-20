import { ProductoModel } from '../models/productoModel.js';

function validarPayload(body) {
  const nombre = String(body.nombre || '').trim();
  const categoria = String(body.categoria || '').trim();
  const unidad_medida = String(body.unidad_medida || '').trim();
  const cantidad_actual = Number(body.cantidad_actual);
  const cantidad_minima = Number(body.cantidad_minima);
  const precio_referencia = Number(body.precio_referencia);

  if (!nombre) {
    return { error: 'El nombre del producto es obligatorio.' };
  }
  if (!categoria) {
    return { error: 'La categoría del producto es obligatoria.' };
  }
  if (!unidad_medida) {
    return { error: 'La unidad de medida es obligatoria.' };
  }
  if (Number.isNaN(cantidad_actual) || cantidad_actual < 0) {
    return { error: 'La cantidad actual debe ser un número mayor o igual a 0.' };
  }
  if (Number.isNaN(cantidad_minima) || cantidad_minima < 0) {
    return { error: 'La cantidad mínima debe ser un número mayor o igual a 0.' };
  }
  if (Number.isNaN(precio_referencia) || precio_referencia < 0) {
    return { error: 'El precio de referencia debe ser un número mayor o igual a 0.' };
  }

  return {
    data: {
      nombre,
      categoria,
      unidad_medida,
      cantidad_actual,
      cantidad_minima,
      precio_referencia,
    },
  };
}

export const ProductoController = {
  async listar(req, res) {
    try {
      const productos = await ProductoModel.findAll();
      res.json(productos);
    } catch (err) {
      console.error('Error al listar productos:', err);
      res.status(500).json({ message: 'Error al obtener los productos desde la base de datos.' });
    }
  },

  async obtenerPorId(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de producto inválido.' });
    }

    try {
      const producto = await ProductoModel.findById(id);
      if (!producto) {
        return res.status(404).json({ message: 'Producto no encontrado.' });
      }
      res.json(producto);
    } catch (err) {
      console.error('Error al consultar producto:', err);
      res.status(500).json({ message: 'Error al consultar el producto.' });
    }
  },

  async crear(req, res) {
    const validacion = validarPayload(req.body);
    if (validacion.error) {
      return res.status(400).json({ message: validacion.error });
    }

    try {
      const creado = await ProductoModel.create(validacion.data);
      res.status(201).json(creado);
    } catch (err) {
      console.error('Error al crear producto:', err);
      res.status(500).json({ message: 'Error al registrar el producto en la base de datos.' });
    }
  },

  async actualizar(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de producto inválido.' });
    }

    const validacion = validarPayload(req.body);
    if (validacion.error) {
      return res.status(400).json({ message: validacion.error });
    }

    try {
      const actualizado = await ProductoModel.update(id, validacion.data);
      if (!actualizado) {
        return res.status(404).json({ message: 'Producto no encontrado.' });
      }
      res.json(actualizado);
    } catch (err) {
      console.error('Error al actualizar producto:', err);
      res.status(500).json({ message: 'Error al actualizar el producto.' });
    }
  },

  async eliminar(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de producto inválido.' });
    }

    try {
      const eliminado = await ProductoModel.remove(id);
      if (!eliminado) {
        return res.status(404).json({ message: 'Producto no encontrado.' });
      }
      res.json({ message: 'Producto eliminado correctamente.' });
    } catch (err) {
      console.error('Error al eliminar producto:', err);
      res.status(409).json({
        message: 'No se puede eliminar el producto porque tiene movimientos, recepciones, pedidos o ventas asociadas.',
      });
    }
  },
};
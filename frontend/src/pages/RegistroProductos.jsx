import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productosService } from '../services/productosService';
import { useNotificaciones } from '../context/NotificacionesContext';

const initialForm = {
  nombre: '',
  categoria: 'Hortalizas',
  unidad_medida: 'Quintal',
  cantidad_actual: '',
  cantidad_minima: '',
  precio_referencia: '',
};

export default function RegistroProductos() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pushNotificacion } = useNotificaciones();
  const esEdicion = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [proximoCodigo, setProximoCodigo] = useState('PROD-NEW');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [cargandoInicial, setCargandoInicial] = useState(esEdicion);

  useEffect(() => {
    let activo = true;

    if (esEdicion) {
      productosService
        .getById(id)
        .then((prod) => {
          if (!activo) return;
          setForm({
            nombre: prod.nombre ?? '',
            categoria: prod.categoria ?? 'Hortalizas',
            unidad_medida: prod.unidad_medida ?? 'Quintal',
            cantidad_actual: String(prod.cantidad_actual ?? 0),
            cantidad_minima: String(prod.cantidad_minima ?? 0),
            precio_referencia: String(prod.precio_referencia ?? 0),
          });
        })
        .catch((err) => {
          if (!activo) return;
          setError(err.message || 'No se pudo cargar el producto para editar.');
        })
        .finally(() => {
          if (activo) setCargandoInicial(false);
        });
    } else {
      productosService
        .getAll()
        .then((lista) => {
          if (!activo || !Array.isArray(lista)) return;
          const maxId = lista.reduce((acc, item) => Math.max(acc, Number(item.id_producto) || 0), 0);
          setProximoCodigo(`PROD-${String(maxId + 1).padStart(3, '0')}`);
        })
        .catch(() => {});
    }

    return () => {
      activo = false;
    };
  }, [id, esEdicion]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const nombre = form.nombre.trim();
    const categoria = form.categoria.trim();
    const unidad_medida = form.unidad_medida.trim();
    const cantidad_actual = Number(form.cantidad_actual);
    const cantidad_minima = Number(form.cantidad_minima);
    const precio_referencia = Number(form.precio_referencia);

    if (!nombre || !categoria || !unidad_medida) {
      setError('Completa los campos obligatorios: nombre, categoría y unidad de medida.');
      return;
    }
    if (Number.isNaN(cantidad_actual) || cantidad_actual < 0) {
      setError('La cantidad actual debe ser mayor o igual a 0.');
      return;
    }
    if (Number.isNaN(cantidad_minima) || cantidad_minima < 0) {
      setError('La cantidad mínima debe ser mayor o igual a 0.');
      return;
    }
    if (Number.isNaN(precio_referencia) || precio_referencia < 0) {
      setError('El precio de referencia debe ser mayor o igual a 0.');
      return;
    }

    const payload = {
      nombre,
      categoria,
      unidad_medida,
      cantidad_actual,
      cantidad_minima,
      precio_referencia,
    };

    try {
      setGuardando(true);
      if (esEdicion) {
        await productosService.update(id, payload);
        pushNotificacion({
          tipo: 'info',
          titulo: `Producto actualizado: ${nombre}`,
          detalle: `Existencia: ${cantidad_actual} ${unidad_medida}`,
          ruta: '/productos',
        });
      } else {
        await productosService.create(payload);
        pushNotificacion({
          tipo: 'exito',
          titulo: `Nuevo producto registrado: ${nombre}`,
          detalle: `${cantidad_actual} ${unidad_medida} · RD$${precio_referencia.toFixed(2)}`,
          ruta: '/productos',
        });
      }
      navigate('/productos');
    } catch (err) {
      const msg = err.message || 'Ocurrió un error al guardar el producto.';
      setError(msg);
      pushNotificacion({
        tipo: 'alerta',
        titulo: 'Error al guardar producto',
        detalle: msg,
        ruta: esEdicion ? `/productos/editar/${id}` : '/productos/nuevo',
      });
    } finally {
      setGuardando(false);
    }
  }

  if (cargandoInicial) {
    return <p className="catalogo-subtitulo">Cargando datos del producto...</p>;
  }

  const codigoMostrado = esEdicion ? `PROD-${String(id).padStart(3, '0')}` : proximoCodigo;

  return (
    <section className="form-card">
      <div className="form-card__header">
        <h2>{esEdicion ? 'Editar producto' : 'Registrar nuevo producto'}</h2>
        <span className="codigo-chip">Código asignado: {codigoMostrado}</span>
      </div>

      {error && <div className="alerta-error">{error}</div>}

      <form onSubmit={handleSubmit} className="formulario-grid" noValidate>
        <div className="campo">
          <label htmlFor="nombre">Nombre del producto *</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            placeholder="Ej. Coliflor, Tayota, Aguacate"
            value={form.nombre}
            onChange={handleChange}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="categoria">Categoría *</label>
          <select id="categoria" name="categoria" value={form.categoria} onChange={handleChange}>
            <option value="Hortalizas">Hortalizas</option>
            <option value="Tuberculos">Tubérculos</option>
            <option value="Vegetales">Vegetales</option>
            <option value="Frutas">Frutas</option>
            <option value="Otros">Otros</option>
          </select>
        </div>

        <div className="campo">
          <label htmlFor="unidad_medida">Unidad de medida *</label>
          <select id="unidad_medida" name="unidad_medida" value={form.unidad_medida} onChange={handleChange}>
            <option value="Quintal">Quintal (100 lb)</option>
            <option value="Libra">Libra</option>
            <option value="Unidad">Unidad</option>
            <option value="Saco">Saco</option>
            <option value="Caja">Caja</option>
          </select>
        </div>

        <div className="campo">
          <label htmlFor="precio_referencia">Precio de referencia (RD$) *</label>
          <input
            id="precio_referencia"
            name="precio_referencia"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={form.precio_referencia}
            onChange={handleChange}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="cantidad_actual">Cantidad actual *</label>
          <input
            id="cantidad_actual"
            name="cantidad_actual"
            type="number"
            step="0.01"
            min="0"
            placeholder="Ej. 40"
            value={form.cantidad_actual}
            onChange={handleChange}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="cantidad_minima">Cantidad mínima *</label>
          <input
            id="cantidad_minima"
            name="cantidad_minima"
            type="number"
            step="0.01"
            min="0"
            placeholder="Ej. 15"
            value={form.cantidad_minima}
            onChange={handleChange}
            required
          />
        </div>

        <div className="acciones-form">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/productos')}
            disabled={guardando}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Guardar producto'}
          </button>
        </div>
      </form>
    </section>
  );
}
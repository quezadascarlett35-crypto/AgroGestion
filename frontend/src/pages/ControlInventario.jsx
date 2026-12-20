import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { inventarioService } from '../services/inventarioService';
import { productosService } from '../services/productosService';
import { useNotificaciones } from '../context/NotificacionesContext';

const INITIAL_FORM = {
  id_producto: '',
  tipo_movimiento: 'Entrada',
  cantidad: '',
  descripcion: '',
};

function formatFecha(valor) {
  if (!valor) return '—';
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return String(valor);
  return fecha.toLocaleDateString('es-DO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function badgeClase(tipo) {
  const t = String(tipo || '').toLowerCase();
  if (t === 'entrada') return 'badge-estado--entrada';
  if (t === 'salida' || t === 'perdida' || t === 'pérdida') return 'badge-estado--salida';
  return 'badge-estado--ajuste';
}

export default function ControlInventario() {
  const navigate = useNavigate();
  const { pushNotificacion, sincronizarAlertasStock } = useNotificaciones();

  const [resumen, setResumen] = useState({
    total_productos: 0,
    existencias_bajas: 0,
    movimientos_mes: 0,
    perdidas_mes: 0,
  });
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function cargarTodo() {
    try {
      setCargando(true);
      setError('');
      const [invData, prodData] = await Promise.all([
        inventarioService.getInventario(),
        productosService.getAll(),
      ]);

      const listaProd = Array.isArray(prodData) ? prodData : [];
      setProductos(listaProd);
      sincronizarAlertasStock(listaProd);

      setResumen(
        invData.resumen || {
          total_productos: listaProd.length,
          existencias_bajas: 0,
          movimientos_mes: 0,
          perdidas_mes: 0,
        }
      );
      setMovimientos(Array.isArray(invData.movimientos) ? invData.movimientos : []);

      if (listaProd.length > 0) {
        setForm((prev) => ({
          ...prev,
          id_producto: prev.id_producto || String(listaProd[0].id_producto),
        }));
      }
    } catch (err) {
      setError(err.message || 'No se pudo cargar el control de inventario.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTodo();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const payload = {
      id_producto: Number(form.id_producto),
      tipo_movimiento: form.tipo_movimiento,
      cantidad: Number(form.cantidad),
      descripcion: form.descripcion.trim(),
    };

    if (!payload.id_producto || !Number.isFinite(payload.cantidad) || payload.cantidad <= 0) {
      setError('Selecciona un producto y una cantidad mayor que 0.');
      return;
    }

    try {
      setGuardando(true);
      const respuesta = await inventarioService.crearMovimiento(payload);

      if (Array.isArray(respuesta.productos)) {
        setProductos(respuesta.productos);
        sincronizarAlertasStock(respuesta.productos);
      }

      const nombreProd = respuesta.producto?.nombre || 'Producto';
      const unidad = respuesta.producto?.unidad_medida || '';
      pushNotificacion({
        tipo: respuesta.stock_bajo ? 'alerta' : 'exito',
        titulo: `${payload.tipo_movimiento}: ${nombreProd}`,
        detalle: `Cantidad ${payload.cantidad} ${unidad} · Nuevo stock: ${respuesta.nuevo_stock} ${unidad}`,
        ruta: '/inventario',
      });

      setForm((prev) => ({ ...prev, cantidad: '', descripcion: '' }));
      await cargarTodo();
    } catch (err) {
      setError(err.message || 'No se pudo registrar el movimiento.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      {error && <div className="alerta-error">{error}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Total de productos</span>
          <span className="kpi-value">{resumen.total_productos}</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Existencias bajas</span>
          <span className="kpi-value kpi-value--danger">{resumen.existencias_bajas}</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Movimientos del mes</span>
          <span className="kpi-value">{resumen.movimientos_mes}</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Pérdidas registradas</span>
          <span className="kpi-value kpi-value--warn">{resumen.perdidas_mes}</span>
        </div>
      </div>

      <section className="panel-card" style={{ marginBottom: 20 }}>
        <h3 className="panel-card__title">Registrar movimiento o pérdida</h3>
        <form onSubmit={handleSubmit} className="formulario-grid" noValidate>
          <div className="campo">
            <label htmlFor="id_producto">Producto *</label>
            <select
              id="id_producto"
              name="id_producto"
              value={form.id_producto}
              onChange={handleChange}
            >
              {productos.map((p) => (
                <option key={p.id_producto} value={p.id_producto}>
                  {p.nombre} ({Number(p.cantidad_actual)} {p.unidad_medida})
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="tipo_movimiento">Tipo *</label>
            <select
              id="tipo_movimiento"
              name="tipo_movimiento"
              value={form.tipo_movimiento}
              onChange={handleChange}
            >
              <option value="Entrada">Entrada</option>
              <option value="Salida">Salida</option>
              <option value="Ajuste">Ajuste</option>
              <option value="Perdida">Pérdida</option>
            </select>
          </div>

          <div className="campo">
            <label htmlFor="cantidad">Cantidad *</label>
            <input
              id="cantidad"
              name="cantidad"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Ej. 10"
              value={form.cantidad}
              onChange={handleChange}
            />
          </div>

          <div className="campo">
            <label htmlFor="descripcion">Descripción / motivo</label>
            <input
              id="descripcion"
              name="descripcion"
              type="text"
              placeholder="Ej. Recepción lote #012 o merma por transporte"
              value={form.descripcion}
              onChange={handleChange}
            />
          </div>

          <div className="acciones-form">
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Registrando...' : 'Registrar movimiento'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel-card">
        <h3 className="panel-card__title">Historial de movimientos</h3>
        {cargando ? (
          <p className="catalogo-subtitulo" style={{ textAlign: 'center' }}>
            Cargando historial desde SQL Server...
          </p>
        ) : (
          <div className="tabla-wrap">
            <table className="tabla-agro">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Fecha</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <div className="estado-vacio-box" onClick={() => navigate('/productos')}>
                        <strong>No hay movimientos registrados todavía</strong>
                        <span>Registra una entrada o salida arriba, o toca aquí para ir al catálogo.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  movimientos.map((m) => (
                    <tr key={m.id_movimiento}>
                      <td>
                        <span className={`badge-estado ${badgeClase(m.tipo_movimiento)}`}>
                          {m.tipo_movimiento === 'Perdida' ? 'Pérdida' : m.tipo_movimiento}
                        </span>
                      </td>
                      <td><strong>{m.producto}</strong></td>
                      <td>
                        {Number(m.cantidad)} {m.unidad_medida}
                      </td>
                      <td>{formatFecha(m.fecha_movimiento)}</td>
                      <td>{m.descripcion}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
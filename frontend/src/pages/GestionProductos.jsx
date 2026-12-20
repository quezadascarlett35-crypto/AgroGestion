import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productosService } from '../services/productosService';
import { useNotificaciones } from '../context/NotificacionesContext';

function formatCodigo(id) {
  return `PROD-${String(id ?? 0).padStart(3, '0')}`;
}

function formatPrecio(valor) {
  const num = Number(valor) || 0;
  return `RD$${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function GestionProductos() {
  const navigate = useNavigate();
  const { pushNotificacion, sincronizarAlertasStock } = useNotificaciones();

  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  async function cargarProductos(notificar = false) {
    try {
      setCargando(true);
      setError('');
      const data = await productosService.getAll();
      const lista = Array.isArray(data) ? data : [];
      setProductos(lista);
      sincronizarAlertasStock(lista);
      if (notificar) {
        pushNotificacion({
          tipo: 'info',
          titulo: 'Catálogo actualizado',
          detalle: `${lista.length} productos sincronizados con SQL Server.`,
          ruta: '/productos',
        });
      }
    } catch (err) {
      const msg = err.message || 'No se pudieron cargar los productos.';
      setError(msg);
      pushNotificacion({
        tipo: 'alerta',
        titulo: 'Error al consultar productos',
        detalle: msg,
        ruta: '/productos',
      });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarProductos(false);
  }, []);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter((p) => {
      const codigo = formatCodigo(p.id_producto).toLowerCase();
      return (
        codigo.includes(q) ||
        String(p.nombre || '').toLowerCase().includes(q) ||
        String(p.categoria || '').toLowerCase().includes(q)
      );
    });
  }, [productos, busqueda]);

  async function handleEliminar(id, nombre) {
    const ok = window.confirm(`¿Eliminar el producto "${nombre}"?`);
    if (!ok) return;
    try {
      await productosService.remove(id);
      const restante = productos.filter((p) => p.id_producto !== id);
      setProductos(restante);
      sincronizarAlertasStock(restante);
      pushNotificacion({
        tipo: 'exito',
        titulo: `Producto eliminado: ${nombre}`,
        detalle: `Se removió ${formatCodigo(id)} del catálogo.`,
        ruta: '/productos',
      });
    } catch (err) {
      const msg = err.message || 'No se pudo eliminar el producto.';
      setError(msg);
      pushNotificacion({
        tipo: 'alerta',
        titulo: `No se pudo eliminar ${nombre}`,
        detalle: msg,
        ruta: '/productos',
      });
    }
  }

  return (
    <section className="panel-card">
      <div className="catalogo-toolbar">
        <p className="catalogo-subtitulo">Administra los productos registrados en el sistema</p>
        <Link to="/productos/nuevo" className="btn btn-primary">
          + Nuevo producto
        </Link>
      </div>

      <div className="filtros-fila">
        <input
          type="text"
          placeholder="Buscar por nombre, categoría o código..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button type="button" className="btn btn-secondary" onClick={() => cargarProductos(true)}>
          Actualizar
        </button>
      </div>

      {error && <div className="alerta-error">{error}</div>}

      {cargando ? (
        <p className="catalogo-subtitulo">Cargando catálogo...</p>
      ) : (
        <div className="tabla-wrap">
          <table className="tabla-agro">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Unidad</th>
                <th>Existencia actual</th>
                <th>Cant. mínima</th>
                <th>Precio ref.</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="9">
                    <div
                      className="estado-vacio-box"
                      onClick={() => {
                        setBusqueda('');
                        navigate('/productos/nuevo');
                      }}
                    >
                      <strong>No hay información ni productos pendientes para este filtro</strong>
                      <span>Toca aquí para limpiar la búsqueda o registrar un nuevo producto.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filtrados.map((p) => {
                  const bajo = Number(p.cantidad_actual) <= Number(p.cantidad_minima);
                  return (
                    <tr key={p.id_producto}>
                      <td>{formatCodigo(p.id_producto)}</td>
                      <td><strong>{p.nombre}</strong></td>
                      <td>{p.categoria}</td>
                      <td>{p.unidad_medida}</td>
                      <td className={bajo ? 'texto-bajo' : ''}>
                        {Number(p.cantidad_actual)} {p.unidad_medida}
                      </td>
                      <td>
                        {Number(p.cantidad_minima)} {p.unidad_medida}
                      </td>
                      <td>{formatPrecio(p.precio_referencia)}</td>
                      <td>
                        <span className={`badge-estado ${bajo ? 'badge-estado--bajo' : 'badge-estado--normal'}`}>
                          {bajo ? 'Inventario bajo' : 'Normal'}
                        </span>
                      </td>
                      <td>
                        <div className="acciones-fila">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/productos/editar/${p.id_producto}`)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleEliminar(p.id_producto, p.nombre)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
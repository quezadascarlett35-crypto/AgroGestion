import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productosService } from '../services/productosService';
import { useNotificaciones } from '../context/NotificacionesContext';

export default function PanelPrincipal() {
  const navigate = useNavigate();
  const { sincronizarAlertasStock } = useNotificaciones();
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    productosService
      .getAll()
      .then((data) => {
        const lista = Array.isArray(data) ? data : [];
        setProductos(lista);
        sincronizarAlertasStock(lista);
      })
      .catch((err) => setError(err.message || 'No se pudo cargar el resumen.'));
  }, [sincronizarAlertasStock]);

  const bajos = productos.filter(
    (p) => Number(p.cantidad_actual) <= Number(p.cantidad_minima)
  );

  return (
    <>
      {error && <div className="alerta-error">{error}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Productos registrados</span>
          <span className="kpi-value">{productos.length}</span>
          <span className="kpi-pill">Conectado a SQL Server</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Productos con bajo inventario</span>
          <span className="kpi-value kpi-value--warn">{bajos.length}</span>
          <Link className="kpi-link" to="/productos">
            Requiere reposición →
          </Link>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Recepciones del mes</span>
          <span className="kpi-value">18</span>
          <span className="kpi-pill">Lotes verificados</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Ventas del mes</span>
          <span className="kpi-value">RD$85,000</span>
          <span className="kpi-pill">+14.2% vs mes ant.</span>
        </div>
      </div>

      <section className="panel-card">
        <h3 className="panel-card__title">Avisos de existencias bajas</h3>

        {bajos.length === 0 ? (
          <div className="estado-vacio-box" onClick={() => navigate('/inventario')}>
            <strong>No hay información ni avisos de reposición pendientes</strong>
            <span>Todos los productos están por encima de su mínimo. Toca para ver Control de inventario.</span>
          </div>
        ) : (
          <div className="avisos-lista">
            {bajos.map((p) => (
              <div className="aviso-item" key={p.id_producto}>
                <span className="aviso-item__texto">
                  <strong>{p.nombre}</strong> — Mínimo requerido: {Number(p.cantidad_minima)} {p.unidad_medida}
                </span>
                <span className="aviso-item__badge">
                  {Number(p.cantidad_actual)} {p.unidad_medida}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
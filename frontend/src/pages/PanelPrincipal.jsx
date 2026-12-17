import Layout from '../components/Layout';
import { Link } from 'react-router-dom';

export default function PanelPrincipal() {
  return (
    <Layout title="Panel principal" breadcrumb="AgroGestión / Resumen General de Operaciones">
      <div className="kpi-grid">
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Productos registrados</div>
          <div className="kpi-value">25</div>
          <span className="badge badge-success">+3 este mes</span>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Productos con bajo inventario</div>
          <div className="kpi-value" style={{ color: '#b45309' }}>4</div>
          <Link to="/inventario" style={{ fontSize: 12, color: '#166534', fontWeight: 600 }}>
            Requiere reposición →
          </Link>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Recepciones del mes</div>
          <div className="kpi-value">18</div>
          <span className="badge badge-success">Lotes verificados</span>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Ventas del mes</div>
          <div className="kpi-value">RD$85,000</div>
          <span className="badge badge-success">+14.2% vs mes ant.</span>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12, fontSize: 15 }}>Avisos de existencias bajas</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 12, background: '#fffbeb', borderRadius: 8 }}>
            <div><strong>Papa Granola</strong> — Mínimo requerido: 30 Quintales</div>
            <span className="badge badge-danger">18 Quintales</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 12, background: '#fffbeb', borderRadius: 8 }}>
            <div><strong>Tomate Barceló de Mesa</strong> — Mínimo requerido: 20 Cajas</div>
            <span className="badge badge-danger">11 Cajas</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}

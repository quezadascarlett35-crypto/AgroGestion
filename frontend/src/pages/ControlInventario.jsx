import Layout from '../components/Layout';

export default function ControlInventario() {
  return (
    <Layout title="Control de inventario" breadcrumb="AgroGestión / Existencias, Movimientos y Pérdidas">
      <div className="kpi-grid">
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Total de productos</div>
          <div className="kpi-value">25</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Existencias bajas</div>
          <div className="kpi-value" style={{ color: '#c81e1e' }}>4</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Movimientos del mes</div>
          <div className="kpi-value">64</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: '#6b7280' }}>Pérdidas registradas</div>
          <div className="kpi-value" style={{ color: '#b45309' }}>3</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12, fontSize: 15 }}>Historial de movimientos</h3>
        <table>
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
            <tr>
              <td><span className="badge badge-success">Entrada</span></td>
              <td>Zanahoria</td>
              <td>+35 Quintales</td>
              <td>15 Dic 2026</td>
              <td>Recepción Lote #048 — Productor Juan Pérez</td>
            </tr>
            <tr>
              <td><span className="badge badge-danger">Salida</span></td>
              <td>Papa Granola</td>
              <td>-22 Quintales</td>
              <td>15 Dic 2026</td>
              <td>Despacho Pedido #114 — Supermercado Central</td>
            </tr>
            <tr>
              <td><span className="badge badge-warning">Ajuste</span></td>
              <td>Tomate Barceló</td>
              <td>-4 Cajas</td>
              <td>14 Dic 2026</td>
              <td>Ajuste por selección y control de calidad</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

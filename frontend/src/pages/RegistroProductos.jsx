import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';

export default function RegistroProductos() {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Producto registrado en el prototipo.');
    navigate('/productos');
  };

  return (
    <Layout title="Registro de productos" breadcrumb="AgroGestión / Productos / Registrar nuevo producto">
      <div className="card" style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Registrar nuevo producto</h3>
          <span className="badge badge-success">Código asignado: PROD-012</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre del producto *</label>
              <input type="text" placeholder="Ej. Coliflor, Tayota, Aguacate" required />
            </div>
            <div className="form-group">
              <label>Categoría *</label>
              <select defaultValue="Hortalizas">
                <option>Tubérculos</option>
                <option>Hortalizas</option>
                <option>Frutas</option>
                <option>Aromáticas/Condimentos</option>
              </select>
            </div>
            <div className="form-group">
              <label>Unidad de medida *</label>
              <select defaultValue="Quintal (100 lb)">
                <option>Quintal (100 lb)</option>
                <option>Libra</option>
                <option>Caja</option>
                <option>Saco</option>
              </select>
            </div>
            <div className="form-group">
              <label>Precio de referencia (RD$) *</label>
              <input type="number" step="0.01" placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Cantidad actual *</label>
              <input type="number" placeholder="Ej. 40" required />
            </div>
            <div className="form-group">
              <label>Cantidad mínima *</label>
              <input type="number" placeholder="Ej. 15" required />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
            <button type="button" className="btn-outline" onClick={() => navigate('/productos')}>Cancelar</button>
            <button type="submit" className="btn-primary">Guardar producto</button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

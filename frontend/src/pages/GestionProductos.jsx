import Layout from '../components/Layout';
import { Link } from 'react-router-dom';

const productosDemo = [
  { cod: 'PROD-001', nombre: 'Papa', cat: 'Tubérculos', unidad: 'Quintal', actual: 18, min: 30, precio: 'RD$2,450.00' },
  { cod: 'PROD-002', nombre: 'Zanahoria', cat: 'Hortalizas', unidad: 'Quintal', actual: 74, min: 25, precio: 'RD$1,850.00' },
  { cod: 'PROD-003', nombre: 'Repollo', cat: 'Hortalizas', unidad: 'Saco', actual: 62, min: 20, precio: 'RD$950.00' },
  { cod: 'PROD-004', nombre: 'Tomate', cat: 'Hortalizas', unidad: 'Caja', actual: 11, min: 20, precio: 'RD$1,650.00' },
];

export default function GestionProductos() {
  return (
    <Layout title="Gestión de productos" breadcrumb="AgroGestión / Catálogo de Productos Agrícolas">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <p style={{ color: '#6b7280', fontSize: 13 }}>Administra los productos registrados en el sistema</p>
        <Link to="/productos/nuevo" className="btn-primary">+ Nuevo producto</Link>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Unidad</th>
              <th>Existencia Actual</th>
              <th>Cant. Mínima</th>
              <th>Precio Ref.</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {productosDemo.map((p) => {
              const bajo = p.actual < p.min;
              return (
                <tr key={p.cod}>
                  <td>{p.cod}</td>
                  <td><strong>{p.nombre}</strong></td>
                  <td>{p.cat}</td>
                  <td>{p.unidad}</td>
                  <td style={{ color: bajo ? '#c81e1e' : '#1f2937', fontWeight: 600 }}>{p.actual} {p.unidad}</td>
                  <td>{p.min} {p.unidad}</td>
                  <td>{p.precio}</td>
                  <td>
                    <span className={`badge ${bajo ? 'badge-danger' : 'badge-success'}`}>
                      {bajo ? 'Inventario bajo' : 'Normal'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

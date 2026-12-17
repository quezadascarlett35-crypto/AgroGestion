import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Sprout, PackagePlus, Boxes, Bell } from 'lucide-react';

export default function Layout({ title, breadcrumb, children }) {
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Sprout size={20} color="#fff" />
          </div>
          <div>
            <div className="brand-title">AgroGestión</div>
            <div className="brand-sub">Constanza, La Vega</div>
          </div>
        </div>

        <div className="menu-label">Menú del sistema</div>
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> Panel principal
        </NavLink>
        <NavLink to="/productos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Sprout size={18} /> Gestión de productos
        </NavLink>
        <NavLink to="/productos/nuevo" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <PackagePlus size={18} /> Registro de productos
        </NavLink>
        <NavLink to="/inventario" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Boxes size={18} /> Control de inventario
        </NavLink>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">{breadcrumb}</div>
            <div className="page-title">{title}</div>
          </div>
          <div className="user-info">
            <Bell size={18} color="#4b5563" />
            <div>
              <div style={{ fontWeight: 600 }}>Scarlet Quezada</div>
              <div style={{ fontSize: 11, color: '#16a34a' }}>Administrador • Constanza</div>
            </div>
            <div className="avatar">SQ</div>
          </div>
        </header>
        <main className="page-body">{children}</main>
      </div>
    </div>
  );
}

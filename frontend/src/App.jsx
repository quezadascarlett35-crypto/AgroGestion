import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import PanelPrincipal from './pages/PanelPrincipal';
import GestionProductos from './pages/GestionProductos';
import RegistroProductos from './pages/RegistroProductos';
import ControlInventario from './pages/ControlInventario';
import Login from './pages/Login';
import { NotificacionesProvider, useNotificaciones } from './context/NotificacionesContext';
import { productosService } from './services/productosService';
import './styles/agroGestion.css';

const ROUTE_META = [
  { path: '/', breadcrumb: 'AgroGestión / Resumen General de Operaciones', title: 'Panel principal' },
  { path: '/productos', breadcrumb: 'AgroGestión / Catálogo de Productos Agrícolas', title: 'Gestión de productos' },
  { path: '/productos/nuevo', breadcrumb: 'AgroGestión / Productos / Registrar nuevo producto', title: 'Registro de productos' },
  { path: '/inventario', breadcrumb: 'AgroGestión / Existencias, Movimientos y Pérdidas', title: 'Control de inventario' },
];

function CampanaNotificaciones() {
  const [abierto, setAbierto] = useState(false);
  const [soloPendientes, setSoloPendientes] = useState(false);
  const contenedorRef = useRef(null);
  const navigate = useNavigate();

  const {
    notificaciones,
    leidos,
    noLeidasCount,
    marcarLeida,
    marcarTodasLeidas,
    limpiarNotificaciones,
  } = useNotificaciones();

  useEffect(() => {
    function handleClickFuera(e) {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
        setAbierto(false);
      }
    }
    document.addEventListener('mousedown', handleClickFuera);
    return () => document.removeEventListener('mousedown', handleClickFuera);
  }, []);

  const visibles = soloPendientes
    ? notificaciones.filter((n) => !leidos.includes(n.id))
    : notificaciones;

  function abrirNotificacion(notif) {
    marcarLeida(notif.id);
    setAbierto(false);
    if (notif.ruta) navigate(notif.ruta);
  }

  return (
    <div className="notif-wrapper" ref={contenedorRef}>
      <button
        type="button"
        className="topbar-bell"
        aria-label="Notificaciones"
        aria-expanded={abierto}
        onClick={() => setAbierto((prev) => !prev)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {noLeidasCount > 0 && (
          <span className="notif-badge">{noLeidasCount > 99 ? '99+' : noLeidasCount}</span>
        )}
      </button>

      {abierto && (
        <div className="notif-dropdown" role="dialog" aria-label="Centro de notificaciones">
          <div className="notif-header">
            <div>
              <strong>Notificaciones</strong>
              <span className="notif-count-sub">
                {noLeidasCount > 0 ? `${noLeidasCount} sin leer` : 'Todo al día'}
              </span>
            </div>
            <div className="notif-actions">
              <button
                type="button"
                className="notif-icon-btn"
                title="Marcar todas como leídas"
                onClick={marcarTodasLeidas}
                disabled={noLeidasCount === 0}
              >
                ✓
              </button>
              <button
                type="button"
                className="notif-icon-btn"
                title="Limpiar historial"
                onClick={limpiarNotificaciones}
                disabled={notificaciones.length === 0}
              >
                🗑
              </button>
            </div>
          </div>

          <div className="notif-tabs">
            <button
              type="button"
              className={`notif-tab ${!soloPendientes ? 'is-active' : ''}`}
              onClick={() => setSoloPendientes(false)}
            >
              Todas ({notificaciones.length})
            </button>
            <button
              type="button"
              className={`notif-tab ${soloPendientes ? 'is-active' : ''}`}
              onClick={() => setSoloPendientes(true)}
            >
              Pendientes ({noLeidasCount})
            </button>
          </div>

          {visibles.length === 0 ? (
            <div
              className="notif-empty"
              onClick={() => {
                setAbierto(false);
                navigate('/productos');
              }}
            >
              <div className="notif-empty__icon">📭</div>
              <p className="notif-empty__title">No hay información ni avisos pendientes</p>
              <p className="notif-empty__desc">
                Cuando ocurra un cambio en el inventario o haya stock bajo aparecerá aquí. Toca para ir al catálogo.
              </p>
            </div>
          ) : (
            <ul className="notif-list">
              {visibles.map((notif) => {
                const esLeida = leidos.includes(notif.id);
                return (
                  <li key={notif.id}>
                    <button
                      type="button"
                      className={`notif-item ${esLeida ? 'is-read' : 'is-unread'}`}
                      onClick={() => abrirNotificacion(notif)}
                    >
                      <span className={`notif-dot notif-dot--${notif.tipo}`} />
                      <div className="notif-body">
                        <div className="notif-title">{notif.titulo}</div>
                        {notif.detalle && <div className="notif-detail">{notif.detalle}</div>}
                        <div className="notif-meta">
                          <span>{notif.fecha}</span>
                          <span className="notif-link">Ver apartado →</span>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ShellLayout() {
  const { pathname } = useLocation();
  const { sincronizarAlertasStock } = useNotificaciones();

  const meta =
    ROUTE_META.find((r) => pathname === r.path) ||
    (pathname.startsWith('/productos/editar')
      ? { breadcrumb: 'AgroGestión / Productos / Editar producto', title: 'Registro de productos' }
      : ROUTE_META[0]);

  useEffect(() => {
    productosService
      .getAll()
      .then((data) => sincronizarAlertasStock(data))
      .catch(() => {});
  }, [pathname, sincronizarAlertasStock]);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
              <path d="M12 21V11" />
              <path d="M12 13C7 13 4 9.5 4 5c4.5 0 8 3 8 8Z" />
              <path d="M12 15c4.5 0 8-3 8-7-4 0-8 2.5-8 7Z" />
            </svg>
          </div>
          <div>
            <h1>AgroGestión</h1>
            <span>Constanza, La Vega</span>
          </div>
        </div>

        <nav className="menu">
          <div className="menu-label">Menú del sistema</div>
          <NavLink to="/" end>
            Panel principal
          </NavLink>
          <NavLink to="/productos" end>
            Gestión de productos
          </NavLink>
          <NavLink to="/productos/nuevo">
            Registro de productos
          </NavLink>
          <NavLink to="/inventario">
            Control de inventario
          </NavLink>
        </nav>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <div className="topbar-breadcrumb">{meta.breadcrumb}</div>
            <h2 className="topbar-title">{meta.title}</h2>
          </div>

          <div className="topbar-user">
            <CampanaNotificaciones />
            <div className="user-meta">
              <div className="user-name">Scarlet Quezada</div>
              <div className="user-role">Administrador · Constanza</div>
            </div>
            <div className="user-avatar">SQ</div>
          </div>
        </header>

        <main className="contenido-principal">
          <Routes>
            <Route path="/" element={<PanelPrincipal />} />
            <Route path="/productos" element={<GestionProductos />} />
            <Route path="/productos/nuevo" element={<RegistroProductos />} />
            <Route path="/productos/editar/:id" element={<RegistroProductos />} />
            <Route path="/inventario" element={<ControlInventario />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function AppRouter() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (pathname === '/login-preview') {
    return <Login onLoginSuccess={() => navigate('/')} />;
  }

  return (
    <NotificacionesProvider>
      <ShellLayout />
    </NotificacionesProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PanelPrincipal from './pages/PanelPrincipal';
import GestionProductos from './pages/GestionProductos';
import RegistroProductos from './pages/RegistroProductos';
import ControlInventario from './pages/ControlInventario';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PanelPrincipal />} />
        <Route path="/productos" element={<GestionProductos />} />
        <Route path="/productos/nuevo" element={<RegistroProductos />} />
        <Route path="/inventario" element={<ControlInventario />} />
      </Routes>
    </BrowserRouter>
  );
}

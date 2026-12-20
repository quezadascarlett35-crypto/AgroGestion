import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'agrogestion_notificaciones_v1';
const NotificacionesContext = createContext(null);

function cargarEstadoInicial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], leidos: [] };
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      leidos: Array.isArray(parsed.leidos) ? parsed.leidos : [],
    };
  } catch {
    return { items: [], leidos: [] };
  }
}

export function NotificacionesProvider({ children }) {
  const [estado, setEstado] = useState(cargarEstadoInicial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Ignorar fallos de cuota de almacenamiento
    }
  }, [estado]);

  const pushNotificacion = useCallback((notif) => {
    const id = notif.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const nueva = {
      id,
      tipo: notif.tipo || 'info', // 'alerta' | 'exito' | 'info'
      titulo: notif.titulo,
      detalle: notif.detalle || '',
      ruta: notif.ruta || '/productos',
      fecha: notif.fecha || new Date().toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' }),
    };

    setEstado((prev) => {
      const sinDuplicado = prev.items.filter((item) => item.id !== id);
      return {
        items: [nueva, ...sinDuplicado].slice(0, 30),
        leidos: prev.leidos.filter((x) => x !== id),
      };
    });
  }, []);

  const sincronizarAlertasStock = useCallback((productos) => {
    if (!Array.isArray(productos)) return;

    const alertasActuales = productos
      .filter((p) => Number(p.cantidad_actual) <= Number(p.cantidad_minima))
      .map((p) => ({
        id: `stock-bajo-${p.id_producto}`,
        tipo: 'alerta',
        titulo: `Stock bajo: ${p.nombre}`,
        detalle: `Actual ${Number(p.cantidad_actual)} ${p.unidad_medida} (mín. ${Number(p.cantidad_minima)})`,
        ruta: '/productos',
        fecha: 'Ahora',
      }));

    const idsAlertaVigentes = new Set(alertasActuales.map((a) => a.id));

    setEstado((prev) => {
      const otras = prev.items.filter((item) => !item.id.startsWith('stock-bajo-'));
      const alertasPrevias = new Map(
        prev.items.filter((item) => item.id.startsWith('stock-bajo-')).map((item) => [item.id, item])
      );

      const alertasCombinadas = alertasActuales.map((a) => {
        const previa = alertasPrevias.get(a.id);
        return previa && previa.detalle === a.detalle ? previa : a;
      });

      const leidosFiltrados = prev.leidos.filter(
        (id) => !id.startsWith('stock-bajo-') || idsAlertaVigentes.has(id)
      );

      return {
        items: [...alertasCombinadas, ...otras].slice(0, 30),
        leidos: leidosFiltrados,
      };
    });
  }, []);

  const marcarLeida = useCallback((id) => {
    setEstado((prev) => ({
      ...prev,
      leidos: prev.leidos.includes(id) ? prev.leidos : [...prev.leidos, id],
    }));
  }, []);

  const marcarTodasLeidas = useCallback(() => {
    setEstado((prev) => ({
      ...prev,
      leidos: prev.items.map((item) => item.id),
    }));
  }, []);

  const limpiarNotificaciones = useCallback(() => {
    setEstado({ items: [], leidos: [] });
  }, []);

  const noLeidasCount = useMemo(
    () => estado.items.filter((item) => !estado.leidos.includes(item.id)).length,
    [estado]
  );

  const value = useMemo(
    () => ({
      notificaciones: estado.items,
      leidos: estado.leidos,
      noLeidasCount,
      pushNotificacion,
      sincronizarAlertasStock,
      marcarLeida,
      marcarTodasLeidas,
      limpiarNotificaciones,
    }),
    [
      estado,
      noLeidasCount,
      pushNotificacion,
      sincronizarAlertasStock,
      marcarLeida,
      marcarTodasLeidas,
      limpiarNotificaciones,
    ]
  );

  return (
    <NotificacionesContext.Provider value={value}>
      {children}
    </NotificacionesContext.Provider>
  );
}

export function useNotificaciones() {
  const ctx = useContext(NotificacionesContext);
  if (!ctx) {
    throw new Error('useNotificaciones debe usarse dentro de NotificacionesProvider');
  }
  return ctx;
}
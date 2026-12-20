const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Error HTTP ${res.status}`);
  }
  return data;
}

export const inventarioService = {
  async getInventario() {
    const res = await fetch(`${API_URL}/inventario`);
    return parseResponse(res);
  },

  async crearMovimiento(payload) {
    const res = await fetch(`${API_URL}/inventario/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse(res);
  },
};
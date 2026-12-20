const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Error en la comunicación con el servidor.');
  }
  return data;
}

export const productosService = {
  getAll() {
    return fetch(`${API_URL}/productos`).then(handleResponse);
  },
  getById(id) {
    return fetch(`${API_URL}/productos/${id}`).then(handleResponse);
  },
  create(payload) {
    return fetch(`${API_URL}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(handleResponse);
  },
  update(id, payload) {
    return fetch(`${API_URL}/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(handleResponse);
  },
  remove(id) {
    return fetch(`${API_URL}/productos/${id}`, {
      method: 'DELETE',
    }).then(handleResponse);
  },
};
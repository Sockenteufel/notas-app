const BASE = '/api/notes';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 401) {
    window.location.href = '/login';
    return;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Error en la solicitud');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getAll:    ()         => request(BASE + '/'),
  create:    (data)     => request(BASE + '/', { method: 'POST', body: JSON.stringify(data) }),
  update:    (id, data) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete:    (id)       => request(`${BASE}/${id}`, { method: 'DELETE' }),
  togglePin: (id)       => request(`${BASE}/${id}/pin`, { method: 'PATCH' }),
};

import Constants from 'expo-constants';

// En emulador Android → 10.0.2.2 apunta al localhost de la PC
// En celular físico → usa la IP WiFi real de la PC
const isEmulator = Constants.isDevice === false;
const PC_IP = '192.168.0.19';
const HOST = isEmulator ? '10.0.2.2' : PC_IP;
const BASE_URL = `http://${HOST}:5000/api`;

async function get(path: string) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

async function post(path: string, body: object) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

export const api = {
  dashboard: () => get('/dashboard'),

  cartones: (params: { estado?: string; q?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (params.estado) qs.set('estado', params.estado);
    if (params.q) qs.set('q', params.q);
    if (params.page) qs.set('page', String(params.page));
    return get(`/cartones?${qs}`);
  },

  cartonDetalle: (id: number) => get(`/cartones/${id}`),
  vender: (id: number, datos: object) => post(`/cartones/${id}/vender`, datos),
  reservar: (id: number, datos: object) => post(`/cartones/${id}/reservar`, datos),
  liberar: (id: number) => post(`/cartones/${id}/liberar`, {}),
};

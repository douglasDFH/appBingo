import * as Device from 'expo-device';

// ⚠️ Actualizar esta URL cuando el servidor Flask esté hosteado en internet
const PRODUCTION_URL = 'https://TU-SERVIDOR.onrender.com';

const DEV_HOST = Device.isDevice ? '192.168.0.19' : '10.0.2.2';

export const HOST = __DEV__ ? DEV_HOST : undefined;
export const BASE_URL = __DEV__
  ? `http://${DEV_HOST}:5000/api`
  : `${PRODUCTION_URL}/api`;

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

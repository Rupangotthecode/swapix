// Thin wrapper around the Express API.
// In dev VITE_API_BASE is empty, so paths stay same-origin and Vite proxies
// them to the server. In production it points at the deployed backend, e.g.
// https://swapix-api.onrender.com — set it at build time (CI / .env).
import { authHeaders } from './auth';

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const BASE = `${API_BASE}/api/artworks`;

// Absolute URL for uploaded media (its stored url is like "/uploads/x.png").
export const mediaUrl = (path) => `${API_BASE}${path || ''}`;

export async function fetchArtworks(filter = 'all') {
  const res = await fetch(`${BASE}?type=${encodeURIComponent(filter)}`);
  if (!res.ok) throw new Error('Failed to load artworks');
  return res.json();
}

export async function uploadArtwork({ file, caption }) {
  const form = new FormData();
  form.append('media', file);
  form.append('caption', caption || '');
  const res = await fetch(BASE, { method: 'POST', headers: authHeaders(), body: form });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw apiError(res.status, data.error || 'Upload failed');
  }
  return res.json();
}

export async function deleteArtwork(id) {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw apiError(res.status, data.error || 'Delete failed');
  }
  return res.json();
}

// Error that carries the HTTP status so callers can react to 401 (expired session).
function apiError(status, message) {
  const err = new Error(status === 401 ? 'Session expired — please log in again.' : message);
  err.status = status;
  return err;
}

/* ---------- admin auth ---------- */
export async function login(password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Login failed');
  }
  return res.json(); // { token }
}

export async function logout() {
  // best-effort; the local token is cleared regardless by the caller
  await fetch(`${API_BASE}/api/auth/logout`, { method: 'POST', headers: authHeaders() }).catch(() => {});
}

// Client-side admin session. The token lives in sessionStorage so it survives
// a page refresh but clears when the tab closes. The server is the real gate —
// this just decides which controls the UI shows.
const KEY = 'swapix_admin_token';

let token = sessionStorage.getItem(KEY) || null;

export const getToken = () => token;
export const isAdmin = () => !!token;

export function setToken(value) {
  token = value || null;
  if (token) sessionStorage.setItem(KEY, token);
  else sessionStorage.removeItem(KEY);
}

export function authHeaders() {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

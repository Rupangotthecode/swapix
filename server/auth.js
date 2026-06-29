import crypto from 'crypto';

/**
 * Tiny in-memory admin auth. A correct password mints a random session token
 * that lives in this Set until logout or a server restart. Good enough for a
 * single-artist portfolio; swap for JWT + a store if you ever need more.
 */
const sessions = new Set();

export function verifyPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || typeof password !== 'string' || !password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  // length check first so timingSafeEqual doesn't throw on mismatched sizes
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSession() {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.add(token);
  return token;
}

export function destroySession(token) {
  sessions.delete(token);
}

function tokenFrom(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

/** Express middleware — blocks anyone without a valid admin token. */
export function requireAdmin(req, res, next) {
  const token = tokenFrom(req);
  if (token && sessions.has(token)) return next();
  res.status(401).json({ error: 'Admin access required. You are not SwaPix.' });
}

export { tokenFrom };

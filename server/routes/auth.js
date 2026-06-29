import express from 'express';
import { verifyPassword, createSession, destroySession, tokenFrom } from '../auth.js';

const router = express.Router();

/* ---------- POST /api/auth/login ---------- */
// Body: { password }. The "are you SwaPix?" check.
router.post('/login', (req, res) => {
  const { password } = req.body || {};
  if (!verifyPassword(password)) {
    return res.status(401).json({ error: 'Wrong password — you are not SwaPix.' });
  }
  res.json({ token: createSession() });
});

/* ---------- POST /api/auth/logout ---------- */
router.post('/logout', (req, res) => {
  destroySession(tokenFrom(req));
  res.json({ ok: true });
});

export default router;

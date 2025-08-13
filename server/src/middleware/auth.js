import jwt from 'jsonwebtoken';
import { COOKIE_NAME, JWT_SECRET } from '../config.js';
import { getUserByEmail, sanitize } from '../db.js';

export function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: 'Unauthenticated' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getUserByEmail(payload.email);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = sanitize(user);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function signLoginCookie(res, email) {
  const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '7d' });
  return token;
}

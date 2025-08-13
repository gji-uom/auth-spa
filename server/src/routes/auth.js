import { Router } from 'express';
import bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';
import { COOKIE_NAME, COOKIE_OPTIONS, JWT_SECRET } from '../config.js';
import { createUser, getUserByEmail, updateUser, sanitize, setResetToken, getResetToken, deleteResetToken } from '../db.js';
import { sendPasswordResetEmail } from '../email.js';

const router = Router();
router.use(cookieParser());

// Health
router.get('/health', (req, res) => res.json({ ok: true }));

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const user = await createUser({ email: email.toLowerCase(), password });
    res.json({ user });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Login (step 1). If 2FA enabled, returns tempToken; else sets auth cookie
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = getUserByEmail((email || '').toLowerCase());
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' });

  if (user.twoFAEnabled) {
    const tempToken = jwt.sign({ email: user.email, stage: '2fa' }, JWT_SECRET, { expiresIn: '10m' });
    return res.json({ require2fa: true, tempToken });
  }

  const jwtToken = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, jwtToken, COOKIE_OPTIONS);
  res.json({ user: sanitize(user) });
});

// 2FA: setup (generate secret + QR)
router.post('/2fa/setup', async (req, res) => {
  const { email } = req.body; // authenticated in real app; demo keeps simple
  const user = getUserByEmail((email || '').toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });

  const secret = speakeasy.generateSecret({ name: `Auth SPA (${user.email})` });
  const qr = await QRCode.toDataURL(secret.otpauth_url);
  updateUser(user.email, { twoFASecret: secret.base32 });
  res.json({ otpauthUrl: secret.otpauth_url, qr });
});

// 2FA: verify (both for setup and for login step 2)
router.post('/2fa/verify', (req, res) => {
  const { code, email, tempToken } = req.body;

  let userEmail = email;
  if (tempToken) {
    try {
      const payload = jwt.verify(tempToken, JWT_SECRET);
      if (payload.stage !== '2fa') throw new Error('bad stage');
      userEmail = payload.email;
    } catch {
      return res.status(401).json({ error: 'Invalid temp token' });
    }
  }

  const user = getUserByEmail((userEmail || '').toLowerCase());
  if (!user || !user.twoFASecret) return res.status(400).json({ error: '2FA not set up' });

  const verified = speakeasy.totp.verify({ secret: user.twoFASecret, encoding: 'base32', token: code, window: 1 });
  if (!verified) return res.status(400).json({ error: 'Invalid code' });

  // If from login flow, set auth cookie now.
  if (tempToken) {
    const jwtToken = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie(COOKIE_NAME, jwtToken, COOKIE_OPTIONS);
  } else {
    // enabling 2FA during setup
    updateUser(user.email, { twoFAEnabled: true });
  }

  res.json({ ok: true, user: sanitize(user) });
});

// Forgot password: issue token and email link
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = getUserByEmail((email || '').toLowerCase());
  if (!user) return res.json({ ok: true }); // don't leak existence
  const token = jwt.sign({ email: user.email, purpose: 'reset' }, JWT_SECRET, { expiresIn: '15m' });
  setResetToken(token, { email: user.email, exp: Date.now() + 15 * 60 * 1000 });
  await sendPasswordResetEmail(user.email, token);
  res.json({ ok: true });
});

// Reset password
router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body;
  try {
    const saved = getResetToken(token);
    if (!saved) throw new Error('Invalid token');
    jwt.verify(token, JWT_SECRET); // throws if expired/invalid
    const user = getUserByEmail(saved.email);
    if (!user) throw new Error('User not found');
    const passwordHash = await bcrypt.hash(password, 12);
    updateUser(user.email, { passwordHash });
    deleteResetToken(token);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Me
router.get('/me', (req, res) => {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.json({ user: null });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getUserByEmail(payload.email);
    return res.json({ user: sanitize(user) });
  } catch {
    return res.json({ user: null });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...COOKIE_OPTIONS, maxAge: 0 });
  res.json({ ok: true });
});

export default router;


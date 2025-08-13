import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';

const users = new Map(); // key: email -> user
const resetTokens = new Map(); // token -> { email, exp }

export async function createUser({ email, password }) {
  if (users.has(email)) throw new Error('Email already registered');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = {
    id: nanoid(),
    email,
    passwordHash,
    twoFAEnabled: false,
    twoFASecret: null
  };
  users.set(email, user);
  return sanitize(user);
}

export function getUserByEmail(email) {
  const u = users.get(email);
  return u ? { ...u } : null;
}

export function updateUser(email, patch) {
  const u = users.get(email);
  if (!u) return null;
  const updated = { ...u, ...patch };
  users.set(email, updated);
  return sanitize(updated);
}

export function sanitize(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export function setResetToken(token, payload) {
  resetTokens.set(token, payload);
}

export function getResetToken(token) {
  return resetTokens.get(token) || null;
}

export function deleteResetToken(token) {
  resetTokens.delete(token);
}


import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getUserById } from './db.js';

function loadOrCreateTokenSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  const dataDir = path.resolve(process.cwd(), 'data');
  const secretPath = path.join(dataDir, '.session_secret');
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, 'utf8').trim();
      if (existing.length >= 32) {
        return existing;
      }
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const TOKEN_SECRET = loadOrCreateTokenSecret();
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const actualBuffer = crypto.scryptSync(String(password), salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

export function hasEnvAdminPasscode() {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export function verifyEnvAdminPasscode(inputPassword) {
  const configured = process.env.ADMIN_PASSCODE;
  if (!configured || !configured.trim()) return false;
  const expectedDigest = crypto.createHash('sha256').update(configured).digest();
  const actualDigest = crypto.createHash('sha256').update(String(inputPassword || '')).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}

export function hasEnvPanitiaPasscode() {
  return Boolean(process.env.PANITIA_PASSCODE && process.env.PANITIA_PASSCODE.trim().length > 0);
}

export function verifyEnvPanitiaPasscode(inputPassword) {
  const configured = process.env.PANITIA_PASSCODE;
  if (!configured || !configured.trim()) return false;
  const expectedDigest = crypto.createHash('sha256').update(configured).digest();
  const actualDigest = crypto.createHash('sha256').update(String(inputPassword || '')).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}

export function hasEnvMahasiswaPasscode() {
  return Boolean(process.env.MAHASISWA_PASSCODE && process.env.MAHASISWA_PASSCODE.trim().length > 0);
}

export function verifyEnvMahasiswaPasscode(inputPassword) {
  const configured = process.env.MAHASISWA_PASSCODE;
  if (!configured || !configured.trim()) return false;
  const expectedDigest = crypto.createHash('sha256').update(configured).digest();
  const actualDigest = crypto.createHash('sha256').update(String(inputPassword || '')).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}

export function signToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!decoded?.sub || !decoded?.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username || undefined,
    name: row.name,
    email: row.email,
    role: row.role,
    nim: row.nim || undefined,
    organization: row.organization || undefined,
    faculty: row.faculty || undefined,
    avatar: row.avatar || undefined,
    phone: row.phone || undefined,
    status: row.status,
    createdAt: row.created_at || row.createdAt,
  };
}

export function isValidHttpUrl(urlString) {
  if (!urlString) return true;
  try {
    const parsed = new URL(String(urlString));
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractBearerUser(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) return null;
  const userRow = getUserById(decoded.sub);
  if (!userRow || userRow.status !== 'active') return null;
  return sanitizeUser(userRow);
}

export function optionalAuth(req, _res, next) {
  req.user = extractBearerUser(req);
  next();
}

export function requireAuth(req, res, next) {
  const user = extractBearerUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Silakan masuk terlebih dahulu untuk mengakses fitur ini.' });
  }
  req.user = user;
  next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Otentikasi diperlukan.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(401).json({ error: 'Anda tidak memiliki hak akses untuk tindakan ini.' });
    }
    next();
  };
}

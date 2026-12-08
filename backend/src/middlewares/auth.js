import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** Wajib login. Mengisi req.user = { id, role, name, email }. */
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(ApiError.unauthorized());
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: Number(payload.sub), role: payload.role, name: payload.name, email: payload.email };
    next();
  } catch {
    next(ApiError.unauthorized('Sesi sudah berakhir, silakan login kembali.'));
  }
}

/** Dipakai setelah requireAuth. Contoh: requireRole('admin') */
export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(ApiError.forbidden());
  next();
};

export const adminOnly = [requireAuth, requireRole('admin')];
export const customerOnly = [requireAuth, requireRole('customer')];

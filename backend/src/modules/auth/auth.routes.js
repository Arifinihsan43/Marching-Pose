import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from './auth.schema.js';
import * as service from './auth.service.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' } },
});

// POST /api/v1/auth/register  (pelanggan)
router.post('/register', authLimiter, validate({ body: registerSchema }), async (req, res) => {
  res.status(201).json(await service.registerCustomer(req.valid.body));
});

// POST /api/v1/auth/login  (pelanggan & admin)
router.post('/login', authLimiter, validate({ body: loginSchema }), async (req, res) => {
  res.json(await service.login(req.valid.body));
});

// GET /api/v1/auth/me  -> profil (dipakai juga untuk auto-fill alamat pengiriman)
router.get('/me', requireAuth, async (req, res) => {
  res.json(await service.getMe(req.user.id));
});

// PATCH /api/v1/auth/me  -> ubah profil (email tidak bisa diubah)
router.patch('/me', requireAuth, validate({ body: updateProfileSchema }), async (req, res) => {
  res.json(await service.updateProfile(req.user.id, req.valid.body));
});

// PATCH /api/v1/auth/password
router.patch('/password', requireAuth, validate({ body: changePasswordSchema }), async (req, res) => {
  await service.changePassword(req.user.id, req.valid.body);
  res.status(204).end();
});

// POST /api/v1/auth/logout
// JWT bersifat stateless: frontend cukup menghapus token. Endpoint ini ada agar alurnya eksplisit.
router.post('/logout', requireAuth, (_req, res) => {
  res.status(204).end();
});

export default router;

import { Router } from 'express';
import Joi from 'joi';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middlewares/validate.js';
import { adminOnly } from '../../middlewares/auth.js';
import * as service from './chat.service.js';

const router = Router();

// Melindungi kuota Gemini dari spam di chatbot publik.
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Terlalu banyak pesan. Tunggu sebentar lalu coba lagi.' } },
});

export const customerChatSchema = Joi.object({
  message: Joi.string().trim().min(1).max(500).required(),
  session_id: Joi.string().trim().max(100).allow(null, ''),
});

export const ownerChatSchema = Joi.object({
  question: Joi.string().trim().min(1).max(500).required(),
});

// POST /api/v1/chat/customer  -> chatbot pelanggan di website (tanpa login)
router.post('/customer', chatLimiter, validate({ body: customerChatSchema }), async (req, res) => {
  res.json(await service.chatCustomer(req.valid.body));
});

// POST /api/v1/chat/owner  -> chatbot owner di dashboard admin
router.post('/owner', adminOnly, validate({ body: ownerChatSchema }), async (req, res) => {
  res.json(await service.chatOwner(req.valid.body));
});

export default router;

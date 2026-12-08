import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth, adminOnly, customerOnly } from '../../middlewares/auth.js';
import { idParam } from '../../utils/joi.js';
import {
  customerOrderSchema, repeatOrderSchema, adminCreateOrderSchema, adminUpdateOrderSchema,
  updateStatusSchema, updatePaymentSchema, listOrdersQuery, myOrdersQuery,
} from './orders.schema.js';
import * as service from './orders.service.js';

const router = Router();

// ---------- Pelanggan ----------
// POST /api/v1/orders/checkout  -> formulir pemesanan, mengembalikan pesanan + redaksi & link WhatsApp
router.post('/checkout', customerOnly, validate({ body: customerOrderSchema }), async (req, res) => {
  res.status(201).json(await service.createFromCustomer(req.user.id, req.valid.body));
});

// GET /api/v1/orders/me  -> riwayat & tracking pesanan milik pelanggan
router.get('/me', customerOnly, validate({ query: myOrdersQuery }), async (req, res) => {
  res.json(await service.listMine(req.user.id, req.valid.query));
});

// POST /api/v1/orders/:id/repeat  -> 1-click Repeat Order
router.post('/:id/repeat', customerOnly, validate({ params: idParam, body: repeatOrderSchema }), async (req, res) => {
  res.status(201).json(await service.repeat(req.user, req.valid.params.id, req.valid.body));
});

// ---------- Pelanggan (miliknya) & admin ----------
router.get('/:id', requireAuth, validate({ params: idParam }), async (req, res) => {
  res.json(await service.getById(req.valid.params.id, req.user));
});

// POST /api/v1/orders/:id/whatsapp  -> link WA; jika pelanggan, wa_redirected_at dicatat
router.post('/:id/whatsapp', requireAuth, validate({ params: idParam }), async (req, res) => {
  res.json(await service.whatsappRedirect(req.valid.params.id, req.user));
});

// ---------- Admin ----------
// GET /api/v1/orders?q=&order_status=&payment_status=&from=&to=  -> pencarian riwayat pesanan
router.get('/', adminOnly, validate({ query: listOrdersQuery }), async (req, res) => {
  res.json(await service.list(req.valid.query));
});

router.post('/', adminOnly, validate({ body: adminCreateOrderSchema }), async (req, res) => {
  res.status(201).json(await service.createByAdmin(req.user.id, req.valid.body));
});

router.patch('/:id', adminOnly, validate({ params: idParam, body: adminUpdateOrderSchema }), async (req, res) => {
  res.json(await service.update(req.user.id, req.valid.params.id, req.valid.body));
});

router.patch('/:id/status', adminOnly, validate({ params: idParam, body: updateStatusSchema }), async (req, res) => {
  res.json(await service.updateStatus(req.valid.params.id, req.valid.body.order_status));
});

router.patch('/:id/payment', adminOnly, validate({ params: idParam, body: updatePaymentSchema }), async (req, res) => {
  res.json(await service.updatePayment(req.valid.params.id, req.valid.body.paid_amount));
});

export default router;

import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { adminOnly } from '../../middlewares/auth.js';
import { idParam } from '../../utils/joi.js';
import { createProductSchema, updateProductSchema, listProductsQuery } from './products.schema.js';
import * as service from './products.service.js';

const router = Router();

// Admin: termasuk produk yang tidak tersedia
router.get('/admin/all', adminOnly, validate({ query: listProductsQuery }), async (req, res) => {
  res.json({ data: await service.list(req.valid.query, { includeUnavailable: true }) });
});

// Publik: katalog produk digital (?category=<slug>&q=)
router.get('/', validate({ query: listProductsQuery }), async (req, res) => {
  res.json({ data: await service.list(req.valid.query) });
});

router.get('/:id', validate({ params: idParam }), async (req, res) => {
  res.json(await service.getById(req.valid.params.id));
});

router.post('/', adminOnly, validate({ body: createProductSchema }), async (req, res) => {
  res.status(201).json(await service.create(req.valid.body));
});

router.patch('/:id', adminOnly, validate({ params: idParam, body: updateProductSchema }), async (req, res) => {
  res.json(await service.update(req.valid.params.id, req.valid.body));
});

router.delete('/:id', adminOnly, validate({ params: idParam }), async (req, res) => {
  await service.remove(req.valid.params.id);
  res.status(204).end();
});

export default router;

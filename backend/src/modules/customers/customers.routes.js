import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { adminOnly } from '../../middlewares/auth.js';
import { idParam } from '../../utils/joi.js';
import { createCustomerSchema, updateCustomerSchema, listCustomersQuery } from './customers.schema.js';
import * as service from './customers.service.js';

// Manajemen data pelanggan: hanya untuk owner/admin.
const router = Router();
router.use(adminOnly);

router.get('/', validate({ query: listCustomersQuery }), async (req, res) => {
  res.json(await service.list(req.valid.query));
});

router.get('/:id', validate({ params: idParam }), async (req, res) => {
  res.json(await service.getById(req.valid.params.id));
});

router.post('/', validate({ body: createCustomerSchema }), async (req, res) => {
  res.status(201).json(await service.create(req.valid.body));
});

router.patch('/:id', validate({ params: idParam, body: updateCustomerSchema }), async (req, res) => {
  res.json(await service.update(req.valid.params.id, req.valid.body));
});

export default router;

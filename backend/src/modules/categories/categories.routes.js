import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../../middlewares/validate.js';
import { adminOnly } from '../../middlewares/auth.js';
import { idParam } from '../../utils/joi.js';
import * as service from './categories.service.js';

const fields = {
  name: Joi.string().trim().min(2).max(100),
  slug: Joi.string().trim().lowercase().pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),  // opsional, dibuat dari name
  description: Joi.string().trim().max(1000).allow('', null),
};
export const createSchema = Joi.object({ ...fields, name: fields.name.required() });
export const updateSchema = Joi.object(fields).min(1);

const router = Router();

// Publik
router.get('/', async (_req, res) => {
  res.json({ data: await service.list() });
});

// Admin
router.post('/', adminOnly, validate({ body: createSchema }), async (req, res) => {
  res.status(201).json(await service.create(req.valid.body));
});

router.patch('/:id', adminOnly, validate({ params: idParam, body: updateSchema }), async (req, res) => {
  res.json(await service.update(req.valid.params.id, req.valid.body));
});

router.delete('/:id', adminOnly, validate({ params: idParam }), async (req, res) => {
  await service.remove(req.valid.params.id);
  res.status(204).end();
});

export default router;

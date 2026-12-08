import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../../middlewares/validate.js';
import { adminOnly } from '../../middlewares/auth.js';
import { id, idParam } from '../../utils/joi.js';
import { query } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';

const fields = {
  customer_id: id.allow(null),
  author_name: Joi.string().trim().min(2).max(120),
  institution_name: Joi.string().trim().max(150).allow('', null),
  rating: Joi.number().integer().min(1).max(5).allow(null),
  content: Joi.string().trim().min(3).max(2000),
  is_published: Joi.boolean(),
};
export const createSchema = Joi.object({
  ...fields, author_name: fields.author_name.required(), content: fields.content.required(),
});
export const updateSchema = Joi.object(fields).min(1);
const FIELDS = Object.keys(fields);
const clean = (v) => (v === '' ? null : v);

const router = Router();

// Publik: testimoni yang dipublikasikan (landing page)
router.get('/', async (_req, res) => {
  const { rows } = await query(
    `SELECT id, author_name, institution_name, rating, content, created_at
     FROM testimonials WHERE is_published = true ORDER BY created_at DESC`,
  );
  res.json({ data: rows });
});

// Admin
router.get('/admin/all', adminOnly, async (_req, res) => {
  res.json({ data: (await query('SELECT * FROM testimonials ORDER BY created_at DESC')).rows });
});

router.post('/', adminOnly, validate({ body: createSchema }), async (req, res) => {
  const keys = FIELDS.filter((k) => k in req.valid.body);
  const { rows } = await query(
    `INSERT INTO testimonials (${keys.join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
    keys.map((k) => clean(req.valid.body[k])),
  );
  res.status(201).json(rows[0]);
});

router.patch('/:id', adminOnly, validate({ params: idParam, body: updateSchema }), async (req, res) => {
  const keys = FIELDS.filter((k) => k in req.valid.body);
  const { rows } = await query(
    `UPDATE testimonials SET ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} WHERE id = $1 RETURNING *`,
    [req.valid.params.id, ...keys.map((k) => clean(req.valid.body[k]))],
  );
  if (!rows[0]) throw ApiError.notFound('Testimoni tidak ditemukan.');
  res.json(rows[0]);
});

router.delete('/:id', adminOnly, validate({ params: idParam }), async (req, res) => {
  const { rowCount } = await query('DELETE FROM testimonials WHERE id = $1', [req.valid.params.id]);
  if (!rowCount) throw ApiError.notFound('Testimoni tidak ditemukan.');
  res.status(204).end();
});

export default router;

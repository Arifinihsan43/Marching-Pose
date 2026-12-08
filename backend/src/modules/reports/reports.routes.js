import { Router } from 'express';
import { adminOnly } from '../../middlewares/auth.js';
import * as service from './reports.service.js';

const router = Router();
router.use(adminOnly);

// GET /api/v1/reports/summary -> kartu ringkasan dashboard admin (juga dipakai chatbot owner)
router.get('/summary', async (_req, res) => {
  res.json(await service.getSummary());
});

export default router;

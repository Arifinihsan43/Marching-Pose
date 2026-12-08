import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProd } from './config/env.js';
import { pool } from './db/pool.js';
import swaggerUi from 'swagger-ui-express';
import routes from './routes.js';
import { openapiSpec } from './docs/openapi.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.set('trust proxy', 1); // di belakang proxy Render/Railway, agar rate limit membaca IP asli
app.use(helmet());
app.use(cors({ origin: env.corsOrigin.length ? env.corsOrigin : true }));
app.use(express.json({ limit: '100kb' }));
app.use(morgan(isProd ? 'combined' : 'dev'));

app.get('/', (_req, res) => {
  res.json({ name: 'Marching Pose API', version: 'v1', health: '/health', docs: '/docs', base_url: '/api/v1' });
});

// Dokumentasi API interaktif (Swagger UI) + spesifikasi OpenAPI mentah
app.get('/docs/openapi.json', (_req, res) => res.json(openapiSpec));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec, {
  customSiteTitle: 'Marching Pose API Docs',
  swaggerOptions: { persistAuthorization: true, docExpansion: 'none' },
}));

app.get('/health', async (_req, res) => {
  let db = 'ok';
  try {
    await pool.query('SELECT 1');
  } catch {
    db = 'error';
  }
  res.status(db === 'ok' ? 200 : 503).json({ status: db === 'ok' ? 'ok' : 'degraded', db });
});

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

export default app;

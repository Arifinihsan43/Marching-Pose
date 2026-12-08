import 'dotenv/config';

const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(`Environment variable belum diisi: ${missing.join(', ')} (lihat .env.example)`);
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean),

  databaseUrl: process.env.DATABASE_URL,
  dbSsl: process.env.DB_SSL !== 'false',

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  genaiBaseUrl: (process.env.GENAI_BASE_URL || '').replace(/\/$/, ''),
  genaiApiKey: process.env.GENAI_API_KEY || '',
  genaiTimeoutMs: Number(process.env.GENAI_TIMEOUT_MS) || 20000,

  ownerWaNumber: process.env.OWNER_WA_NUMBER || '',
};

export const isProd = env.nodeEnv === 'production';

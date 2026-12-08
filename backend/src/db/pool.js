import pg from 'pg';
import { env } from '../config/env.js';

// BIGINT (20) dan NUMERIC (1700, hasil SUM) dikembalikan pg sebagai string.
// Nominal Rupiah di aplikasi ini jauh di bawah Number.MAX_SAFE_INTEGER, jadi aman dijadikan number.
pg.types.setTypeParser(20, (v) => Number(v));
pg.types.setTypeParser(1700, (v) => Number(v));
// DATE (1082) dibiarkan sebagai string "YYYY-MM-DD" agar tidak bergeser zona waktu saat dijadikan JSON.
pg.types.setTypeParser(1082, (v) => v);

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  ssl: env.dbSsl ? { rejectUnauthorized: false } : false,
  max: 5,
});

pool.on('error', (err) => {
  console.error('[db] koneksi idle error:', err.message);
});

export const query = (text, params) => pool.query(text, params);

/** Jalankan beberapa query dalam satu transaksi. `fn` menerima client. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

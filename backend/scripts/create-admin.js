// Membuat (atau memperbarui password) akun owner/admin dari ADMIN_* di .env.
// Pemakaian: npm run db:create-admin
import bcrypt from 'bcryptjs';
import { pool } from '../src/db/pool.js';

const {
  ADMIN_NAME = 'Owner Marching Pose', ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_PHONE, OWNER_WA_NUMBER,
} = process.env;
const phone = ADMIN_PHONE || OWNER_WA_NUMBER;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8 || !phone) {
  console.error('Isi ADMIN_EMAIL, ADMIN_PASSWORD (min. 8 karakter), dan ADMIN_PHONE di .env terlebih dahulu.');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, phone_wa, role) VALUES ($1, lower($2), $3, $4, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash, role = 'admin', is_active = true, updated_at = now()`,
    [ADMIN_NAME, ADMIN_EMAIL, hash, phone],
  );
  console.log(`Akun admin siap: ${ADMIN_EMAIL.toLowerCase()}`);
} finally {
  await pool.end();
}

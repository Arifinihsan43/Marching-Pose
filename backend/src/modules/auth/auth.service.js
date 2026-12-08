import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { query } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';

// Kolom user yang aman dikirim ke client (tanpa password_hash).
export const USER_COLUMNS = `id, name, institution_name, email, phone_wa, address, avatar_url, role, is_active,
  created_at, updated_at`;

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, name: user.name, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

const emptyToNull = (v) => (v === '' ? null : v);

export async function registerCustomer(data) {
  const hash = await bcrypt.hash(data.password, 10);
  const { rows } = await query(
    `INSERT INTO users (name, institution_name, email, password_hash, phone_wa, address, avatar_url, role)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'customer') RETURNING ${USER_COLUMNS}`,
    [data.name, emptyToNull(data.institution_name) ?? null, data.email, hash, data.phone_wa,
      emptyToNull(data.address) ?? null, emptyToNull(data.avatar_url) ?? null],
  );
  return { token: signToken(rows[0]), user: rows[0] };
}

export async function login({ email, password }) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw ApiError.unauthorized('Email atau password salah.');
  }
  if (!user.is_active) throw ApiError.forbidden('Akun ini dinonaktifkan. Hubungi owner Marching Pose.');
  const { password_hash, ...safe } = user;
  return { token: signToken(user), user: safe };
}

export async function getMe(userId) {
  const { rows } = await query(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [userId]);
  if (!rows[0]) throw ApiError.unauthorized('Akun tidak ditemukan.');
  return rows[0];
}

const PROFILE_FIELDS = ['name', 'institution_name', 'phone_wa', 'address', 'avatar_url'];

export async function updateProfile(userId, data) {
  const keys = PROFILE_FIELDS.filter((k) => k in data);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`);
  const { rows } = await query(
    `UPDATE users SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING ${USER_COLUMNS}`,
    [userId, ...keys.map((k) => emptyToNull(data[k]))],
  );
  if (!rows[0]) throw ApiError.unauthorized('Akun tidak ditemukan.');
  return rows[0];
}

export async function changePassword(userId, { current_password, new_password }) {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
  if (!rows[0] || !(await bcrypt.compare(current_password, rows[0].password_hash))) {
    throw ApiError.badRequest('Password lama salah.');
  }
  await query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1',
    [userId, await bcrypt.hash(new_password, 10)]);
}

// Data pelanggan = baris di tabel users dengan role 'customer'.
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';
import { USER_COLUMNS } from '../auth/auth.service.js';

const clean = (v) => (v === '' ? null : v);

export async function list({ q, page, limit }) {
  const params = [];
  let search = '';
  if (q) {
    params.push(`%${q}%`);
    search = 'AND (u.name ILIKE $1 OR u.institution_name ILIKE $1 OR u.phone_wa ILIKE $1 OR u.email ILIKE $1)';
  }
  params.push(limit, (page - 1) * limit);
  const cols = USER_COLUMNS.split(',').map((c) => `u.${c.trim()}`).join(', ');
  const { rows } = await query(
    `SELECT ${cols}, COUNT(o.id)::int AS order_count, MAX(o.created_at) AS last_order_at,
            COUNT(*) OVER()::int AS total_rows
     FROM users u LEFT JOIN orders o ON o.customer_id = u.id
     WHERE u.role = 'customer' ${search}
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  const total = rows[0]?.total_rows ?? 0;
  return { data: rows.map(({ total_rows, ...r }) => r), meta: { page, limit, total } };
}

export async function getById(id) {
  const { rows } = await query(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1 AND role = 'customer'`, [id]);
  if (!rows[0]) throw ApiError.notFound('Pelanggan tidak ditemukan.');
  return rows[0];
}

export async function create(data) {
  const hash = await bcrypt.hash(data.password || crypto.randomBytes(24).toString('hex'), 10);
  const { rows } = await query(
    `INSERT INTO users (name, institution_name, email, password_hash, phone_wa, address, is_active, role)
     VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, true), 'customer') RETURNING ${USER_COLUMNS}`,
    [data.name, clean(data.institution_name) ?? null, data.email, hash, data.phone_wa,
      clean(data.address) ?? null, data.is_active ?? null],
  );
  return rows[0];
}

const UPDATABLE = ['name', 'institution_name', 'phone_wa', 'address', 'is_active'];

export async function update(id, data) {
  const keys = UPDATABLE.filter((k) => k in data);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`);
  const { rows } = await query(
    `UPDATE users SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 AND role = 'customer'
     RETURNING ${USER_COLUMNS}`,
    [id, ...keys.map((k) => clean(data[k]))],
  );
  if (!rows[0]) throw ApiError.notFound('Pelanggan tidak ditemukan.');
  return rows[0];
}

import { query } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';

const SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p JOIN categories c ON c.id = p.category_id`;

export async function list({ category_id, category, q }, { includeUnavailable = false } = {}) {
  const where = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replaceAll('?', `$${params.length}`));
  };
  if (!includeUnavailable) where.push('p.is_available = true');
  if (category_id) add('p.category_id = ?', category_id);
  if (category) add('c.slug = ?', category);
  if (q) add('(p.name ILIKE ? OR p.description ILIKE ?)', `%${q}%`);
  const { rows } = await query(
    `${SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY c.name, p.name`,
    params,
  );
  return rows;
}

export async function getById(id, { includeUnavailable = false } = {}) {
  const { rows } = await query(`${SELECT} WHERE p.id = $1`, [id]);
  if (!rows[0] || (!includeUnavailable && !rows[0].is_available)) throw ApiError.notFound('Produk tidak ditemukan.');
  return rows[0];
}

const FIELDS = ['category_id', 'name', 'description', 'base_price', 'default_material', 'default_size_info',
  'image_url', 'is_available'];
const clean = (v) => (v === '' ? null : v);

export async function create(data) {
  const keys = FIELDS.filter((k) => k in data);
  const { rows } = await query(
    `INSERT INTO products (${keys.join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
    keys.map((k) => clean(data[k])),
  );
  return getById(rows[0].id, { includeUnavailable: true });
}

export async function update(id, data) {
  const keys = FIELDS.filter((k) => k in data);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`);
  const { rowCount } = await query(
    `UPDATE products SET ${sets.join(', ')}, updated_at = now() WHERE id = $1`,
    [id, ...keys.map((k) => clean(data[k]))],
  );
  if (!rowCount) throw ApiError.notFound('Produk tidak ditemukan.');
  return getById(id, { includeUnavailable: true });
}

/** Produk disembunyikan dari katalog (is_available = false); riwayat pesanan tetap utuh lewat snapshot. */
export async function remove(id) {
  const { rowCount } = await query('UPDATE products SET is_available = false, updated_at = now() WHERE id = $1', [id]);
  if (!rowCount) throw ApiError.notFound('Produk tidak ditemukan.');
}

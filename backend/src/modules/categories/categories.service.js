import { query } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';

/** "Atribut & Aksesori Mayoret" -> "atribut-aksesori-mayoret" */
export const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);

export async function list() {
  const { rows } = await query(
    `SELECT c.*, COUNT(p.id) FILTER (WHERE p.is_available)::int AS product_count
     FROM categories c LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id ORDER BY c.name`,
  );
  return rows;
}

export async function create({ name, slug, description }) {
  const { rows } = await query(
    'INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3) RETURNING *',
    [name, slug || slugify(name), description || null],
  );
  return rows[0];
}

export async function update(id, data) {
  const { rows } = await query(
    `UPDATE categories SET
       name = COALESCE($2, name),
       slug = COALESCE($3, slug),
       description = CASE WHEN $4::boolean THEN $5 ELSE description END
     WHERE id = $1 RETURNING *`,
    [id, data.name ?? null, data.slug ?? null, 'description' in data, data.description || null],
  );
  if (!rows[0]) throw ApiError.notFound('Kategori tidak ditemukan.');
  return rows[0];
}

export async function remove(id) {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM products WHERE category_id = $1', [id]);
  if (rows[0].n > 0) throw ApiError.conflict('Kategori masih dipakai produk. Pindahkan produknya terlebih dahulu.');
  const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [id]);
  if (!rowCount) throw ApiError.notFound('Kategori tidak ditemukan.');
}

import { query, withTransaction } from '../../db/pool.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildOrderMessage, buildWhatsAppUrl } from '../../utils/whatsapp.js';
import { STATUSES_REQUIRING_FINAL_PRICE } from '../../config/constants.js';
import * as products from '../products/products.service.js';

// Pesanan + data pelanggan + nilai turunan untuk tampilan.
const ORDER_SELECT = `
  SELECT o.*,
         u.name AS customer_name, u.institution_name AS customer_institution,
         u.email AS customer_email, u.phone_wa AS customer_phone,
         to_char(o.created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS order_date,
         CASE WHEN o.final_total IS NULL THEN NULL
              ELSE GREATEST(o.final_total - o.paid_amount, 0) END AS remaining_amount
  FROM orders o
  JOIN users u ON u.id = o.customer_id`;

const round2 = (n) => Math.round(n * 100) / 100;
const clean = (v) => (v === '' ? null : v);

export function paymentStatusOf(paid, finalTotal) {
  if (!paid || paid <= 0) return 'unpaid';
  if (finalTotal != null && paid >= finalTotal) return 'paid';
  return 'dp_paid';
}

const estimatedDp = (scheme, total) => (scheme === 'dp_50' ? round2(total / 2) : 0);
const sumSubtotal = (items) => round2(items.reduce((s, it) => s + it.subtotal_snapshot, 0));

async function insertItems(db, orderId, items) {
  for (const it of items) {
    await db.query(
      `INSERT INTO order_items (order_id, product_id, product_name_snapshot, category_name_snapshot, quantity,
         customer_notes, material_spec, size_spec, unit_price_snapshot, subtotal_snapshot)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [orderId, it.product_id ?? null, it.product_name_snapshot, it.category_name_snapshot ?? null, it.quantity,
        clean(it.customer_notes) ?? null, clean(it.material_spec) ?? null, clean(it.size_spec) ?? null,
        it.unit_price_snapshot, it.subtotal_snapshot],
    );
  }
}

/** Item dari pelanggan: snapshot nama, kategori, harga acuan, dan spesifikasi default dari katalog. */
async function itemsFromCatalog(items) {
  return Promise.all(items.map(async (it) => {
    const p = await products.getById(it.product_id);
    const unit = p.base_price ?? 0;
    return {
      product_id: p.id,
      product_name_snapshot: p.name,
      category_name_snapshot: p.category_name,
      quantity: it.quantity,
      customer_notes: it.customer_notes,
      material_spec: clean(it.material_spec) ?? p.default_material,
      size_spec: clean(it.size_spec) ?? p.default_size_info,
      unit_price_snapshot: unit,
      subtotal_snapshot: round2(unit * it.quantity),
    };
  }));
}

/** Item dari admin: boleh dari katalog atau manual, harga satuan sesuai kesepakatan. */
async function itemsFromAdmin(items) {
  return Promise.all(items.map(async (it) => {
    const p = it.product_id ? await products.getById(it.product_id, { includeUnavailable: true }) : null;
    const unit = it.unit_price ?? p?.base_price ?? 0;
    return {
      product_id: p?.id ?? null,
      product_name_snapshot: it.product_name || p.name,
      category_name_snapshot: clean(it.category_name) ?? p?.category_name ?? null,
      quantity: it.quantity,
      customer_notes: it.customer_notes,
      material_spec: clean(it.material_spec) ?? p?.default_material ?? null,
      size_spec: clean(it.size_spec) ?? p?.default_size_info ?? null,
      unit_price_snapshot: unit,
      subtotal_snapshot: round2(unit * it.quantity),
    };
  }));
}

async function getCustomer(customerId) {
  const { rows } = await query(
    `SELECT id, name, institution_name, phone_wa, address FROM users WHERE id = $1 AND role = 'customer'`,
    [customerId],
  );
  if (!rows[0]) throw ApiError.notFound('Pelanggan tidak ditemukan.');
  return rows[0];
}

/** Data pengiriman: pakai yang dikirim, jika kosong auto-fill dari profil pelanggan. */
function resolveRecipient(data, customer) {
  const r = {
    recipient_name: data.recipient_name || customer.name,
    recipient_phone: data.recipient_phone || customer.phone_wa,
    shipping_address: data.shipping_address || customer.address,
  };
  if (!r.shipping_address) {
    throw ApiError.badRequest('Alamat pengiriman wajib diisi (atau lengkapi alamat di profil).');
  }
  return r;
}

/** Insert pesanan + item + simpan redaksi WA, dalam satu transaksi. */
async function insertOrder(fields, items, customer, repeatedFromCode) {
  return withTransaction(async (db) => {
    const cols = Object.keys(fields);
    const { rows } = await db.query(
      `INSERT INTO orders (${cols.join(', ')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      cols.map((k) => fields[k]),
    );
    const order = rows[0];
    await insertItems(db, order.id, items);
    const message = buildOrderMessage({ order, customer, items, repeatedFromCode });
    await db.query('UPDATE orders SET wa_message_template = $2 WHERE id = $1', [order.id, message]);
    return { id: order.id, message };
  });
}

// ---------- Query ----------

export async function list({ q, order_status, payment_status, customer_id, from, to, page, limit }) {
  const where = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replaceAll('?', `$${params.length}`));
  };
  if (q) add('(o.order_code ILIKE ? OR u.name ILIKE ? OR u.institution_name ILIKE ? OR o.recipient_name ILIKE ?)', `%${q}%`);
  if (order_status) add('o.order_status = ?', order_status);
  if (payment_status) add('o.payment_status = ?', payment_status);
  if (customer_id) add('o.customer_id = ?', customer_id);
  if (from) add(`(o.created_at AT TIME ZONE 'Asia/Jakarta')::date >= ?::date`, from);
  if (to) add(`(o.created_at AT TIME ZONE 'Asia/Jakarta')::date <= ?::date`, to);

  params.push(limit, (page - 1) * limit);
  const { rows } = await query(
    `SELECT x.*, COUNT(*) OVER()::int AS total_rows FROM (${ORDER_SELECT}
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}) x
     ORDER BY x.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  const total = rows[0]?.total_rows ?? 0;
  return { data: rows.map(({ total_rows, ...r }) => r), meta: { page, limit, total } };
}

/** Detail pesanan. Pelanggan hanya boleh melihat pesanannya sendiri. */
export async function getById(id, user) {
  const { rows } = await query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
  const order = rows[0];
  if (!order || (user?.role === 'customer' && order.customer_id !== user.id)) {
    throw ApiError.notFound('Pesanan tidak ditemukan.');
  }
  const items = await query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [id]);
  return { ...order, items: items.rows };
}

export const listMine = (userId, { page, limit }) => list({ customer_id: userId, page, limit });

// ---------- Pelanggan ----------

/** Formulir pemesanan -> pesanan (menunggu_dp) + redaksi & link WhatsApp. */
export async function createFromCustomer(userId, data) {
  const customer = await getCustomer(userId);
  const items = await itemsFromCatalog(data.items);
  const estimated = sumSubtotal(items);
  const { id, message } = await insertOrder({
    customer_id: customer.id,
    ...resolveRecipient(data, customer),
    payment_scheme: data.payment_scheme,
    estimated_total: estimated,
    estimated_dp_amount: estimatedDp(data.payment_scheme, estimated),
  }, items, customer);
  return { order: await getById(id), whatsapp: { message, url: buildWhatsAppUrl(message) } };
}

/** 1-click Repeat Order: menyalin snapshot item dari pesanan lama milik pelanggan. */
export async function repeat(user, sourceId, data) {
  const source = await getById(sourceId, user);
  const customer = await getCustomer(source.customer_id);
  const items = source.items.map(({ id, order_id, created_at, ...it }) => it);
  const scheme = data.payment_scheme || source.payment_scheme;
  const estimated = sumSubtotal(items);
  const { id, message } = await insertOrder({
    customer_id: customer.id,
    repeated_from_order_id: source.id,
    recipient_name: data.recipient_name || source.recipient_name,
    recipient_phone: data.recipient_phone || source.recipient_phone,
    shipping_address: data.shipping_address || source.shipping_address,
    payment_scheme: scheme,
    estimated_total: estimated,
    estimated_dp_amount: estimatedDp(scheme, estimated),
  }, items, customer, source.order_code);
  return { order: await getById(id), whatsapp: { message, url: buildWhatsAppUrl(message) } };
}

/** Pelanggan menekan tombol "Lanjut ke WhatsApp": catat waktunya, kembalikan link. */
export async function whatsappRedirect(id, user) {
  const order = await getById(id, user);
  if (user.role === 'customer') {
    await query('UPDATE orders SET wa_redirected_at = now() WHERE id = $1', [id]);
  }
  const message = order.wa_message_template
    || buildOrderMessage({ order, customer: { name: order.customer_name, institution_name: order.customer_institution }, items: order.items });
  return { message, url: buildWhatsAppUrl(message) };
}

// ---------- Admin ----------

/** Owner mencatat pesanan (mis. dari WA/offline) dengan harga yang sudah disepakati. */
export async function createByAdmin(adminId, data) {
  const customer = await getCustomer(data.customer_id);
  const items = await itemsFromAdmin(data.items);
  const sum = sumSubtotal(items);
  const finalTotal = data.final_total === undefined ? sum : data.final_total;
  if (finalTotal == null && STATUSES_REQUIRING_FINAL_PRICE.includes(data.order_status)) {
    throw ApiError.badRequest('Tetapkan harga final sebelum memilih status ini.');
  }
  const { id } = await insertOrder({
    customer_id: customer.id,
    ...resolveRecipient(data, customer),
    payment_scheme: data.payment_scheme,
    estimated_total: sum,
    estimated_dp_amount: estimatedDp(data.payment_scheme, sum),
    final_total: finalTotal,
    order_status: data.order_status,
    admin_notes: clean(data.admin_notes) ?? null,
    confirmed_by_admin_id: finalTotal != null ? adminId : null,
  }, items, customer);
  return getById(id);
}

/**
 * Admin melengkapi spesifikasi/harga setelah diskusi WA.
 * Jika item dikirim, final_total dihitung ulang dari item (kecuali final_total dikirim eksplisit, mis. ada diskon).
 */
export async function update(adminId, id, data) {
  const current = await getById(id);
  await withTransaction(async (db) => {
    let finalTotal = current.final_total;
    if (data.items) {
      const items = await itemsFromAdmin(data.items);
      await db.query('DELETE FROM order_items WHERE order_id = $1', [id]);
      await insertItems(db, id, items);
      finalTotal = sumSubtotal(items);
    }
    if ('final_total' in data) finalTotal = data.final_total;

    if (finalTotal == null && STATUSES_REQUIRING_FINAL_PRICE.includes(current.order_status)) {
      throw ApiError.badRequest('Pesanan yang sudah diproses wajib memiliki harga final.');
    }
    if (finalTotal != null && current.paid_amount > finalTotal) {
      throw ApiError.badRequest('Harga final tidak boleh lebih kecil dari dana yang sudah diterima.');
    }
    const priceChanged = finalTotal !== current.final_total;

    await db.query(
      `UPDATE orders SET
         final_total = $2,
         payment_status = $3,
         confirmed_by_admin_id = CASE WHEN $4::boolean THEN $5::integer ELSE confirmed_by_admin_id END,
         payment_scheme = COALESCE($6, payment_scheme),
         recipient_name = COALESCE($7, recipient_name),
         recipient_phone = COALESCE($8, recipient_phone),
         shipping_address = COALESCE($9, shipping_address),
         admin_notes = CASE WHEN $10::boolean THEN $11 ELSE admin_notes END,
         updated_at = now()
       WHERE id = $1`,
      [id, finalTotal, paymentStatusOf(current.paid_amount, finalTotal),
        priceChanged, finalTotal != null ? adminId : null,
        data.payment_scheme ?? null, data.recipient_name ?? null, data.recipient_phone ?? null,
        data.shipping_address ?? null, 'admin_notes' in data, clean(data.admin_notes) ?? null],
    );
  });
  return getById(id);
}

export async function updateStatus(id, status) {
  const current = await getById(id);
  if (current.final_total == null && STATUSES_REQUIRING_FINAL_PRICE.includes(status)) {
    throw ApiError.badRequest('Tetapkan harga final pesanan sebelum mengubah status ini.');
  }
  await query('UPDATE orders SET order_status = $2, updated_at = now() WHERE id = $1', [id, status]);
  return getById(id);
}

/** Admin mengonfirmasi total dana yang sudah diterima; payment_status dihitung otomatis. */
export async function updatePayment(id, paidAmount) {
  const current = await getById(id);
  if (current.order_status === 'dibatalkan') throw ApiError.badRequest('Pesanan sudah dibatalkan.');
  if (current.final_total == null) {
    throw ApiError.badRequest('Tetapkan harga final pesanan sebelum mencatat pembayaran.');
  }
  if (paidAmount > current.final_total) {
    throw ApiError.badRequest(`Nominal melebihi harga final (Rp ${current.final_total.toLocaleString('id-ID')}).`);
  }
  await query(
    'UPDATE orders SET paid_amount = $2, payment_status = $3, updated_at = now() WHERE id = $1',
    [id, paidAmount, paymentStatusOf(paidAmount, current.final_total)],
  );
  return getById(id);
}

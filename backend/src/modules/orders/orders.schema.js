import Joi from 'joi';
import { ORDER_STATUSES, PAYMENT_SCHEMES, PAYMENT_STATUSES } from '../../config/constants.js';
import { dateOnly, id, money, phoneWa, pageQuery } from '../../utils/joi.js';

const spec = {
  quantity: Joi.number().integer().min(1).max(100000).required(),
  customer_notes: Joi.string().trim().max(1000).allow('', null),
  material_spec: Joi.string().trim().max(120).allow('', null),
  size_spec: Joi.string().trim().max(120).allow('', null),
};

// Data pengiriman: jika tidak dikirim, diisi otomatis dari profil pelanggan.
const recipient = {
  recipient_name: Joi.string().trim().min(2).max(120),
  recipient_phone: phoneWa,
  shipping_address: Joi.string().trim().min(5).max(1000),
};

// ---------- Pelanggan ----------
// Item wajib dari katalog; nama, kategori, dan harga acuan diambil dari produk (snapshot).
export const customerOrderSchema = Joi.object({
  items: Joi.array().items(Joi.object({ product_id: id.required(), ...spec })).min(1).max(50).required(),
  payment_scheme: Joi.string().valid(...PAYMENT_SCHEMES).required(),
  ...recipient,
});

export const repeatOrderSchema = Joi.object({
  payment_scheme: Joi.string().valid(...PAYMENT_SCHEMES),
  ...recipient,
});

// ---------- Admin ----------
// Item boleh dari katalog (product_id) atau ditulis manual (product_name), dengan harga satuan hasil kesepakatan.
const adminItem = Joi.object({
  product_id: id.allow(null),
  product_name: Joi.string().trim().max(150),
  category_name: Joi.string().trim().max(100).allow('', null),
  unit_price: money,
  ...spec,
}).or('product_id', 'product_name');

export const adminCreateOrderSchema = Joi.object({
  customer_id: id.required(),
  payment_scheme: Joi.string().valid(...PAYMENT_SCHEMES).required(),
  order_status: Joi.string().valid(...ORDER_STATUSES).default('menunggu_dp'),
  items: Joi.array().items(adminItem).min(1).max(50).required(),
  final_total: money.allow(null),   // default: jumlah subtotal item
  admin_notes: Joi.string().trim().max(2000).allow('', null),
  ...recipient,
});

export const adminUpdateOrderSchema = Joi.object({
  items: Joi.array().items(adminItem).min(1).max(50),   // jika dikirim, menggantikan seluruh item
  final_total: money.allow(null),
  payment_scheme: Joi.string().valid(...PAYMENT_SCHEMES),
  admin_notes: Joi.string().trim().max(2000).allow('', null),
  ...recipient,
}).min(1);

export const updateStatusSchema = Joi.object({
  order_status: Joi.string().valid(...ORDER_STATUSES).required(),
});

export const updatePaymentSchema = Joi.object({
  paid_amount: money.required(),   // total dana yang SUDAH diterima (bukan tambahan)
});

export const listOrdersQuery = Joi.object({
  q: Joi.string().trim().max(100).allow(''),   // Order ID, nama pelanggan, instansi, atau nama penerima
  order_status: Joi.string().valid(...ORDER_STATUSES),
  payment_status: Joi.string().valid(...PAYMENT_STATUSES),
  customer_id: id,
  from: dateOnly,
  to: dateOnly,
  ...pageQuery,
});

export const myOrdersQuery = Joi.object({ ...pageQuery });

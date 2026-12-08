// Spesifikasi OpenAPI 3 untuk Swagger UI (/docs).
// Skema respons ditulis manual di `components.schemas`.
import j2s from 'joi-to-swagger';
import { ORDER_STATUSES, PAYMENT_SCHEMES, PAYMENT_STATUSES, CHATBOT_TOPICS } from '../config/constants.js';
import * as authS from '../modules/auth/auth.schema.js';
import * as productS from '../modules/products/products.schema.js';
import * as customerS from '../modules/customers/customers.schema.js';
import * as orderS from '../modules/orders/orders.schema.js';
import { createSchema as categoryCreate, updateSchema as categoryUpdate } from '../modules/categories/categories.routes.js';
import { createSchema as testimonialCreate, updateSchema as testimonialUpdate } from '../modules/testimonials/testimonials.routes.js';
import { customerChatSchema, ownerChatSchema } from '../modules/chat/chat.routes.js';

// ---------- helper ----------
const swag = (joi) => j2s(joi).swagger;
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const body = (joi, example) => ({
  required: true,
  content: { 'application/json': { schema: swag(joi), ...(example ? { example } : {}) } },
});

/** Mengubah skema Joi untuk query string menjadi daftar parameter OpenAPI. */
const queryParams = (joi) => {
  const s = swag(joi);
  return Object.entries(s.properties || {}).map(([name, schema]) => ({
    name, in: 'query', required: (s.required || []).includes(name), schema,
  }));
};

const idPath = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };

const json = (schema, description = 'Berhasil') => ({
  description, content: { 'application/json': { schema } },
});
const err = (description) => ({ description, content: { 'application/json': { schema: ref('Error') } } });

const E = {
  400: err('Data tidak valid (INVALID_INPUT)'),
  401: err('Belum login / token tidak valid (UNAUTHORIZED)'),
  403: err('Role tidak sesuai / akun nonaktif (FORBIDDEN)'),
  404: err('Data tidak ditemukan (NOT_FOUND)'),
  409: err('Data duplikat / masih dipakai (CONFLICT)'),
  429: err('Terlalu banyak request (TOO_MANY_REQUESTS / LLM_QUOTA_EXCEEDED)'),
  503: err('Layanan AI tidak tersedia (GENAI_UNAVAILABLE / LLM_UNAVAILABLE)'),
  504: err('Layanan AI terlalu lama merespons (GENAI_TIMEOUT / LLM_TIMEOUT)'),
};
const pick = (...codes) => Object.fromEntries(codes.map((c) => [c, E[c]]));

const AUTH = [{ bearerAuth: [] }];
const noContent = { 204: { description: 'Berhasil (tanpa body)' } };
const list = (item) => ({ type: 'object', properties: { data: { type: 'array', items: ref(item) } } });
const paged = (item) => ({
  type: 'object',
  properties: { data: { type: 'array', items: ref(item) }, meta: ref('PageMeta') },
});

// ---------- komponen respons ----------
const money = { type: 'number', example: 340000 };
const ts = { type: 'string', format: 'date-time' };
const nullable = (schema) => ({ ...schema, nullable: true });

const schemas = {
  Error: {
    type: 'object',
    properties: {
      error: {
        type: 'object',
        properties: {
          code: { type: 'string', example: 'INVALID_INPUT' },
          message: { type: 'string', example: 'Data yang dikirim tidak valid.' },
          details: {
            type: 'array',
            items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } },
          },
        },
      },
    },
  },
  PageMeta: {
    type: 'object',
    properties: { page: { type: 'integer' }, limit: { type: 'integer' }, total: { type: 'integer' } },
  },
  User: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 1 },
      name: { type: 'string', example: 'Bu Sari' },
      institution_name: nullable({ type: 'string', example: 'SDN 1 Sleman' }),
      email: { type: 'string', example: 'sari@example.com' },
      phone_wa: { type: 'string', example: '08123456789' },
      address: nullable({ type: 'string' }),
      avatar_url: nullable({ type: 'string' }),
      role: { type: 'string', enum: ['customer', 'admin'] },
      is_active: { type: 'boolean' },
      created_at: ts,
      updated_at: ts,
    },
  },
  AuthResult: {
    type: 'object',
    properties: { token: { type: 'string', description: 'JWT, kirim sebagai header Authorization: Bearer <token>' }, user: ref('User') },
  },
  Customer: {
    allOf: [ref('User'), {
      type: 'object',
      properties: { order_count: { type: 'integer' }, last_order_at: nullable(ts) },
    }],
  },
  Category: {
    type: 'object',
    properties: {
      id: { type: 'integer' }, name: { type: 'string', example: 'Alat Musik Perkusi' },
      slug: { type: 'string', example: 'alat-musik-perkusi' }, description: nullable({ type: 'string' }),
      product_count: { type: 'integer', description: 'Hanya di GET /categories' }, created_at: ts,
    },
  },
  Product: {
    type: 'object',
    properties: {
      id: { type: 'integer' }, category_id: { type: 'integer' },
      category_name: { type: 'string' }, category_slug: { type: 'string' },
      name: { type: 'string', example: 'Bass Drum 16 inch' }, description: nullable({ type: 'string' }),
      base_price: nullable(money), default_material: nullable({ type: 'string' }),
      default_size_info: nullable({ type: 'string' }), image_url: nullable({ type: 'string' }),
      is_available: { type: 'boolean' }, created_at: ts, updated_at: ts,
    },
  },
  OrderItem: {
    type: 'object',
    properties: {
      id: { type: 'integer' }, order_id: { type: 'integer' }, product_id: nullable({ type: 'integer' }),
      product_name_snapshot: { type: 'string' }, category_name_snapshot: nullable({ type: 'string' }),
      quantity: { type: 'integer' }, customer_notes: nullable({ type: 'string' }),
      material_spec: nullable({ type: 'string' }), size_spec: nullable({ type: 'string' }),
      unit_price_snapshot: money, subtotal_snapshot: money, created_at: ts,
    },
  },
  Order: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      order_code: { type: 'string', example: 'MP-2612-0001' },
      customer_id: { type: 'integer' },
      repeated_from_order_id: nullable({ type: 'integer' }),
      recipient_name: { type: 'string' }, recipient_phone: { type: 'string' }, shipping_address: { type: 'string' },
      payment_scheme: { type: 'string', enum: PAYMENT_SCHEMES },
      estimated_total: money, estimated_dp_amount: money,
      final_total: nullable({ ...money, description: 'null = harga final belum disepakati' }),
      paid_amount: money,
      remaining_amount: nullable({ ...money, description: 'final_total - paid_amount (null jika belum ada harga final)' }),
      payment_status: { type: 'string', enum: PAYMENT_STATUSES },
      order_status: { type: 'string', enum: ORDER_STATUSES },
      wa_message_template: nullable({ type: 'string' }), wa_redirected_at: nullable(ts),
      admin_notes: nullable({ type: 'string' }), confirmed_by_admin_id: nullable({ type: 'integer' }),
      order_date: { type: 'string', example: '2026-12-08', description: 'Tanggal pesanan (WIB) dari created_at' },
      customer_name: { type: 'string' }, customer_institution: nullable({ type: 'string' }),
      customer_email: { type: 'string' }, customer_phone: { type: 'string' },
      created_at: ts, updated_at: ts,
    },
  },
  OrderDetail: {
    allOf: [ref('Order'), { type: 'object', properties: { items: { type: 'array', items: ref('OrderItem') } } }],
  },
  WhatsApp: {
    type: 'object',
    properties: {
      message: { type: 'string', description: 'Redaksi pesan WhatsApp' },
      url: nullable({ type: 'string', example: 'https://wa.me/6281234567890?text=...', description: 'null jika OWNER_WA_NUMBER kosong' }),
    },
  },
  OrderWithWhatsApp: {
    type: 'object', properties: { order: ref('OrderDetail'), whatsapp: ref('WhatsApp') },
  },
  Testimonial: {
    type: 'object',
    properties: {
      id: { type: 'integer' }, customer_id: nullable({ type: 'integer' }), author_name: { type: 'string' },
      institution_name: nullable({ type: 'string' }), rating: nullable({ type: 'integer', minimum: 1, maximum: 5 }),
      content: { type: 'string' }, is_published: { type: 'boolean' }, created_at: ts,
    },
  },
  SalesSummary: {
    type: 'object',
    description: 'Sama dengan `sales_context` di kontrak API Gen AI.',
    example: {
      dihitung_pada: '2026-12-08T20:06:10+07:00',
      hari_ini: { tanggal: '2026-12-08', total_omzet: 1850000, jumlah_pesanan: 2 },
      bulan_ini: { periode: '2026-12', total_omzet: 12400000, jumlah_pesanan: 9, berjalan: true },
      bulan_lalu: { periode: '2026-11', total_omzet: 48250000, jumlah_pesanan: 37 },
      produk_terlaris_bulan_ini: [{ item: 'Seragam Drumband', jumlah: 60, omzet: 11340000 }],
      status_pesanan_aktif: { menunggu_dp: 4, dalam_produksi: 9, siap_kirim: 2 },
      selesai_bulan_ini: 5,
      pembayaran: { sisa_pelunasan: 15600000, pesanan_belum_lunas: 6 },
    },
  },
  CustomerChatResponse: {
    type: 'object',
    properties: {
      answer: { type: 'string' },
      intent: { type: 'string', enum: ['tanya_produk', 'pemesanan', 'keluhan', 'lainnya'] },
      confidence: { type: 'number' },
      route: { type: 'string', enum: ['rag', 'handoff', 'greeting', 'refusal'] },
      handoff: { type: 'boolean', description: 'true = tampilkan tombol "Hubungi Owner via WhatsApp"' },
      fallback: { type: 'boolean', description: 'true = Gemini gagal, jawaban dari knowledge base' },
      whatsapp_url: nullable({ type: 'string' }),
      sources: {
        type: 'array',
        items: { type: 'object', properties: { title: { type: 'string' }, source: { type: 'string' }, score: { type: 'number' } } },
      },
      session_id: { type: 'string', description: 'Simpan dan kirim lagi di pesan berikutnya' },
    },
  },
};

// ---------- paths ----------
const paths = {
  '/health': {
    servers: [{ url: '/' }],
    get: {
      tags: ['Sistem'], summary: 'Cek server & koneksi database',
      responses: {
        200: json({ type: 'object', example: { status: 'ok', db: 'ok' } }),
        503: json({ type: 'object', example: { status: 'degraded', db: 'error' } }, 'Database tidak terhubung'),
      },
    },
  },

  // ----- Auth
  '/auth/register': {
    post: {
      tags: ['Auth'], summary: 'Registrasi pelanggan',
      requestBody: body(authS.registerSchema, {
        name: 'Bu Sari', email: 'sari@example.com', password: 'password123',
        phone_wa: '08123456789', institution_name: 'SDN 1 Sleman', address: 'Jl. Kaliurang Km 5, Sleman',
      }),
      responses: { 201: json(ref('AuthResult'), 'Akun dibuat'), ...pick(400, 409, 429) },
    },
  },
  '/auth/login': {
    post: {
      tags: ['Auth'], summary: 'Login pelanggan / admin',
      description: 'Salin `token` dari respons, klik tombol **Authorize** di kanan atas, lalu tempel token-nya.',
      requestBody: body(authS.loginSchema, { email: 'sari@example.com', password: 'password123' }),
      responses: { 200: json(ref('AuthResult')), ...pick(400, 401, 403, 429) },
    },
  },
  '/auth/me': {
    get: {
      tags: ['Auth'], summary: 'Profil akun yang login', security: AUTH,
      responses: { 200: json(ref('User')), ...pick(401) },
    },
    patch: {
      tags: ['Auth'], summary: 'Ubah profil (email tidak bisa diubah)', security: AUTH,
      requestBody: body(authS.updateProfileSchema, { address: 'Jl. Kaliurang Km 5, Sleman' }),
      responses: { 200: json(ref('User')), ...pick(400, 401) },
    },
  },
  '/auth/password': {
    patch: {
      tags: ['Auth'], summary: 'Ganti password', security: AUTH,
      requestBody: body(authS.changePasswordSchema),
      responses: { ...noContent, ...pick(400, 401) },
    },
  },
  '/auth/logout': {
    post: {
      tags: ['Auth'], summary: 'Logout (frontend menghapus token)', security: AUTH,
      responses: { ...noContent, ...pick(401) },
    },
  },

  // ----- Categories
  '/categories': {
    get: { tags: ['Kategori'], summary: 'Daftar kategori + jumlah produk', responses: { 200: json(list('Category')) } },
    post: {
      tags: ['Kategori'], summary: 'Tambah kategori (slug otomatis dari nama)', security: AUTH,
      requestBody: body(categoryCreate, { name: 'Alat Musik Perkusi' }),
      responses: { 201: json(ref('Category'), 'Dibuat'), ...pick(400, 401, 403, 409) },
    },
  },
  '/categories/{id}': {
    parameters: [idPath],
    patch: {
      tags: ['Kategori'], summary: 'Ubah kategori', security: AUTH,
      requestBody: body(categoryUpdate),
      responses: { 200: json(ref('Category')), ...pick(400, 401, 403, 404, 409) },
    },
    delete: {
      tags: ['Kategori'], summary: 'Hapus kategori (ditolak jika masih dipakai produk)', security: AUTH,
      responses: { ...noContent, ...pick(401, 403, 404, 409) },
    },
  },

  // ----- Products
  '/products': {
    get: {
      tags: ['Produk'], summary: 'Katalog produk (hanya yang tersedia)',
      parameters: queryParams(productS.listProductsQuery),
      responses: { 200: json(list('Product')), ...pick(400) },
    },
    post: {
      tags: ['Produk'], summary: 'Tambah produk', security: AUTH,
      requestBody: body(productS.createProductSchema, {
        category_id: 1, name: 'Bass Drum 16 inch', base_price: 340000, default_material: 'Body triplek',
      }),
      responses: { 201: json(ref('Product'), 'Dibuat'), ...pick(400, 401, 403) },
    },
  },
  '/products/admin/all': {
    get: {
      tags: ['Produk'], summary: 'Semua produk termasuk yang tidak tersedia', security: AUTH,
      parameters: queryParams(productS.listProductsQuery),
      responses: { 200: json(list('Product')), ...pick(400, 401, 403) },
    },
  },
  '/products/{id}': {
    parameters: [idPath],
    get: { tags: ['Produk'], summary: 'Detail produk', responses: { 200: json(ref('Product')), ...pick(400, 404) } },
    patch: {
      tags: ['Produk'], summary: 'Ubah produk', security: AUTH,
      requestBody: body(productS.updateProductSchema, { base_price: 350000 }),
      responses: { 200: json(ref('Product')), ...pick(400, 401, 403, 404) },
    },
    delete: {
      tags: ['Produk'], summary: 'Sembunyikan produk dari katalog (is_available = false)', security: AUTH,
      responses: { ...noContent, ...pick(401, 403, 404) },
    },
  },

  // ----- Customers
  '/customers': {
    get: {
      tags: ['Pelanggan (admin)'], summary: 'Daftar & cari pelanggan', security: AUTH,
      parameters: queryParams(customerS.listCustomersQuery),
      responses: { 200: json(paged('Customer')), ...pick(400, 401, 403) },
    },
    post: {
      tags: ['Pelanggan (admin)'], summary: 'Tambah pelanggan (password opsional, dibuat acak jika kosong)', security: AUTH,
      requestBody: body(customerS.createCustomerSchema, {
        name: 'Pak Budi', email: 'budi@example.com', phone_wa: '081233334444', institution_name: 'SMP 2 Medan', address: 'Medan',
      }),
      responses: { 201: json(ref('User'), 'Dibuat'), ...pick(400, 401, 403, 409) },
    },
  },
  '/customers/{id}': {
    parameters: [idPath],
    get: {
      tags: ['Pelanggan (admin)'], summary: 'Detail pelanggan', security: AUTH,
      responses: { 200: json(ref('User')), ...pick(400, 401, 403, 404) },
    },
    patch: {
      tags: ['Pelanggan (admin)'], summary: 'Ubah / nonaktifkan pelanggan', security: AUTH,
      requestBody: body(customerS.updateCustomerSchema, { is_active: false }),
      responses: { 200: json(ref('User')), ...pick(400, 401, 403, 404) },
    },
  },

  // ----- Orders (pelanggan)
  '/orders/checkout': {
    post: {
      tags: ['Pesanan (pelanggan)'], summary: 'Checkout: buat pesanan + redaksi & link WhatsApp', security: AUTH,
      description: [
        'Nama, kategori, harga acuan, bahan, dan ukuran default disalin dari katalog.',
        'Data pengiriman diisi otomatis dari profil jika tidak dikirim.',
        '`estimated_total` = Σ base_price × quantity; untuk `dp_50`, `estimated_dp_amount` = 50%.',
      ].join('\n\n'),
      requestBody: body(orderS.customerOrderSchema, {
        items: [{ product_id: 1, quantity: 2, customer_notes: 'warna merah' }, { product_id: 2, quantity: 10, size_spec: 'M' }],
        payment_scheme: 'dp_50',
      }),
      responses: { 201: json(ref('OrderWithWhatsApp'), 'Pesanan dibuat'), ...pick(400, 401, 403, 404) },
    },
  },
  '/orders/me': {
    get: {
      tags: ['Pesanan (pelanggan)'], summary: 'Riwayat & tracking pesanan saya', security: AUTH,
      parameters: queryParams(orderS.myOrdersQuery),
      responses: { 200: json(paged('Order')), ...pick(400, 401, 403) },
    },
  },
  '/orders/{id}/repeat': {
    parameters: [idPath],
    post: {
      tags: ['Pesanan (pelanggan)'], summary: '1-click Repeat Order', security: AUTH,
      description: 'Menyalin item, spesifikasi, harga, dan data kirim dari pesanan lama. Semua field body opsional.',
      requestBody: { ...body(orderS.repeatOrderSchema, {}), required: false },
      responses: { 201: json(ref('OrderWithWhatsApp'), 'Pesanan baru dibuat'), ...pick(400, 401, 403, 404) },
    },
  },

  // ----- Orders (bersama)
  '/orders/{id}': {
    parameters: [idPath],
    get: {
      tags: ['Pesanan (pelanggan)', 'Pesanan (admin)'], summary: 'Detail pesanan + item (pelanggan hanya miliknya)', security: AUTH,
      responses: { 200: json(ref('OrderDetail')), ...pick(400, 401, 404) },
    },
    patch: {
      tags: ['Pesanan (admin)'], summary: 'Lengkapi spesifikasi, harga final, data kirim, catatan admin', security: AUTH,
      description: 'Jika `items` dikirim, seluruh item diganti dan `final_total` dihitung ulang. `final_total` juga bisa dikirim langsung (mis. diskon).',
      requestBody: body(orderS.adminUpdateOrderSchema, {
        items: [
          { product_id: 1, quantity: 2, customer_notes: 'warna merah', unit_price: 330000 },
          { product_id: 2, quantity: 10, size_spec: 'M', material_spec: 'Drill', unit_price: 185000 },
        ],
        admin_notes: 'Harga sudah disepakati via WA',
      }),
      responses: { 200: json(ref('OrderDetail')), ...pick(400, 401, 403, 404) },
    },
  },
  '/orders/{id}/whatsapp': {
    parameters: [idPath],
    post: {
      tags: ['Pesanan (pelanggan)', 'Pesanan (admin)'], summary: 'Ambil link WhatsApp (pelanggan: wa_redirected_at dicatat)', security: AUTH,
      responses: { 200: json(ref('WhatsApp')), ...pick(400, 401, 404) },
    },
  },

  // ----- Orders (admin)
  '/orders': {
    get: {
      tags: ['Pesanan (admin)'], summary: 'Cari riwayat pesanan', security: AUTH,
      parameters: queryParams(orderS.listOrdersQuery),
      responses: { 200: json(paged('Order')), ...pick(400, 401, 403) },
    },
    post: {
      tags: ['Pesanan (admin)'], summary: 'Owner mencatat pesanan (mis. dari WA/offline)', security: AUTH,
      requestBody: body(orderS.adminCreateOrderSchema, {
        customer_id: 2, payment_scheme: 'full_payment', order_status: 'dalam_produksi',
        items: [{ product_name: 'Topi Drumband', quantity: 30, unit_price: 48000 }, { product_id: 2, quantity: 30, unit_price: 189000 }],
      }),
      responses: { 201: json(ref('OrderDetail'), 'Dibuat'), ...pick(400, 401, 403, 404) },
    },
  },
  '/orders/{id}/status': {
    parameters: [idPath],
    patch: {
      tags: ['Pesanan (admin)'], summary: 'Ubah status pesanan', security: AUTH,
      description: '`dalam_produksi`, `siap_kirim`, `selesai` hanya bisa dipilih jika `final_total` sudah terisi.',
      requestBody: body(orderS.updateStatusSchema, { order_status: 'dalam_produksi' }),
      responses: { 200: json(ref('OrderDetail')), ...pick(400, 401, 403, 404) },
    },
  },
  '/orders/{id}/payment': {
    parameters: [idPath],
    patch: {
      tags: ['Pesanan (admin)'], summary: 'Set total dana yang sudah diterima', security: AUTH,
      description: '`paid_amount` adalah TOTAL dana diterima (bukan tambahan), maksimal `final_total`. `payment_status` dihitung otomatis.',
      requestBody: body(orderS.updatePaymentSchema, { paid_amount: 1250000 }),
      responses: { 200: json(ref('OrderDetail')), ...pick(400, 401, 403, 404) },
    },
  },

  // ----- Reports
  '/reports/summary': {
    get: {
      tags: ['Laporan (admin)'], summary: 'Rekap penjualan real-time (kartu dashboard & chatbot owner)', security: AUTH,
      description: 'Omzet = COALESCE(final_total, estimated_total) per tanggal created_at (WIB), tanpa pesanan dibatalkan.',
      responses: { 200: json(ref('SalesSummary')), ...pick(401, 403) },
    },
  },

  // ----- Testimonials
  '/testimonials': {
    get: { tags: ['Testimoni'], summary: 'Testimoni yang dipublikasikan', responses: { 200: json(list('Testimonial')) } },
    post: {
      tags: ['Testimoni'], summary: 'Tambah testimoni', security: AUTH,
      requestBody: body(testimonialCreate, { author_name: 'Bu Sari', institution_name: 'SDN 1 Sleman', rating: 5, content: 'Kualitas mantap!' }),
      responses: { 201: json(ref('Testimonial'), 'Dibuat'), ...pick(400, 401, 403) },
    },
  },
  '/testimonials/admin/all': {
    get: {
      tags: ['Testimoni'], summary: 'Semua testimoni (termasuk draft)', security: AUTH,
      responses: { 200: json(list('Testimonial')), ...pick(401, 403) },
    },
  },
  '/testimonials/{id}': {
    parameters: [idPath],
    patch: {
      tags: ['Testimoni'], summary: 'Ubah testimoni', security: AUTH,
      requestBody: body(testimonialUpdate, { is_published: false }),
      responses: { 200: json(ref('Testimonial')), ...pick(400, 401, 403, 404) },
    },
    delete: {
      tags: ['Testimoni'], summary: 'Hapus testimoni', security: AUTH,
      responses: { ...noContent, ...pick(401, 403, 404) },
    },
  },

  // ----- Chat
  '/chat/customer': {
    post: {
      tags: ['Chatbot'], summary: 'Chatbot pelanggan (tanpa login, maks. 10 pesan/menit)',
      description: `Dicatat ke \`chatbot_logs\` dengan topic_category: ${CHATBOT_TOPICS.join(', ')}. Butuh layanan Gen AI yang berjalan (GENAI_BASE_URL).`,
      requestBody: body(customerChatSchema, { message: 'Bisa custom warna seragam kak?' }),
      responses: { 200: json(ref('CustomerChatResponse')), ...pick(400, 429, 503, 504) },
    },
  },
  '/chat/owner': {
    post: {
      tags: ['Chatbot'], summary: 'Chatbot owner (otomatis mengirim sales_context dari database)', security: AUTH,
      requestBody: body(ownerChatSchema, { question: 'Bagaimana omzet bulan ini dibanding bulan lalu?' }),
      responses: {
        200: json({ type: 'object', properties: { answer: { type: 'string' } } }),
        ...pick(400, 401, 403, 429, 503, 504),
      },
    },
  },
};

export const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Marching Pose API',
    version: '1.0.0',
    description: [
      'REST API Sistem Informasi Manajemen Pesanan & Laporan Penjualan Marching Pose.',
      '',
      '**Cara mencoba endpoint yang butuh login:**',
      '1. Jalankan `POST /auth/login`, lalu salin nilai `token` dari respons.',
      '2. Klik tombol **Authorize** di kanan atas, tempel token-nya, lalu klik Authorize.',
      '',
      'Semua error memakai format `{ "error": { "code", "message", "details?" } }`.',
    ].join('\n'),
  },
  servers: [{ url: '/api/v1' }],
  tags: [
    { name: 'Sistem' }, { name: 'Auth' }, { name: 'Kategori' }, { name: 'Produk' },
    { name: 'Pelanggan (admin)' }, { name: 'Pesanan (pelanggan)' }, { name: 'Pesanan (admin)' },
    { name: 'Laporan (admin)' }, { name: 'Testimoni' }, { name: 'Chatbot' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas,
  },
  paths,
};

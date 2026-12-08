// Nilai-nilai domain yang dipakai bersama oleh validasi, query, dan migrasi.
// Jika diubah, sesuaikan juga CHECK constraint di db/migrations.

export const ROLES = ['customer', 'admin'];

// Alur pesanan (project plan): menunggu DP -> dalam produksi -> siap kirim -> selesai.
export const ORDER_STATUSES = ['menunggu_dp', 'dalam_produksi', 'siap_kirim', 'selesai', 'dibatalkan'];

// Status yang mewajibkan harga final (final_total) sudah disepakati.
export const STATUSES_REQUIRING_FINAL_PRICE = ['dalam_produksi', 'siap_kirim', 'selesai'];

export const PAYMENT_SCHEMES = ['dp_50', 'full_payment'];
export const PAYMENT_STATUSES = ['unpaid', 'dp_paid', 'paid'];

export const CHATBOT_TOPICS = ['catalog', 'operating_hours', 'order_flow', 'fallback_wa'];

export const TIMEZONE = 'Asia/Jakarta';

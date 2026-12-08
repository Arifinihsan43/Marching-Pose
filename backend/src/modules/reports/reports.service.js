import { query } from '../../db/pool.js';

// Semua tanggal memakai WIB berdasarkan orders.created_at.
// Omzet = harga final (atau estimasi bila belum ada harga final), tidak termasuk pesanan dibatalkan.
const ORDER_DATE = `(o.created_at AT TIME ZONE 'Asia/Jakarta')::date`;
const REVENUE = 'COALESCE(o.final_total, o.estimated_total)';
const BOUNDS = `
  WITH b AS (
    SELECT (now() AT TIME ZONE 'Asia/Jakarta')::date AS today,
           date_trunc('month', now() AT TIME ZONE 'Asia/Jakarta')::date AS month_start,
           (date_trunc('month', now() AT TIME ZONE 'Asia/Jakarta') - interval '1 month')::date AS prev_month_start
  )`;

/**
 * Ringkasan penjualan real-time.
 * Bentuknya mengikuti `sales_context` di kontrak API Gen AI (genAI/docs/api_contract.md),
 * sehingga dipakai bersama oleh kartu dashboard admin dan chatbot owner.
 * `omzet_per_wilayah_bulan_ini` tidak dikirim karena skema database tidak menyimpan wilayah.
 */
export async function getSummary() {
  const [totals, top, statuses, completed, payments] = await Promise.all([
    query(
      `${BOUNDS}
       SELECT to_char(b.today, 'YYYY-MM-DD') AS today,
              to_char(b.month_start, 'YYYY-MM') AS month_period,
              to_char(b.prev_month_start, 'YYYY-MM') AS prev_period,
         COALESCE(SUM(${REVENUE}) FILTER (WHERE ${ORDER_DATE} = b.today), 0) AS today_revenue,
         COUNT(o.id) FILTER (WHERE ${ORDER_DATE} = b.today)::int AS today_orders,
         COALESCE(SUM(${REVENUE}) FILTER (WHERE ${ORDER_DATE} >= b.month_start), 0) AS month_revenue,
         COUNT(o.id) FILTER (WHERE ${ORDER_DATE} >= b.month_start)::int AS month_orders,
         COALESCE(SUM(${REVENUE}) FILTER (WHERE ${ORDER_DATE} >= b.prev_month_start AND ${ORDER_DATE} < b.month_start), 0) AS prev_revenue,
         COUNT(o.id) FILTER (WHERE ${ORDER_DATE} >= b.prev_month_start AND ${ORDER_DATE} < b.month_start)::int AS prev_orders
       FROM b LEFT JOIN orders o ON ${ORDER_DATE} >= b.prev_month_start AND o.order_status <> 'dibatalkan'
       GROUP BY b.today, b.month_start, b.prev_month_start`,
    ),
    query(
      `${BOUNDS}
       SELECT oi.product_name_snapshot AS item, SUM(oi.quantity)::int AS jumlah, SUM(oi.subtotal_snapshot) AS omzet
       FROM order_items oi JOIN orders o ON o.id = oi.order_id, b
       WHERE ${ORDER_DATE} >= b.month_start AND o.order_status <> 'dibatalkan'
       GROUP BY oi.product_name_snapshot ORDER BY jumlah DESC, omzet DESC LIMIT 5`,
    ),
    query(
      `SELECT order_status, COUNT(*)::int AS n FROM orders
       WHERE order_status IN ('menunggu_dp', 'dalam_produksi', 'siap_kirim') GROUP BY order_status`,
    ),
    // Skema tidak punya completed_at: updated_at pesanan berstatus selesai dipakai sebagai perkiraan.
    query(
      `${BOUNDS}
       SELECT COUNT(*)::int AS n FROM orders o, b
       WHERE o.order_status = 'selesai' AND (o.updated_at AT TIME ZONE 'Asia/Jakarta')::date >= b.month_start`,
    ),
    query(
      `SELECT COALESCE(SUM(final_total - paid_amount), 0) AS sisa, COUNT(*)::int AS n
       FROM orders
       WHERE order_status <> 'dibatalkan' AND final_total IS NOT NULL AND final_total > paid_amount`,
    ),
  ]);

  const t = totals.rows[0];
  const statusCount = Object.fromEntries(statuses.rows.map((r) => [r.order_status, r.n]));

  return {
    dihitung_pada: nowWibIso(),
    hari_ini: { tanggal: t.today, total_omzet: t.today_revenue, jumlah_pesanan: t.today_orders },
    bulan_ini: { periode: t.month_period, total_omzet: t.month_revenue, jumlah_pesanan: t.month_orders, berjalan: true },
    bulan_lalu: { periode: t.prev_period, total_omzet: t.prev_revenue, jumlah_pesanan: t.prev_orders },
    produk_terlaris_bulan_ini: top.rows,
    status_pesanan_aktif: {
      menunggu_dp: statusCount.menunggu_dp ?? 0,
      dalam_produksi: statusCount.dalam_produksi ?? 0,
      siap_kirim: statusCount.siap_kirim ?? 0,
    },
    selesai_bulan_ini: completed.rows[0].n,
    pembayaran: { sisa_pelunasan: payments.rows[0].sisa, pesanan_belum_lunas: payments.rows[0].n },
  };
}

/** Waktu sekarang dalam format ISO 8601 dengan offset WIB, mis. 2026-12-07T14:00:00+07:00 */
function nowWibIso() {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return `${wib.toISOString().slice(0, 19)}+07:00`;
}

import { env } from '../config/env.js';

const rupiah = (n) => `Rp ${Number(n).toLocaleString('id-ID')}`;
const SCHEME_LABEL = { dp_50: 'DP 50%', full_payment: 'Bayar lunas' };

/**
 * Menyusun redaksi pesan WhatsApp dari pesanan (fitur wajib: generator pesan WhatsApp).
 * Hasilnya disimpan di orders.wa_message_template.
 */
export function buildOrderMessage({ order, customer, items, repeatedFromCode }) {
  const lines = [
    repeatedFromCode
      ? `Halo Marching Pose, saya ingin memesan ulang (repeat order dari ${repeatedFromCode}):`
      : 'Halo Marching Pose, saya ingin memesan:',
    '',
    `Order ID: ${order.order_code}`,
    `Nama: ${customer.name}`,
  ];
  if (customer.institution_name) lines.push(`Instansi: ${customer.institution_name}`);
  lines.push('', 'Daftar pesanan:');
  items.forEach((it, i) => {
    const spec = [it.material_spec, it.size_spec].filter(Boolean).join(', ');
    let line = `${i + 1}. ${it.product_name_snapshot} x${it.quantity}`;
    if (spec) line += ` (${spec})`;
    lines.push(line);
    if (it.customer_notes) lines.push(`   Catatan: ${it.customer_notes}`);
  });
  lines.push('');
  if (Number(order.estimated_total) > 0) lines.push(`Estimasi total: ${rupiah(order.estimated_total)}`);
  lines.push(`Skema pembayaran: ${SCHEME_LABEL[order.payment_scheme] ?? order.payment_scheme}`);
  if (order.payment_scheme === 'dp_50' && Number(order.estimated_dp_amount) > 0) {
    lines.push(`Estimasi DP: ${rupiah(order.estimated_dp_amount)}`);
  }
  lines.push(
    '',
    'Pengiriman:',
    `${order.recipient_name} (${order.recipient_phone})`,
    order.shipping_address,
    '',
    'Mohon konfirmasi spesifikasi dan harga finalnya. Terima kasih.',
  );
  return lines.join('\n');
}

/** Link wa.me berisi pesan. Mengembalikan null jika OWNER_WA_NUMBER belum diisi. */
export function buildWhatsAppUrl(text) {
  if (!env.ownerWaNumber) return null;
  return `https://wa.me/${env.ownerWaNumber}?text=${encodeURIComponent(text)}`;
}

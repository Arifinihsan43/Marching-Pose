import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Info,
  MessageCircle,
  Minus,
  Music2,
  Package,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { PRODUCTS, WORKSHOP_INFO } from '../data/mockData';
import { CUSTOMER_MARKETPLACE_PRODUCTS } from '../data/customerMarketplaceProducts';

const MARKETPLACE_PRODUCTS = [...PRODUCTS, ...CUSTOMER_MARKETPLACE_PRODUCTS];

const CATEGORIES = [
  { id: 'all', label: 'Semua Produk', icon: ShoppingBag },
  { id: 'kostum', label: 'Kostum & Seragam', icon: Shirt },
  { id: 'alat', label: 'Alat Musik', icon: Music2 },
  { id: 'aksesori', label: 'Aksesori', icon: Package },
];

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

function getRentalTotal(product, quantity, duration) {
  return product.price * quantity * (/hari/i.test(product.priceUnit) ? duration : 1);
}

export default function CustomerMarketplace({ deliveryAddress, onDeliveryAddressChange }) {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('sewa');
  const [paymentPlan, setPaymentPlan] = useState('dp');
  const [duration, setDuration] = useState(1);
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return MARKETPLACE_PRODUCTS.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const searchableText = [
        product.title,
        product.categoryLabel,
        product.desc,
        product.tagPrimary,
        product.tagSecondary,
      ]
        .join(' ')
        .toLowerCase();
      return matchesCategory && searchableText.includes(query);
    });
  }, [category, search]);

  const cartItems = cart
    .map((item) => ({
      ...item,
      product: MARKETPLACE_PRODUCTS.find((product) => product.id === item.id),
    }))
    .filter((item) => item.product);
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const rentalTotal = cartItems.reduce(
    (total, item) => total + getRentalTotal(item.product, item.quantity, duration),
    0
  );
  const hasDummyPrice = cartItems.some((item) => item.product.isDummyPrice);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const addToCart = (product) => {
    setCart((items) => {
      const existingItem = items.find((item) => item.id === product.id);
      if (existingItem) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...items, { id: product.id, quantity: 1 }];
    });
    showNotice(`${product.title} ditambahkan ke ringkasan pesanan.`);
  };

  const updateQuantity = (productId, quantity) => {
    setCart((items) =>
      items.map((item) =>
        item.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  };

  const sendOrderRequest = (event) => {
    event.preventDefault();
    if (!cartItems.length) return;

    const productsMessage = cartItems
      .map(({ product, quantity }) => {
        const dummyLabel = product.isDummyPrice ? ' - harga dummy' : '';
        return `- ${product.title} (${quantity} ${product.priceUnit})${dummyLabel}`;
      })
      .join('\n');
    const message = [
      'Halo Marching Pose Yogyakarta, saya ingin mengajukan pesanan melalui Marketplace Pelanggan.',
      '',
      `*Jenis pesanan:* ${orderType === 'sewa' ? 'Sewa' : 'Permintaan pembelian / penawaran harga'}`,
      '*Daftar produk:*',
      productsMessage,
      orderType === 'sewa' ? `*Durasi sewa:* ${duration} hari` : null,
      `*Tanggal kegiatan:* ${eventDate || 'Belum ditentukan'}`,
      `*Skema pembayaran:* ${paymentPlan === 'dp' ? 'DP' : 'Pelunasan'}`,
      orderType === 'sewa'
        ? `*Estimasi tarif${hasDummyPrice ? ' (termasuk harga dummy, bukan harga resmi)' : ' katalog'}:* ${formatRupiah(rentalTotal)}`
        : '*Harga pembelian:* Mohon penawaran',
      `*Alamat pengiriman:* ${deliveryAddress}`,
      `*Catatan spesifikasi/kebutuhan:* ${notes.trim() || 'Tidak ada catatan tambahan'}`,
      '',
      'Mohon konfirmasi ketersediaan, rincian harga, dan administrasi pesanan. Terima kasih.',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
    showNotice('Permintaan dibuka di WhatsApp. Pesanan belum tersimpan di aplikasi.');
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-gold-700">
              Portal Pelanggan / Marketplace
            </p>
            <h2 className="mt-1 text-lg font-black text-navy-900 sm:text-xl">
              Katalog Produk Marching Pose
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
              Jelajahi kostum, seragam, dan peralatan drumband. Tambahkan kebutuhan ke ringkasan lalu
              kirim permintaan melalui WhatsApp.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#f8faff] px-3 py-2 text-[10px] font-semibold text-slate-600">
            <ShoppingCart className="h-4 w-4 text-navy-800" />
            {itemCount} item dalam pesanan
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama produk, kategori, atau kebutuhan..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
          />
        </label>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold transition ${
                category === id
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
              {id === 'all' && <span className="opacity-70">({MARKETPLACE_PRODUCTS.length})</span>}
            </button>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.8fr)]">
        <section>
          <div className="mb-3">
            <h3 className="text-sm font-extrabold text-navy-900">Produk untuk kebutuhan Anda</h3>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Menampilkan {visibleProducts.length} dari {MARKETPLACE_PRODUCTS.length} produk
            </p>
          </div>

          {visibleProducts.length ? (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {visibleProducts.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="group relative block h-44 w-full overflow-hidden bg-slate-100 text-left"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide text-navy-900">
                      {product.categoryLabel}
                    </span>
                    <span className="absolute bottom-3 left-3 rounded-md bg-navy-900/90 px-2 py-1 text-[8px] font-bold text-white">
                      {product.tagSecondary}
                    </span>
                  </button>
                  <div className="p-3.5">
                    <h4 className="line-clamp-2 min-h-9 text-xs font-extrabold leading-relaxed text-navy-900">
                      {product.title}
                    </h4>
                    <p className="mt-1.5 line-clamp-2 min-h-8 text-[9px] leading-relaxed text-slate-500">
                      {product.desc}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div>
                        <p className={`text-[8px] font-bold uppercase tracking-wider ${product.isDummyPrice ? 'text-amber-700' : 'text-slate-400'}`}>
                          {product.isDummyPrice ? 'Harga dummy' : 'Tarif katalog'}
                        </p>
                        <p className="mt-0.5 text-sm font-black text-navy-900">{formatRupiah(product.price)}</p>
                        <p className="text-[9px] text-slate-400">/{product.priceUnit}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-2 text-[9px] font-bold text-white transition hover:bg-navy-800"
                      >
                        <Plus className="h-3 w-3" /> Tambahkan
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-gold-700 hover:text-gold-800"
                    >
                      Lihat spesifikasi <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs font-bold text-slate-600">Produk tidak ditemukan</p>
              <p className="mt-1 text-[10px] text-slate-400">Coba kata kunci atau kategori yang berbeda.</p>
            </div>
          )}
        </section>

        <aside className="xl:sticky xl:top-24 xl:max-h-[calc(100vh-6rem)] xl:overscroll-contain xl:overflow-y-auto">
          <form onSubmit={sendOrderRequest} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-navy-900 px-4 py-3.5 text-white">
              <div>
                <h3 className="text-xs font-extrabold">Ringkasan Pesanan</h3>
                <p className="mt-0.5 text-[9px] text-white/65">{itemCount} produk dipilih</p>
              </div>
              <ShoppingCart className="h-4 w-4 text-amber-300" />
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto p-4">
              {cartItems.length ? (
                cartItems.map(({ product, quantity }) => (
                  <div key={product.id} className="flex gap-2.5 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <img src={product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[9px] font-extrabold leading-relaxed text-navy-900">{product.title}</p>
                      <p className="mt-0.5 text-[8px] text-slate-400">                      {formatRupiah(product.price)} / {product.priceUnit}
                      {product.isDummyPrice && <span className="ml-1 font-bold text-amber-700">(dummy)</span>}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${product.title}`}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-50"
                        >
                          <Minus className="h-2.5 w-2.5" />
                        </button>
                        <span className="min-w-5 text-center text-[9px] font-bold text-slate-700">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${product.title}`}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-50"
                        >
                          <Plus className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${product.title}`}
                          onClick={() => setCart((items) => items.filter((item) => item.id !== product.id))}
                          className="ml-auto rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-3 text-center">
                  <ShoppingBag className="mx-auto h-6 w-6 text-slate-300" />
                  <p className="mt-2 text-[10px] font-semibold text-slate-500">Belum ada produk dipilih</p>
                  <p className="mt-1 text-[9px] text-slate-400">Tambahkan produk untuk menyusun permintaan.</p>
                </div>
              )}
            </div>

            <div className="space-y-4 border-t border-slate-100 p-4">
              <fieldset>
                <legend className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-slate-500">
                  Jenis pesanan
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['sewa', 'Sewa'],
                    ['pembelian', 'Pembelian'],
                  ].map(([value, label]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-[9px] font-bold ${
                        orderType === value ? 'border-navy-900 bg-blue-50 text-navy-900' : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="orderType"
                        value={value}
                        checked={orderType === value}
                        onChange={() => setOrderType(value)}
                        className="accent-[#0f2744]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {orderType === 'sewa' && (
                <label className="block text-[9px] font-bold text-slate-600">
                  Durasi sewa (hari)
                  <span className="mt-1 flex items-center gap-2">
                    <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={duration}
                      onChange={(event) => setDuration(Math.max(1, Number(event.target.value) || 1))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] outline-none focus:border-navy-700"
                    />
                  </span>
                </label>
              )}

              <label className="block text-[9px] font-bold text-slate-600">
                Tanggal kegiatan / kebutuhan
                <input
                  type="date"
                  value={eventDate}
                  onChange={(event) => setEventDate(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] outline-none focus:border-navy-700"
                />
              </label>

              <label className="block text-[9px] font-bold text-slate-600">
                Alamat tujuan pengiriman *
                <span className="mt-1 flex items-start gap-2 rounded-lg border border-slate-200 px-2.5 py-2">
                  <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <textarea
                    required
                    rows="3"
                    value={deliveryAddress}
                    onChange={(event) => onDeliveryAddressChange(event.target.value)}
                    placeholder="Alamat akan terisi dari profil pelanggan"
                    className="w-full resize-y text-[10px] font-normal outline-none"
                  />
                </span>
              </label>

              <fieldset>
                <legend className="mb-2 flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-slate-500">
                  <CreditCard className="h-3 w-3" /> Skema pembayaran
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['dp', 'Pembayaran DP'],
                    ['lunas', 'Pelunasan'],
                  ].map(([value, label]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-[9px] font-bold ${
                        paymentPlan === value ? 'border-navy-900 bg-blue-50 text-navy-900' : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentPlan"
                        value={value}
                        checked={paymentPlan === value}
                        onChange={() => setPaymentPlan(value)}
                        className="accent-[#0f2744]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block text-[9px] font-bold text-slate-600">
                Spesifikasi / catatan khusus
                <textarea
                  rows="3"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Ukuran, pilihan warna, kebutuhan acara, atau catatan lainnya"
                  className="mt-1 w-full resize-y rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-normal outline-none focus:border-navy-700"
                />
              </label>

              <div className="rounded-xl bg-[#f7f9fc] p-3">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-semibold text-slate-500">
                    {orderType === 'sewa'
                      ? hasDummyPrice
                        ? 'Estimasi (termasuk harga dummy)'
                        : 'Estimasi tarif katalog'
                      : 'Harga pembelian'}
                  </span>
                  <strong className="text-xs font-black text-navy-900">
                    {orderType === 'sewa' ? formatRupiah(rentalTotal) : 'Konfirmasi'}
                  </strong>
                </div>
                <p className="mt-1.5 flex items-start gap-1.5 text-[8px] leading-relaxed text-slate-400">
                  <Info className="mt-0.5 h-3 w-3 shrink-0" />
                  {orderType === 'sewa'
                    ? hasDummyPrice
                      ? 'Total ini memakai harga dummy untuk produk baru, bukan harga resmi. Harga final dan ongkir dikonfirmasi tim Marching Pose.'
                      : 'Estimasi belum termasuk ongkir dan akan dikonfirmasi tim Marching Pose.'
                    : 'Harga pembelian akan dikonfirmasi tim Marching Pose melalui WhatsApp.'}
                </p>
              </div>

              <button
                type="submit"
                disabled={!cartItems.length}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#996515] px-4 py-3 text-[10px] font-extrabold text-white transition hover:bg-[#805310] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <MessageCircle className="h-4 w-4" /> Buat Permintaan via WhatsApp
              </button>
              <p className="text-center text-[8px] leading-relaxed text-slate-400">
                Permintaan dibuka sebagai pesan WhatsApp. Pesanan belum tersimpan di aplikasi.
              </p>
            </div>
          </form>
        </aside>
      </div>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="marketplace-product-title"
            className="my-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="relative h-52 bg-slate-100 sm:h-64">
              <img src={selectedProduct.image} alt={selectedProduct.title} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Tutup detail produk"
                onClick={() => setSelectedProduct(null)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-slate-700 hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-4 sm:p-6">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-gold-700">
                  {selectedProduct.categoryLabel} · {selectedProduct.tagPrimary}
                </p>
                <h3 id="marketplace-product-title" className="mt-1 text-base font-black text-navy-900">
                  {selectedProduct.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{selectedProduct.desc}</p>
                <p className="mt-3 text-sm font-black text-navy-900">
                  {formatRupiah(selectedProduct.price)}
                  <span className="ml-1 text-[10px] font-semibold text-slate-400">
                    /{selectedProduct.priceUnit}
                  </span>
                  {selectedProduct.isDummyPrice && (
                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-1 text-[8px] font-extrabold uppercase text-amber-800">
                      Harga dummy
                    </span>
                  )}
                </p>
              </div>

              {selectedProduct.details?.specs?.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Spesifikasi</h4>
                  <ul className="mt-2 space-y-1.5">
                    {selectedProduct.details.specs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2 text-[10px] leading-relaxed text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedProduct.details?.packageIncludes?.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Isi paket</h4>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {selectedProduct.details.packageIncludes.map((item) => (
                      <li key={item} className="rounded-lg bg-slate-50 px-2.5 py-2 text-[9px] text-slate-600">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col-reverse justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-[10px] font-bold text-white hover:bg-navy-800"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambahkan ke pesanan
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {notice && (
        <div role="status" className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl bg-navy-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          {notice}
        </div>
      )}
    </div>
  );
}

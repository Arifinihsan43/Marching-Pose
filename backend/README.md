# Marching Pose — Backend API

REST API untuk **Sistem Informasi Manajemen Pesanan dan Laporan Penjualan Marching Pose**.

| Komponen | Teknologi (sesuai Project Plan A26-CS056) |
|---|---|
| Runtime & framework | Node.js (≥ 20) + Express.js 5 |
| Database | PostgreSQL (Supabase, free tier) via `pg` |
| Validasi | Joi |
| Autentikasi | JWT (Bearer token) + bcrypt |
| Layanan AI | Gen AI service (FastAPI, folder `genAI` di branch `AI`), dipanggil **hanya** dari backend |

## Arsitektur

```
React + Vite (frontend)
        │  Axios, Authorization: Bearer <token>
        ▼
Express.js  /api/v1/*  ──────────────►  Gen AI service (FastAPI)
        │                  X-API-Key       /api/v1/chat/customer
        │                                  /api/v1/chat/owner  ◄─ sales_context dari /reports/summary
        ▼
PostgreSQL (Supabase)
users · categories · products · orders · order_items · testimonials · chatbot_logs
```

Skema database mengikuti rancangan DBML tim (`src/db/migrations/001_init.sql`).
Satu-satunya perbedaan: kolom waktu memakai `timestamptz`, bukan `timestamp`, supaya konversi ke WIB selalu benar.

## Struktur folder

```
backend/
├── scripts/
│   ├── migrate.js            # npm run db:migrate
│   └── create-admin.js       # npm run db:create-admin
└── src/
    ├── server.js             # entry point (listen + graceful shutdown)
    ├── app.js                # middleware global, /health, error handler
    ├── routes.js             # memasang semua modul di /api/v1
    ├── config/
    │   ├── env.js            # baca & cek .env
    │   └── constants.js      # status pesanan, skema & status pembayaran, topik chatbot
    ├── db/
    │   ├── pool.js           # koneksi PostgreSQL + helper transaksi
    │   └── migrations/       # file SQL berurutan (001_init.sql, 002_...)
    ├── middlewares/          # auth (JWT/role), validate (Joi), errorHandler
    ├── services/
    │   └── genaiClient.js    # HTTP client ke layanan Gen AI
    ├── utils/                # ApiError, generator pesan WhatsApp, helper Joi
    └── modules/              # satu folder per fitur
        ├── auth/             #   *.routes.js  → endpoint + middleware
        ├── categories/       #   *.schema.js  → validasi Joi
        ├── products/         #   *.service.js → logika bisnis + query SQL
        ├── customers/        #   (modul kecil cukup routes + service)
        ├── orders/
        ├── reports/
        ├── testimonials/
        └── chat/
```

Untuk menambah fitur baru, buat folder di `modules/` lalu daftarkan di `src/routes.js`.

## Menjalankan

```bash
cd backend
npm install
cp .env.example .env          # isi DATABASE_URL, JWT_SECRET, ADMIN_*, dll.
npm run db:migrate            # membuat tabel (aman dijalankan berulang)
npm run db:create-admin       # membuat akun owner dari ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_PHONE
npm run dev                   # http://localhost:3000
```

### Menghubungkan Supabase

1. Buka Supabase → **Project Settings → Database → Connection string**, lalu pilih **Transaction pooler** (port `6543`).
2. Tempel ke `DATABASE_URL` di `.env`, lalu ganti `[YOUR-PASSWORD]`. Biarkan `DB_SSL=true`.
3. Jalankan `npm run db:migrate`.

Backend terhubung langsung ke PostgreSQL, tanpa `supabase-js` maupun anon key.
Migrasi mengaktifkan **Row Level Security tanpa policy** di semua tabel. Akibatnya, data tidak bisa dibaca lewat REST API publik Supabase, hanya lewat backend ini.

## Dokumentasi API (Swagger)

Saat server berjalan, buka **http://localhost:3000/docs** untuk mencoba semua endpoint langsung dari browser.
Spesifikasi OpenAPI mentahnya tersedia di `/docs/openapi.json` dan bisa di-import ke Postman.

Cara mencoba endpoint yang butuh login:
1. Jalankan `POST /auth/login`, lalu salin `token` dari respons.
2. Klik **Authorize** di kanan atas dan tempel token-nya.

Skema request di Swagger dibuat otomatis dari skema Joi yang dipakai validasi, jadi selalu sesuai dengan kode.
Jika menambah endpoint baru, daftarkan juga di `src/docs/openapi.js`.

## Endpoint

Semua endpoint berawalan `/api/v1`. 🔓 publik · 👤 pelanggan login · 🔑 admin/owner

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| GET | `/health` (tanpa prefix) | 🔓 | Cek server & database |
| POST | `/auth/register` | 🔓 | Registrasi pelanggan |
| POST | `/auth/login` | 🔓 | Login → `{ token, user }` (akun nonaktif ditolak) |
| GET · PATCH | `/auth/me` | 👤🔑 | Lihat / ubah profil (email terkunci) |
| PATCH | `/auth/password` | 👤🔑 | Ganti password |
| POST | `/auth/logout` | 👤🔑 | Logout (frontend menghapus token) |
| GET | `/categories` | 🔓 | Daftar kategori + jumlah produk |
| POST · PATCH · DELETE | `/categories[/:id]` | 🔑 | Kelola kategori (slug otomatis dari nama) |
| GET | `/products` | 🔓 | Katalog (`?category=<slug>&category_id=&q=`) |
| GET | `/products/:id` | 🔓 | Detail produk |
| GET | `/products/admin/all` | 🔑 | Termasuk produk tidak tersedia |
| POST · PATCH · DELETE | `/products[/:id]` | 🔑 | Kelola katalog (DELETE = `is_available=false`) |
| GET · POST | `/customers` | 🔑 | Daftar & cari (`?q=`) / tambah pelanggan |
| GET · PATCH | `/customers/:id` | 🔑 | Detail / ubah / nonaktifkan pelanggan |
| POST | `/orders/checkout` | 👤 | Buat pesanan → pesanan + **redaksi & link WhatsApp** |
| GET | `/orders/me` | 👤 | Riwayat & tracking pesanan milik pelanggan |
| POST | `/orders/:id/repeat` | 👤 | 1-click Repeat Order |
| GET | `/orders/:id` | 👤🔑 | Detail + item (pelanggan hanya miliknya) |
| POST | `/orders/:id/whatsapp` | 👤🔑 | Link WA. Jika dipanggil pelanggan, `wa_redirected_at` dicatat |
| GET | `/orders` | 🔑 | Cari riwayat (`?q=` Order ID/nama/instansi, `order_status`, `payment_status`, `from`, `to`) |
| POST | `/orders` | 🔑 | Owner mencatat pesanan (mis. dari WA/offline) |
| PATCH | `/orders/:id` | 🔑 | Lengkapi spesifikasi, harga final, data kirim, catatan admin |
| PATCH | `/orders/:id/status` | 🔑 | Ubah `order_status` |
| PATCH | `/orders/:id/payment` | 🔑 | Set `paid_amount`; `payment_status` dihitung otomatis |
| GET | `/reports/summary` | 🔑 | Rekap penjualan real-time (kartu dashboard) |
| GET | `/testimonials` | 🔓 | Testimoni yang dipublikasikan |
| GET | `/testimonials/admin/all` | 🔑 | Semua testimoni |
| POST · PATCH · DELETE | `/testimonials[/:id]` | 🔑 | Kelola testimoni |
| POST | `/chat/customer` | 🔓 | Chatbot pelanggan (rate limit 10/menit), dicatat ke `chatbot_logs` |
| POST | `/chat/owner` | 🔑 | Chatbot owner, otomatis mengirim `sales_context` |

### Alur pesanan

```
Pelanggan checkout ─► menunggu_dp (estimated_total dari base_price, final_total = null)
        │                 │
        ▼                 ▼  admin PATCH /orders/:id (spesifikasi + harga final) → final_total, confirmed_by_admin_id
  Diskusi via WA          ▼  admin PATCH /orders/:id/payment → payment_status unpaid → dp_paid → paid
                     dalam_produksi ─► siap_kirim ─► selesai          (dibatalkan: dari status mana pun)
```

- **Checkout:** nama produk, kategori, harga acuan, bahan, dan ukuran default disalin dari katalog ke `order_items` sebagai snapshot. Data pengiriman diisi otomatis dari profil jika tidak dikirim.
- **Estimasi:** `estimated_total` = Σ `base_price × quantity`. Untuk skema `dp_50`, `estimated_dp_amount` = 50% dari estimasi; untuk `full_payment` nilainya 0.
- **Harga final:** jika admin mengirim `items`, `final_total` dihitung ulang dari item. Admin juga bisa mengirim `final_total` langsung, misalnya untuk diskon.
- **Syarat harga final:** status `dalam_produksi`, `siap_kirim`, `selesai`, serta pencatatan pembayaran hanya bisa dilakukan setelah `final_total` terisi.
- **Pembayaran:** `paid_amount` adalah total dana yang sudah diterima dan tidak boleh melebihi `final_total`. Statusnya `unpaid` (0), `dp_paid` (sebagian), atau `paid` (lunas).
- **Repeat order:** item, spesifikasi, harga, dan data kirim disalin dari pesanan lama. Hasilnya pesanan baru berstatus `menunggu_dp` dengan `repeated_from_order_id` terisi.

### Definisi omzet (rekap & chatbot owner)

Omzet adalah jumlah `COALESCE(final_total, estimated_total)` berdasarkan tanggal `created_at` (WIB), **tanpa** pesanan `dibatalkan`.
Bentuk respons `/reports/summary` sama dengan `sales_context` di kontrak API Gen AI (`genAI/docs/api_contract.md`), jadi angka dashboard dan jawaban chatbot selalu sama.
Field `omzet_per_wilayah_bulan_ini` tidak dikirim karena skema tidak menyimpan wilayah. Kontrak Gen AI mengizinkan field ini kosong.

### Topik `chatbot_logs`

| `topic_category` | Kapan |
|---|---|
| `fallback_wa` | handoff ke owner, Gemini gagal (fallback), atau layanan AI error |
| `order_flow` | intent `pemesanan` |
| `operating_hours` | jawaban RAG yang bersumber dari profil toko (jam buka, alamat) |
| `catalog` | jawaban RAG lainnya (produk, harga) |
| `NULL` | sapaan atau penolakan pertanyaan di luar konteks |

`session_id` dibuat oleh backend jika frontend belum punya. Simpan nilainya dari respons, lalu kirim lagi di pesan berikutnya.

## Format error

Semua error memakai format yang sama dengan layanan Gen AI:

```json
{ "error": { "code": "INVALID_INPUT", "message": "Data yang dikirim tidak valid.",
             "details": [{ "field": "email", "message": "\"email\" must be a valid email" }] } }
```

| HTTP | code | Kapan |
|---|---|---|
| 400 | `INVALID_INPUT` | validasi gagal, format salah, aturan bisnis dilanggar |
| 401 | `UNAUTHORIZED` | belum login / token kedaluwarsa / password salah |
| 403 | `FORBIDDEN` | role tidak sesuai / akun nonaktif |
| 404 | `NOT_FOUND` | data/endpoint tidak ada |
| 409 | `CONFLICT` | data duplikat, kategori masih dipakai |
| 429 | `TOO_MANY_REQUESTS` / `LLM_QUOTA_EXCEEDED` | rate limit / kuota Gemini habis |
| 503 · 504 | `GENAI_UNAVAILABLE` · `GENAI_TIMEOUT` · `LLM_*` | layanan AI tidak tersedia / lambat |
| 500 | `INTERNAL_ERROR` | error tak terduga |

## Belum termasuk (langkah berikutnya)

- Seed kategori & produk dari `genAI/data/raw/catalog_official.json`
- Upload foto produk/avatar (mis. Supabase Storage); sementara memakai `image_url` / `avatar_url`
- Test otomatis di repo (`node:test` + database uji)
- Deploy (Render/Railway): set environment variable yang sama seperti `.env`

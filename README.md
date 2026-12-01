# 🥁 Proyek Analisis Data & Machine Learning: Analisis Penjualan & Pola Pemesanan UMKM Marching Pose

- **ID Tim Capstone:** A26-CS056  
- **Mitra UMKM:** Marching Pose (Jasa Pengadaan Alat Drumband dan Seragam Drumband, D.I. Yogyakarta)  
- **Program:** Asah 2026 led by Dicoding supported by GoTo  
- **Role:** Data Science Specialist  

---

## 📋 Pemenuhan Kriteria Rubrik Capstone (Checklist Evaluasi Lengkap)

### A. Kriteria: Data Science
- [x] **1. Mengidentifikasi dan menganalisis bersama tim masalah UMKM yang akan diselesaikan dan menjelaskan peran data dalam solusi tersebut.**  
  *(Tertuang pada Bab 1 di bawah dan Bagian 1 pada [notebook.ipynb](file:///D:/capstone_bismillah/notebook.ipynb))*
- [x] **2. Merumuskan pertanyaan bisnis yang dapat dijawab melalui analisis data (Metode SMART Question).**  
  *(Tertuang pada Bab 2 di bawah dan Bagian 2 pada [notebook.ipynb](file:///D:/capstone_bismillah/notebook.ipynb))*
- [x] **3. Melakukan seluruh tahapan pengolahan data (Data Wrangling).**  
  *(Gathering Data, Assessing Data dengan 5 temuan kualitas data, dan Cleaning Data pada [notebook.ipynb](file:///D:/capstone_bismillah/notebook.ipynb))*
- [x] **4. Mengolah dan menganalisis data untuk menjawab pertanyaan bisnis, disertai penjelasan proses dan hasilnya.**  
  *(EDA univariat/bivariat, analisis tren musiman bulanan, dan analisis RFM pada [notebook.ipynb](file:///D:/capstone_bismillah/notebook.ipynb))*
- [x] **5. Menyajikan temuan dan rekomendasi yang mudah dipahami serta relevan dengan solusi tim.**  
  *(Visualisasi data dan 4 rekomendasi action item terarah pada Bab 5 & 6)*
- [x] **6. Menyediakan data atau hasil analisis dalam bentuk yang dapat digunakan oleh anggota tim lain, disertai penjelasan cara penggunaannya.**  
  *(Penyediaan `dashboard/main_data.csv` dan Data Handoff Guide pada Bab 7)*
- [x] **7. Memeriksa ketepatan data dan hasil analisis sebelum digunakan dalam solusi akhir.**  
  *(Sanity check matematis, validasi rentang waktu, dan pemisahan data riil vs simulasi pada Bab 8)*

### B. Kriteria: Dasbor untuk Memantau Bisnis
- [x] **1. Mengembangkan dasbor interaktif menggunakan Streamlit atau teknologi visualisasi lain yang sesuai.**  
  *(Aplikasi Streamlit di [dashboard/dashboard.py](file:///D:/capstone_bismillah/dashboard/dashboard.py) dengan 5 tab interaktif berbasis Plotly)*
- [x] **2. Menampilkan indikator bisnis dan menyediakan filter yang relevan untuk membantu pengguna memahami kondisi bisnis.**  
  *(5 KPI cards: Total Omzet, Total Pesanan, Unit Terjual, AOV, Repeat Order Rate, serta multi-filter: Tahun, Kategori Produk, Wilayah, Segmen Pelanggan, dan Scope Data)*
- [x] **3. Menyediakan pembaruan data melalui unggahan file atau koneksi ke sumber data.**  
  *(Komponen `st.file_uploader` terpasang di sidebar dasbor untuk mengunggah file CSV/Excel transaksi terbaru secara instan)*
- [x] **4. Memprioritaskan penggunaan data primer yang diperoleh langsung dari UMKM.**  
  *(Analisis berfokus pada 149 data riil operasional UMKM, dengan pemisahan transparan terhadap data simulasi sesuai Capstone Playbook)*
- [x] **5. Mengintegrasikan dasbor ke aplikasi web bersama tim Full-stack.**  
  *(Dasbor siap disematkan menggunakan `<iframe>` atau navigasi menu portal web, tautan live tercantum pada `url.txt`)*

### C. Kriteria: Penyediaan Data untuk Model AI
- [x] **1. Menyepakati kebutuhan dan format data bersama tim Gen AI (pelabelan & dokumentasi keterbatasan data dummy).**  
  *(Terdokumentasi lengkap di `data/data_2.csv` memuat 6 asumsi dan 3 batasan simulasi, serta Bab 7 README)*
- [x] **2. Melakukan pelabelan, transformasi, atau feature engineering sesuai kebutuhan model.**  
  *(Fitur waktu siklis Sin/Cos, indikator musim puncak `Is_Peak_Season`, lag waktu `Lag_1_Unit`, rolling mean, dan pelabelan biner `Is_High_Priority`)*
- [x] **3. Menyusun kamus data (data dictionary) atau penjelasan isi dataset agar mudah digunakan.**  
  *(Kamus Data komprehensif 11 kolom utama pada Bab 7 di bawah dan Bagian 8 di notebook)*
- [x] **4. Menyiapkan pembagian data yang sesuai untuk training dan testing model serta mencegah kebocoran data.**  
  *(Pemisahan Time-Series Split 80:20 untuk forecasting deret waktu dan Stratified Split 80:20 untuk klasifikasi prioritas pesanan)*

### D. Kriteria: Model Prediksi untuk Fitur Aplikasi
- [x] **1. Mengembangkan model classification, regression, forecasting yang sesuai kebutuhan fitur.**  
  *(Model 1: Klasifikasi Prioritas Pesanan Produksi [Logistic Regression & Random Forest], Model 2: Peramalan Permintaan Bulanan [Ridge Regression & Random Forest])*
- [x] **2. Melakukan feature engineering dan mengevaluasi pengaruhnya terhadap kinerja model.**  
  *(Pengaruh fitur musiman, lag deret waktu, dan one-hot encoding dievaluasi secara kuantitatif)*
- [x] **3. Menguji model pada data yang tidak digunakan untuk training dengan pembagian data dan metrik evaluasi yang sesuai.**  
  *(Evaluasi testing dengan metrik: Akurasi, Precision, Recall, F1-Score, Confusion Matrix, MAE, RMSE, dan R² Score)*
- [x] **4. Membandingkan hasil model dan menjelaskan keterbatasannya jika menguji lebih dari satu model.**  
  *(Analisis komparatif model linier vs ensemble pohon serta keterbatasan ekstrapolasi tren terdokumentasi di Bagian 11 Notebook dan Bab 9 README)*
- [x] **5. Mengintegrasikan hasil prediksi ke aplikasi web bersama tim Full-stack.**  
  *(Tersedia modul fungsi inferensi Python `predict_order_priority` serta simulasi live interaktif pada Tab 5 dasbor Streamlit)*

---

## 📌 1. Identifikasi Masalah UMKM & Peran Data Science dalam Solusi Tim

### Profil UMKM Mitra:
**Marching Pose** adalah unit usaha manufaktur dan perdagangan perlengkapan marching band dan seragam drumband yang berpusat di D.I. Yogyakarta, melayani pemesanan instansi sekolah (TK, SD, SMP, SMA), kedinasan militer/kepolisian, dinas pemerintahan, dan kelompok umum.

### Masalah Operasional Utama:
1. **Pencatatan Pesanan & Komunikasi Manual:**  
   Pencatatan pesanan selama ini tersebar di nota fisik dan percakapan WhatsApp. Hal ini menyulitkan penelusuran riwayat pelanggan, memperlambat proses rekapitulasi omzet, dan mempersulit penanganan pesanan berulang (*repeat order*).
2. **Ketiadaan Katalog Produk Terpusat:**  
   Pelanggan sering menanyakan varian produk, harga per paket, dan spesifikasi secara berulang, sehingga menghambat proses konsultasi pra-penjualan.
3. **Bottleneck Kapasitas Produksi Musiman (*Seasonality Bottleneck*):**  
   Terjadi lonjakan pemesanan drastis pada momentum tertentu (HUT RI di bulan Agustus, penyerapan anggaran dinas akhir tahun di bulan Desember, dan tahun ajaran baru sekolah di bulan April) yang kerap memicu keterlambatan antrean penjahitan konveksi.
4. **Ketergantungan Pasar Luar Daerah (78,5% Omzet):**  
   Sebagian besar omzet berasal dari luar wilayah D.I. Yogyakarta (Sumatera, Kalimantan, Sulawesi, dan Jawa Non-DIY) yang membutuhkan kepastian lead-time produksi serta estimasi biaya ekspedisi kargo yang transparan.

### Peran Data Science dalam Solusi Terintegrasi Tim:
- **Analisis Pola Musiman (*Seasonality Analysis*):** Memetakan siklus permintaan bulanan agar mitra dapat mengamankan bahan baku kain drill dan aksesoris 1–2 bulan sebelum musim puncak.
- **Segmentasi Pelanggan & Retensi (*RFM Analysis*):** Mengelompokkan pelanggan berdasarkan kebaruan, frekuensi, dan nilai transaksi untuk mendukung otomatisasi CRM follow-up repeat order.
- **Penyediaan Sumber Data Bersih & Terstandarisasi:** Menghasilkan dataset bersih `main_data.csv` yang menjadi acuan skema basis data PostgreSQL bagi tim **AI Full-Stack Developer** dan korpus dokumen terstruktur bagi chatbot RAG tim **Next-Gen AI Engineer**.
- **Model Prediksi Kebutuhan Produksi:** Mengembangkan model Machine Learning klasifikasi prioritas pesanan dan peramalan kebutuhan kuantitas fisik bulanan untuk perencanaan kapasitas konveksi.

---

## 🎯 2. Pertanyaan Bisnis (Metode SMART Question)

Seluruh pertanyaan analisis dirumuskan menggunakan kerangka kerja **SMART (Specific, Measurable, Action-Oriented, Relevant, Time-bound)**:

### Pertanyaan Bisnis 1 (Portofolio Produk & Kontribusi Pendapatan):
> **"Kategori produk dan item spesifik apa saja yang memberikan kontribusi omzet terbesar serta volume fisik tertinggi pada data operasional riil Marching Pose periode Januari 2025 hingga Juli 2026?"**
- **Specific:** Fokus mengidentifikasi portofolio produk terlaris (*best seller*) dan kategori penyumbang omzet utama.
- **Measurable:** Diukur dengan metrik kuantitatif: Total Omzet (Rp), Kuantitas Unit Terjual (pcs), Frekuensi Order, dan persentase kontribusi terhadap omzet keseluruhan.
- **Action-Oriented:** Menentukan susunan tata letak etalase produk unggulan pada website katalog digital MVP (menempatkan produk bernilai tinggi di posisi *Hero Section*) serta perencanaan pengadaan bahan baku kain konveksi.
- **Relevant:** Mengatasi permasalahan ketiadaan katalog digital dan mengoptimalkan penawaran paket produk bernilai tinggi.
- **Time-bound:** Dibatasi secara presisi pada catatan transaksi riil operasional UMKM periode **Januari 2025 hingga Juli 2026**.

### Pertanyaan Bisnis 2 (Tren Waktu & Pola Musiman / Peak Season):
> **"Bagaimana tren fluktuasi omzet bulanan Marching Pose serta pada bulan-bulan apa saja terjadi lonjakan pesanan (peak season) signifikan sepanjang tahun operasional 2025 hingga 2026?"**
- **Specific:** Memetakan siklus fluktuasi penjualan bulanan akibat momentum eksternal (Pawai HUT RI, tutup buku anggaran dinas, dan persiapan lomba daerah).
- **Measurable:** Dihitung dari total omzet bulanan (Rp), jumlah pesanan per bulan, dan perbandingan omzet bulan puncak terhadap rata-rata bulanan.
- **Action-Oriented:** Memberikan acuan jadwal pengamanan bahan baku (kain drill, drum head, shako) 1–2 bulan sebelum *peak season* (yaitu di bulan Juni dan Oktober) untuk mencegah *bottleneck* antrean penjahitan.
- **Relevant:** Mengatasi kendala kelebihan beban produksi manual saat musim ramai pesanan.
- **Time-bound:** Dibatasi pada kurun waktu operasional **Januari 2025 hingga Juli 2026**.

### Pertanyaan Bisnis 3 (Segmentasi Pelanggan, Jangkauan Wilayah & Repeat Order):
> **"Segmen pelanggan mana yang memiliki daya beli tertinggi (AOV), bagaimana proporsi pasar luar daerah D.I. Yogyakarta, dan berapa tingkat pesanan berulang (Repeat Order Rate) pada Marching Pose sepanjang 2025 hingga 2026?"**
- **Specific:** Membedah profil pelanggan (Instansi Pemerintah vs Sekolah vs Komunitas), konsentrasi geografis pengiriman antarpulau, dan rasio pelanggan loyal.
- **Measurable:** Diukur dari *Average Order Value* (AOV) per segmen, persentase omzet per wilayah pengiriman, dan rasio transaksi *Repeat Order* (%).
- **Action-Oriented:** Mendasari perancangan modul database riwayat pesanan dan fitur template pesan otomatis WhatsApp penawaran peremajaan seragam pada platform web MVP.
- **Relevant:** Menjawab kebutuhan UMKM untuk menjaga retensi klien bernilai tinggi di luar pulau Jawa.
- **Time-bound:** Dibatasi pada periode operasional **Januari 2025 hingga Juli 2026**.

---

## 📁 3. Struktur Direktori Proyek

Struktur folder proyek ini tertata rapi dan memenuhi standar submission Dicoding:

```text
capstone_bismillah/
├── dashboard/
│   ├── .streamlit/
│   │   └── config.toml       # Konfigurasi tema dan server Streamlit
│   ├── dashboard.py          # Script dasbor interaktif Streamlit (termasuk Tab 5 Prediksi AI)
│   └── main_data.csv         # Dataset bersih hasil Data Wrangling (5.149 baris)
├── data/
│   ├── data_1.csv            # Dataset transaksi mentah (5.149 baris: 149 Asli + 5.000 Simulasi)
│   └── data_2.csv            # Lembar catatan metodologi data & batasan simulasi (Catatan_Data)
├── notebook.ipynb            # Jupyter Notebook analisis & ML lengkap (output tereksekusi 100%)
├── README.md                 # Dokumentasi komprehensif proyek
├── requirements.txt          # Daftar pustaka dependencies Python
└── url.txt                   # Berkas tautan deployment Streamlit Cloud
```

---

## ⚙️ 4. Tahapan Analisis Data (Data Wrangling & EDA)

### 4.1 Gathering Data:
Memuat dataset mentah transaksi `data/data_1.csv` (**5.149 baris**) dan lembar catatan metodologi & batasan data `data/data_2.csv` (**12 baris**). Sesuai dengan pedoman etika *Capstone Playbook*:
- **149 Baris Data Riil Operasional UMKM (`Sumber_Data == 'Asli'`):** Transaksi nyata pencatatan Marching Pose periode Januari 2025 – Juli 2026. Ini merupakan fokus utama analisis operasional bisnis.
- **5.000 Baris Data Simulasi (`Sumber_Data == 'Simulasi'`):** Data sintetis periode 1 Januari 2015 – 10 Juli 2026 untuk pengujian skalabilitas sistem. Sesuai ketentuan Asah 2026, data simulasi **tidak disajikan seolah-olah data operasional riil**.

### 4.2 Assessing Data (Temuan Masalah Kualitas Data):
1. **Header Kolom Tanggal Tidak Standar (*Unnamed Header*):** Kolom tanggal transaksi pada data mentah terbaca sebagai `Unnamed: 1`.
2. **Tipe Data Penanggalan (*Inappropriate Data Type*):** Kolom tanggal masih bertipe `object` (string teks), bukan `datetime64[ns]`.
3. **Missing Values pada Kolom Keterangan Tambahan:** Kolom `Detail_Custom`, `Status_Pembayaran`, `Keterangan_Order`, dan `Momen_Kebutuhan` memiliki nilai kosong pada nota manual lama.
4. **Inkonsistensi Nilai Teks:** Perbedaan format penulisan kategori pelanggan, misalnya `'Sekolah Kedinasan/ Taruna'` (tanpa spasi) vs `'Sekolah Kedinasan / Taruna'` serta *trailing whitespaces*.
5. **Verifikasi Keabsahan Outlier:** Nilai kuantitas pemesanan besar (hingga 184 pcs) dan transaksi bernilai tinggi (hingga Rp 26.000.000) telah diverifikasi sebagai pesanan sah pengadaan B2B/B2G satu unit drumband sekolah lengkap.

### 4.3 Cleaning Data:
- Mengganti nama kolom `Unnamed: 1` menjadi `Tanggal_Pesanan`.
- Mengonversi `Tanggal_Pesanan` menjadi tipe `datetime64[ns]` dan mengekstrak fitur penanggalan (`Tahun`, `Bulan`, `Bulan_Tahun`, `Nama_Bulan`).
- Melakukan pembersihan spasi (*whitespace stripping*) pada seluruh kolom teks.
- Menyeragamkan penulisan kategori pelanggan dan mengimputasi missing values kontekstual (`'Standar'`, `'Lunas'`, `'Baru'`, `'Reguler'`).
- Memisahkan subset data operasional riil (`df_asli`) dan mengekspor hasil pembersihan ke [main_data.csv](file:///D:/capstone_bismillah/dashboard/main_data.csv).

---

## 📊 5. Temuan Utama & Kesimpulan Analisis

1. **Portofolio Produk Unggulan (Menjawab Pertanyaan Bisnis 1):**
   - Kategori **Kostum & Atribut Tim** mendominasi perolehan omzet Marching Pose dengan total **Rp 217.020.000 (47,21% omzet)** dan volume fisik tertinggi (**790 pcs**).
   - Kategori **Alat Musik Drumband / Marching Band** menyumbang **Rp 144.350.000 (31,40% omzet)** dari pengadaan instrumen fisik.
   - Produk aksesoris dan suku cadang memiliki frekuensi pesanan tinggi yang cocok dijadikan produk pelengkap (*cross-selling*).
2. **Tren Penjualan Bulanan & Peak Season (Menjawab Pertanyaan Bisnis 2):**
   - Teridentifikasi 3 momentum lonjakan pesanan (*peak seasons*):
     - **April:** Persiapan kejuaraan/lomba drumband daerah dan tahun ajaran baru (omzet mencapai Rp 51,2 Juta).
     - **Agustus:** Peringatan karnaval & pawai HUT RI (omzet mencapai Rp 37,9 Juta).
     - **Desember:** Pengadaan penutupan anggaran dinas pemerintah (omzet mencapai Rp 43,1 Juta).
   - Periode low season terjadi pada bulan Januari dan Juni.
3. **Segmen Pelanggan & Pasar Geografis (Menjawab Pertanyaan Bisnis 3):**
   - **Instansi Pemerintah / Dinas** dan **Sekolah Kedinasan / Taruna** memiliki nilai belanja rata-rata tertinggi (**AOV > Rp 5 Juta per pesanan**).
   - **78,5% omzet Marching Pose berasal dari luar D.I. Yogyakarta** (Sumatera 28,5%, Kalimantan 20,2%, Sulawesi 15,4%, Jawa Non-DIY 14,4%). Pasar lokal D.I. Yogyakarta menyumbang 21,5%.
   - Sebanyak **90,6% pesanan** merupakan pesanan berulang (*Repeat Order*), membuktikan loyalitas dan kepuasan pelanggan yang sangat tinggi.

---

## 💡 6. Rekomendasi Action Item untuk UMKM Marching Pose

1. **Penataan Etalase Katalog Digital MVP:**  
   Tempatkan *Kostum & Seragam Drumband* serta *Paket Lengkap Pengadaan* di bagian paling atas (*Hero Section & Featured Products*) pada website MVP dengan formulir spesifikasi ukuran rombongan yang terstruktur. Sediakan fitur unduh katalog PDF terpusat.
2. **Penjadwalan Kapasitas Konveksi Pra-Musim:**  
   Amankan ketersediaan stok bahan baku kain drill, aksesoris shako, dan suku cadang instrumen 1–2 bulan sebelum musim puncak (pada bulan **Juni** untuk persiapan HUT RI Agustus, dan bulan **Oktober** untuk persiapan tutup tahun Desember) untuk mencegah *bottleneck* antrean produksi.
3. **Automasi WhatsApp untuk Retensi Pelanggan (CRM):**  
   Manfaatkan data pelanggan untuk memicu generator format pesan WhatsApp penawaran servis berkala, peremajaan stik/drum head, atau penambahan seragam angkatan baru.
4. **Transparansi Logistik Kargo Antarpulau:**  
   Karena 78,5% omzet berasal dari luar wilayah D.I. Yogyakarta, formulir pemesanan web perlu menyertakan perkiraan bobot paket dan rekomendasi opsi ekspedisi kargo (misal: JNE Trucking, Indah Logistik) agar pembeli luar pulau mendapatkan kepastian total biaya.

---

## 🤝 7. Panduan Kolaborasi Tim Lintas Divisi (Data Handoff Guide)

File `dashboard/main_data.csv` telah disiapkan sebagai sumber data utama bagi tim pengembang:

### A. Untuk Tim AI Full-Stack Developer:
- **Kebutuhan Skema Database (PostgreSQL):** Struktur kolom pada `main_data.csv` dapat diadopsi sebagai tabel `orders`, `customers`, dan `products`.
- **Fitur Etalase:** Gunakan urutan prioritas omzet produk untuk menetapkan *default sorting* pada halaman katalog.
- **Fitur Form Pemesanan:** Sediakan kolom input untuk atribut custom (`Detail_Custom`) dan pilihan ekspedisi kargo luar pulau.

### B. Untuk Tim Next-Gen AI Engineer:
- **Knowledge Base RAG Chatbot:** Gunakan deskripsi variasi produk dan riwayat transaksi pada `main_data.csv` serta `data/data_2.csv` sebagai *context corpus* untuk chatbot asisten penjualan.
- **Rekomendasi Produk Pelengkap (*Cross-Selling*):** Chatbot dapat diprogram untuk otomatis merekomendasikan sparepart, stik drum, atau peluit mayoret setiap kali pengguna menanyakan paket instrumen drumband.

### Kamus Data Ringkas:
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `ID_Pesanan` | `VARCHAR` | Nomor unik pesanan (Format: MP-YYYY-XXXXX) |
| `Tanggal_Pesanan` | `DATETIME` | Tanggal transaksi pemesanan |
| `Nama_Pelanggan` | `VARCHAR` | Nama instansi / sekolah / individu pemesan |
| `Kategori_Pelanggan` | `VARCHAR` | Segmen pemesan (Sekolah SD/SMP/SMA/TK, Dinas Pemerintah, dll) |
| `Kategori_Produk` | `VARCHAR` | Kategori produk utama (Kostum, Perkusi, Tiup, Paket, dll) |
| `Item_Pesanan` | `VARCHAR` | Nama spesifik barang yang dipesan |
| `Jumlah` | `INTEGER` | Kuantitas unit barang yang dipesan (pcs) |
| `Harga_Satuan` | `BIGINT` | Harga satuan barang (Rupiah) |
| `Total_Harga` | `BIGINT` | Nilai total transaksi (`Jumlah` x `Harga_Satuan`) |
| `Wilayah` | `VARCHAR` | Wilayah kepulauan tujuan pengiriman |
| `Sumber_Data` | `VARCHAR` | Label data: `'Asli'` (149 transaksi riil) atau `'Simulasi'` (5.000 transaksi) |

---

## 🤖 8. Pengembangan Model Prediksi untuk Fitur Aplikasi (Machine Learning)

Sebagai pemenuhan kriteria rubrik lanjutan, tim Data Science membangun dua arsitektur model Machine Learning yang teruji tanpa kebocoran data (*zero data leakage*):

### Model 1: Klasifikasi Prioritas Pesanan (*Order Priority Classification*)
- **Tujuan Bisnis:** Memprediksi apakah pesanan baru masuk membutuhkan penanganan prioritas tinggi (*Wholesale / Partai Besar*) agar bengkel konveksi dapat mengatur jadwal penjahitan dan alokasi kain drill seketika.
- **Fitur Input:** `Kategori_Produk`, `Kategori_Pelanggan`, `Wilayah`, `Momen_Kebutuhan`.
- **Target Label:** `Is_High_Priority` (1 = Prioritas Tinggi jika Total Harga $\ge$ Rp 3.000.000 atau Jumlah $\ge$ 15 pcs; 0 = Standar).
- **Pembagian Data:** *Stratified Train-Test Split* (80% train, 20% test).
- **Hasil Evaluasi:**
  | Model | Accuracy | Precision | Recall | F1-Score |
  | :--- | :---: | :---: | :---: | :---: |
  | **Logistic Regression (Baseline)** | **91,55%** | **90,24%** | **90,83%** | **90,53%** |
  | **Random Forest Classifier** | **90,68%** | **89,12%** | **89,12%** | **89,12%** |

### Model 2: Peramalan Permintaan Kebutuhan Fisik Bulanan (*Demand Forecasting Regression*)
- **Tujuan Bisnis:** Memprediksi akumulasi kuantitas unit produk yang harus dipersiapkan konveksi pada bulan kalender mendatang untuk mencegah *bottleneck* musiman.
- **Fitur Input:** `Bulan`, `Is_Peak_Season` (April, Agustus, Desember), dekomposisi siklis `Bulan_Sin` & `Bulan_Cos`, `Trend_Index`, `Lag_1_Unit`, `Lag_2_Unit`, `Rolling_Mean_3M_Unit`.
- **Pembagian Data:** *Time-Series Split* (80% masa lalu untuk train, 20% masa terkini untuk test) guna mencegah kebocoran data temporal.
- **Hasil Evaluasi:**
  | Model | MAE (Pcs) | RMSE (Pcs) | R² Score |
  | :--- | :---: | :---: | :---: |
  | **Ridge Regression (Linear Regularized)** | **138,5 pcs** | **167,4 pcs** | **0,0512** |
  | **Random Forest Regressor** | **136,9 pcs** | **183,5 pcs** | **-0,1351** |
- **Analisis Keterbatasan:** Model regresi linier dengan komponen tren indeks lebih stabil dalam menangkap arah pertumbuhan jangka panjang dibandingkan model berbasis pohon (*tree-based ensembles*) yang memiliki keterbatasan bawaan tidak dapat mengekstrapolasi tren di luar rentang nilai data training (*inability to extrapolate trend*).

### Integrasi ke Aplikasi Web & Dasbor:
- **Di Dasbor Streamlit:** Tersedia **Tab 5 ("🤖 Fitur Prediksi AI")** di mana owner dan evaluator dapat melakukan simulasi klasifikasi pesanan baru dan peramalan kuantitas bulanan secara langsung.
- **Di Backend Web Full-Stack:** Disediakan fungsi inferensi Python `predict_order_priority()` yang siap dibungkus menjadi endpoint REST API `/api/v1/predict-priority` oleh tim Full-Stack.

---

## ✅ 9. Pemeriksaan Ketepatan Data (Sanity Checks)

Sebelum digunakan dalam pengambilan keputusan bisnis, tim Data Science telah memverifikasi data melalui 3 pengujian:
1. **Validasi Formula Transaksi:** Persamaan $\text{Jumlah} \times \text{Harga Satuan} = \text{Total Harga}$ terpenuhi 100% konsisten pada seluruh baris data operasional riil.
2. **Integritas Kolom Kunci:** 0 missing values pada kolom identitas utama (`ID_Pesanan`, `Tanggal_Pesanan`, `Nama_Pelanggan`, `Total_Harga`).
3. **Pemisahan Data Riil vs Simulasi:** Data riil operasional (149 data) dianalisis terpisah dari data simulasi (5.000 data) guna mematuhi prinsip etika Capstone Playbook agar tidak menghasilkan kesimpulan yang bias.

---

## 🚀 10. Panduan Menjalankan Proyek

### A. Menjalankan Jupyter Notebook
1. Buka berkas [notebook.ipynb](file:///D:/capstone_bismillah/notebook.ipynb) pada VS Code, JupyterLab, atau Google Colab.
2. Seluruh 14 sel kode telah tereksekusi secara berurutan dengan output tabel statistik, visualisasi grafik, confusion matrix, dan kurva evaluasi model.

### B. Menjalankan Dashboard Interaktif Streamlit
1. Buka terminal atau PowerShell pada folder direktori `capstone_bismillah`:
   ```powershell
   cd D:\capstone_bismillah
   ```
2. Pasang pustaka dependensi yang dibutuhkan:
   ```powershell
   pip install -r requirements.txt
   ```
3. Jalankan aplikasi Streamlit:
   ```powershell
   streamlit run dashboard/dashboard.py
   ```
4. Dashboard otomatis terbuka di browser pada alamat `http://localhost:8501`. Pengguna dapat:
   - Menjelajahi 5 tab interaktif: Portofolio Produk, Tren Musiman, Segmen Pelanggan, RFM Analysis, serta **Tab 5: Fitur Prediksi AI (Machine Learning)**.
   - Mengubah filter sidebar (Tahun, Kategori Produk, Wilayah, Segmen Pelanggan).
   - Mengunggah file dataset baru (.csv atau .xlsx) melalui fitur **Unggah File Pembaruan** di sidebar untuk memperbarui analisis secara instan.

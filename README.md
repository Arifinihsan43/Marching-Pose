# 🥁 Proyek Analisis Data & Machine Learning: Analisis Penjualan, Pola Musiman & Dinamika Makroekonomi UMKM Marching Pose

- **ID Tim Capstone:** A26-CS056  
- **Mitra UMKM:** Marching Pose (Jasa Pengadaan Alat Drumband dan Seragam Drumband, D.I. Yogyakarta)  
- **Program:** Asah 2026 led by Dicoding supported by GoTo  
- **Role:** Data Science Specialist  
- **Sumber Dataset Terbaru:** `data/data_1.csv` (**6.149 baris** transaksi pesanan: 149 transaksi riil UMKM Jan 2025 – Jul 2026 & 6.000 transaksi simulasi berkalibrasi ekonomi makro RI Jan 2015 – Nov 2026) + `data/data_2.csv` (**127 baris** FAQ & Intent Chatbot Gen AI) + `data/data_dictionary.csv` (34 kolom)

---

## 🛠️ Tech Stack Data Science

Seluruh tech stack berikut diselaraskan dengan standar **Data Science Capstone Asah 2026** dan kompatibel untuk integrasi lintas divisi (Full-Stack & Gen AI):

| Lapisan / Peran Rubrik | Teknologi / Library | Fungsi dalam Proyek |
| :--- | :--- | :--- |
| **Bahasa & Lingkungan Analisis** | Python 3.12+, Jupyter Notebook (`nbformat`) | Eksplorasi, analisis statistik, dan dokumentasi reproduksibel di [notebook.ipynb](notebook.ipynb) |
| **Data Wrangling & Processing** | `pandas`, `numpy`, `openpyxl` | Baca/ekspor `.xlsx` & `.csv`, pembersihan teks/tanggal, agregasi EDA & RFM, serta *feature engineering* |
| **Visualisasi Analisis (Notebook)** | `matplotlib`, `seaborn` | Grafik explanatory PB1–PB4, Confusion Matrix, dan kurva evaluasi forecasting |
| **Dasbor Bisnis Interaktif** | `streamlit` (>=1.57), `plotly` | Aplikasi dasbor 6 tab interaktif, multi-filter, unggah file `.csv`/`.xlsx`, dan mode `?embed=true` untuk `<iframe>` |
| **Machine Learning & Evaluasi** | `scikit-learn` | `Pipeline`, `ColumnTransformer`, `OneHotEncoder`, `LogisticRegression`, `RandomForestClassifier`, `Ridge`, `RandomForestRegressor`, serta metrik evaluasi |
| **Serialisasi & Integrasi Model** | `joblib`, JSON, CSV | Penyimpanan model (`models/*.joblib`), modul inferensi siap API ([models/predict.py](models/predict.py)), *knowledge base* Gen AI (`genai_catalog_kb.json`), dan dataset split (`data/processed/*`) |
| **Deployment Dasbor** | Streamlit Community Cloud | Hosting publik dasbor ([url.txt](url.txt)) untuk integrasi langsung dengan aplikasi web tim Full-Stack |

---

## 📋 Pemenuhan Kriteria Rubrik Capstone (Checklist Evaluasi Lengkap)

### A. Kriteria: Data Science
- [x] **1. Mengidentifikasi dan menganalisis bersama tim masalah UMKM yang akan diselesaikan dan menjelaskan peran data dalam solusi tersebut.**  
  *(Tertuang pada Bab 1 di bawah dan Bagian 1 pada [notebook.ipynb](notebook.ipynb))*
- [x] **2. Merumuskan pertanyaan bisnis yang dapat dijawab melalui analisis data (Metode SMART Question).**  
  *(4 Pertanyaan Bisnis SMART yang diperbarui pada Bab 2 di bawah dan Bagian 2 pada [notebook.ipynb](notebook.ipynb))*
- [x] **3. Melakukan seluruh tahapan pengolahan data (Data Wrangling).**  
  *(Gathering Data, Assessing Data dengan 6 temuan kualitas data, dan Cleaning Data pada [notebook.ipynb](notebook.ipynb))*
- [x] **4. Mengolah dan menganalisis data untuk menjawab pertanyaan bisnis, disertai penjelasan proses dan hasilnya.**  
  *(EDA portofolio produk, tren bulanan & musiman, segmen & 7 wilayah, dinamika COVID-19 & inflasi RI 2015–2026, serta RFM Analysis pada [notebook.ipynb](notebook.ipynb))*
- [x] **5. Menyajikan temuan dan rekomendasi yang mudah dipahami serta relevan dengan solusi tim.**  
  *(4 visualisasi explanatory utama dan 4 rekomendasi action item terarah pada Bab 5 & 6)*
- [x] **6. Menyediakan data atau hasil analisis dalam bentuk yang dapat digunakan oleh anggota tim lain, disertai penjelasan cara penggunaannya.**  
  *(Penyediaan [dashboard/main_data.csv](dashboard/main_data.csv), [data/data_1.csv](data/data_1.csv), [data/data_2.csv](data/data_2.csv), dan Data Handoff Guide pada Bab 7)*
- [x] **7. Memeriksa ketepatan data dan hasil analisis sebelum digunakan dalam solusi akhir.**  
  *(Sanity check matematis pada 6.149 baris, validasi rentang waktu, dan pemisahan transparan data riil vs simulasi pada Bab 9)*

### B. Kriteria: Dasbor untuk Memantau Bisnis
- [x] **1. Mengembangkan dasbor interaktif menggunakan Streamlit atau teknologi visualisasi lain yang sesuai.**  
  *(Aplikasi Streamlit di [dashboard/dashboard.py](dashboard/dashboard.py) dengan 6 tab interaktif berbasis Plotly)*
- [x] **2. Menampilkan indikator bisnis dan menyediakan filter yang relevan untuk membantu pengguna memahami kondisi bisnis.**  
  *(5 KPI cards native `st.metric`: Total Omzet, Total Pesanan, Unit Terjual, AOV, Repeat Order Rate, serta multi-filter: Scope Data, Tahun, Kategori Produk, Wilayah, dan Segmen Pelanggan)*
- [x] **3. Menyediakan pembaruan data melalui unggahan file atau koneksi ke sumber data.**  
  *(Komponen `st.file_uploader` di sidebar mendukung `.csv` maupun `.xlsx` termasuk sheet `Data_Mentah_Pesanan` dengan kalkulasi otomatis `Total_Harga`)*
- [x] **4. Memprioritaskan penggunaan data primer yang diperoleh langsung dari UMKM.**  
  *(Default dasbor memprioritaskan 149 data riil operasional UMKM, disertai toggle eksplisit dan banner transparansi saat menampilkan data simulasi 2015–2026)*
- [ ] **5. Mengintegrasikan dasbor ke aplikasi web bersama tim Full-stack.**  
  *(Siap integrasi: mode `?embed=true` & snippet `<iframe>` tersedia; perlu redeploy ke Streamlit Cloud di [url.txt](url.txt) dan penyematan aktual pada repo aplikasi web tim Full-stack)*

### C. Kriteria: Penyediaan Data untuk Model AI
- [x] **1. Menyepakati kebutuhan dan format data bersama tim Gen AI (pelabelan & dokumentasi keterbatasan data dummy).**  
  *(Dataset FAQ & Intent Chatbot resmi untuk tim Gen AI tersedia di [data/data_2.csv](data/data_2.csv) [127 baris, 4 kelas `intent`, label `status` validasi owner/template/fallback], dilengkapi [data/processed/genai_catalog_kb.json](data/processed/genai_catalog_kb.json) serta dokumentasi metodologi & batasan data simulasi pada [notebook.ipynb](notebook.ipynb), Tab 4 Dasbor, dan Bab 4 README)*
- [x] **2. Melakukan pelabelan, transformasi, atau feature engineering sesuai kebutuhan model.**  
  *(Fitur waktu siklis Sin/Cos, indikator musim puncak Juni–Agustus `Is_Peak_Season`, dummy pandemi `Is_Covid`, lag waktu `Lag_1_Unit`, `Lag_2_Unit`, `Lag_12_Unit`, `Rolling_3M_Unit`, pelabelan biner `Is_High_Priority`, serta pelabelan 4 kelas `intent` & `status` FAQ Gen AI)*
- [x] **3. Menyusun kamus data (data dictionary) atau penjelasan isi dataset agar mudah digunakan.**  
  *(Kamus Data lengkap **34 kolom** transaksi + ML + FAQ Gen AI tersedia pada [data/data_dictionary.csv](data/data_dictionary.csv), Bab 7 README, dan Bagian 8 [notebook.ipynb](notebook.ipynb))*
- [x] **4. Menyiapkan pembagian data yang sesuai untuk training dan testing model serta mencegah kebocoran data.**  
  *(Time-Series Split 80:20 kronologis untuk forecasting & Stratified Split 80:20 untuk klasifikasi prioritas serta intent Gen AI di [notebook.ipynb](notebook.ipynb), seluruh lag memakai `shift >= 1` dan encoder hanya di-`fit` pada data train)*

### D. Kriteria: Model Prediksi untuk Fitur Aplikasi
- [x] **1. Mengembangkan model classification, regression, forecasting yang sesuai kebutuhan fitur.**  
  *(Model 1: Klasifikasi Prioritas Pesanan [Logistic Regression & Random Forest], Model 2: Peramalan Permintaan Bulanan [Ridge Regression & Random Forest Regressor])*
- [x] **2. Melakukan feature engineering dan mengevaluasi pengaruhnya terhadap kinerja model.**  
  *(Eksperimen kuantitatif **Before vs After Feature Engineering** pada kedua model di Bagian 11 Notebook & Bab 8 README: Klasifikasi F1 melonjak dari `0,0000` ke **`0,9429`** [Acc `99,67%`], Ridge R² melonjak dari `-0,2935` ke **`+0,6118`** [MAE turun **37,4%**], dan Random Forest R² naik ke **`+0,6962`**)*
- [x] **3. Menguji model pada data yang tidak digunakan untuk training dengan pembagian data dan metrik evaluasi yang sesuai.**  
  *(Evaluasi testing: Accuracy, Precision, Recall, F1-Score, Confusion Matrix, MAE, RMSE, MAPE, dan R² Score)*
- [x] **4. Membandingkan hasil model dan menjelaskan keterbatasannya jika menguji lebih dari satu model.**  
  *(Analisis komparatif model linier vs ensemble pohon, trade-off bias-variance, keterbatasan ekstrapolasi pohon, dan batasan data sintetis di Bagian 11 Notebook & Bab 8 README)*
- [ ] **5. Mengintegrasikan hasil prediksi ke aplikasi web bersama tim Full-stack.**  
  *(Siap integrasi: artefak `.joblib`, modul [models/predict.py](models/predict.py), dan Tab 6 Streamlit telah selesai & teruji; perlu pembungkusan endpoint REST API aktual pada repo backend tim Full-stack)*

---

## 📌 1. Identifikasi Masalah UMKM & Peran Data Science dalam Solusi Tim

### Profil UMKM Mitra:
**Marching Pose** adalah unit usaha manufaktur dan perdagangan perlengkapan drumband/marching band serta seragam drumband yang berpusat di D.I. Yogyakarta, melayani pemesanan sekolah (TK, SD, SMP, SMA, SMK, Sekolah Kedinasan/Taruna), instansi pemerintahan, komunitas, serta toko alat musik di 7 wilayah Indonesia.

### Masalah Operasional Utama:
1. **Pencatatan Pesanan & Komunikasi Manual:** Pencatatan transaksi masih tersebar di nota fisik dan percakapan WhatsApp sehingga menyulitkan penelusuran riwayat pelanggan, detail ukuran seragam custom, dan aktivasi *repeat order*.
2. **Ketiadaan Katalog Produk Terpusat:** Pelanggan sering menanyakan spesifikasi, harga paket, dan ketersediaan secara berulang melalui chat sehingga memperlambat proses konsultasi pra-penjualan.
3. **Bottleneck Kapasitas Produksi Musiman (*Seasonality Bottleneck*):** Lonjakan pesanan terikat kuat pada kalender kegiatan sekolah (Tahun Ajaran Baru & lomba), peringatan HUT RI (Juni–Agustus), momen Takbiran pra-Idul Fitri, dan tutup buku anggaran dinas (Desember).
4. **Ketergantungan Pasar Luar Daerah (65,59% Omzet Riil) & Dinamika Harga:** Mayoritas omzet berasal dari luar D.I. Yogyakarta yang menuntut transparansi estimasi kargo antarpulau, sementara eskalasi harga bahan baku/inflasi dan risiko guncangan eksternal (seperti pandemi COVID-19) membutuhkan perencanaan kapasitas dan peninjauan harga berbasis data.

### Peran Data Science dalam Solusi Terintegrasi Tim:
- **Analisis Empiris Berbasis Data Riil:** Memetakan produk unggulan, tren bulanan, segmen pelanggan, sebaran 7 wilayah, dan klaster RFM dari 149 transaksi nyata UMKM.
- **Pemodelan Makroekonomi & Peramalan Jangka Panjang:** Memanfaatkan 6.000 data simulasi berkalibrasi makroekonomi RI (2015–2026) secara transparan untuk uji resiliensi pandemi, eskalasi inflasi harga, klasifikasi prioritas produksi, dan peramalan kebutuhan unit bulanan.
- **Penyediaan Sumber Data Bersih (`main_data.csv`):** Acuan skema basis data PostgreSQL bagi tim **AI Full-Stack Developer** dan *knowledge base* RAG chatbot bagi tim **Next-Gen AI Engineer**.

---

## 🎯 2. Pertanyaan Bisnis (4 SMART Questions Terbaru)

Seluruh pertanyaan bisnis telah diperbarui dan disesuaikan dengan dataset terbaru (**6.149 baris, 2015–2026**) menggunakan kerangka **SMART (Specific, Measurable, Action-Oriented, Relevant, Time-bound)**:

### Pertanyaan Bisnis 1 (Portofolio Produk & Kontribusi Pendapatan — Data Riil):
> **"Kategori produk dan item spesifik apa saja yang memberikan kontribusi omzet terbesar serta volume unit fisik tertinggi pada catatan transaksi riil operasional UMKM Marching Pose periode Januari 2025 hingga Juli 2026?"**
- **Specific:** Mengidentifikasi kategori penggerak omzet utama dan item *best-seller*.
- **Measurable:** Total Omzet (Rp), Kuantitas Unit (pcs), Frekuensi Order, AOV, dan persentase kontribusi terhadap total omzet riil (Rp 333,23 Juta).
- **Action-Oriented:** Menentukan penataan etalase *Hero Section* katalog digital MVP serta prioritas pengadaan kain konveksi & paket instrumen.
- **Relevant:** Menjawab ketiadaan katalog digital terpusat.
- **Time-bound:** Periode transaksi riil **Januari 2025 – Juli 2026**.

### Pertanyaan Bisnis 2 (Tren Waktu, Pola Musiman & Momen Kebutuhan — Data Riil vs Simulasi):
> **"Bagaimana pola fluktuasi omzet bulanan dan kontribusi momen kebutuhan utama (Inventaris, Festival, Pawai, Takbiran) pada data operasional riil Marching Pose (Januari 2025 – Juli 2026), serta bagaimana perbandingannya dengan siklus musiman jangka panjang Juni–Agustus (Tahun Ajaran Baru & HUT RI) pada skenario simulasi 2015–2026?"**
- **Specific:** Memetakan fluktuasi bulanan dan pemicu kegiatan pada data riil dibandingkan siklus musiman Juni–Agustus & Takbiran pada data simulasi.
- **Measurable:** Total omzet dan jumlah pesanan per bulan (`Bulan_Tahun` & bulan kalender 1–12) serta proporsi omzet tiap `Momen_Kebutuhan`.
- **Action-Oriented:** Menentukan jadwal *early sourcing* bahan baku (April–Mei dan Oktober) serta sistem kuota antrean konveksi.
- **Relevant:** Mengatasi *seasonality bottleneck* saat musim ramai.
- **Time-bound:** Data riil **Jan 2025 – Jul 2026** dibandingkan referensi musiman simulasi **Jan 2015 – Nov 2026**.

### Pertanyaan Bisnis 3 (Segmentasi Pelanggan, 7 Wilayah Indonesia & Repeat Order — Data Riil):
> **"Segmen pelanggan mana yang memiliki daya beli rata-rata (AOV) dan kontribusi omzet tertinggi, bagaimana persebaran pasar lintas 7 wilayah geografis Indonesia (DIY vs Luar DIY), serta berapa tingkat pesanan berulang (Repeat Order) pada transaksi riil Marching Pose periode Januari 2025 hingga Juli 2026?"**
- **Specific:** Membedah daya beli tiap segmen pelanggan, konsentrasi 7 wilayah pengiriman, dan rasio retensi pelanggan.
- **Measurable:** Total omzet & AOV per segmen, persentase omzet luar DIY (%), rasio pelanggan bertransaksi >1 kali (%), dan rasio transaksi `Repeat Order` (%).
- **Action-Oriented:** Mendasari desain modul CRM riwayat pelanggan, generator pesan WhatsApp otomatis, dan kalkulator estimasi ongkir kargo antarpulau.
- **Relevant:** Menjaga loyalitas klien bernilai tinggi dan transparansi pengiriman bagi mayoritas pembeli luar daerah.
- **Time-bound:** Periode transaksi riil **Januari 2025 – Juli 2026**.

### Pertanyaan Bisnis 4 (Dinamika Makroekonomi, Resiliensi COVID-19 & Peramalan Kapasitas — Pemodelan Simulasi):
> **"Berdasarkan dataset simulasi jangka panjang yang disesuaikan kondisi ekonomi makro Indonesia (Januari 2015 – November 2026), bagaimana dinamika dampak pandemi COVID-19 (2020–2021), eskalasi indeks harga/inflasi (0,725 ke 1,000), serta proyeksi kebutuhan kapasitas unit bulanan dan prioritas produksi untuk mendukung perencanaan operasional UMKM?"**
- **Specific:** Mengukur sensitivitas pandemi COVID-19 (2020–2021), eskalasi harga mengikuti inflasi RI/kurs/PPN 11%, serta akurasi model klasifikasi prioritas & peramalan unit bulanan.
- **Measurable:** Persentase kontraksi volume 2020 vs 2019, kenaikan harga 2015–2026 (%), Accuracy/F1-Score klasifikasi, serta MAE/RMSE/R² peramalan.
- **Action-Oriented:** Mendukung mitigasi risiko krisis, peninjauan harga katalog tahunan, dan fitur prediksi AI pada dasbor/aplikasi web.
- **Relevant:** Memanfaatkan penuh karakteristik makroekonomi dataset 2015–2026 secara transparan (**bukan diklaim sebagai pembukuan aktual UMKM**).
- **Time-bound:** Rentang pemodelan **Januari 2015 – November 2026**.

---

## 📁 3. Struktur Direktori Proyek

```text
Marching-Pose-DS/
├── dashboard/
│   ├── .streamlit/
│   │   └── config.toml                                # Konfigurasi tema dan server Streamlit
│   ├── dashboard.py                                   # Aplikasi dasbor interaktif Streamlit (6 Tab + mode ?embed=true)
│   └── main_data.csv                                  # Dataset bersih hasil Data Wrangling (6.149 baris)
├── data/
│   ├── data_1.csv                                     # Dataset transaksi mentah (6.149 baris: 149 Asli + 6.000 Simulasi)
│   ├── data_2.csv                                     # Dataset FAQ & Intent Chatbot resmi untuk tim Gen AI (127 baris)
│   ├── data_dictionary.csv                            # Kamus data lengkap 34 kolom (transaksi + waktu + ML + FAQ Gen AI)
│   └── processed/
│       ├── katalog_produk.csv                         # Master katalog resmi 69 SKU (8 kategori, dari konten landing page)
│       └── genai_catalog_kb.json                      # Knowledge base terstruktur (profil brand 2005 + 69 SKU + data riil) untuk tim Gen AI
├── models/
│   ├── priority_classifier.joblib                     # Model terlatih Random Forest Classifier
│   ├── demand_forecaster_ridge.joblib                 # Model terlatih Ridge Regression (After FE)
│   ├── demand_forecaster_rf.joblib                    # Model pembanding Random Forest Regressor
│   ├── forecast_reference.json                        # Referensi lag terakhir untuk inferensi forecasting
│   └── predict.py                                     # Modul inferensi siap bungkus ke REST API tim Full-Stack
├── notebook.ipynb                                     # Jupyter Notebook analisis & ML lengkap (tereksekusi 100%)
├── README.md                                          # Dokumentasi komprehensif proyek
├── requirements.txt                                   # Daftar dependencies Python
└── url.txt                                            # Tautan deployment Streamlit Cloud
```

---

## ⚙️ 4. Tahapan Analisis Data (Data Wrangling & EDA)

### 4.1 Gathering Data:
Memuat dua dataset utama `data/data_1.csv` (**6.149 baris × 17 kolom** transaksi pesanan) dan `data/data_2.csv` (**127 baris × 6 kolom** FAQ & Intent Chatbot Gen AI), beserta dokumentasi metodologi & batasan data simulasi (`Catatan_Data`):
- **149 Baris Data Riil Operasional (`Sumber_Data == 'Asli'`):** Transaksi nyata UMKM Marching Pose periode **3 Januari 2025 – 11 Juli 2026** (Total Omzet **Rp 333.231.000**; **911 pcs**; 96 pelanggan unik; skala kuantitas realistis: alat perkusi/melodis/aksesoris/sparepart 1–5 pcs, alat musik tiup & maskot 1–2 pcs, seragam/kostum 15–18 pcs, paket 1 set).
- **6.000 Baris Data Simulasi Makroekonomi (`Sumber_Data == 'Simulasi'`):** Data sintetis periode **1 Januari 2015 – 29 November 2026** (Total Omzet simulasi 12 tahun **Rp 625,92 Juta**; **11.925 pcs**; omzet tiap tahun maksimal Rp 80 Jt dengan puncak 2025 sebesar **Rp 78,22 Jt**; dominan item eceran terjangkau seperti *Stik & Pemukul* dan *Sparepart*) yang dikalibrasi dengan tren inflasi BPS RI (indeks 0,725 → 1,000), kurs USD/IDR, kenaikan PPN 11% (2022), guncangan COVID-19 (2020–2021), serta musiman Juni–Agustus & Takbiran. **Tidak diklaim sebagai catatan pembukuan nyata UMKM.**

### 4.2 Assessing & Cleaning Data:
1. **Standardisasi & Parsing Tanggal:** Kolom `Tanggal` (bertipe teks) diseragamkan menjadi `Tanggal_Pesanan` bertipe `datetime64[ns]` dan diekstrak menjadi `Tahun`, `Bulan`, `Bulan_Tahun`, dan `Nama_Bulan`.
2. **Inkonsistensi Kategori Pelanggan:** Menyeragamkan `'Sekolah Kedinasan/ Taruna'` (1 baris) menjadi `'Sekolah Kedinasan / Taruna'`.
3. **Trailing Whitespace:** Membersihkan spasi berlebih pada seluruh kolom teks (termasuk `'Pawai '` dan `'Kegiatan kampus '` pada `Momen_Kebutuhan`).
4. **Evaluasi Formula Excel:** Memastikan kolom `Total_Harga` 100% konsisten dengan `Jumlah * Harga_Satuan` (0 deviasi pada seluruh 6.149 baris) baik saat ekspor CSV maupun saat unggah `.xlsx` langsung di dasbor.
5. **Verifikasi Integritas:** 0 *missing values*, 0 baris duplikat, 0 duplikasi `ID_Pesanan`; nilai maksimum transaksi (Rp 26.000.000 pada paket lengkap; 18 pcs seragam/kostum; 5 pcs alat/sparepart) terverifikasi konsisten dan realistis.

---

## 📊 5. Temuan Utama & Kesimpulan Analisis

1. **Portofolio Produk Unggulan — Menjawab PB1 (Data Riil Jan 2025 – Jul 2026):**
   - **Kostum & Atribut Tim** mendominasi dengan omzet **Rp 170.862.000 (51,27%)**, frekuensi tertinggi (62 order), dan volume terbesar (**678 pcs / 74,42%**). Item terlaris: *Baju Seragam Drumband* (Rp 68,05 Jt; 368 pcs) dan *Kepala Macan (Maskot Bass Drum)* (Rp 57,72 Jt).
   - **Paket Produk** menyumbang **Rp 98.000.000 (29,41%)** hanya dari 5 pesanan (**AOV Rp 19,60 Juta**).
   - **Alat Musik Tiup** (*Terompet Drumband*) menyumbang **Rp 24.900.000 (7,47%)** dari 11 pesanan (16 unit). Tiga kategori utama ini menghasilkan **88,16% omzet riil**.
2. **Tren Bulanan, Musiman & Momen Kebutuhan — Menjawab PB2:**
   - **Data Riil (Jan 2025 – Jul 2026):** Lonjakan omzet terjadi pada **April 2025 (Rp 40,88 Jt)**, **Agustus 2025 (Rp 32,51 Jt)**, **Maret 2026 (Rp 31,42 Jt)**, **September 2025 (Rp 26,86 Jt)**, dan **Desember 2025 (Rp 21,30 Jt)**. Momen **Inventaris** mendominasi **79,95% omzet riil** (Rp 266,42 Jt / 116 order), diikuti **Festival** (9,90%) dan **Pawai** (3,12%).
   - **Skenario Musiman Simulasi (2015–2026):** Gelombang pesanan terkonsentrasi kuat pada **Juni–Agustus (35,97% dari 6.000 order)** dengan puncak **Agustus (894 order / Rp 105,96 Jt)**, Juli (678 order / Rp 79,21 Jt), dan Juni (586 order / Rp 76,27 Jt), ditambah lonjakan tematik **Takbiran** menjelang Idul Fitri (188 order / Rp 11,78 Jt).
3. **Segmen Pelanggan, 7 Wilayah Indonesia & Repeat Order — Menjawab PB3 (Data Riil):**
   - **Instansi Pemerintahan** tertinggi pada omzet (**Rp 116,32 Jt / 34,91%**) sekaligus **AOV tertinggi (Rp 10,57 Jt/pesanan)**, diikuti **Sekolah Kedinasan / Taruna** (Rp 50,46 Jt, AOV Rp 3,15 Jt) dan **Umum / Komunitas** (Rp 37,92 Jt).
   - **65,59% omzet riil berasal dari luar D.I. Yogyakarta:** Jawa Non-DIY (**15,44%**), Sumatera (**15,33%**), Sulawesi (**12,47%**), Kalimantan (**11,24%**), Bali & Nusa Tenggara (**5,79%**), dan Maluku & Papua (**5,31%**); pasar lokal D.I. Yogyakarta menyumbang **34,41%**.
   - **Loyalitas & Repeat Order:** Dari **96 pelanggan unik**, **45 klien (46,88%)** bertransaksi lebih dari 1 kali, dan **29 dari 149 transaksi (19,46%)** tercatat eksplisit berlabel `Repeat Order` (referensi simulasi jangka panjang: 56,90%).
4. **Dinamika Makroekonomi, COVID-19 & Inflasi — Menjawab PB4 (Data Simulasi 2015–2026):**
   - **Dampak COVID-19 (2020–2021):** Volume anjlok **-75,0%** dari 580 pesanan (2019, Rp 61,97 Jt) menjadi **145 pesanan (2020, Rp 13,69 Jt)** dengan **0 pesanan Paket Produk lengkap**; 2021 pulih parsial ke **235 pesanan (Rp 24,98 Jt)** setelah terkoreksi PPKM Darurat Juli–Agustus 2021, lalu pulih stabil pada 2022 (490 order, Rp 52,69 Jt) hingga puncak 2025 (**760 order / Rp 78,22 Jt**, ≤ Rp 80 Jt) dan Jan–Nov 2026 (**660 order / Rp 70,80 Jt**).
   - **Eskalasi Harga & Inflasi RI (2015–2026):** Rata-rata harga *Drum Head* naik **+43,4%** dari Rp 52.364 (2015) ke Rp 75.075 (2026), sempat terkoreksi saat pandemi 2020 (Rp 58.545) lalu naik pasca PPN 11% (2022).

---

## 💡 6. Rekomendasi Action Item untuk UMKM Marching Pose

1. **Penataan Etalase Katalog Digital MVP:** Tempatkan *Kostum & Atribut Tim*, *Paket Produk Lengkap*, dan *Terompet Drumband* pada *Hero Section* katalog web lengkap dengan spesifikasi kain/ukuran dan unduh katalog PDF, serta rekomendasi *cross-selling* otomatis untuk *Drum Head* dan *Stik*.
2. **Early Sourcing & Penjadwalan Kapasitas Pra-Musim:** Amankan kain drill, shako, dan komponen logam sejak **April–Mei** (menyambut gelombang Juni–Agustus) dan **Oktober** (menyambut tutup buku dinas Desember) serta terapkan sistem kuota antrean konveksi mingguan.
3. **Automasi WhatsApp CRM & Aktivasi Repeat Order:** Prioritaskan 5 *Top Whale Client* instansi pemerintah dan 6 *Loyal Repeat Customer* dari segmentasi RFM, serta kirimkan pengingat servis/peremajaan seragam bagi 51 pelanggan satu kali beli untuk mengangkat *Repeat Order Rate*.
4. **Transparansi Logistik Kargo Antarpulau & Review Harga Tahunan:** Sertakan estimasi bobot paket & pilihan ekspedisi kargo (JNE Trucking, Indah Logistik) untuk melayani 65,59% pasar luar DIY, lakukan penyesuaian harga katalog berkala mengikuti inflasi bahan baku, dan kembangkan paket servis/sparepart sebagai bantalan saat *low season*.

---

## 🤝 7. Panduan Kolaborasi Tim Lintas Divisi (Data Handoff Guide)

File [dashboard/main_data.csv](dashboard/main_data.csv) (6.149 baris bersih), [data/data_2.csv](data/data_2.csv) (127 baris FAQ & Intent Chatbot), dan [data/data_dictionary.csv](data/data_dictionary.csv) (34 kolom) disiapkan sebagai sumber data resmi tim:
- **AI Full-Stack Developer:** Mengadopsi skema kolom `main_data.csv` untuk tabel PostgreSQL (`orders`, `customers`), [data/processed/katalog_produk.csv](data/processed/katalog_produk.csv) (69 SKU resmi dari 8 kategori) untuk *seeding* tabel `products` / katalog landing page, dan modul [models/predict.py](models/predict.py) untuk endpoint `/api/v1/predict-priority` & `/api/v1/predict-demand`.
- **Next-Gen AI / Gen AI Engineer:** Menggunakan [data/data_2.csv](data/data_2.csv) (127 Q&A berlabel 4 `intent`: `tanya_produk` 71, `pemesanan` 29, `lainnya` 16, `keluhan` 11; 92 baris terverifikasi langsung dari info/katalog owner) serta [data/processed/genai_catalog_kb.json](data/processed/genai_catalog_kb.json) (memuat profil brand sejak 2005, 69 SKU resmi, dan ringkasan data riil) sebagai *knowledge base* RAG & chatbot asisten penjualan.

### Kamus Data Ringkas (`dashboard/main_data.csv`):
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `ID_Pesanan` | `VARCHAR` | Nomor unik pesanan (`MP-YYYY-XXXXX`) |
| `Tanggal_Pesanan` | `DATETIME` | Tanggal transaksi pemesanan |
| `Nama_Pelanggan` | `VARCHAR` | Nama instansi / sekolah / komunitas / toko pemesan |
| `Kategori_Pelanggan` | `VARCHAR` | 10 segmen pelanggan terstandarisasi |
| `Kategori_Produk` | `VARCHAR` | 8 kategori produk drumband & kostum |
| `Item_Pesanan` | `VARCHAR` | Nama spesifik produk |
| `Jumlah` | `INTEGER` | Kuantitas unit barang yang dipesan (pcs) |
| `Harga_Satuan` | `BIGINT` | Harga satuan barang (Rupiah) |
| `Total_Harga` | `BIGINT` | Nilai total transaksi (`Jumlah` × `Harga_Satuan`) |
| `Keterangan_Order` | `VARCHAR` | Status transaksi (`Baru` atau `Repeat Order`) |
| `Momen_Kebutuhan` | `VARCHAR` | Pemicu kegiatan (`Inventaris`, `Festival`, `Pawai`, `Takbiran`, dll.) |
| `Wilayah` | `VARCHAR` | 7 wilayah geografis tujuan pengiriman di Indonesia |
| `Sumber_Data` | `VARCHAR` | `'Asli'` (149 transaksi riil) atau `'Simulasi'` (6.000 sintetis 2015–2026) |

---

## 🤖 8. Pengembangan Model Prediksi Machine Learning & Evaluasi Feature Engineering

### Model 1: Klasifikasi Prioritas Pesanan (*Order Priority Classification*)
- **Target Label:** `Is_High_Priority` (`1` jika `Total_Harga >= Rp 3.000.000` atau `Jumlah >= 15 pcs`; `0` jika standar).
- **Pembagian Data:** *Stratified Train-Test Split* 80:20 (Train 4.919 baris, Test 1.230 baris, *zero data leakage*).
- **Evaluasi Before vs After Feature Engineering (Test Set 20%):**
  | Eksperimen | Model | Accuracy | Precision | Recall | F1-Score |
  | :--- | :--- | :---: | :---: | :---: | :---: |
  | Before FE (`Kategori_Pelanggan`, `Wilayah`) | Logistic Regression | 97,07% | 0,00% | 0,00% | 0,00% |
  | **After FE (+ `Kategori_Produk`, `Momen_Kebutuhan`)** | **Logistic Regression** | **99,67%** | **97,06%** | **91,67%** | **94,29%** |
  | Before FE (`Kategori_Pelanggan`, `Wilayah`) | Random Forest Classifier | 97,07% | 0,00% | 0,00% | 0,00% |
  | **After FE (+ `Kategori_Produk`, `Momen_Kebutuhan`)** | **Random Forest Classifier** | **99,67%** | **97,06%** | **91,67%** | **94,29%** |

### Model 2: Peramalan Permintaan Unit Bulanan (*Demand Forecasting Regression*)
- **Pembagian Data:** *Time-Series Split* kronologis 80:20 (Train 104 bulan: 2016-01 s/d 2024-08; Test 27 bulan: 2024-09 s/d 2026-11).
- **Evaluasi Before vs After Feature Engineering (Test Set 27 Bulan):**
  | Eksperimen | Model | MAE (Pcs) | RMSE (Pcs) | MAPE (%) | R² Score |
  | :--- | :--- | :---: | :---: | :---: | :---: |
  | Before FE (`Tahun`, `Bulan`) | Ridge Regression | 31,8 pcs | 44,9 pcs | 25,7% | -0,2935 |
  | **After FE (+ `Is_Peak_Season`, `Is_Covid`, Sin/Cos, Lag 1/2/12, Rolling 3M)** | **Ridge Regression** | **19,9 pcs** | **24,6 pcs** | **19,8%** | **+0,6118** |
  | Before FE (`Tahun`, `Bulan`) | Random Forest Regressor | 18,7 pcs | 24,1 pcs | 19,3% | +0,6281 |
  | **After FE (+ `Is_Peak_Season`, `Is_Covid`, Sin/Cos, Lag 1/2/12, Rolling 3M)** | **Random Forest Regressor** | **17,3 pcs** | **21,8 pcs** | **17,7%** | **+0,6962** |
- **Analisis Pengaruh FE & Keterbatasan:** *Feature engineering* meningkatkan kinerja **kedua** model sekaligus: MAE Ridge turun **-37,4%** (R² **-0,2935 → +0,6118**) dan Random Forest naik ke **R² = +0,6962** (MAE **17,3 pcs**, MAPE **17,7%**). Karena pohon keputusan tidak dapat mengekstrapolasi tren melampaui nilai maksimum training, **Ridge Regression (After FE)** tetap dipilih untuk proyeksi jangka panjang.

### Panduan Integrasi ke Aplikasi Web Tim Full-Stack
1. **Embed Dasbor Streamlit via `<iframe>`:**
   ```html
   <iframe src="https://marching-pose.streamlit.app/?embed=true" width="100%" height="900" frameborder="0"></iframe>
   ```
2. **Integrasi Prediksi ML via `models/predict.py`:**
   ```python
   from models.predict import predict_order_priority, predict_monthly_demand
   hasil_prioritas = predict_order_priority("Kostum & Atribut Tim", "Sekolah Kedinasan / Taruna", "Jawa Non-DIY", "Parade taruna")
   hasil_forecast = predict_monthly_demand(8)  # Proyeksi bulan Agustus
   ```

---

## ✅ 9. Pemeriksaan Ketepatan Data (Sanity Checks)

1. **Validasi Formula Transaksi:** Persamaan $\text{Jumlah} \times \text{Harga Satuan} = \text{Total Harga}$ terpenuhi **100%** pada seluruh **6.149 baris**.
2. **Integritas Kolom Kunci:** **0 missing values** dan **0 duplikasi** pada seluruh kolom kunci (`ID_Pesanan`, `Tanggal_Pesanan`, `Nama_Pelanggan`, `Total_Harga`, `Sumber_Data`).
3. **Validasi Rentang Waktu & Pemisahan Etis:** 149 baris `Asli` berada pada **3 Jan 2025 – 11 Jul 2026**, dan 6.000 baris `Simulasi` berada pada **1 Jan 2015 – 29 Nov 2026**, dianalisis terpisah sesuai ketentuan Capstone Asah 2026.

---

## 🚀 10. Panduan Menjalankan Proyek

### A. Menjalankan Jupyter Notebook
1. Buka berkas [notebook.ipynb](notebook.ipynb) di VS Code, JupyterLab, atau Google Colab.
2. Seluruh sel telah tereksekusi berurutan dengan output tabel, 4 grafik explanatory, RFM, confusion matrix, dan kurva evaluasi model.

### B. Menjalankan Dashboard Interaktif Streamlit
```powershell
pip install -r requirements.txt
streamlit run dashboard/dashboard.py
```
Dashboard terbuka pada `http://localhost:8501` dengan **6 tab interaktif** (PB1 Portofolio Produk, PB2 Tren & Musiman, PB3 Segmen & 7 Wilayah, PB4 Makro/COVID-19/Inflasi, RFM & Rekomendasi, dan Prediksi AI) serta fitur **Unggah File Pembaruan** (`.csv` / `.xlsx`) di sidebar.

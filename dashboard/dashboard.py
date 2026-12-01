import os
import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go

# ---------------------------------------------------------
# 1. Page Configuration & Custom CSS
# ---------------------------------------------------------
st.set_page_config(
    page_title="Marching Pose - Sales & Order Analytics",
    page_icon="🥁",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.markdown("""
<style>
    .main-header {
        font-size: 2.2rem;
        font-weight: 700;
        color: #1E3A8A;
        margin-bottom: 0.2rem;
    }
    .sub-header {
        font-size: 1.05rem;
        color: #4B5563;
        margin-bottom: 1.5rem;
    }
    .metric-card {
        background-color: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 15px;
        text-align: center;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .metric-title {
        font-size: 0.85rem;
        font-weight: 600;
        color: #64748B;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    .metric-value {
        font-size: 1.6rem;
        font-weight: 700;
        color: #0F172A;
        margin-top: 5px;
    }
    .metric-sub {
        font-size: 0.8rem;
        color: #10B981;
        margin-top: 3px;
    }
    .insight-box {
        background-color: #EFF6FF;
        border-left: 4px solid #3B82F6;
        padding: 14px 18px;
        border-radius: 4px;
        margin-top: 15px;
        margin-bottom: 15px;
    }
    .recommendation-card {
        background-color: #F0FDF4;
        border: 1px solid #BBF7D0;
        border-left: 5px solid #22C55E;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 12px;
    }
    .upload-info {
        background-color: #FEF3C7;
        border-left: 4px solid #F59E0B;
        padding: 10px 14px;
        border-radius: 4px;
        font-size: 0.85rem;
        margin-bottom: 10px;
    }
</style>
""", unsafe_allow_html=True)


# ---------------------------------------------------------
# 2. Data Loading & Preprocessing
# ---------------------------------------------------------
def preprocess_dataset(df):
    """Membersihkan dan melakukan standardisasi kolom dataset transaksi."""
    df_clean = df.copy()
    
    # 1. Penyeragaman nama kolom tanggal jika terbaca Unnamed: 1
    if 'Unnamed: 1' in df_clean.columns:
        df_clean = df_clean.rename(columns={'Unnamed: 1': 'Tanggal_Pesanan'})
    elif '' in df_clean.columns:
        df_clean = df_clean.rename(columns={'': 'Tanggal_Pesanan'})
        
    # 2. Parsing Tanggal & Ekstraksi Fitur Waktu
    if 'Tanggal_Pesanan' in df_clean.columns:
        df_clean['Tanggal_Pesanan'] = pd.to_datetime(df_clean['Tanggal_Pesanan'], errors='coerce')
        df_clean['Tahun'] = df_clean['Tanggal_Pesanan'].dt.year
        df_clean['Bulan'] = df_clean['Tanggal_Pesanan'].dt.month
        df_clean['Bulan_Tahun'] = df_clean['Tanggal_Pesanan'].dt.to_period('M').astype(str)
        df_clean['Nama_Bulan'] = df_clean['Tanggal_Pesanan'].dt.strftime('%b')
    
    # 3. Strip whitespace string
    str_cols = df_clean.select_dtypes(include='object').columns
    for c in str_cols:
        df_clean[c] = df_clean[c].astype(str).str.strip()
        
    # 4. Standardisasi inkonsistensi teks kategori pelanggan
    if 'Kategori_Pelanggan' in df_clean.columns:
        df_clean['Kategori_Pelanggan'] = df_clean['Kategori_Pelanggan'].replace({
            'Sekolah Kedinasan/ Taruna': 'Sekolah Kedinasan / Taruna',
            'nan': 'Komunitas / Umum'
        })
        
    # 5. Nilai default kolom penting jika belum ada
    if 'Sumber_Data' not in df_clean.columns:
        df_clean['Sumber_Data'] = 'Asli'
    if 'Keterangan_Order' not in df_clean.columns:
        df_clean['Keterangan_Order'] = 'Baru'
    if 'Momen_Kebutuhan' not in df_clean.columns:
        df_clean['Momen_Kebutuhan'] = 'Reguler'
        
    return df_clean

@st.cache_data
def load_default_data():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(current_dir, 'main_data.csv')
    
    if not os.path.exists(file_path):
        file_path = 'dashboard/main_data.csv'
        if not os.path.exists(file_path):
            file_path = '../dashboard/main_data.csv'
            
    df = pd.read_csv(file_path)
    return preprocess_dataset(df)


# ---------------------------------------------------------
# 3. Sidebar: Pembaruan Data & Filter Interaktif
# ---------------------------------------------------------
with st.sidebar:
    st.image("https://cdn-icons-png.flaticon.com/512/3845/3845868.png", width=70)
    st.title("Marching Pose")
    st.caption("Sistem Analisis Penjualan & Pola Pesanan")
    st.markdown("---")
    
    # Kriteria Rubrik: Menyediakan pembaruan data melalui unggahan file
    st.subheader("📂 Sumber & Pembaruan Data")
    uploaded_file = st.file_uploader(
        "Unggah File Pembaruan (.csv / .xlsx):",
        type=["csv", "xlsx"],
        help="Unggah berkas transaksi pesanan terbaru untuk menyegarkan seluruh metrik dan grafik secara dinamis."
    )
    
    if uploaded_file is not None:
        try:
            if uploaded_file.name.endswith('.csv'):
                uploaded_raw = pd.read_csv(uploaded_file)
            else:
                uploaded_raw = pd.read_excel(uploaded_file)
            df_source = preprocess_dataset(uploaded_raw)
            st.success(f"✅ Data diperbarui: {uploaded_file.name} ({len(df_source):,} baris)")
        except Exception as err:
            st.error(f"⚠️ Gagal memproses file: {err}. Memuat data default.")
            df_source = load_default_data()
    else:
        df_source = load_default_data()
        st.info("ℹ️ Menggunakan dataset operasional default.")
        
    # Toggle Lingkup Analisis (Data Riil vs Semua Data)
    has_asli = 'Sumber_Data' in df_source.columns and 'Asli' in df_source['Sumber_Data'].values
    if has_asli:
        data_scope = st.radio(
            "Lingkup Analisis Data:",
            options=[
                "Data Riil Operasional (149 Transaksi)",
                "Seluruh Data (Termasuk Simulasi)"
            ],
            index=0,
            help="Sesuai etika Capstone Playbook: Data riil operasional adalah fokus utama analisis UMKM Marching Pose."
        )
        if data_scope == "Data Riil Operasional (149 Transaksi)":
            df_active = df_source[df_source['Sumber_Data'] == 'Asli'].copy()
        else:
            df_active = df_source.copy()
    else:
        df_active = df_source.copy()
        
    st.markdown("---")
    st.subheader("🔍 Filter Analisis")
    
    # Filter Tahun
    available_years = sorted(df_active['Tahun'].dropna().astype(int).unique().tolist())
    selected_years = st.multiselect(
        "Pilih Tahun Analisis:",
        options=available_years,
        default=available_years
    )
    
    # Kategori Produk Filter
    available_categories = sorted(df_active['Kategori_Produk'].dropna().unique().tolist())
    selected_categories = st.multiselect(
        "Kategori Produk:",
        options=available_categories,
        default=available_categories
    )
    
    # Wilayah Filter
    available_regions = sorted(df_active['Wilayah'].dropna().unique().tolist())
    selected_regions = st.multiselect(
        "Wilayah Pengiriman:",
        options=available_regions,
        default=available_regions
    )
    
    # Kategori Pelanggan Filter
    available_cust_types = sorted(df_active['Kategori_Pelanggan'].dropna().unique().tolist())
    selected_cust_types = st.multiselect(
        "Segmen Pelanggan:",
        options=available_cust_types,
        default=available_cust_types
    )
    
    st.markdown("---")
    st.markdown("""
    **Tim Capstone A26-CS056**
    - Mitra: UMKM Marching Pose
    - Role: Data Science Specialist
    - Program: Asah 2026 led by Dicoding supported by GoTo
    """)

# Filter Data Logic
filtered_df = df_active[
    (df_active['Tahun'].isin(selected_years)) &
    (df_active['Kategori_Produk'].isin(selected_categories)) &
    (df_active['Wilayah'].isin(selected_regions)) &
    (df_active['Kategori_Pelanggan'].isin(selected_cust_types))
]

if filtered_df.empty:
    st.warning("⚠️ Tidak ada data yang sesuai dengan kombinasi filter yang dipilih. Silakan sesuaikan kembali kriteria filter di sidebar.")
    st.stop()


# ---------------------------------------------------------
# 4. Main Page Header & KPI Cards
# ---------------------------------------------------------
st.markdown('<div class="main-header">🥁 Dashboard Analisis Penjualan & Pola Pesanan</div>', unsafe_allow_html=True)
year_range_str = f"{min(selected_years)} - {max(selected_years)}" if len(selected_years) > 1 else f"{selected_years[0]}"
st.markdown(f'<div class="sub-header">UMKM Marching Pose &bull; Total Data Dianalisis: <b>{len(filtered_df):,} Transaksi</b> (Periode {year_range_str})</div>', unsafe_allow_html=True)

# Metrics Calculation
total_omzet = filtered_df['Total_Harga'].sum()
total_transaksi = filtered_df['ID_Pesanan'].count()
total_unit = filtered_df['Jumlah'].sum()
aov = total_omzet / total_transaksi if total_transaksi > 0 else 0

# Repeat order count from filtered data
unique_cust_count = filtered_df['Nama_Pelanggan'].nunique()
repeat_trx_count = (filtered_df['Keterangan_Order'] == 'Repeat Order').sum()
repeat_rate = (repeat_trx_count / total_transaksi * 100) if total_transaksi > 0 else 0

col1, col2, col3, col4, col5 = st.columns(5)

with col1:
    omzet_str = f"Rp {total_omzet/1e9:,.2f} M" if total_omzet >= 1e9 else f"Rp {total_omzet/1e6:,.1f} Jt"
    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-title">Total Omzet</div>
        <div class="metric-value">{omzet_str}</div>
        <div class="metric-sub">Rp {total_omzet:,.0f}</div>
    </div>
    """, unsafe_allow_html=True)

with col2:
    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-title">Total Pesanan</div>
        <div class="metric-value">{total_transaksi:,}</div>
        <div class="metric-sub">Transaksi Terdata</div>
    </div>
    """, unsafe_allow_html=True)

with col3:
    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-title">Unit Terjual</div>
        <div class="metric-value">{total_unit:,}</div>
        <div class="metric-sub">Pcs Perlengkapan</div>
    </div>
    """, unsafe_allow_html=True)

with col4:
    aov_str = f"Rp {aov/1e6:,.2f} Jt" if aov >= 1e6 else f"Rp {aov:,.0f}"
    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-title">Rata-rata Order (AOV)</div>
        <div class="metric-value">{aov_str}</div>
        <div class="metric-sub">per Transaksi</div>
    </div>
    """, unsafe_allow_html=True)

with col5:
    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-title">Repeat Order Rate</div>
        <div class="metric-value">{repeat_rate:.1f}%</div>
        <div class="metric-sub">{repeat_trx_count:,} Pesanan Berulang</div>
    </div>
    """, unsafe_allow_html=True)

st.markdown("<br>", unsafe_allow_html=True)


# ---------------------------------------------------------
# 5. Interactive Tabs
# ---------------------------------------------------------
tab1, tab2, tab3, tab4, tab5 = st.tabs([
    "📦 Portofolio & Performa Produk",
    "📈 Tren Waktu & Pola Musiman",
    "👥 Segmen Pelanggan & Wilayah",
    "🎯 RFM Analysis & Rekomendasi",
    "🤖 Fitur Prediksi AI (Machine Learning)"
])

# =========================================================
# TAB 1: PERFORMA PRODUK (Menjawab Pertanyaan Bisnis 1)
# =========================================================
with tab1:
    st.subheader("Analisis Portofolio Produk & Kontribusi Pendapatan")
    st.caption("Menjawab Pertanyaan Bisnis 1: Menentukan kategori produk dan item spesifik dengan kontribusi omzet terbesar dan volume fisik tertinggi.")
    
    col_t1_a, col_t1_b = st.columns(2)
    
    cat_summary = filtered_df.groupby('Kategori_Produk').agg(
        Total_Omzet=('Total_Harga', 'sum'),
        Total_Unit=('Jumlah', 'sum'),
        Frekuensi=('ID_Pesanan', 'count')
    ).reset_index().sort_values(by='Total_Omzet', ascending=True)
    
    use_juta = total_omzet < 1e9
    if use_juta:
        cat_summary['Omzet_Disp'] = cat_summary['Total_Omzet'] / 1e6
        rev_unit_title = "Total Omzet (Juta Rupiah)"
        rev_template = 'Rp %{x:,.1f} Jt'
    else:
        cat_summary['Omzet_Disp'] = cat_summary['Total_Omzet'] / 1e9
        rev_unit_title = "Total Omzet (Miliar Rupiah)"
        rev_template = 'Rp %{x:,.2f} M'
    
    with col_t1_a:
        fig_cat_rev = px.bar(
            cat_summary,
            x='Omzet_Disp',
            y='Kategori_Produk',
            orientation='h',
            title="<b>Kontribusi Omzet per Kategori Produk</b>",
            text='Omzet_Disp',
            color='Omzet_Disp',
            color_continuous_scale='Blues'
        )
        fig_cat_rev.update_traces(
            texttemplate=rev_template,
            textposition='outside'
        )
        fig_cat_rev.update_layout(
            xaxis_title=rev_unit_title,
            yaxis_title="",
            height=420,
            coloraxis_showscale=False
        )
        st.plotly_chart(fig_cat_rev, use_container_width=True)
        
    with col_t1_b:
        cat_summary_qty = cat_summary.sort_values(by='Total_Unit', ascending=True)
        fig_cat_qty = px.bar(
            cat_summary_qty,
            x='Total_Unit',
            y='Kategori_Produk',
            orientation='h',
            title="<b>Total Volume Unit Terjual per Kategori</b>",
            text='Total_Unit',
            color='Total_Unit',
            color_continuous_scale='Greens'
        )
        fig_cat_qty.update_traces(
            texttemplate='%{x:,} pcs',
            textposition='outside'
        )
        fig_cat_qty.update_layout(
            xaxis_title="Volume Penjualan (Pcs)",
            yaxis_title="",
            height=420,
            coloraxis_showscale=False
        )
        st.plotly_chart(fig_cat_qty, use_container_width=True)
        
    # Top 10 Item Table
    st.markdown("#### 🏆 Top 10 Item Produk Terlaris Berdasarkan Omzet")
    top_items = filtered_df.groupby(['Kategori_Produk', 'Item_Pesanan']).agg(
        Total_Omzet=('Total_Harga', 'sum'),
        Total_Unit=('Jumlah', 'sum'),
        Frekuensi_Pesanan=('ID_Pesanan', 'count'),
        Rata_Rata_Harga=('Harga_Satuan', 'mean')
    ).reset_index().sort_values(by='Total_Omzet', ascending=False).head(10)
    
    top_items['Total_Omzet_Format'] = top_items['Total_Omzet'].apply(lambda x: f"Rp {x:,.0f}")
    top_items['Rata_Harga_Format'] = top_items['Rata_Rata_Harga'].apply(lambda x: f"Rp {x:,.0f}")
    
    st.dataframe(
        top_items[['Kategori_Produk', 'Item_Pesanan', 'Total_Omzet_Format', 'Total_Unit', 'Frekuensi_Pesanan', 'Rata_Harga_Format']],
        column_config={
            "Kategori_Produk": "Kategori",
            "Item_Pesanan": "Nama Item Produk",
            "Total_Omzet_Format": "Total Omzet",
            "Total_Unit": "Unit Terjual (Pcs)",
            "Frekuensi_Pesanan": "Jumlah Order",
            "Rata_Harga_Format": "Harga Rata-rata"
        },
        use_container_width=True,
        hide_index=True
    )
    
    st.markdown("""
    <div class="insight-box">
        <b>💡 Insight Strategis Pertanyaan 1:</b>
        <ul>
            <li><b>Kategori Penggerak Utama Pendapatan:</b> <b>Kostum & Atribut Tim</b> mendominasi pendapatan Marching Pose (menyumbang <b>47,21% omzet</b> pada data riil operasional), disusul oleh <b>Alat Musik Drumband / Marching Band</b> dan <b>Paket Pengadaan Lengkap</b>.</li>
            <li><b>Volume Fisik Tertinggi:</b> Kostum drumband mencatatkan kuantitas pesanan tertinggi (<b>790 pcs</b>) karena pesanan dilakukan secara rombongan skala unit/pleton (TK, SD, SMP, SMA, dan Instansi Kedinasan).</li>
            <li><b>Aksesori & Consumables:</b> Sparepart, stik drum, dan aksesoris memiliki frekuensi repeat order tinggi yang sangat ideal ditempatkan sebagai rekomendasi otomatis (<i>cross-selling add-on</i>) pada platform digital.</li>
        </ul>
    </div>
    """, unsafe_allow_html=True)


# =========================================================
# TAB 2: TREN MUSIMAN (Menjawab Pertanyaan Bisnis 2)
# =========================================================
with tab2:
    st.subheader("Tren Penjualan Tahunan, Bulanan & Identifikasi Peak Season")
    st.caption("Menjawab Pertanyaan Bisnis 2: Memantau lintasan pertumbuhan bisnis tahunan dan mendeteksi siklus musiman bulanan guna penjadwalan kapasitas produksi konveksi.")
    
    col_t2_yr, col_t2_mo = st.columns(2)
    
    # 1. Yearly Trend
    with col_t2_yr:
        yearly_df = filtered_df.groupby('Tahun').agg(
            Total_Omzet=('Total_Harga', 'sum'),
            Total_Pesanan=('ID_Pesanan', 'count')
        ).reset_index().sort_values(by='Tahun')
        
        if total_omzet < 1e9:
            yearly_df['Omzet_Disp'] = yearly_df['Total_Omzet'] / 1e6
            y_title = "Omzet (Juta Rupiah)"
        else:
            yearly_df['Omzet_Disp'] = yearly_df['Total_Omzet'] / 1e9
            y_title = "Omzet (Miliar Rupiah)"
            
        fig_yr = px.line(
            yearly_df,
            x='Tahun',
            y='Omzet_Disp',
            markers=True,
            title="<b>Tren Pertumbuhan Omzet Tahunan</b>"
        )
        fig_yr.update_traces(line=dict(color='#1E40AF', width=3), marker=dict(size=8))
        fig_yr.update_layout(xaxis_title="Tahun", yaxis_title=y_title, height=380)
        st.plotly_chart(fig_yr, use_container_width=True)
        
    # 2. Monthly Seasonality
    with col_t2_mo:
        mo_df = filtered_df.groupby('Bulan').agg(
            Total_Omzet=('Total_Harga', 'sum'),
            Total_Pesanan=('ID_Pesanan', 'count')
        ).reset_index().sort_values(by='Bulan')
        
        mo_df['Nama_Bulan'] = pd.to_datetime(mo_df['Bulan'], format='%m').dt.strftime('%b')
        
        if total_omzet < 1e9:
            mo_df['Omzet_Disp'] = mo_df['Total_Omzet'] / 1e6
            mo_y_title = "Akumulasi Omzet (Juta Rp)"
            mo_tmpl = 'Rp %{y:,.1f} Jt'
        else:
            mo_df['Omzet_Disp'] = mo_df['Total_Omzet'] / 1e9
            mo_y_title = "Akumulasi Omzet (Miliar Rp)"
            mo_tmpl = 'Rp %{y:,.2f} M'
            
        # Highlight peak months: August (8), December (12), April (4)
        mo_df['Warna'] = mo_df['Bulan'].apply(lambda x: '#EF4444' if x in [8, 12, 4] else '#3B82F6')
        
        fig_mo = px.bar(
            mo_df,
            x='Nama_Bulan',
            y='Omzet_Disp',
            title="<b>Pola Musiman Akumulasi Bulanan (Highlight Peak Seasons)</b>",
            text='Omzet_Disp',
            color='Warna',
            color_discrete_map='identity'
        )
        fig_mo.update_traces(texttemplate=mo_tmpl, textposition='outside')
        fig_mo.update_layout(xaxis_title="Bulan Kalender", yaxis_title=mo_y_title, height=380, showlegend=False)
        st.plotly_chart(fig_mo, use_container_width=True)
        
    # Momen Kebutuhan Pie Chart
    col_t2_c, col_t2_d = st.columns(2)
    with col_t2_c:
        momen_df = filtered_df.groupby('Momen_Kebutuhan').agg(
            Total_Omzet=('Total_Harga', 'sum'),
            Total_Pesanan=('ID_Pesanan', 'count')
        ).reset_index().sort_values(by='Total_Omzet', ascending=False)
        
        fig_momen = px.pie(
            momen_df,
            names='Momen_Kebutuhan',
            values='Total_Omzet',
            title="<b>Proporsi Omzet Berdasarkan Momen Kebutuhan</b>",
            hole=0.45,
            color_discrete_sequence=px.colors.qualitative.Pastel
        )
        fig_momen.update_layout(height=350)
        st.plotly_chart(fig_momen, use_container_width=True)
        
    with col_t2_d:
        st.markdown("#### 📋 Evaluasi Siklus Musiman (*Seasonality*)")
        st.write("- **Puncak 1 (Agustus - Pawai HUT RI):** Lonjakan pesanan terbesar dipicu karnaval kemerdekaan sekolah dan instansi.")
        st.write("- **Puncak 2 (Desember - Tutup Anggaran):** Peningkatan belanja barang pengadaan dari dinas pemerintah dan instansi formal.")
        st.write("- **Puncak 3 (Maret - April):** Persiapan kejuaraan/lomba drumband daerah dan tahun ajaran baru.")
        st.write("- **Low Season (Januari & Juni):** Periode ideal untuk perawatan mesin konveksi, restock bahan baku, dan negosiasi vendor.")
        
    st.markdown("""
    <div class="insight-box">
        <b>💡 Insight Strategis Pertanyaan 2:</b>
        <ul>
            <li><b>Kapasitas Produksi Terencana:</b> Mengingat puncak pesanan terkonsentrasi pada bulan <b>Agustus</b> dan <b>Desember</b>, mitra Marching Pose wajib mengamankan stok kain drill, aksesoris shako, dan drum head 1-2 bulan sebelumnya (Juni dan Oktober).</li>
            <li><b>Lead Time Management:</b> Sistem web perlu menerapkan kuota pesanan pre-order otomatis saat mendekati kapasitas maksimal 50-60 pesanan per bulan di musim puncak.</li>
        </ul>
    </div>
    """, unsafe_allow_html=True)


# =========================================================
# TAB 3: SEGMEN PELANGGAN & WILAYAH (Menjawab Pertanyaan Bisnis 3)
# =========================================================
with tab3:
    st.subheader("Profil Segmen Pelanggan, Jangkauan Wilayah & Repeat Order")
    st.caption("Menjawab Pertanyaan Bisnis 3: Menganalisis daya beli segmen pelanggan, persebaran pengiriman antarpulau, dan tingkat retensi pesanan berulang.")
    
    col_t3_a, col_t3_b = st.columns(2)
    
    with col_t3_a:
        seg_summary = filtered_df.groupby('Kategori_Pelanggan').agg(
            Total_Omzet=('Total_Harga', 'sum'),
            Total_Pesanan=('ID_Pesanan', 'count'),
            AOV=('Total_Harga', 'mean')
        ).reset_index().sort_values(by='Total_Omzet', ascending=False)
        
        fig_seg = px.pie(
            seg_summary,
            names='Kategori_Pelanggan',
            values='Total_Omzet',
            title="<b>Pangsa Omzet per Segmen Pelanggan</b>",
            hole=0.4,
            color_discrete_sequence=px.colors.qualitative.Set2
        )
        fig_seg.update_layout(height=380)
        st.plotly_chart(fig_seg, use_container_width=True)
        
    with col_t3_b:
        wil_summary = filtered_df.groupby('Wilayah').agg(
            Total_Omzet=('Total_Harga', 'sum'),
            Total_Pesanan=('ID_Pesanan', 'count')
        ).reset_index().sort_values(by='Total_Omzet', ascending=True)
        
        if total_omzet < 1e9:
            wil_summary['Omzet_Disp'] = wil_summary['Total_Omzet'] / 1e6
            w_title = "Omzet (Juta Rupiah)"
            w_tmpl = 'Rp %{x:,.1f} Jt'
        else:
            wil_summary['Omzet_Disp'] = wil_summary['Total_Omzet'] / 1e9
            w_title = "Omzet (Miliar Rupiah)"
            w_tmpl = 'Rp %{x:,.2f} M'
            
        fig_wil = px.bar(
            wil_summary,
            x='Omzet_Disp',
            y='Wilayah',
            orientation='h',
            title="<b>Sebaran Omzet Berdasarkan Wilayah Pengiriman</b>",
            text='Omzet_Disp',
            color='Omzet_Disp',
            color_continuous_scale='Purples'
        )
        fig_wil.update_traces(texttemplate=w_tmpl, textposition='outside')
        fig_wil.update_layout(xaxis_title=w_title, yaxis_title="", height=380, coloraxis_showscale=False)
        st.plotly_chart(fig_wil, use_container_width=True)
        
    st.markdown("""
    <div class="insight-box">
        <b>💡 Insight Strategis Pertanyaan 3:</b>
        <ul>
            <li><b>Daya Beli Segmen Institusi:</b> <b>Instansi Pemerintah / Dinas</b> dan <b>Sekolah Kedinasan / Taruna</b> memiliki nilai rata-rata belanja (<i>Average Order Value</i>) tertinggi (<b>> Rp 5 Juta per pesanan</b>), menjadikannya segmen prioritas B2B.</li>
            <li><b>Pasar Dominan di Luar DIY (78,5% Omzet):</b> Mayoritas pemesan berasal dari <b>Sumatera (28,5%)</b>, <b>Kalimantan (20,2%)</b>, <b>Sulawesi (15,4%)</b>, dan <b>Jawa Non-DIY (14,4%)</b>. Hanya <b>21,5%</b> berasal dari D.I. Yogyakarta. Hal ini menegaskan pentingnya fitur estimasi ongkos kirim kargo antarpulau transparan pada aplikasi web.</li>
        </ul>
    </div>
    """, unsafe_allow_html=True)


# =========================================================
# TAB 4: RFM ANALYSIS & REKOMENDASI ACTION ITEM
# =========================================================
with tab4:
    st.subheader("Segmentasi Pelanggan RFM (Recency, Frequency, Monetary) & Action Items")
    st.caption("Mengkategorikan pelanggan ke dalam klaster strategis guna personalisasi layanan CRM dan otomatisasi penawaran repeat order.")
    
    # Perhitungan RFM
    snapshot_date = filtered_df['Tanggal_Pesanan'].max()
    
    rfm = filtered_df.groupby('Nama_Pelanggan').agg(
        Recency=('Tanggal_Pesanan', lambda x: (snapshot_date - x.max()).days),
        Frequency=('ID_Pesanan', 'count'),
        Monetary=('Total_Harga', 'sum'),
        Kategori=('Kategori_Pelanggan', 'first'),
        Wilayah=('Wilayah', 'first')
    ).reset_index()
    
    is_small_data = len(filtered_df) <= 500
    whale_limit = 15_000_000 if is_small_data else 100_000_000
    freq_limit = 3 if is_small_data else 15
    rec_limit = 120 if is_small_data else 180
    
    def get_rfm_segment(row):
        if row['Monetary'] >= whale_limit:
            return f'⭐ Champion Whale Client (>= Rp {whale_limit/1e6:,.0f} Jt)'
        elif row['Frequency'] >= freq_limit:
            return f'🔁 Loyal Repeat Customer (>= {freq_limit} Orders)'
        elif row['Recency'] <= rec_limit:
            return '🟢 Active Recent Customer'
        else:
            return '⚪ Occasional Customer'
            
    rfm['Segment'] = rfm.apply(get_rfm_segment, axis=1)
    
    col_t4_a, col_t4_b = st.columns([1, 1])
    
    with col_t4_a:
        st.markdown("#### Segmentasi Pelanggan Berdasarkan RFM")
        seg_count = rfm['Segment'].value_counts().reset_index()
        seg_count.columns = ['Segmen', 'Jumlah_Pelanggan']
        
        fig_rfm_seg = px.pie(
            seg_count,
            names='Segmen',
            values='Jumlah_Pelanggan',
            title="<b>Proporsi Kategori Pelanggan RFM</b>",
            hole=0.4,
            color_discrete_sequence=px.colors.qualitative.Bold
        )
        fig_rfm_seg.update_layout(height=350)
        st.plotly_chart(fig_rfm_seg, use_container_width=True)
        
    with col_t4_b:
        st.markdown("#### 🏆 Top 5 Klien Berdasarkan Total Akumulasi Pembelian")
        top_monetary = rfm.sort_values(by='Monetary', ascending=False).head(5)
        top_monetary_display = top_monetary.copy()
        top_monetary_display['Monetary_Format'] = top_monetary_display['Monetary'].apply(lambda x: f"Rp {x:,.0f}")
        top_monetary_display['Recency_Format'] = top_monetary_display['Recency'].apply(lambda x: f"{x} hari lalu")
        
        st.dataframe(
            top_monetary_display[['Nama_Pelanggan', 'Kategori', 'Wilayah', 'Monetary_Format', 'Frequency', 'Recency_Format']],
            column_config={
                "Nama_Pelanggan": "Nama Klien / Instansi",
                "Kategori": "Kategori",
                "Wilayah": "Wilayah",
                "Monetary_Format": "Total Belanja",
                "Frequency": "Frekuensi",
                "Recency_Format": "Transaksi Terakhir"
            },
            use_container_width=True,
            hide_index=True
        )
        
    st.markdown("---")
    st.markdown("### 🚀 Rekomendasi Action Item untuk UMKM Marching Pose")
    
    col_rec1, col_rec2 = st.columns(2)
    
    with col_rec1:
        st.markdown("""
        <div class="recommendation-card">
            <h4>1. Penataan Etalase Katalog Digital MVP</h4>
            <p>Tempatkan <b>Kostum & Seragam Drumband</b> serta <b>Paket Alat Lengkap</b> di bagian paling atas (<i>Hero Section</i> dan <i>Featured Products</i>) pada website MVP. Sediakan fitur unduh katalog PDF terpusat agar calon pembeli instansi dan sekolah tidak perlu bolak-balik bertanya via WhatsApp.</p>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown("""
        <div class="recommendation-card">
            <h4>2. Penjadwalan Kapasitas Konveksi Pra-Musim</h4>
            <p>Mengingat lonjakan pesanan terjadi pada <b>Agustus (HUT RI)</b> dan <b>Desember (Akhir Tahun)</b>, owner Marching Pose harus mulai mengamankan stok kain drill, aksesoris shako, dan drum head 1–2 bulan sebelumnya (yaitu pada <b>Juni</b> dan <b>Oktober</b>) untuk mencegah <i>bottleneck</i> antrean produksi.</p>
        </div>
        """, unsafe_allow_html=True)
        
    with col_rec2:
        st.markdown("""
        <div class="recommendation-card">
            <h4>3. Automasi WhatsApp untuk CRM Repeat Order</h4>
            <p>Dengan tingkat repeat order >90%, sistem web MVP harus memanfaatkan database relasional untuk memicu generator format pesan WhatsApp otomatis. Sistem dapat menyiapkan pesan penawaran servis berkala atau peremajaan seragam bagi sekolah dan dinas secara berkala.</p>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown("""
        <div class="recommendation-card">
            <h4>4. Estimasi Logistik & Pengiriman Antar-Pulau</h4>
            <p>Karena <b>78,5% pendapatan</b> datang dari luar D.I. Yogyakarta (Sumatera, Kalimantan, Sulawesi, Jawa Non-DIY), formulir pemesanan web perlu menyertakan perkiraan bobot paket dan opsi ekspedisi kargo (misal: JNE Trucking, Indah Logistik) agar pelanggan luar daerah mendapatkan transparansi total biaya.</p>
        </div>
        """, unsafe_allow_html=True)


# =========================================================
# TAB 5: FITUR PREDIKSI AI (Machine Learning Integration)
# =========================================================
with tab5:
    st.subheader("🤖 Fitur Prediksi Machine Learning untuk Operasional & Produksi")
    st.caption("Mengintegrasikan model klasifikasi prioritas dan peramalan kebutuhan produksi untuk mendukung fitur aplikasi web MVP.")
    
    col_m1, col_m2 = st.columns(2)
    
    with col_m1:
        st.markdown("#### 🎯 1. Klasifikasi Prioritas Pesanan (*Priority Detector*)")
        st.write("Memprediksi apakah pesanan baru masuk membutuhkan antrean prioritas penjahitan cepat dan alokasi kain partai besar (*Wholesale Order*).")
        
        with st.form("form_priority_predict"):
            in_cat = st.selectbox("Kategori Produk:", options=sorted(df_active['Kategori_Produk'].unique().tolist()))
            in_cust = st.selectbox("Kategori Pelanggan:", options=sorted(df_active['Kategori_Pelanggan'].unique().tolist()))
            in_wil = st.selectbox("Wilayah Tujuan:", options=sorted(df_active['Wilayah'].unique().tolist()))
            in_momen = st.selectbox("Momen Kebutuhan:", options=sorted(df_active['Momen_Kebutuhan'].unique().tolist()))
            btn_predict = st.form_submit_button("Jalankan Prediksi Prioritas 🚀")
            
        if btn_predict:
            from sklearn.preprocessing import OneHotEncoder
            from sklearn.compose import ColumnTransformer
            from sklearn.pipeline import Pipeline
            from sklearn.linear_model import LogisticRegression
            
            df_m = df_source.copy()
            df_m['Is_High'] = ((df_m['Total_Harga'] >= 3000000) | (df_m['Jumlah'] >= 15)).astype(int)
            feats = ['Kategori_Produk', 'Kategori_Pelanggan', 'Wilayah', 'Momen_Kebutuhan']
            
            preprocessor = ColumnTransformer(
                transformers=[('cat', OneHotEncoder(handle_unknown='ignore'), feats)]
            )
            pipe = Pipeline([
                ('prep', preprocessor),
                ('clf', LogisticRegression(max_iter=1000, random_state=42))
            ])
            pipe.fit(df_m[feats], df_m['Is_High'])
            
            sample_in = pd.DataFrame([{
                'Kategori_Produk': in_cat,
                'Kategori_Pelanggan': in_cust,
                'Wilayah': in_wil,
                'Momen_Kebutuhan': in_momen
            }])
            pred_res = pipe.predict(sample_in)[0]
            pred_prob = pipe.predict_proba(sample_in)[0][1]
            
            if pred_res == 1:
                st.success(f"⭐ **STATUS: PESANAN PRIORITAS TINGGI**\n\n- **Tingkat Keyakinan (Confidence):** {pred_prob*100:.1f}%\n- **Rekomendasi Aksi:** Alokasikan stok kain drill dan jadwalkan penjahitan prioritas di awal antrean workshop konveksi.")
            else:
                st.info(f"⚪ **STATUS: PESANAN STANDAR**\n\n- **Tingkat Keyakinan (Confidence):** {(1-pred_prob)*100:.1f}%\n- **Rekomendasi Aksi:** Masukkan ke antrean pengerjaan reguler sistem.")
                
    with col_m2:
        st.markdown("#### 📈 2. Peramalan Kebutuhan Permintaan (*Demand Forecast*)")
        st.write("Estimasi kebutuhan kuantitas unit produk yang harus dipersiapkan konveksi pada bulan kalender mendatang.")
        
        with st.form("form_demand_forecast"):
            in_bulan = st.selectbox(
                "Pilih Bulan Proyeksi:",
                options=list(range(1, 13)),
                format_func=lambda x: pd.to_datetime(str(x), format='%m').strftime('%B'),
                index=7  # Default Agustus
            )
            in_peak = 1 if in_bulan in [4, 8, 12] else 0
            st.write(f"Status Musim: {'🔥 **Peak Season (Musim Ramai)**' if in_peak else '🌿 Reguler / Low Season'}")
            btn_forecast = st.form_submit_button("Hitung Estimasi Permintaan 📊")
            
        if btn_forecast:
            from sklearn.linear_model import Ridge
            mo_agg = df_source.groupby(['Tahun', 'Bulan']).agg(
                Total_Unit=('Jumlah', 'sum')
            ).reset_index().sort_values(by=['Tahun', 'Bulan']).reset_index(drop=True)
            
            mo_agg['Is_Peak'] = mo_agg['Bulan'].isin([4, 8, 12]).astype(int)
            mo_agg['Sin_M'] = np.sin(2 * np.pi * mo_agg['Bulan'] / 12)
            mo_agg['Cos_M'] = np.cos(2 * np.pi * mo_agg['Bulan'] / 12)
            mo_agg['Trend'] = np.arange(len(mo_agg))
            mo_agg['Lag1'] = mo_agg['Total_Unit'].shift(1)
            mo_agg_clean = mo_agg.dropna().reset_index(drop=True)
            
            reg_feats = ['Bulan', 'Is_Peak', 'Sin_M', 'Cos_M', 'Trend', 'Lag1']
            ridge = Ridge(alpha=1.0)
            ridge.fit(mo_agg_clean[reg_feats], mo_agg_clean['Total_Unit'])
            
            last_trend = mo_agg_clean['Trend'].iloc[-1] + 1
            last_unit = mo_agg_clean['Total_Unit'].iloc[-1]
            pred_unit = ridge.predict(pd.DataFrame([{
                'Bulan': in_bulan,
                'Is_Peak': in_peak,
                'Sin_M': np.sin(2 * np.pi * in_bulan / 12),
                'Cos_M': np.cos(2 * np.pi * in_bulan / 12),
                'Trend': last_trend,
                'Lag1': last_unit
            }]))[0]
            pred_unit = max(int(pred_unit), 50)
            
            nama_bln = pd.to_datetime(str(in_bulan), format='%m').strftime('%B')
            st.metric(
                label=f"Proyeksi Kebutuhan Unit ({nama_bln})",
                value=f"{pred_unit:,} Pcs",
                delta="Kapasitas Tinggi" if in_peak else "Kapasitas Normal"
            )
            st.markdown(f"""
            <div class="insight-box">
                <b>💡 Rekomendasi Kapasitas:</b><br>
                Berdasarkan proyeksi <b>{pred_unit:,} pcs</b> perlengkapan, konveksi disarankan mengamankan minimal <b>{int(pred_unit*1.5):,} meter kain drill</b> dan menugaskan minimal <b>{max(4, int(pred_unit/40))} tenaga penjahit aktif</b>.
            </div>
            """, unsafe_allow_html=True)

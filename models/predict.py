"""
Modul Inferensi Machine Learning — UMKM Marching Pose (Tim Capstone A26-CS056)

Siap diintegrasikan ke backend aplikasi web (FastAPI / Flask / REST API) oleh tim AI Full-Stack Developer.
Artefak model dihasilkan dari eksekusi `notebook.ipynb` dan disimpan di folder `models/`.

Contoh penggunaan di FastAPI:
    from models.predict import predict_order_priority, predict_monthly_demand

    @app.post("/api/v1/predict-priority")
    def api_priority(payload: dict):
        return predict_order_priority(**payload)

    @app.get("/api/v1/predict-demand/{bulan}")
    def api_demand(bulan: int):
        return predict_monthly_demand(bulan)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

MODELS_DIR = Path(__file__).resolve().parent
PRIORITY_MODEL_PATH = MODELS_DIR / "priority_classifier.joblib"
DEMAND_MODEL_PATH = MODELS_DIR / "demand_forecaster_ridge.joblib"
FORECAST_REF_PATH = MODELS_DIR / "forecast_reference.json"

_PRIORITY_MODEL = None
_DEMAND_MODEL = None
_FORECAST_REF = None


def _load_priority_model():
    global _PRIORITY_MODEL
    if _PRIORITY_MODEL is None:
        if not PRIORITY_MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model tidak ditemukan di {PRIORITY_MODEL_PATH}. Jalankan notebook.ipynb terlebih dahulu."
            )
        _PRIORITY_MODEL = joblib.load(PRIORITY_MODEL_PATH)
    return _PRIORITY_MODEL


def _load_demand_assets():
    global _DEMAND_MODEL, _FORECAST_REF
    if _DEMAND_MODEL is None:
        if not DEMAND_MODEL_PATH.exists() or not FORECAST_REF_PATH.exists():
            raise FileNotFoundError(
                f"Artefak forecasting tidak ditemukan di {MODELS_DIR}. Jalankan notebook.ipynb terlebih dahulu."
            )
        _DEMAND_MODEL = joblib.load(DEMAND_MODEL_PATH)
        with open(FORECAST_REF_PATH, encoding="utf-8") as f:
            _FORECAST_REF = json.load(f)
    return _DEMAND_MODEL, _FORECAST_REF


def predict_order_priority(
    kategori_produk: str,
    kategori_pelanggan: str,
    wilayah: str,
    momen_kebutuhan: str,
) -> dict[str, Any]:
    """
    Memprediksi apakah pesanan baru masuk tergolong Prioritas Tinggi (Wholesale / Partai Besar)
    dengan kriteria Total_Harga >= Rp 3.000.000 ATAU Jumlah >= 15 pcs.
    """
    model = _load_priority_model()
    input_df = pd.DataFrame([{
        "Kategori_Produk": str(kategori_produk).strip(),
        "Kategori_Pelanggan": str(kategori_pelanggan).strip(),
        "Wilayah": str(wilayah).strip(),
        "Momen_Kebutuhan": str(momen_kebutuhan).strip(),
    }])
    pred = int(model.predict(input_df)[0])
    prob_high = float(model.predict_proba(input_df)[0][1])

    return {
        "status_prioritas": pred,
        "label": "PRIORITAS_TINGGI" if pred == 1 else "STANDAR",
        "confidence_high_priority": round(prob_high, 4),
        "rekomendasi": (
            "Alokasikan stok kain drill & komponen instrumen serta jadwalkan pengerjaan prioritas di awal antrean."
            if pred == 1
            else "Masukkan pesanan ke antrean pengerjaan reguler standar."
        ),
    }


def predict_monthly_demand(bulan: int) -> dict[str, Any]:
    """
    Memproyeksikan kebutuhan kuantitas unit bulanan (pcs) berdasarkan model Ridge Regression (After FE)
    yang dilatih pada deret waktu simulasi berkalibrasi ekonomi makro RI 2015–2026.
    """
    bulan = int(bulan)
    if not 1 <= bulan <= 12:
        raise ValueError("Parameter 'bulan' harus bernilai antara 1 hingga 12.")

    model, ref = _load_demand_assets()
    is_peak = 1 if bulan in (6, 7, 8) else 0
    lag_12 = float(ref["lag_12_by_month"].get(str(bulan), ref["last_1_unit"]))

    features = pd.DataFrame([{
        "Bulan": bulan,
        "Is_Peak_Season": is_peak,
        "Is_Covid": 0,
        "Bulan_Sin": float(np.sin(2 * np.pi * bulan / 12)),
        "Bulan_Cos": float(np.cos(2 * np.pi * bulan / 12)),
        "Trend_Index": int(ref["last_trend_index"]) + 1,
        "Lag_1_Unit": float(ref["last_1_unit"]),
        "Lag_2_Unit": float(ref["last_2_unit"]),
        "Lag_12_Unit": lag_12,
        "Rolling_3M_Unit": float(ref["rolling_3m_unit"]),
    }])
    pred_unit = max(int(round(float(model.predict(features)[0]))), 50)

    return {
        "bulan": bulan,
        "is_peak_season": bool(is_peak),
        "proyeksi_unit_pcs": pred_unit,
        "estimasi_kain_drill_meter": int(round(pred_unit * 1.5)),
        "rekomendasi_penjahit_min": max(4, int(pred_unit / 40)),
        "catatan": "Proyeksi berbasis model Ridge Regression (After FE) pada deret waktu simulasi 2015–2026.",
    }


if __name__ == "__main__":
    print("=== Uji Inferensi Model 1: Priority Classifier ===")
    print(json.dumps(
        predict_order_priority("Kostum & Atribut Tim", "Sekolah Kedinasan / Taruna", "Jawa Non-DIY", "Parade taruna"),
        indent=2,
        ensure_ascii=False,
    ))
    print("\n=== Uji Inferensi Model 2: Monthly Demand Forecaster (Agustus) ===")
    print(json.dumps(predict_monthly_demand(8), indent=2, ensure_ascii=False))

# Metodologi Riset & Feature Engineering — DeliveryETA

## 1. Perumusan Masalah

Tugas dirumuskan sebagai regresi terawasi pra-keberangkatan:
$$\hat{y}_i = f(\text{pu}_i, \text{du}_i, \text{route}_i, \mathbf{t}_{\text{cyc}}(p_i))$$
di mana $p_i$ adalah stempel waktu keberangkatan lokal NYC (*naive*), $\text{pu}_i, \text{du}_i \in \{1,\dots,263\}$, dan $y_i \in [1, 180]$ menit adalah durasi aktual perjalanan.

## 2. Pemindaian Streaming & Bounded Deterministic Sampling

Untuk menjaga konsumsi RAM tetap rendah pada CPU 4-core:
- Hanya 4 kolom dibaca dari setiap berkas Parquet dengan ukuran batch `BATCH = 131.072`: `tpep_pickup_datetime`, `tpep_dropoff_datetime`, `PULocationID`, `DOLocationID`.
- Setiap baris valid diberi kunci prioritas hash deterministik 64-bit:
  `key = hash_pandas_object([pickup, dropoff, pu, du]) ^ SEED` (`SEED = 42`).
- Setelah tiap batch, duplikat signature 4-kolom dibuang dan tabel dipertahankan pada `nsmallest(150_000, 'key')`. Pendekatan ini memastikan sampel identik di setiap pengulangan tanpa menggabungkan 33,5 juta baris mentah ke memori sekaligus.

## 3. Split Kronologis & Outcome-Maturity Embargo

- Bulan dibagi secara berurutan tanpa pengacakan: 6 bulan awal (`2026-01..06`) untuk train, 1 bulan berikutnya (`2026-07`) untuk validation, dan 2 bulan terakhir (`2026-08..09`) untuk blind temporal test.
- **Outcome-Maturity Embargo:** Perjalanan pada `train` yang `dropoff >= 2026-07-01 00:00:00` serta perjalanan pada `val` yang `dropoff >= 2026-08-01 00:00:00` dibuang (`133` baris total). Hal ini menjamin tidak ada label masa depan yang bocor melewati batas waktu evaluasi.

## 4. Kontrak Fitur Portabel (`models/features.py`)

Satu fungsi tunggal `make_features(frame)` digunakan secara identik pada training, validasi, test, dan FastAPI backend:

| Fitur | Tipe | Formula / Aturan |
| :--- | :--- | :--- |
| `pu`, `du` | Kategorikal (string) | Konversi integer zona `1..263` menjadi string kategorikal (bukan angka jarak). |
| `route` | Kategorikal (string) | Gabungan `f"{pu}_{du}"` untuk menangkap karakteristik spesifik koridor. |
| `hour_sin`, `hour_cos` | Numerik | $\sin/\cos(2\pi \cdot (\text{hour} + \text{minute}/60) / 24)$. |
| `dow_sin`, `dow_cos` | Numerik | $\sin/\cos(2\pi \cdot \text{dayofweek} / 7)$. |
| `weekend` | Biner (`0`/`1`) | `1` jika Sabtu/Minggu (`dayofweek >= 5`). |
| `month_sin`, `month_cos` | Numerik | $\sin/\cos(2\pi \cdot (\text{month} - 1) / 12)$. |

**Validasi Input Keras:** Fungsi langsung melempar `ValueError` jika terdapat `NaT`, zona di luar `1..263`, non-integer, atau stempel waktu bertimezone (`t.dt.tz is not None`).

## 5. Penanganan Kategorikal & Fungsi Objektif

- Level kategori (`cat_levels`) di-fit **hanya pada `train`**. Pada validasi, test, maupun inferensi API, kategori tak terlihat dipetakan ke `NaN` (`pd.Categorical`) yang ditangani secara native oleh LightGBM.
- Model GBDT dilatih dengan fungsi kerugian **L1 / MAE** (`objective='regression_l1'` pada LightGBM; `loss_function='MAE'` pada CatBoost) karena distribusi durasi perjalanan miring kanan (*right-skewed*) sehingga L1 lebih tahan terhadap outlier kemacetan ekstrem dibanding MSE.

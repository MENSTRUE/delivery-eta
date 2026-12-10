# Assets — DeliveryETA

Folder ini menyimpan seluruh bukti visual nyata hasil eksperimen dan tempat standar bagi tangkapan layar serta diagram aplikasi.

## 1. Inventaris Aset Aktual

### `assets/plots/` (6 Grafik Terverifikasi dari Eksekusi Kaggle)

| Berkas | Sumber Split | Deskripsi & Cara Membaca |
| :--- | :--- | :--- |
| `train_duration.png` | Train (`n = 899.954`) | Histogram distribusi durasi target `minutes` (1–180 menit, miring kanan). |
| `monthly_sample.png` | 9 Bulan Primary 2026 | Diagram batang pembanding jumlah baris lolos audit vs batas sampel deterministik `150.000`/bulan. |
| `validation_comparison.png` | Validation (`2026-07`) | Perbandingan horizontal Validation MAE dari 6 model kandidat (`lightgbm` terendah di `3.8573` m). |
| `test_actual_vs_predicted.png` | Test (`10.000` sampel acak) | Scatter plot durasi aktual vs prediksi dengan garis identitas `y = x`. |
| `test_residuals.png` | Test (`n = 300.000`) | Distribusi residual (`prediction - actual`), memperlihatkan pemusatan dekat nol dan ekor kiri negatif. |
| `test_hourly_mae.png` | Test (`n = 300.000`) | Kurva MAE per jam keberangkatan (`0..23`), menyoroti kenaikan error pada jam sibuk. |

### `assets/examples/` (Contoh Prediksi Nyata)
- `real_predictions.csv`: 30 baris acak hasil prediksi nyata pada split held-out test (`pu, du, hour, minutes, prediction_minutes`), tanpa stempel waktu persis demi kebersihan data.

### `assets/screenshots/` (Status: Belum Tersedia)
- Saat ini hanya berisi `.gitkeep`.
- **Belum ada tangkapan layar aplikasi live** yang disimpan setelah backend FastAPI terhubung penuh (`MODEL: LIGHTGBM`). Jangan menempatkan screenshot placeholder atau mock UI di sini.

### `assets/diagrams/` (Status: Menggunakan Mermaid di Markdown)
- Saat ini hanya berisi `.gitkeep`. Diagram arsitektur dan alur inferensi dirender langsung menggunakan Mermaid di `README.md` dan `docs/{id,en}/architecture.md`.

## 2. Konvensi & Aturan Bukti Visual
- Semua referensi gambar di Markdown wajib menggunakan *relative path* (misal `assets/plots/test_hourly_mae.png`).
- Dilarang membuat grafik sintetis atau memodifikasi plot hasil eksperimen secara manual.

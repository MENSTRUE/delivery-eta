# Keterbatasan & Batas Klaim — DeliveryETA

## 1. Keterbatasan Penelitian & Domain

1. **Proksi Taksi Perkotaan vs Pengiriman Paket Nyata:** Data NYC TLC merekam perjalanan penumpang titik-ke-titik (*curb-to-curb*), bukan rute multi-henti kurir yang melibatkan parkir kendaraan, waktu jalan kaki ke lobi/lift, verifikasi tanda tangan penerima, atau batas muatan paket.
2. **Tujuan Aktual sebagai Proksi Tujuan Rencana:** `DOLocationID` yang tercatat adalah lokasi turun aktual; perubahan tujuan di tengah perjalanan tidak terobservasi pada dataset.
3. **Absennya Sinyal Real-Time:** Model tidak menerima kondisi kemacetan GPS langsung, cuaca ekstrem, konstruksi jalan, atau insiden lalu lintas saat keberangkatan—penyebab utama *under-prediction* pada ekor durasi >90 menit.
4. **Domain Terbatas:** Hanya berlaku untuk durasi `1–180` menit dan 263 zona NYC TLC. Tidak ada validasi lintas kota (*external geographic generalization*).
5. **Deduplikasi Signature 4-Kolom:** Karena tidak ada ID perjalanan unik pada skema TLC, deduplikasi `(pickup, dropoff, pu, du)` dapat menggabungkan dua perjalanan berbeda yang kebetulan identik hingga ke detik dan pasangan zona.
6. **Temporal Shift:** Pergeseran musiman antara Juli (validasi: `3.8573 m`) dan Agustus–September (test: `4.0518 m`) menaikkan MAE sebesar `+5.04%` dengan bias `-0.96 m`.

## 2. Keterbatasan Teknis & Aplikasi Saat Ini

- **Ketidakpastian Per-Perjalanan:** Backend saat ini menggunakan MAE rata-rata per jam dari `reports/error_by_hour.csv` sebagai *empirical hour band*, bukan interval prediksi kuantil spesifik-koridor (`P10`/`P90`).
- **Nama Zona Skematik:** Hanya 39 hub utama yang memiliki nama & koordinat peta di `zones.py`; 224 zona lain memakai label generik `NYC TLC Zone {id}` meski tetap valid 100% di model LightGBM.
- **Status Uji Frontend:** Pengujian otomatis UI (Vitest/Playwright) dan tangkapan layar live di `assets/screenshots/` belum selesai diverifikasi.
- **Peringatan Pandas 4:** `models/features.py` baris 11 menggunakan `t.dt.dayofweek` yang memunculkan `Pandas4Warning` di Pandas 3.1.2 (perlu migrasi ke `t.dt.day_of_week` pada iterasi berikutnya tanpa mengubah nilai fitur).

## 3. Ringkasan Batas Klaim (*Claim Boundaries*)

| Kategori | Yang Diklaim (Terverifikasi) | Yang TIDAK Diklaim |
| :--- | :--- | :--- |
| **Data** | Audit 43,19M baris, sampling deterministik 1,35M, embargo 133 baris | Verifikasi hukum snapshot Kaggle 2026 untuk redistribusi komersial |
| **Model** | LightGBM mengungguli 5 pembanding (`Val MAE 3.86m`, `Test MAE 4.05m`, `EXPORT PASS`) | Akurasi pengiriman paket nyata, kalibrasi probabilistik, atau ekspor ONNX |
| **Aplikasi** | Backend FastAPI modular lulus `7/7 pytest` dengan model asli; frontend React terimplementasi | Kesiapan produksi SLA, keamanan autentikasi publik, atau bukti screenshot live |

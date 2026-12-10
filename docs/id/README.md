# Catatan penelitian

Champion: lightgbm. MAE validasi: 3.8573 menit. MAE test temporal: 4.0518 menit. RMSE test: 6.3188 menit. Baris test: 300,000.

Sumber: https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page

Hanya taksi kuning 2026; metadata 2024 dan taksi hijau diaudit tanpa digabung. Sampling bulanan deterministik terbatas, deduplikasi signature empat kolom, split kronologis dan embargo kematangan label. Target perjalanan 1–180 menit dengan zona diketahui. Tujuan aktual merupakan proksi tujuan yang direncanakan; tanpa lalu lintas atau jarak rute. Hasil tidak membuktikan performa pengiriman paket atau generalisasi eksternal. File input mentah tidak didistribusikan. Identitas snapshot dan hak penggunaan sumber perlu verifikasi independen.

# Scripts — DeliveryETA

Folder ini berisi skrip utilitas operasional untuk pengembangan lokal di Windows PowerShell.

## 1. Inventaris Skrip

| Berkas | Fungsi | Input / Dependensi |
| :--- | :--- | :--- |
| `run_dev.ps1` | Menjalankan FastAPI backend (`:8000`) dan Vite React frontend (`:5173`) secara paralel di dua jendela PowerShell terpisah | `backend\.venv\Scripts\python.exe` (dengan `requirements.txt` terpasang) dan `frontend\node_modules` (`npm install`) |

## 2. Cara Penggunaan (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 53>
.\scripts\run_dev.ps1
```

## 3. Catatan Keamanan & Pemeliharaan

- Pastikan `run_dev.ps1` memanggil `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000` secara langsung (bukan `.\.venv\Scripts\Activate.ps1`) agar tidak terblokir kebijakan *PowerShell Execution Policy* di Windows.
- Skrip ini hanya untuk pengembangan lokal (`--reload`, tanpa TLS/autentikasi) dan tidak boleh dipakai sebagai manajer proses produksi.

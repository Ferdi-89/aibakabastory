# Panduan Menjalankan Notebook Google Colab

Tersedia dua notebook aktif:
1. `01_finetune_bakaba_unsloth.ipynb` — melatih adapter QLoRA *Bakaba* (Stage 2).
2. `02_serve_kaba_backend.ipynb` — menjalankan API FastAPI dan pipeline render video.

## Persiapan Data di Google Drive

Struktur direktori yang digunakan:
- `MyDrive/KabaAI/data/minang_kb.json`
- `MyDrive/KabaAI/data/dataset_bakaba.jsonl`

Secara default notebook tidak menimpa file yang sudah ada di Google Drive. Jika Anda baru memperbarui dataset atau KB, set `FORCE_REDOWNLOAD = True` (Notebook 01) atau `FORCE_REDOWNLOAD_KB = True` (Notebook 02), atau upload ulang file ke folder tersebut.

## 1. Fine-Tuning QLoRA (`01_finetune_bakaba_unsloth.ipynb`)

1. Pilih `Runtime -> Change runtime type -> A100 GPU` (fallback: L4/T4 otomatis memakai varian 3B).
2. Jalankan seluruh sel (`Runtime -> Run all`, sekitar 5–7 menit di A100).
3. Verifikasi hasil:
   - `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/` berisi `adapter_config.json` dan bobot LoRA.
   - `MyDrive/KabaAI/training_loss_curve.png` menampilkan kurva *training loss* dan *validation loss*.
   - Sel 8 menampilkan uji generalisasi 3 kalimat baru pada dua dialek berbeda.
4. Setelah selesai, lakukan `Disconnect and delete runtime`.

## 2. Backend Server (`02_serve_kaba_backend.ipynb`)

1. Buka runtime baru (`A100 GPU`).
2. Jalankan seluruh sel.
3. Salin URL Pinggy (`https://*.free.pinggy.net`) dari output sel 7 ke `test_client.html` atau frontend tim.

## 3. Pengujian dari Laptop Lokal

```bash
python local_proxy.py
```

Buka `http://localhost:5500/test_client.html`, tempel URL Pinggy, lalu klik **Cek `/api/health`**.

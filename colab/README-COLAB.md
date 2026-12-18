# Panduan Cepat Menjalankan Google Colab Pro (Malam Ini & Saat Demo)

## 1. File yang Perlu Di-upload ke Google Drive
Buat folder **`MyDrive/KabaAI/data/`** di Google Drive kamu, lalu upload 2 file ini dari folder `data/` laptop:
- `data/minang_kb.json`
- `data/dataset_bakaba.jsonl`

*(Catatan: kedua notebook Colab juga punya sel upload otomatis jika file belum ditaruh di Drive).*

---

## 2. Jalankan Notebook 1 — Fine-Tuning QLoRA (~6–10 Menit di GPU T4)
1. Buka `colab/01_finetune_bakaba_unsloth.ipynb` di Google Colab.
2. Pilih **Runtime -> Change runtime type -> GPU T4** -> klik **Simpan**.
3. Klik **Runtime -> Run all**.
4. Tunggu ~6–10 menit hingga selesai. Hasil otomatis tersimpan di Drive:
   - Adapter QLoRA: `MyDrive/KabaAI/adapters/qwen25_vl_3b_bakaba_lora/`
   - Bukti grafik loss untuk slide presentasi: `MyDrive/KabaAI/training_loss_curve.png`

---

## 3. Jalankan Notebook 2 — Backend Server FastAPI (~3–5 Menit Startup)
1. Buka `colab/02_serve_kaba_backend.ipynb` di Google Colab.
2. Pilih **Runtime -> Change runtime type -> GPU T4** -> klik **Simpan**.
3. Klik **Runtime -> Run all**.
4. Notebook akan otomatis:
   - Memuat **Qwen2.5-VL-3B + Adapter QLoRA Bakaba** (~2.8 GB VRAM) — *jika belum fine-tune, otomatis fallback ke base model + RAG*.
   - Memuat **SDXL-Lightning 4-Step FP16 + CPU Offload** (puncak ~9–10 GB / 15 GB T4, aman tanpa OOM).
   - Memuat **facebook/mms-tts-min** & **edge-tts** di CPU (0 GB VRAM).
   - Men-generate 2 cerita backup otomatis ke `/api/presets`.
   - Menyalakan **Cloudflare Tunnel** dan mencetak:
     ```text
     API BASE URL : https://xxxx-xxxx.trycloudflare.com
     SWAGGER DOCS : https://xxxx-xxxx.trycloudflare.com/docs
     HEALTH CHECK : https://xxxx-xxxx.trycloudflare.com/api/health
     ```
5. Buka link `/docs` di browser untuk tes cepat `POST /api/generate` malam ini!
6. Besok saat sesi offline, tinggal masukkan `API BASE URL` itu ke file `.env` Frontend (`VITE_API_BASE_URL`).

---

## 4. Tips Anti-Gagal Saat Demo Besok
- Nyalakan Notebook 2 **15–20 menit sebelum giliran presentasi**.
- Cek `GET /api/health` -> pastikan `"status": "ok"` dan `"presets_ready": 2`.
- Simpan hasil gambar & audio dari `presets` ke folder `frontend/public/` juga, supaya kalau WiFi ruangan mendadak mati total, mode demo lokal tetap jalan 100%!

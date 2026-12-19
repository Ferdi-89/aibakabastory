# Panduan Cepat Menjalankan Google Colab (Auto A100 PRO / T4)

## 1. File yang Perlu Di-upload ke Google Drive (Akun yang Menjalankan A100)
Buat folder **`MyDrive/KabaAI/data/`** di Google Drive, lalu upload 2 file ini dari folder `data/`:
- `data/minang_kb.json`
- `data/dataset_bakaba.jsonl`

*(Catatan: kedua notebook juga otomatis memunculkan tombol upload jika file belum ada di Drive).*

---

## 2. Jalankan Notebook 1 — Fine-Tuning QLoRA (~4–6 Menit di A100!)
1. Buka `colab/01_finetune_bakaba_unsloth.ipynb` di Google Colab.
2. Pilih **Runtime -> Change runtime type -> A100 GPU** *(T4 juga otomatis didukung)*.
3. Klik **Runtime -> Run all**.
   - **Di A100:** Otomatis melatih **`Qwen2.5-VL-7B-Instruct`** (`bf16`, ~4–6 menit) -> tersimpan ke `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/`.
   - **Di T4:** Otomatis melatih **`Qwen2.5-VL-3B-Instruct`** (~6–10 menit) -> tersimpan ke `MyDrive/KabaAI/adapters/qwen25_vl_3b_bakaba_lora/`.
   - Grafik bukti training otomatis tersimpan di `MyDrive/KabaAI/training_loss_curve.png`.
4. Setelah selesai, **Runtime -> Putuskan sambungan dan hapus runtime** sebelum lanjut ke Notebook 2.

---

## 3. Jalankan Notebook 2 — Backend Server v3 (3 Mode Animasi + 9:16 & 16:9!)
1. Buka `colab/02_serve_kaba_backend.ipynb` di Google Colab (**A100 GPU**).
2. Klik **Runtime -> Run all**.
3. Notebook otomatis memuat:
   - **`Qwen2.5-VL-7B + QLoRA Bakaba`** (otomatis deteksi adapter dari Drive)
   - **`SDXL-Lightning 4-Step LoRA`** (mendukung rasio `9:16` dan `16:9`)
   - **`Lightricks/LTX-Video` (`bfloat16`)** *(aktif otomatis di A100 untuk mode `ai_video_ltx`!)*
   - **Engine `cartoon_edukasi`** *(gaya `@Cerita_Bangry` & `@logika.kampung`: karakter kartun Minang lip-sync suara + auto-blink + subtitle highlight kuning/merah per kata + slide infografis adat!)*
   - **Dual CPU TTS** (`edge_warm` & `mms_min` fixed spasi)
   - **2 Preset Demo Otomatis** (Malin Kundang Kartun 9:16 + Malin Kundang LTX AI-Video / Storybook 16:9)
   - **Pinggy.io Port 443 HTTPS Tunnel** -> cetak `API BASE URL : https://xxxx.run.pinggy-free.link` (atau `.free.pinggy.net`)
4. Di laptop klien/frontend:
   - Jalankan `python local_proxy.py` lalu buka `http://localhost:5500/test_client.html` (bebas CORS & bebas layar peringatan Pinggy).
   - Atau gunakan proxy Vite (`server.proxy` dengan header `X-Pinggy-No-Screen: true`) pada Frontend React!

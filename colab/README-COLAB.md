# Panduan Cepat Menjalankan Google Colab A100 (KabaAI v10 — 2 Notebook Aktif)

> **Catatan:** Notebook **`03_train_minang_visual_lora_a100.ipynb`** sudah **DEPRECATED** dan tidak perlu dijalankan lagi (digantikan oleh **FLUX.1-schnell Background-Only + 2D Skeletal Puppet Engine**).

---

## 1. Siapkan Data di Google Drive
Buat folder **`MyDrive/KabaAI/data/`**, lalu upload versi **v10** dari branch `training`:
- `data/minang_kb.json` (v2.0 — termasuk `minang_glossary` RAG & `tts_phonetic_respelling` ~80+ kata)
- `data/dataset_bakaba.jsonl` (v10 — ~260+ sampel 4 dialek berbeda nyata)

*(Notebook 01 & 02 tidak akan menimpa file yang sudah ada di Drive kecuali `FORCE_REDOWNLOAD = True`. Jika file belum ada dan branch `training` belum di-push ke GitHub, sel loader akan langsung meminta `files.upload()` dari laptop.)*

---

## 2. Urutan Eksekusi di GPU A100 (40 GB / 80 GB)

### Langkah A — Fine-Tuning QLoRA *Bakaba* v10 (`colab/01_finetune_bakaba_unsloth.ipynb`) — ~5–7 Menit
1. Buka di Colab -> **Runtime -> Change runtime type -> A100 GPU** -> **Run all**.
2. Notebook melatih **`Qwen2.5-VL-7B-Instruct`** (`finetune_vision_layers=False`, `SFTConfig`, *response-only loss*, 90/10 Train/Val split).
3. Output otomatis tersimpan di Google Drive:
   - `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/`
   - `MyDrive/KabaAI/training_loss_curve.png` *(menampilkan kurva **Training Loss vs Validation Loss** untuk slide juri!)*
4. Periksa **Sel 8** untuk memastikan hasil uji generalisasi 3 cerita baru (OOD) pada 2 dialek berbeda menghasilkan JSON valid dan kosakata dialek berbeda.
5. Setelah selesai, **Disconnect and delete runtime**.

### Langkah B — Server Backend v10 (`colab/02_serve_kaba_backend.ipynb`) — ~35–45 Detik per Video!
1. Buka di Colab (Fresh Runtime) -> **Runtime -> A100 GPU** -> **Run all**.
2. Notebook otomatis memuat:
   - **`Qwen2.5-VL-7B` + QLoRA Bakaba v10** (Stage 1 base plot + Stage 2 dialek Minang + RAG Kamus + X-Ray `disable_adapter()`)
   - **`FLUX.1-schnell` Native HD (`1024×576`/`576×1024`)** — latar 2.5D Toon bersih tanpa manusia (100% prompt positif)
   - **`Depth-Anything-V2-Small`** — paralaks kamera 2.5D halus (fallback otomatis ke Ken Burns bila tidak termuat)
   - **2D Skeletal Puppet Rigging Engine (24 FPS)** — karakter bean-body outline tebal berkostum Minang + Floating Cultural Info Cards
   - **Edge-TTS (`datuak` & `bundo`)** dengan `WordBoundary` sync + fonetik Minang ~80+ kata
   - **Pinggy.io Port 443 HTTPS Tunnel** + FastAPI Async Job Queue
3. Salin `API BASE URL` (`https://xxxx.free.pinggy.net`) dari output Sel 7.

---

## 3. Pengujian di Laptop Lokal (Ringan / Tanpa GPU)
1. Jalankan proxy lokal di terminal:
   ```bash
   python local_proxy.py
   ```
2. Buka `http://localhost:5500/test_client.html`.
3. Tempel URL Pinggy (otomatis tersimpan di `localStorage`), klik **Cek `/api/health`** untuk memastikan `version: "10.0"`, lalu generate cerita!

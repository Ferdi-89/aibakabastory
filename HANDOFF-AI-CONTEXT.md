# KabaAI (`aibakabastory`) — AI Context Handoff (v9.2)

> **Cara Pakai untuk Melanjutkan di Gemini / Antigravity Lain:**
> - **Di Antigravity / IDE Agent:** `git pull origin reza`, lalu kirim prompt ini:
>   > *"Baca `HANDOFF-AI-CONTEXT.md` sebagai konteks utama proyek KabaAI ini. Patuhi seluruh arsitektur v9.2, kontrak API, daftar hal yang dilarang diulang, dan aturan kerja di dalamnya. Setelah selesai baca, konfirmasi singkat dan tanyakan apa yang mau kita lanjutkan."*
> - **Di Gemini Web (`gemini.google.com`):** Upload/attach file `HANDOFF-AI-CONTEXT.md` ini di awal chat baru beserta file yang ingin diedit (misal `colab/02_serve_kaba_backend.ipynb` atau `test_client.html`).

---

## 1. Gambaran Proyek & Batasan Hackathon

- **Nama Proyek:** **KabaAI (`aibakabastory`)** — Platform Generative AI interaktif yang mengubah judul atau alur cerita menjadi **video animasi kartun 2D 24 FPS bertema Budaya Minangkabau (*Bakaba*)**, lengkap dengan **Host Tukang Kaba berbingkai Ukiran Minang**, **lip-sync audio real**, **dialek Luhak Nan Tigo**, **cabang interaktif *Kato Nan Ampek***, dan **Cultural X-Ray**.
- **Tema Hackathon:** *Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau*.
- **GitHub Repo:** `https://github.com/Ferdi-89/aibakabastory` — branch kerja aktif: **`reza`** (base commit terakhir: `dcb0db9`).
- **Batasan Wajib:**
  - **Rp 0 API Key Berbayar** — 100% open-source berjalan di **Google Colab Pro** (teman memiliki akses **A100 40GB**, **L4 24GB**, dan **G4 RTX PRO 6000 96GB**, ~400 Compute Units).
  - **Laptop Klien Low-Spec ("laptop kentang")** — semua inferensi AI wajib berjalan di Colab; laptop lokal hanya menjalankan proxy ringan (`local_proxy.py`) & browser.
  - **Frontend Final (`Vite + React + Tailwind`)** sengaja belum dipoles 100% karena aturan hackathon (bagian FE akan dibangun saat sesi offline); saat ini pakai `test_client.html` polos hanya untuk menguji semua fitur backend.

---

## 2. Arsitektur Aktif Final (v9.2)

```
User Input (Judul Cerita / Alur Manual)
   │
   ├─► Live Public Story Research (Wikipedia ID & Wikipedia Baso Minangkabau)
   │     └─ Jika data publik tidak cukup -> return `insufficient_data` -> fallback textarea manual
   │
   ├─► TAHAP 1: Base Qwen2.5-VL-7B (`disable_adapter()`)
   │     └─ Susun 2–6 adegan kronologis 100% setia cerita asli + `character_bible` Melayu-Minang
   │        + `setting_type` dinamis + `visual_prompt_en` + `motion_prompt_en` aktif (15–25 kata)
   │
   ├─► TAHAP 2: Fine-Tuned QLoRA Bakaba (`enable_adapter()`, hasil Notebook 01 v9 — 200 sampel)
   │     └─ Terjemahkan & gayakan narasi tiap adegan ke Baso Minangkabau (dialek Agam / Tanah Datar /
   │        Limapuluh Kota / Pesisir) + Kato Nan Ampek + idioms tanpa mengubah jalan cerita
   │
   ├─► TAHAP 3: Visual & True 24 FPS Animation Engine
   │     ├─ Keyframe: `YuCollection/FLUX.1-schnell-Diffusers` (ungated, 4-step, T5-XXL 256 token,
   │     │            ~13 dtk/adegan di A100) — gaya 100% Flat 2D Vector Cartoon (serasi Bundo/Datuak),
   │     │            pakaian Melayu-Minang eksplisit (anti-China), full-body + headroom (anti kepala kepotong)
   │     ├─ Animasi : `Wan-AI/Wan2.2-TI2V-5B-Diffusers` (ungated, 81 frame @ 24 FPS, 832×480 / 480×832,
   │     │            ~36 dtk/adegan di A100) — karakter berjalan di tanah, masuk rumah, berinteraksi!
   │     └─ Cultural X-Ray: Qwen2.5-VL vision encoder (di-freeze saat fine-tune) deteksi koordinat objek adat
   │
   ├─► TAHAP 4: Voiceover + Video Compositor 24 FPS (FFmpeg + Pillow 2x Supersampled)
   │     ├─ Voice (TEPAT 2 suara terkurasi, 1 per narator + phonetic respelling Minang):
   │     │    • `datuak` -> `id-ID-ArdiNeural` (`rate="-6%"`, `pitch="-3Hz"`, pria dewasa hangat)
   │     │    • `bundo`  -> `id-ID-GadisNeural` (`rate="-6%"`, `pitch="+2Hz"`, wanita lembut)
   │     ├─ Host Tukang Kaba Pojok (bingkai Ukiran Minang: Pucuak Rabuang + Kaluak Paku + Gonjong + Marawa):
   │     │    • Posisi otomatis: `9:16` -> **Kiri Bawah** | `16:9` -> **Kanan Bawah**
   │     │    • Animasi real: Lip-sync dari Audio RMS envelope per frame, kedip mata, alis ikut mood,
   │     │      anggukan halus, gestur tangan bercerita, indikator gelombang suara emas
   │     ├─ Subtitle Viral (putih tebal + kuning kata aktif + merah kata kunci + terjemahan Indo) di zona aman
   │     └─ Kartu Penutup Infografis Budaya (3.2 dtk ala `@logika.kampung`: 1-2-3 + Gonjong + Petatah-Petitih)
   │
   └─► Networking Anti-Blokir & Anti-Timeout
         ├─ Colab: FastAPI + Uvicorn (explicit asyncio loop untuk Python 3.13) + Pinggy.io SSH Port 443
         ├─ Async Job Queue: `/api/generate-async`, `/api/branch-async`, `/api/jobs/{job_id}`, `/api/jobs/latest`
         └─ Laptop Klien: `python local_proxy.py` (`http://localhost:5500/test_client.html`) injeksi `X-Pinggy-No-Screen: true`
```

---

## 3. Peta File Penting di Repository

| File | Fungsi | Status |
| :--- | :--- | :--- |
| `data/minang_kb.json` | Knowledge Base Budaya Minang terverifikasi: 4 dialek, Kato Nan Ampek, 20 petatah-petitih, 16 aset budaya, phonetic map TTS | Final & Stabil |
| `data/build_dataset.py` | Generator dataset fine-tuning QLoRA (40 `generate_story` + 80 `branch_continue` + 80 `bakaba_translate_scene`) | v9 (200 baris) |
| `data/dataset_bakaba.jsonl` | Dataset siap latih 200 baris (semua JSON assistant tervalidasi) | v9 (200 baris) |
| `colab/01_finetune_bakaba_unsloth.ipynb` | Fine-tuning `Qwen2.5-VL-7B` (A100) / `3B` (T4) dengan `finetune_vision_layers=False`. Otomatis unduh `dataset_bakaba.jsonl` v9 dari GitHub branch `reza`. | **Jalankan #1 (~4–5 mnt di A100)** |
| `colab/02_serve_kaba_backend.ipynb` | Backend Server v9.2 lengkap (2-Stage LLM + FLUX Flat 2D + Wan2.2 24fps + Tukang Kaba + Async Jobs + Pinggy) | **Jalankan #2 (Fresh Runtime A100)** |
| `colab/03_train_minang_visual_lora_a100.ipynb` | Trainer SDXL Visual LoRA (peninggalan v4–v7) | **DEPRECATED — TIDAK PERLU DIJALANKAN LAGI** (digantikan FLUX + Wan2.2) |
| `local_proxy.py` | Local static + reverse proxy port `5500` (bypass layar Caution Pinggy & CORS, dukung HTTP Range video) | Aktif dipakai di laptop penguji |
| `test_client.html` | HTML tester polos (riset Wikipedia + fallback manual, Datuak/Bundo, 16:9/9:16, 40x retry polling, tombol Ambil Job Terakhir, pin X-Ray default hidden) | v9.1 Aktif |
| `BLUEPRINT-HACKATHON-MINANG-AI.md` & `KONSEP-FINAL-KABAAI-HACKATHON.md` | Dokumen arsitektur & bahan pitching hackathon | Referensi |

---

## 4. Kontrak API Backend (FastAPI — Port 8000)

- **`GET /api/health`** — Status GPU, VRAM, status `vlm_model`, `keyframe_engine` (FLUX), `animation_engine` (Wan2.2), daftar narator (`datuak`, `bundo`).
- **`POST /api/research-story`** — Body: `{"query": "Malin Kundang"}` → returns `{"status": "found", "matched_title", "source_name", "source_url", "summary"}` atau `{"status": "insufficient_data", "message"}`.
- **`POST /api/generate-async`** *(utama, anti-timeout Pinggy 60 dtk)* — Body:
  ```json
  {
    "story_title": "Malin Kundang",
    "story_input": "",
    "dialect": "pesisir",
    "kato_mode": "auto",
    "narrator_character": "datuak",
    "animation_type": "wan22_animation",
    "aspect_ratio": "16:9",
    "num_scenes": 5,
    "enable_branching": true,
    "auto_render_video": true
  }
  ```
  Returns `{"status": "queued", "job_id": "job_..."}` (atau `{"status": "insufficient_data", "need_manual_story": true}` langsung jika data publik belum cukup).
- **`GET /api/jobs/{job_id}`** & **`GET /api/jobs/latest`** — Returns `{"job_id", "status": "queued|running|done|error", "progress": 0..100, "stage": "...", "result": {...}, "error": null}`.
- **`POST /api/branch-async`** — Body: `{"story_id", "choice_id": "mandaki|sumbang", "narrator_character", "animation_type", "aspect_ratio", "auto_render_video": true}` → melanjut 1 adegan penutup + render ulang video MP4.
- **`GET /api/kb`** — Data knowledge base (dialek, Kato Nan Ampek, petatah-petitih, aset budaya).
- **`GET /assets/{filename}`** — Static file video `.mp4`, keyframe `.webp`, dan audio `.mp3`.

---

## 5. Daftar Bug Sudah Selesai & Pendekatan yang DITOLAK (**JANGAN DIULANG!**)

AI yang melanjutkan proyek ini **WAJIB** menghindari semua jebakan yang sudah terbukti gagal berikut:

1. **JANGAN pakai `CogVideoX1.5-5B-I2V` / `CogVideoX-5b-I2V`:** Tangan karakter jadi *creepy*/distorsi, render sangat lambat (20+ menit di 1280×768), dan sering halusinasi alur (kapal tenggelam di adegan 1). Sudah diganti ke **`Wan-AI/Wan2.2-TI2V-5B-Diffusers`** (24fps, ~36 dtk/adegan di A100).
2. **JANGAN pakai `SDXL Base 1.0` + `minang_visual_lora` untuk kartun:**
   - CLIP SDXL punya batas keras **77 token** — meletakkan style/setting di depan memotong habis seluruh deskripsi tokoh sehingga gambar jadi kosong tanpa tokoh!
   - LoRA foto Wikimedia (Notebook 03) pada `scale=1.0` membakar warna kartun jadi neon psikedelik & memunculkan kubah masjid/kuil Buddha.
   - Sudah diganti ke **`YuCollection/FLUX.1-schnell-Diffusers`** (open/ungated, T5-XXL 256 token, ~13 dtk/shot di A100). *(Jangan pakai `black-forest-labs/FLUX.1-schnell` sebagai kandidat utama karena repo resmi itu `gated` dan butuh `HF_TOKEN`.)*
3. **JANGAN pakai `facebook/mms-tts-min`:** Pelafalan Bahasa Minangnya tidak jelas di telinga user. User sudah mengunci **TEPAT 2 suara Edge-TTS saja**: `datuak` (`id-ID-ArdiNeural`) & `bundo` (`id-ID-GadisNeural`).
4. **JANGAN paksa QLoRA Bakaba membuat JSON 5–6 adegan sendirian tanpa Stage 1 Base LLM:** QLoRA sempat *overfit* ke 2 adegan lama lalu jatuh ke fallback loop yang mengulang kalimat *"Alam takambang jadi guru"* berkali-kali. Pertahankan arsitektur **2-Tahap (`disable_adapter()` untuk Plot/JSON → `enable_adapter()` untuk Baso Minang Bakaba)**!
5. **JANGAN tambahkan pre-generate preset Malin Kundang di Sel 7 atau shortcut hardcode `build_malin_kundang_5scenes`:** User tegas meminta **0% preset hardcode** — semua cerita wajib 100% live AI!
6. **JANGAN pakai gaya realistis / oil painting / kata `"ornate crimson tunic"` / `"rural Sumatra"` / `"South Park"`:**
   - `"rural Sumatra"` memaksa pantai berubah jadi hutan lebat.
   - `"ornate crimson tunic"` membuat FLUX menggambar Hanfu China / kerah Shanghai.
   - User ingin **100% Flat 2D Vector Cartoon** (garis hitam tebal, warna datar, serasi gaya Bundo Kanduang & Datuak) dengan busana Melayu-Minang eksplisit dan headroom luas agar kepala tidak terpotong.
7. **JANGAN ubah tunnel ke `trycloudflare.com` atau SSH port 22 (`localhost.run`):** ISP rumahan user memblokir `*.trycloudflare.com`, dan Colab memblokir port 22. Pertahankan **Pinggy.io Port 443** + **`local_proxy.py`** + **Async Polling (`/api/generate-async`)** karena Pinggy Free memutus koneksi HTTP sinkron >60 detik (`HTTP 502`).
8. **JANGAN lupa 3 fix runtime Colab Python 3.13 ini:**
   - Baris #1 Sel 1 **wajib** `!pip install -q --upgrade "protobuf>=7.36.1" sentencepiece` *sebelum* `import google.colab` (mencegah error Protobuf gencode 7.36.1 vs runtime 6.33.6 pada T5/UMT5).
   - Uvicorn di thread daemon **wajib** memakai `asyncio.new_event_loop()` + `uvicorn.Server(config).serve()` (mencegah konflik `nest_asyncio` + `loop_factory` Python 3.13).
   - Cek hasil `wan_pipe(...).frames[0]` **wajib** pakai `wan_raw is not None and len(wan_raw) > 0` (bukan `if wan_raw:`, karena `wan_raw` berupa NumPy ndarray!).

---

## 6. Aturan Kerja Wajib dari User

1. **JANGAN pernah `git commit` atau `git push` otomatis!** Selalu tunggu instruksi/verifikasi eksplisit dari user sebelum commit & push ke branch `reza`.
2. **Planning Dulu Jika Diminta:** Saat user minta *"planning dulu"* atau *"audit dulu"*, jangan edit file kode apa pun sebelum user menyetujui rencana.
3. **Preferensi UI/Output yang Sudah Dikunci:**
   - Pin X-Ray di atas video **default HIDDEN** (`showPins = false`), baru muncul jika tombol diklik.
   - Posisi Host Tukang Kaba **otomatis**: `9:16` di **Kiri Bawah**, `16:9` di **Kanan Bawah**, berbingkai **Ukiran Minang**.
   - Pilihan narator **hanya 2** (`datuak` & `bundo`), masing-masing otomatis mengikat 1 suara terkurasi.
   - Mendukung rasio **16:9 Landscape** dan **9:16 Portrait**.

---

## 7. Status Terakhir & Langkah Selanjutnya

- **Status Saat Ini:** Commit `dcb0db9` (v9.2) sudah di-push ke `origin/reza`. Log Colab A100 sudah membuktikan seluruh 6 adegan `2-Stage LLM` + `FLUX Flat 2D` (~13 dtk/adegan) + `Wan2.2 24fps` (~36 dtk/adegan) berjalan mulus tanpa OOM, dan bug 1 baris `wan_raw` NumPy di tahap akhir penggabungan MP4 sudah diperbaiki di `dcb0db9`.
- **Langkah Selanjutnya:**
  1. Verifikasi hasil tontonan video MP4 v9.2 (cek kelancaran animasi jalan/interaksi Wan2.2, ketepatan cerita, konsistensi kartun Flat 2D, pakaian Melayu-Minang, dan lip-sync Datuak/Bundo).
  2. Jika ada detail kecil yang perlu dipoles (misal pacing animasi, detail wajah/baju karakter, atau kecepatan di G4 96GB / A100 40GB), perbaiki di `colab/02_serve_kaba_backend.ipynb`.
  3. Saat sesi offline hackathon, bangun **Frontend Web Final (`Vite + React + Tailwind`)** yang mengonsumsi kontrak API di Bagian 4.

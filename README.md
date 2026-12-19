# KabaAI (`aibakabastory`)

Platform Generative AI multimodal untuk **Tekinfo Hackathon 2026 (Kategori Non-Game)** yang mengubah judul atau alur cerita rakyat menjadi video animasi 2.5D Hybrid Cutout/Puppet (24 FPS) bertema budaya Minangkabau (*Bakaba*).

Seluruh inferensi berjalan menggunakan model open-source di Google Colab (tanpa API key berbayar). Klien lokal hanya menjalankan `local_proxy.py` dan browser.

---

## Fitur Utama

- **2-Stage Story Engine:**
  - *Stage 1* (`Qwen2.5-VL-7B`, `disable_adapter()`): meriset ringkasan cerita dari Wikipedia Bahasa Indonesia / Baso Minangkabau, lalu menyusun 2–6 adegan kronologis beserta daftar pemeran, latar, dan koreografi.
  - *Stage 2* (QLoRA *Bakaba* + RAG Kamus Mini): menerjemahkan narasi dan pilihan cabang ke Baso Minangkabau sesuai dialek (*Agam*, *Tanah Datar*, *Limapuluh Kota*, *Pesisir*) dengan *Quality Gate* otomatis.
- **2.5D Hybrid Cutout/Puppet Animation:**
  - Latar 2.5D cel-shaded toon (tanpa manusia) dibuat oleh `FLUX.1-schnell` pada resolusi native HD (`1024×576` atau `576×1024`), ditambah paralaks 2.5D dari `Depth-Anything-V2-Small`.
  - Karakter 2D skeletal puppet (PIL 2x supersampled, 24 FPS) dalam 8 kostum Minang modular, 10 aksi gerak, 5 ekspresi, kedip mata, lip-sync berbasis RMS audio, dan bayangan lantai.
- **Kato Nan Ampek & Cultural X-Ray:**
  - Kartu info melayang untuk *Kato Nan Ampek* dan idiom Minang.
  - Cabang interaktif *Choose-Your-Own-Adat* (*Kato Mandaki* vs *Sumbang Kato*) yang menghasilkan adegan penutup baru.
  - Pin X-Ray interaktif (default tersembunyi) untuk menginspeksi filosofi aset latar dan busana adat karakter.
- **Voice-Over & Subtitle Sinkron:**
  - `edge-tts` dengan dua suara narator (*Datuak*: `id-ID-ArdiNeural`, *Bundo*: `id-ID-GadisNeural`), penyesuaian fonetik Minang (96 entri + glotalisasi ringan), dan timestamp `WordBoundary` untuk highlight subtitle per kata.

---

## Arsitektur

```mermaid
flowchart LR
    Client["Browser + local_proxy.py"] <-->|"Pinggy HTTPS (443)"| API["FastAPI Async Queue\n(Google Colab GPU)"]
    API --> Wiki["Wikipedia ID & Minang"]
    API --> KB["data/minang_kb.json\n(RAG Kamus & Fonetik)"]
    Wiki & KB --> S1["Stage 1: Qwen2.5-VL-7B\n(disable_adapter)"]
    S1 --> S2["Stage 2: QLoRA Bakaba\n+ RAG Kamus Minang"]
    S1 --> BG["FLUX.1-schnell (BG HD)\n+ Depth-Anything-V2"]
    BG & S1 --> Pup["2D Puppet Engine (24 FPS)"]
    BG & Pup --> XR["Cultural X-Ray\n(disable_adapter + Puppet XY)"]
    S2 --> TTS["edge-tts WordBoundary\n(Datuak / Bundo)"]
    Pup & TTS & XR --> Comp["FFmpeg Compositor\n(H.264 / AAC MP4)"]
```

| Komponen | Teknologi | Fungsi |
| :--- | :--- | :--- |
| Story & X-Ray | `Qwen2.5-VL-7B-Instruct` (4-bit Unsloth + QLoRA, fallback 3B) | Plot, terjemahan dialek *Bakaba*, deteksi objek latar |
| Latar & Paralaks | `FLUX.1-schnell` + `Depth-Anything-V2-Small` | Latar 2.5D toon tanpa manusia dan depth map |
| Karakter & Overlay | Python / Pillow (2x supersampled, 24 FPS) | Puppet rig kostum Minang, kartu budaya, bingkai host |
| Audio & Subtitle | `edge-tts` (`WordBoundary`) + `scipy` | Sulih suara, RMS lip-sync, highlight subtitle per kata |
| Serving & Tunnel | `FastAPI`, `Uvicorn`, `FFmpeg`, `Pinggy.io` | Antrean async, encoding MP4, tunnel HTTPS port 443 |

---

## Struktur Repositori

```text
aibakabastory/
├── README.md
├── local_proxy.py                       # Proxy lokal port 5500 (CORS & header Pinggy)
├── test_client.html                     # Klien uji minimal untuk seluruh endpoint
├── docs/
│   ├── CONCEPT.md                       # Ringkasan konsep, guardrail, dan alur demo
│   ├── VISUAL-BIBLE.md                  # Pakem busana adat, peran tokoh, dan latar Minang
│   ├── ASSET-MANIFEST.csv               # Manifest sumber budaya & atribusi visual
│   └── assets/                          # Lembar referensi peran, ekspresi, & integrasi puppet
├── data/
│   ├── minang_kb.json                   # Basis pengetahuan, kamus mini RAG, & fonetik TTS
│   ├── build_dataset.py                 # Generator & validator dataset fine-tuning
│   └── dataset_bakaba.jsonl             # 288 sampel (4 dialek berbeda per skenario)
└── colab/
    ├── README.md                        # Panduan eksekusi notebook di Google Colab
    ├── 01_finetune_bakaba_unsloth.ipynb # Training QLoRA + evaluasi OOD
    └── 02_serve_kaba_backend.ipynb      # Server FastAPI + pipeline render MP4
```

---

## Instalasi & Menjalankan

### 1. Training Adapter QLoRA (Google Colab A100)
1. Buka `colab/01_finetune_bakaba_unsloth.ipynb` di Google Colab (`Runtime -> A100 GPU`).
2. Jalankan seluruh sel. Adapter tersimpan ke `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/` beserta grafik `training_loss_curve.png`.

### 2. Menjalankan Backend Server (Google Colab A100)
1. Buka `colab/02_serve_kaba_backend.ipynb` pada runtime baru (`A100 GPU`).
2. Jalankan seluruh sel dan salin URL Pinggy (`https://*.free.pinggy.net`) dari output sel terakhir.

### 3. Menjalankan Klien Uji Lokal
```bash
python local_proxy.py
```
Buka `http://localhost:5500/test_client.html`, masukkan URL Pinggy, klik **Cek `/api/health`**, lalu jalankan pengujian cerita.

### 4. Regenerasi Dataset Lokal (Opsional)
```bash
python data/build_dataset.py
```

---

## Konfigurasi & Environment

- Tidak memerlukan API key berbayar maupun file `.env` untuk backend Colab.
- `HF_TOKEN` bersifat opsional karena seluruh model utama tersedia tanpa gating.
- Direktori penyimpanan Google Drive:
  - `MyDrive/KabaAI/data/minang_kb.json`
  - `MyDrive/KabaAI/data/dataset_bakaba.jsonl`
  - `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/`

---

## Endpoint Utama API

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status GPU, VRAM, model, mode animasi, dan daftar narator |
| `POST` | `/api/research-story` | Riset ringkasan cerita dari Wikipedia ID / Minang |
| `POST` | `/api/generate-async` | Antrean pembuatan cerita, audio, dan render video MP4 |
| `POST` | `/api/branch-async` | Antrean lanjutan adegan cabang *Kato Nan Ampek* |
| `GET` | `/api/jobs/{job_id}` | Status progres dan hasil job |
| `GET` | `/api/jobs/latest` | Mengambil job terbaru pada sesi server |
| `GET` | `/api/kb` | Daftar dialek, *Kato Nan Ampek*, petatah-petitih, dan aset |
| `GET` | `/assets/{filename}` | Berkas hasil render (`.mp4`, `.webp`, `.mp3`) |

---

## Dokumentasi Terkait

- [Konsep & Alur Demo](docs/CONCEPT.md)
- [Visual Bible Budaya Minangkabau](docs/VISUAL-BIBLE.md)
- [Manifest Aset Budaya](docs/ASSET-MANIFEST.csv)
- [Panduan Google Colab](colab/README.md)

---

## Atribusi Pihak Ketiga

- **Qwen2.5-VL-7B-Instruct / 3B-Instruct** — Alibaba Qwen Team (Apache 2.0), kuantisasi `unsloth/*-unsloth-bnb-4bit`.
- **Unsloth & TRL** — Library fine-tuning QLoRA (Apache 2.0).
- **FLUX.1-schnell** — Black Forest Labs (Apache 2.0), via `YuCollection/FLUX.1-schnell-Diffusers`.
- **Depth-Anything-V2-Small** — Depth Anything Team (Apache 2.0), via Hugging Face.
- **edge-tts** — Akses sintesis suara Microsoft Edge Neural (`id-ID-ArdiNeural`, `id-ID-GadisNeural`).
- **Wikipedia Bahasa Indonesia & Wikipedia Baso Minangkabau** — Wikimedia Foundation (CC BY-SA 4.0).
- **FastAPI, Uvicorn, Diffusers, Transformers, Pillow, NumPy, SciPy, FFmpeg, Pinggy.io**.

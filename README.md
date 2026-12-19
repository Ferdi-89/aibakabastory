# KabaAI (`aibakabastory`) — Interactive AI Minang Storyteller-to-Video (v10)

![Hackathon](https://img.shields.io/badge/Hackathon-AI%20Budaya%20Minangkabau-B91C1C?style=for-the-badge)
![GPU](https://img.shields.io/badge/Google%20Colab-A100%20%2F%20L4%20%2F%20T4-F59E0B?style=for-the-badge)
![Zero API Key](https://img.shields.io/badge/API%20Cost-Rp%200%20Open%20Source-10B981?style=for-the-badge)
![VLM](https://img.shields.io/badge/Model-Qwen2.5--VL--7B%20QLoRA%20v10-2563EB?style=for-the-badge)

> **Platform Generative AI multimodal interaktif** yang mengubah cerita rakyat atau teks sejarah menjadi **video animasi 2.5D Hybrid Cutout/Puppet (24 FPS)** bernuansa budaya Minangkabau dalam **~35–45 detik** di Google Colab A100—lengkap dengan tradisi lisan **Bakaba** (QLoRA v10 + **RAG Kamus Mini Minang–Indonesia**), tata krama **Kato Nan Ampek** bercabang (*Choose-Your-Own-Adat*), dialek **Luhak Nan Tigo**, *Floating Cultural Info Cards*, sulih suara tersinkronisasi per kata, **Host Tukang Kaba berbingkai Ukiran Minang**, serta **Interactive Cultural X-Ray**.

---

## Mengapa KabaAI v10? (4 Pilar *Cultural Guardrails* + Anti-Distorsi)

AI generatif umum sering mengalami halusinasi budaya (Rumah Gadang berubah jadi Joglo, busana berubah jadi hanfu/kimono, karakter kartun meleleh di video I2V, bahasa Minang kaku). **KabaAI v10** menyelesaikan masalah tersebut lewat:

1. **2-Stage LLM + QLoRA *Bakaba* v10 + RAG Kamus Mini (`data/minang_kb.json`):**
   - **Stage 1 (`disable_adapter()`):** `Qwen2.5-VL-7B` meriset Wikipedia ID/Minang dan menyusun alur 2–6 adegan kronologis (12–22 kata/adegan) yang setia pada cerita asli.
   - **Stage 2 (`enable_adapter()`):** **QLoRA Bakaba v10** (~260+ sampel 4 dialek nyata lintas-domain, *response-only loss*, 90/10 train/val split) + **RAG Kamus Mini Minang–Indonesia (~150+ kata & override dialek)** + *Minang Quality Gate*.
2. ***Kato Nan Ampek* Engine + *Choose-Your-Own-Adat*:**
   - Menampilkan **Floating Cultural Info Cards** (*Kato Nan Ampek* & idiom) serta **cabang interaktif** (*Kato Mandaki* santun vs *Sumbang Kato*) yang menghasilkan adegan penutup baru + render ulang MP4.
3. **Mode Dialek *Luhak Nan Tigo* (+ Rantau Pesisir):**
   - 4 dialek berbeda nyata: **Agam (Bukittinggi)**, **Tanah Datar (Pagaruyung)**, **Limapuluh Kota (Harau)**, dan **Pesisir (Padang)**.
4. **2.5D Hybrid Cutout/Puppet Engine + *Interactive Cultural X-Ray*:**
   - **Latar 2.5D Toon (tanpa manusia)** oleh `FLUX.1-schnell` HD (`1024×576`/`576×1024`, 100% prompt positif) + **`Depth-Anything-V2-Small`** paralaks 2.5D.
   - **Karakter 2D Skeletal Puppet (24 FPS, 2x supersampled PIL)** dengan 8 kostum Minang modular, 10 aksi gerak, 5 ekspresi, kedip mata, lip-sync, dan bayangan lantai — **0% distorsi wajah/tangan & 0% jalan mundur**.
   - **X-Ray Presisi:** `Qwen2.5-VL-7B` (`disable_adapter()`) mendeteksi aset latar + koordinat eksak busana puppet.

---

## Arsitektur v10 (100% Open-Source, Rp 0 API Key)

```mermaid
flowchart LR
    FE["Laptop Client\nlocal_proxy.py + Browser"] <-->|"Pinggy HTTPS Port 443"| API["FastAPI Async Job Queue\n(Google Colab A100)"]
    API --> WIKI["Live Research\nWikipedia ID & Minang"]
    API --> KB["RAG: minang_kb.json v2.0\n(Kamus ~150+ kata & Fonetik ~80+ kata)"]
    WIKI & KB --> S1["Stage 1: Qwen2.5-VL-7B\n(disable_adapter) Plot & Cast"]
    S1 --> S2["Stage 2: QLoRA Bakaba v10\n+ RAG Kamus Minang"]
    S1 --> BG["FLUX.1-schnell HD (BG Only)\n+ Depth-Anything-V2 Parallax"]
    BG & S1 --> PUP["2D Skeletal Puppet Engine\n(24fps, 8 Kostum Minang)"]
    BG & PUP --> XRAY["Cultural X-Ray\n(disable_adapter + Puppet XY)"]
    S2 --> TTS["edge-tts WordBoundary\n(Datuak & Bundo + Fonetik Minang)"]
    PUP & TTS & XRAY --> COMP["FFmpeg Compositor 24fps\n+ Floating Cards + Ukiran Host"]
```

| Komponen | Model / Stack | Fungsi Utama |
| :--- | :--- | :--- |
| **Story Engine & X-Ray (2-in-1)** | `Qwen2.5-VL-7B-Instruct` (4-bit Unsloth + QLoRA v10, fallback 3B) | Stage 1 plot kronologis, Stage 2 dialek Bakaba + RAG, deteksi objek latar |
| **Background 2.5D Toon + Paralaks** | `FLUX.1-schnell` (4-step HD) + `Depth-Anything-V2-Small` | Latar budaya bersih tanpa manusia + depth parallax 2.5D halus |
| **Karakter & Floating Cards** | 2D Skeletal Puppet Rigging (Python/PIL 2x supersampled, 24 FPS) | Animasi karakter bean-body outline tebal berkostum Minang & kartu idiom/kato |
| **Voice-Over & Subtitle Sync** | `edge-tts` (`id-ID-ArdiNeural` & `id-ID-GadisNeural`) `WordBoundary` | Tepat 2 suara kurasi + fonetik Minang ~80+ kata + highlight subtitle per kata |
| **Networking Anti-Timeout** | FastAPI + Async Jobs + Pinggy.io Port 443 + `local_proxy.py` | Bypass blokir ISP/timeout 60 dtk dengan live polling 40x retry |

---

## Struktur Repositori

```text
aibakabastory/
├── README.md                                # Ringkasan proyek v10 & panduan cepat
├── KONSEP-FINAL-KABAAI-HACKATHON.md         # Dokumen konsep final v10 & alur demo 3 menit
├── HANDOFF-AI-CONTEXT.md                    # Konteks handoff AI (v10, branch training)
├── BLUEPRINT-HACKATHON-MINANG-AI.md         # Referensi awal kontrak & pembagian tim
├── local_proxy.py                           # Proxy lokal port 5500 (bypass CORS & layar Pinggy)
├── test_client.html                         # Tester polos semua fitur backend v10
├── data/
│   ├── minang_kb.json                       # KB v2.0 (dialek, Kato, 20 petatah, 16 aset, RAG kamus ~150+, fonetik ~80+)
│   ├── build_dataset.py                     # Generator & validator dataset v10 (4 dialek nyata)
│   └── dataset_bakaba.jsonl                 # ~260+ sampel fine-tuning Stage 2 Bakaba v10
└── colab/
    ├── 01_finetune_bakaba_unsloth.ipynb     # Training QLoRA v10 (Train/Val split + response-only + OOD test)
    ├── 02_serve_kaba_backend.ipynb          # Server FastAPI v10 (2-Stage + FLUX BG + 2D Puppet + Pinggy)
    ├── 03_train_minang_visual_lora_a100.ipynb # DEPRECATED (tidak perlu dijalankan)
    └── README-COLAB.md                      # Panduan langkah demi langkah Colab A100
```

---

## Cara Menjalankan (Quick Start — Branch `training`)

1. **Siapkan Google Drive:** Buat `MyDrive/KabaAI/data/` dan upload `data/minang_kb.json` serta `data/dataset_bakaba.jsonl` (notebook juga otomatis meminta upload jika belum tersedia di Drive/GitHub branch `training`).
2. **Fine-Tuning QLoRA v10 (1x):**
   Jalankan `colab/01_finetune_bakaba_unsloth.ipynb` di **GPU A100** -> menghasilkan adapter di `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/` dan grafik `training_loss_curve.png` (Train vs Eval Loss).
3. **Jalankan Backend Server v10:**
   Jalankan `colab/02_serve_kaba_backend.ipynb` di **GPU A100** -> salin `API BASE URL` Pinggy (`https://xxxx.free.pinggy.net`) dari sel terakhir.
4. **Jalankan Klien Uji Lokal (Laptop):**
   ```bash
   python local_proxy.py
   ```
   Buka `http://localhost:5500/test_client.html`, tempel URL Pinggy, klik **Cek `/api/health`**, lalu generate cerita!

---

## Dokumentasi Lengkap
- [Konsep Final v10 & Alur Demo 3 Menit](KONSEP-FINAL-KABAAI-HACKATHON.md)
- [Konteks Handoff AI v10](HANDOFF-AI-CONTEXT.md)
- [Panduan Google Colab A100 v10](colab/README-COLAB.md)

---

## Konfigurasi & Environment
- **API Key Berbayar:** **Tidak diperlukan (Rp 0)** — seluruh inferensi AI berjalan 100% open-source di Google Colab.
- **Environment Variable:** `HF_TOKEN` opsional/tidak wajib (seluruh model utama ungated).
- **Struktur Google Drive:**
  - `MyDrive/KabaAI/data/minang_kb.json` (v2.0)
  - `MyDrive/KabaAI/data/dataset_bakaba.jsonl` (v10)
  - `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/` (hasil Notebook 01)

---

## Atribusi Model, Dataset & Library Pihak Ketiga (Pasal 14 Tekinfo Hackathon)
- **`Qwen2.5-VL-7B-Instruct` / `3B-Instruct`** — Alibaba Qwen Team (Apache 2.0), via paket terkuantisasi `unsloth/*-unsloth-bnb-4bit`.
- **`Unsloth` & `TRL` (`SFTTrainer`)** — Open-source QLoRA fine-tuning (Apache 2.0).
- **`FLUX.1-schnell`** — Black Forest Labs (Apache 2.0), mirror diff-ungated `YuCollection/FLUX.1-schnell-Diffusers`.
- **`Depth-Anything-V2-Small`** — Depth Anything Team (Apache 2.0) via Hugging Face `depth-anything/Depth-Anything-V2-Small-hf`.
- **`edge-tts`** — Akses Microsoft Edge Neural TTS (`id-ID-ArdiNeural`, `id-ID-GadisNeural`) beserta timestamp `WordBoundary`.
- **Wikipedia Bahasa Indonesia & Wikipedia Baso Minangkabau** — Wikimedia Foundation (CC BY-SA 4.0) untuk riset ringkasan cerita publik.
- **Stack Backend & Media:** `FastAPI`, `Uvicorn`, `Diffusers`, `Transformers`, `Pillow`, `NumPy`, `SciPy`, `FFmpeg`, `Pinggy.io` (SSH tunnel port 443).


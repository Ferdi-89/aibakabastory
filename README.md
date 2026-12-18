# KabaAI (`aibakabastory`) — Interactive AI Minang Storyteller-to-Video

![Hackathon](https://img.shields.io/badge/Hackathon-AI%20Budaya%20Minangkabau-B91C1C?style=for-the-badge)
![GPU](https://img.shields.io/badge/Google%20Colab-GPU%20T4%2015GB-F59E0B?style=for-the-badge)
![Zero API Key](https://img.shields.io/badge/API%20Cost-Rp%200%20Open%20Source-10B981?style=for-the-badge)
![VLM](https://img.shields.io/badge/Model-Qwen2.5--VL--3B%20QLoRA-2563EB?style=for-the-badge)

> **Platform Generative AI multimodal interaktif** yang mengubah cerita rakyat atau teks sejarah menjadi dongeng visual bernuansa budaya Minangkabau secara otomatis—lengkap dengan tradisi lisan **Bakaba**, tata krama **Kato Nan Ampek** bercabang (*Choose-Your-Own-Adat*), dialek **Luhak Nan Tigo**, *voice-over* Bahasa Minang, ilustrasi adat anti-halusinasi, serta **Interactive Cultural X-Ray** untuk literasi aktif generasi muda.

---

## Mengapa KabaAI? (4 Pilar *Cultural Guardrails*)

AI generatif umum sering mengalami **halusinasi budaya** (Rumah Gadang berubah jadi Joglo, busana adat tidak sesuai pakem, bahasa Minang kaku seperti terjemahan mesin). **KabaAI** mengunci keautentikan melalui 4 lapis pengaman:

1. **Fine-Tuned QLoRA *Bakaba* + RAG Terverifikasi (`data/minang_kb.json`):**
   Model `Qwen2.5-VL-3B` di-*fine-tune* dengan Unsloth QLoRA (120 sampel *Bakaba* + *Kato Nan Ampek*) dan diperkuat basis pengetahuan terverifikasi (20 *petatah-petitih* asli & 16 aset adat) agar AI tidak mengarang pepatah palsu.
2. ***Kato Nan Ampek* Engine + *Choose-Your-Own-Adat*:**
   Menyesuaikan tingkat tutur (*Kato Mandaki, Manurun, Mandata, Malereang*) serta menghadirkan **pilihan cabang interaktif** di tengah cerita (santun sesuai adat vs *Sumbang Kato*) yang mengubah akhir cerita & memberi edukasi *Sumbang Duo Baleh*.
3. **Mode Dialek *Luhak Nan Tigo* (+ Rantau Pesisir):**
   Mendukung variasi kosakata dan lanskap wilayah **Agam (Bukittinggi)**, **Tanah Datar (Pagaruyung)**, **Limapuluh Kota (Harau)**, dan **Pesisir (Padang)**.
4. **Visual Guardrail + *Interactive Cultural X-Ray*:**
   Prompt visual dikunci ke pakem arsitektur & busana asli (*Atap Bagonjong, Baju Kurung Basiba, Tikuluak Tanduak, Suntiang, Saluak, Pucuak Rabuang, Rangkiang, Marawa*). Objek di gambar dan kata kiasan di subtitle **bisa diklik langsung** (*auto-pause*) untuk membedah filosofinya.

---

## Arsitektur Ringan (100% Open-Source di 1x GPU T4 15 GB)

Seluruh inferensi AI berjalan di **Google Colab (GPU T4 15 GB, puncak VRAM ~9,8 GB)** tanpa API Key berbayar. Client laptop hanya membuka web frontend ringan (`Vite + React + Tailwind`, aman untuk RAM 4–8 GB tanpa GPU).

```mermaid
flowchart LR
    FE["Frontend Web (Laptop)\nMotion Story-Player + X-Ray"] <-->|"HTTPS JSON + Assets"| API["FastAPI + Cloudflare Tunnel\n(Google Colab GPU T4)"]
    API --> KB["RAG: data/minang_kb.json"]
    KB --> VLM["Qwen2.5-VL-3B (4-bit QLoRA)\n1. Story & Kato Nan Ampek\n2. Deteksi Hotspot X-Ray"]
    VLM -->|"Visual Prompt Guardrail"| IMG["SDXL-Lightning 4-Step\n(FP16 + CPU Offload)"]
    IMG -->|"Scene WebP"| VLM
    VLM -->|"Narasi Minang"| TTS["CPU TTS (0 GB VRAM)\nmms-tts-min & edge-tts"]
    IMG & TTS & VLM --> API
```

| Komponen | Model / Stack | Lokasi | VRAM |
| :--- | :--- | :--- | :--- |
| **Story Engine + Deteksi Hotspot (2-in-1)** | `Qwen2.5-VL-3B-Instruct` (4-bit Unsloth + QLoRA *Bakaba*) | GPU T4 | ~2,8 GB |
| **Visual Ilustrasi Dongeng** | `SDXL-Lightning` (4-step FP16, `896×512`, CPU offload) | GPU T4 | ~5,5 GB peak |
| **Voice-Over Bahasa Minang** | `facebook/mms-tts-min` + `edge-tts` | CPU Colab | 0 GB |
| **Motion Story-Player & Musik Adat** | `Vite + React + Tailwind` (CSS Ken Burns + Web Audio *auto-ducking*) | Browser Client | 0 GB |

---

## Struktur Repositori

```text
aibakabastory/
├── README.md                                # Ringkasan proyek & panduan cepat
├── KONSEP-FINAL-KABAAI-HACKATHON.md         # Dokumen konsep final & alur demo 3 menit
├── BLUEPRINT-HACKATHON-MINANG-AI.md         # Blueprint teknis, kontrak API JSON & pembagian tim
├── data/
│   ├── minang_kb.json                       # Knowledge base RAG (dialek, petatah-petitih, 16 objek adat)
│   ├── dataset_bakaba.jsonl                 # 120 sampel fine-tuning Bakaba + Kato Nan Ampek
│   ├── build_dataset.py                     # Script generator dataset
│   └── presets/
│       └── mock_stories.json                # Data mock sesuai kontrak API & Tab Komparasi
└── colab/
    ├── 01_finetune_bakaba_unsloth.ipynb     # Notebook fine-tuning QLoRA (~6–10 mnt di GPU T4)
    ├── 02_serve_kaba_backend.ipynb          # Notebook server FastAPI + VLM + SDXL + TTS + Tunnel
    └── README-COLAB.md                      # Panduan langkah demi langkah Colab
```

---

## Cara Menjalankan (Quick Start)

1. **Siapkan Google Drive:** Upload `data/minang_kb.json` dan `data/dataset_bakaba.jsonl` ke folder `MyDrive/KabaAI/data/`.
2. **Fine-Tuning QLoRA (Opsional / Cukup 1x):**
   Jalankan `colab/01_finetune_bakaba_unsloth.ipynb` di Google Colab (**GPU T4**) -> adapter otomatis tersimpan di Google Drive (`MyDrive/KabaAI/adapters/qwen25_vl_3b_bakaba_lora/`).
3. **Jalankan Backend Server:**
   Jalankan `colab/02_serve_kaba_backend.ipynb` di Google Colab (**GPU T4**) -> salin URL `https://xxxx.trycloudflare.com` dari sel terakhir (dokumentasi API tersedia di `/docs`).
4. **Hubungkan Frontend:**
   Gunakan kontrak API di [BLUEPRINT-HACKATHON-MINANG-AI.md](BLUEPRINT-HACKATHON-MINANG-AI.md) (`POST /api/generate`, `POST /api/branch`, `GET /api/presets`, `GET /api/health`) atau pakai `data/presets/mock_stories.json` untuk pengembangan offline.

---

## Dokumentasi Lengkap
- [Konsep Final & Alur Pitching 3 Menit](KONSEP-FINAL-KABAAI-HACKATHON.md)
- [Blueprint Teknis & Kontrak API](BLUEPRINT-HACKATHON-MINANG-AI.md)
- [Panduan Google Colab T4](colab/README-COLAB.md)

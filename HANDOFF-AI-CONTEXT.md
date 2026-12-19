# KabaAI (`aibakabastory`) — AI Context Handoff (v10, Branch `training`)

> **Cara Pakai untuk Melanjutkan di Gemini / Antigravity Lain:**
> - **Di Antigravity / IDE Agent:** pastikan berada di branch **`training`**, lalu kirim prompt:
>   > *"Baca `HANDOFF-AI-CONTEXT.md` sebagai konteks utama proyek KabaAI v10. Patuhi seluruh arsitektur v10 (2.5D Hybrid Cutout/Puppet), kontrak API, daftar hal yang dilarang diulang, dan aturan kerja di dalamnya."*

---

## 1. Gambaran Proyek & Batasan Hackathon

- **Nama Proyek:** **KabaAI (`aibakabastory`)** — Platform Generative AI interaktif yang mengubah judul atau alur cerita menjadi **video animasi 2.5D Hybrid Cutout/Puppet 24 FPS bertema Budaya Minangkabau (*Bakaba*)**, lengkap dengan **latar 2.5D Toon (FLUX background-only + Depth parallax)**, **karakter 2D Skeletal Puppet berkostum Minang**, **Floating Cultural Info Cards**, **Host Tukang Kaba berbingkai Ukiran Minang**, **lip-sync & subtitle per kata (`WordBoundary`)**, **dialek Luhak Nan Tigo**, **cabang interaktif *Kato Nan Ampek***, dan **Cultural X-Ray presisi**.
- **Tema Hackathon:** *Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau*.
- **Branch Kerja Aktif:** **`training`** (bercabang dari `120836b` di `origin/reza`).
- **Batasan Wajib:**
  - **Rp 0 API Key Berbayar** — 100% open-source berjalan di **Google Colab A100 (40GB/80GB)** (fallback L4/T4).
  - **Laptop Klien Low-Spec** — semua inferensi AI berjalan di Colab; laptop lokal hanya menjalankan `local_proxy.py` & browser.
  - **Frontend Final (`Vite + React + Tailwind`)** dibangun saat sesi offline; saat ini pakai `test_client.html` polos untuk menguji semua fitur backend.

---

## 2. Arsitektur Aktif Final (v10)

```
User Input (Judul Cerita / Alur Manual)
   │
   ├─► Live Public Story Research (Wikipedia ID & Wikipedia Baso Minangkabau)
   │     └─ Jika data publik tidak cukup -> return `insufficient_data` -> fallback textarea manual
   │
   ├─► TAHAP 1: Base Qwen2.5-VL-7B (`disable_adapter()`)
   │     └─ Susun 2–6 adegan kronologis (12–22 kata/adegan) + `characters` (cast & kostum Minang)
   │        + `setting_type` + `bg_prompt_en` (positif, tanpa manusia) + `stage_actors` (koreografi puppet)
   │
   ├─► TAHAP 2: Fine-Tuned QLoRA Bakaba v10 (`enable_adapter()`) + RAG Kamus Mini Minang
   │     ├─ Prompt & skema JSON 100% sinkron dengan `build_dataset.py` v10
   │     ├─ Injeksi pasangan kata `minang_glossary` (`dialect_overrides` + `general`)
   │     ├─ Terjemahkan narasi tiap adegan & `branch_choice` ke dialek Agam / Tanah Datar /
   │     │  Limapuluh Kota / Pesisir + Kato Nan Ampek
   │     └─ Minang Quality Gate (deteksi kemiripan dgn Indo > 0.85 -> retry 1x dengan hint dialek)
   │
   ├─► TAHAP 3: 2.5D Toon Background + Depth Parallax + Cultural X-Ray
   │     ├─ Background: `FLUX.1-schnell` Native HD (`1024×576` / `576×1024`, 4-step, background-only,
   │     │              100% prompt positif `< 160` kata agar tak terpotong T5-XXL 256 token!)
   │     ├─ Depth Map : `depth-anything/Depth-Anything-V2-Small-hf` (paralaks 2.5D backward warp,
   │     │              fallback aman ke top-locked Ken Burns jika gagal load)
   │     └─ Cultural X-Ray: Base `Qwen2.5-VL-7B` (`disable_adapter()`) deteksi aset latar +
   │                        koordinat eksak busana karakter puppet!
   │
   ├─► TAHAP 4: 2D Skeletal Puppet Engine (24 FPS) + Voiceover + Video Compositor
   │     ├─ Puppet Rigging (PIL 2x Supersampled, gaya bean-body outline hitam tebal ala Vernalta/@logika.kampung):
   │     │    • 8 kostum Minang (`pemuda_minang`, `saudagar`, `bundo`, `datuak`, `gadis`, `anak_daro`, `pendekar`, `warga`)
   │     │    • 10 aksi (`walk_in`, `walk_across`, `talk`, `wave`, `bow`, `point`, `angry`, `sad_kneel`, `celebrate`, `reconcile_hug`)
   │     │    • 5 ekspresi (`happy`, `neutral`, `sad`, `angry`, `surprised`), auto-blink, lip-sync, bayangan lantai
   │     ├─ Floating Cultural Info Cards (kotak putih outline hitam pop-up Kato Nan Ampek & Idiom)
   │     ├─ Mood Particles (`syahdu`, `ceria`, `tegang`)
   │     ├─ Voice (TEPAT 2 suara kurasi + fonetik Minang ~80+ kata + `WordBoundary` sync):
   │     │    • `datuak` -> `id-ID-ArdiNeural` (`rate="-6%"`, `pitch="-3Hz"`)
   │     │    • `bundo`  -> `id-ID-GadisNeural` (`rate="-6%"`, `pitch="+2Hz"`)
   │     ├─ Host Tukang Kaba Pojok (bingkai Ukiran Minang: `9:16` Kiri Bawah | `16:9` Kanan Bawah)
   │     ├─ Subtitle Viral sinkron per kata (`WordBoundary`, putih tebal + kuning aktif + merah idiom + terjemahan Indo)
   │     └─ Kartu Penutup Infografis Budaya (3.2 dtk)
   │
   └─► Networking Anti-Blokir & Anti-Timeout
         ├─ Colab: FastAPI + Uvicorn (`asyncio.new_event_loop()` Python 3.13) + Pinggy.io SSH Port 443
         ├─ Async Job Queue: `/api/generate-async`, `/api/branch-async`, `/api/jobs/{job_id}`, `/api/jobs/latest`
         └─ Laptop Klien: `python local_proxy.py` (`http://localhost:5500/test_client.html`) injeksi `X-Pinggy-No-Screen: true`
```

---

## 3. Peta File Penting di Repository

| File | Fungsi | Status |
| :--- | :--- | :--- |
| `data/minang_kb.json` | KB Budaya Minang v2.0: 4 dialek, Kato Nan Ampek, 20 petatah-petitih, 16 aset budaya, **RAG `minang_glossary` (~150+ kata)**, **fonetik TTS (~80+ kata)** | v2.0 Aktif |
| `data/build_dataset.py` | Generator & validator dataset v10 (`bakaba_translate_scene` + `bakaba_branch_stylize` — 4 dialek nyata, lintas-domain) | v10 Aktif |
| `data/dataset_bakaba.jsonl` | Dataset siap latih ~260+ baris (tervalidasi JSON, 0 duplikasi dialek, nama tokoh terjaga) | v10 Aktif |
| `colab/01_finetune_bakaba_unsloth.ipynb` | Fine-tuning `Qwen2.5-VL-7B` (A100) / `3B` (T4/L4), `SFTConfig`, *response-only loss*, 90/10 Train/Val split, uji OOD | **Jalankan #1 (~5–7 mnt di A100)** |
| `colab/02_serve_kaba_backend.ipynb` | Backend Server v10 (2-Stage + RAG + FLUX BG HD + Depth Parallax + 2D Puppet + WordBoundary + Pinggy) | **Jalankan #2 (~35–45 dtk/video)** |
| `colab/03_train_minang_visual_lora_a100.ipynb` | Trainer SDXL Visual LoRA (peninggalan v4–v7) | **DEPRECATED** |
| `local_proxy.py` | Local static + reverse proxy port `5500` | Aktif |
| `test_client.html` | HTML tester polos v10 (`puppet_25d` / `fast_storybook`, `localStorage` URL Pinggy, pin X-Ray default hidden) | v10 Aktif |

---

## 4. Kontrak API Backend (FastAPI — v10.0, Port 8000)

- **`GET /api/health`** — Status GPU, VRAM, `version: "10.0"`, `vlm_model`, `keyframe_engine`, `animation_engine`, `depth_parallax_ready`, `rag_glossary_count`, `animation_modes: ["puppet_25d", "fast_storybook"]`, daftar narator (`datuak`, `bundo`).
- **`POST /api/research-story`** — Body: `{"query": "Malin Kundang"}` → `found` atau `insufficient_data`.
- **`POST /api/generate-async`** — Body:
  ```json
  {
    "story_title": "Malin Kundang",
    "story_input": "",
    "dialect": "pesisir",
    "kato_mode": "auto",
    "narrator_character": "datuak",
    "animation_type": "puppet_25d",
    "aspect_ratio": "16:9",
    "num_scenes": 5,
    "enable_branching": true,
    "auto_render_video": true
  }
  ```
  *(Alias lama `wan22_animation` dipetakan ke `puppet_25d`, `fast_cartoon` ke `fast_storybook` demi kompatibilitas.)*
- **`GET /api/jobs/{job_id}`** & **`GET /api/jobs/latest`** — Status & hasil job async.
- **`POST /api/branch-async`** — Body: `{"story_id", "choice_id": "mandaki|sumbang", "narrator_character", "animation_type", "aspect_ratio", "auto_render_video": true}`.
- **`GET /api/kb`** — Data knowledge base (dialek, Kato Nan Ampek, petatah-petitih, aset budaya).
- **`GET /assets/{filename}`** — Static file `.mp4`, `.webp`, dan `.mp3`.

---

## 5. Daftar Pendekatan yang DITOLAK (**JANGAN DIULANG!**)

1. **JANGAN pakai `Wan2.2-TI2V-5B` / `CogVideoX1.5-5B-I2V` untuk animasi karakter kartun 2D:** Model video I2V open-source dilatih mayoritas video live-action/3D sehingga memicu wajah meleleh (*morphing*), tangan distorsi, klip terlalu pendek (3,4 dtk -> efek *ping-pong* jalan mundur), merusak posisi X-Ray, dan terlalu lambat (4–20 mnt) untuk demo lomba. Diganti ke **FLUX 2.5D Toon Background + 2D Skeletal Puppet Rigging Engine (24 FPS)**.
2. **JANGAN masukkan kata larangan/negatif ke *positive prompt* FLUX** (`NO hanfu`, `zero mosques`, `zero umbrellas`, `NO photorealism`): pada diffusion model T5-XXL hal ini justru memicu munculnya objek terlarang & memotong batas 256 token!
3. **JANGAN pakai `SDXL Base 1.0` + `minang_visual_lora`:** CLIP 77 token memotong deskripsi & LoRA foto membakar warna kartun.
4. **JANGAN pakai `facebook/mms-tts-min`:** Pelafalan tidak jelas. Tetap kunci **TEPAT 2 suara Edge-TTS**: `datuak` (`id-ID-ArdiNeural`) & `bundo` (`id-ID-GadisNeural`).
5. **JANGAN gunakan dataset dengan output dialek identik copy-paste** atau mencampur task JSON 2-adegan lama: gunakan dataset v10 yang 100% fokus Stage 2 dengan 4 dialek berbeda nyata + *response-only loss*.
6. **JANGAN jalankan `detect_hotspots_vlm()` tanpa `disable_adapter()`:** QLoRA Bakaba dapat mengganggu format JSON koordinat X-Ray.
7. **JANGAN paksa QLoRA membuat plot & JSON sendirian** atau tambahkan preset hardcode.
8. **JANGAN ubah tunnel ke `trycloudflare.com` atau SSH port 22:** Pertahankan **Pinggy.io Port 443** + **`local_proxy.py`** + **Async Polling**.
9. **JANGAN lupa 2 fix runtime Colab Python 3.13:**
   - Baris #1 Sel 1 **wajib** `!pip install -q --upgrade "protobuf>=7.36.1" sentencepiece` *sebelum* `import google.colab`.
   - Uvicorn di thread daemon **wajib** memakai `asyncio.new_event_loop()` + `uvicorn.Server(config).serve()`.

---

## 6. Aturan Kerja Wajib

1. **JANGAN pernah `git commit` atau `git push` otomatis!** Tunggu verifikasi & perintah eksplisit user.
2. **Selalu bekerja di branch `training`**, dan jangan fallback diam-diam ke file dataset lama di branch `reza`.
3. **Preferensi UI/Output terkunci:** X-Ray pin default *hidden* (`showPins = false`), Host Tukang Kaba otomatis (`9:16` Kiri Bawah, `16:9` Kanan Bawah), 2 narator (`datuak`/`bundo`), rasio `16:9` & `9:16`.

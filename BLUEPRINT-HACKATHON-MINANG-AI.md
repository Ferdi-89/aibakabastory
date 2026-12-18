# Blueprint Hackathon: KabaAI — Interactive Minang Storyteller-to-Video

> **Target:** Deadline Besok | **Budget API:** Rp 0 (100% Google Colab Pro, tanpa API Key berbayar) | **Laptop Client:** Aman untuk laptop kentang (RAM 4–8 GB, tanpa GPU)
>
> **Strategi Aturan Offline:**
> - **Malam Ini:** Riset, Cultural Knowledge Base (`minang_kb.json`), Fine-Tuning & Backend FastAPI di Colab Pro + Kontrak JSON.
> - **Besok (Sesi Offline):** Bangun Frontend Interaktif (`Vite + React + Tailwind`), integrasi API, pengujian, dan pitching.

---

## 1. Pitch Singkat & Pembeda Utama

**Masalah:** AI generatif global sering mengalami **halusinasi budaya**—Rumah Gadang digambar mirip Joglo, busana adat tidak sesuai pakem, dan bahasa Minang terdengar kaku seperti terjemahan mesin.

**Solusi:** **KabaAI** adalah platform Generative AI multimodal yang mengubah cerita rakyat/teks sejarah menjadi **dongeng visual interaktif** bergaya tradisi lisan **Bakaba**, dikunci oleh **4 Cultural Guardrails**:
1. **RAG + Fine-Tuned *Kato Nan Ampek* Engine:** Memahami tata krama bertutur (*Mandaki, Manurun, Mandata, Malereang*) dan mengambil *petatah-petitih* asli dari basis pengetahuan terverifikasi (anti-pepatah palsu).
2. **Mode Dialek *Luhak Nan Tigo*:** Menyesuaikan nuansa kosakata & lanskap daerah (Agam/Bukittinggi, Tanah Datar, Limapuluh Kota/Payakumbuh, Pesisir/Padang).
3. **Visual Cultural Guardrail:** Prompt arsitektur & busana adat terstruktur (*Atap Bagonjong, Baju Kurung Basiba, Suntiang, Saluak, Ukiran Pucuak Rabuang*) + opsional LoRA/IP-Adapter.
4. **Interactive Cultural X-Ray & *Choose-Your-Own-Adat*:** Pengguna bisa mengklik objek adat di gambar & kata kiasan di subtitle untuk melihat filosofinya, lalu memilih respon *Kato Nan Ampek* di tengah cerita untuk mengubah alur!

---

## 2. Arsitektur Teknis (100% Colab Pro, Zero API Key)

Seluruh komputasi AI dijalankan di **1x GPU T4 (15 GB VRAM)** di Google Colab (gratis/standar) tanpa perlu GPU premium L4/A100. Laptop hanya membuka web frontend yang ringan (~150–300 MB RAM).

```mermaid
flowchart LR
    subgraph Laptop["Laptop Client (Ringan / Tanpa GPU)"]
        FE["Frontend Web\nVite + React + Tailwind\n(Motion Story-Player + X-Ray)"]
    end

    subgraph Colab["Google Colab (GPU T4 15GB VRAM)"]
        API["FastAPI Server\n+ Cloudflare Tunnel"]
        KB["RAG: minang_kb.json\n(Petatah-petitih, Dialek, Objek Adat)"]
        VLM["Qwen2.5-VL-3B (4-bit)\n1. Story & Kato Nan Ampek\n2. Deteksi Hotspot X-Ray"]
        IMG["SDXL-Lightning (4-Step FP16)\nCPU Offload + Visual Guardrail"]
        TTS["TTS CPU (0 GB VRAM)\nmms-tts-min & edge-tts"]
    end

    FE <-->|"HTTPS JSON + Asset URL"| API
    API --> KB
    KB --> VLM
    VLM -->|"Visual Prompts"| IMG
    IMG -->|"Gambar Scene"| VLM
    VLM -->|"Narasi Minang"| TTS
    IMG & TTS & VLM --> API
```

### Anggaran VRAM di Google Colab T4 (15 GB — Aman Tanpa OOM!)

| Komponen | Model | Lokasi | VRAM | Kecepatan |
| :--- | :--- | :--- | :--- | :--- |
| **Story Engine + Deteksi Hotspot (2-in-1)** | `Qwen2.5-VL-3B-Instruct` (4-bit Unsloth + QLoRA *Bakaba*) | GPU T4 | **~2.8 GB** | ~3–5 dtk/call |
| **Visual Ilustrasi Dongeng** | `SDXL-Lightning` (4-step, FP16, 896×512) + `enable_model_cpu_offload()` | GPU T4 (Offload) | **~5.5 GB peak** | ~4–6 dtk/gambar |
| **Voice-Over Minang** | `facebook/mms-tts-min` *(khusus Minang)* **+** `edge-tts` *(dongeng hangat, gratis tanpa key)* | CPU Colab | **0 GB** | <1 dtk/scene |
| **Musik Latar Adat** | 3 loop lokal di Frontend (*Saluang syahdu, Talempong ceria, Rabab tegang*) + Web Audio *auto-ducking* | Browser | **0 GB** | Instan |
| **Buffer PyTorch & KV Cache** | — | GPU T4 | **~1.5 GB** | — |
| **TOTAL PUNCAK** | — | **Colab T4 (15 GB)** | **~9.8 GB** | **~15–20 dtk/cerita** |

> **Kenapa `Qwen2.5-VL-7B` dipakai 2-in-1?**
> Menggantikan kombinasi LLM terpisah + GroundingDINO. Selain hemat VRAM, `Qwen2.5-VL` jauh lebih akurat mendeteksi objek budaya Minang (*Atap Gonjong, Suntiang, Baju Kurung Basiba*) karena mengerti deskripsi visual detail, bukan sekadar label COCO bahasa Inggris.

---

## 3. Ruang Lingkup Fitur (Prioritas Anti-Over-Scope)

### P0 — Wajib Jalan (MVP Inti)
1. **Input Cerita & Kontrol Budaya:**
   - Input cerita bebas **atau** 3 preset instan (*Malin Kundang, Cindua Mato, Siti Nurbaya*).
   - Pilih Dialek *Luhak Nan Tigo* (Agam, Tanah Datar, Limapuluh Kota, Pesisir).
   - Pilih gaya tutur *Kato Nan Ampek* (otomatis per tokoh atau mode belajar).
   - Pilih suara narator: **Minang Asli (`mms-tts-min`)** atau **Narator Hangat (`edge-tts` + fonetik Minang)**.
2. **Motion Story-Player (Tanpa Render Video Berat):**
   - Putar 4 scene berurutan dengan animasi CSS *Ken Burns* (slow zoom & pan 60fps).
   - Audio voice-over sinkron + musik latar *Saluang/Talempong* otomatis mengecil (*auto-ducking*) saat narator berbicara.
   - **Dual Subtitle:** Bahasa Minang (atas) + Bahasa Indonesia (bawah), bisa di-toggle.
3. **Interactive Cultural X-Ray:**
   - Pin hotspot berkedip lembut di koordinat `(x%, y%)` di atas gambar. Klik pin -> player otomatis *pause* & muncul kartu filosofi adat.
   - Kata kiasan/*petatah-petitih* di subtitle diberi sorotan emas. Klik kata -> *pause* & muncul arti filosofisnya.
4. **Galeri Cadangan (*Pre-Generated Presets*):**
   - 2–3 cerita yang sudah dirender penuh dan disimpan lokal agar demo tetap 100% jalan walau WiFi lokasi atau Colab sempat putus.

### P1 — Fitur "Wow" Buat Juri (Dikerjakan Setelah P0 Jalan)
5. **1 Titik Cabang (*Choose-Your-Own-Adat*):**
   - Setelah Scene 2 selesai, cerita berhenti dan memunculkan 2 pilihan respon tokoh:
     - **Opsi A (*Kato Mandaki* — Santun sesuai adat)** -> Scene 3–4 berakhir harmonis/berkah.
     - **Opsi B (*Kato Kasar / Sumbang*)** -> Muncul catatan edukasi *Sumbang Duo Baleh* & akhir cerita berubah.
6. **Tab Komparasi *"AI Umum vs KabaAI"*:**
   - Tampilan *side-by-side* yang membandingkan hasil AI generik (Rumah Gadang salah bentuk, bahasa Minang kaku) vs hasil KabaAI. Senjata utama saat presentasi!
7. **Koleksi *"Kartu Pusako"*:**
   - Pure frontend (`localStorage`): mencatat objek adat & *petatah-petitih* yang berhasil di-inspect pengguna selama menonton.

### P2 — Bonus (Skip Jika Waktu Mepet)
- Export file `.mp4` via FFmpeg di Colab.
- Training Visual LoRA SDXL (hanya jika sudah punya 15–20 foto bersih Rumah Gadang & busana adat malam ini; jika belum, cukup gunakan **Cultural Visual Prompt Guardrail**).

---

## 4. Kontrak API & Skema JSON Final

> Frontend dan Backend wajib mengikuti format ini agar bisa dikerjakan paralel tanpa bentrok.

### Daftar Endpoint Backend (FastAPI di Colab)

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Cek status server & model yang siap di GPU |
| `GET` | `/api/presets` | Ambil daftar 2–3 cerita *pre-generated* (cadangan demo & contoh instan) |
| `POST` | `/api/generate` | Generate cerita awal (Scene 1–2 + titik cabang *Kato Nan Ampek*, atau langsung 4 scene) |
| `POST` | `/api/branch` | Generate lanjutan Scene 3–4 berdasarkan pilihan *Kato Nan Ampek* user |
| `GET` | `/assets/{filename}` | Serve file gambar (`.webp`/`.jpg`) dan audio (`.wav`/`.mp3`) hasil generate |

### Request: `POST /api/generate`
```json
{
  "story_input": "Kisah seorang anak muda dari Agam yang hendak merantau meninggalkan ibunya di Rumah Gadang.",
  "dialect": "agam",
  "kato_mode": "auto",
  "voice_engine": "mms_min",
  "enable_branching": true
}
```

### Response: `POST /api/generate`
```json
{
  "story_id": "kaba_20261218_001",
  "title": "Pasan Bundo di Bawah Atok Gonjong",
  "dialect": "Agam (Bukittinggi)",
  "petatah_petitih_used": {
    "text": "Dima bumi dipijak, di sinan langik dijunjuang",
    "meaning": "Di mana pun kita merantau, hormatilah adat dan aturan setempat."
  },
  "scenes": [
    {
      "scene_id": 1,
      "mood": "syahdu",
      "kato_type": "Kato Mandaki",
      "image_url": "/assets/kaba_001_scene1.webp",
      "audio_url": "/assets/kaba_001_scene1.wav",
      "duration_sec": 9.5,
      "narration_minang": "Di bawah atok gonjong nan manjulang, Bundo Kanduang mananti anak nan ka marantau.",
      "narration_indonesia": "Di bawah atap gonjong yang menjulang, Bundo Kanduang menanti anak yang hendak merantau.",
      "hotspots": [
        {
          "id": "hs_1",
          "x": 48,
          "y": 28,
          "asset_name": "Atap Gonjong Rumah Gadang",
          "category": "Arsitektur",
          "philosophy": "Bentuk melengkung tajam menyerupai tanduk kerbau, melambangkan kemenangan (Tambo) serta hubungan vertikal kepada Tuhan dan horizontal kepada sesama."
        },
        {
          "id": "hs_2",
          "x": 62,
          "y": 68,
          "asset_name": "Baju Kurung Basiba",
          "category": "Busana Adat",
          "philosophy": "Potongan longgar dengan kain siba di sisi ketiak yang melambangkan kelapangan dada dan kesopanan perempuan Minangkabau."
        }
      ],
      "idioms": [
        {
          "word": "marantau",
          "meaning": "Tradisi pergi keluar kampung halaman untuk menuntut ilmu dan kemandirian sebelum kembali membangun nagari."
        },
        {
          "word": "Bundo Kanduang",
          "meaning": "Sosok ibu bijaksana dan pemegang marwah kaum dalam sistem kekerabatan matrilineal Minangkabau."
        }
      ]
    }
  ],
  "branch_choice": {
    "prompt_minang": "Bundo manasihati supayo indak malupokan kampuang. Baa caro Buyuang manjawek?",
    "prompt_indonesia": "Ibu menasihati agar tidak melupakan kampung halaman. Bagaimana Buyung menjawab?",
    "options": [
      {
        "choice_id": "mandaki",
        "label": "Kato Mandaki (Santun)",
        "text_minang": "Ampun Bundo, pasan Bundo ka denai pacik taguah di rantau.",
        "text_indonesia": "Mohon izin Bundo, pesan Bundo akan saya pegang teguh di perantauan."
      },
      {
        "choice_id": "sumbang",
        "label": "Kato Sumbang (Kurang Sopan)",
        "text_minang": "Alah lah Mak, ambo lah gadang, indak paralu diaja juo!",
        "text_indonesia": "Sudahlah Mak, saya sudah besar, tidak perlu diajari terus!"
      }
    ]
  }
}
```

### Request: `POST /api/branch`
```json
{
  "story_id": "kaba_20261218_001",
  "choice_id": "mandaki"
}
```
*(Mengembalikan `scenes` lanjutan untuk Scene 3–4 + `moral_feedback` edukasi Kato Nan Ampek / Sumbang Duo Baleh).*

---

## 5. Struktur Folder Proyek

```text
Hackhaton TI/
├── BLUEPRINT-HACKATHON-MINANG-AI.md     # Dokumen ini (untuk koordinasi tim)
├── data/
│   ├── minang_kb.json                   # Knowledge base: petatah-petitih, dialek, objek adat
│   ├── dataset_bakaba.jsonl             # 100-150 sampel terkurasi untuk fine-tune Qwen2.5
│   └── presets/                         # 2-3 cerita pre-generated (JSON + gambar + audio backup)
├── colab/
│   ├── 01_finetune_bakaba_unsloth.ipynb # Notebook fine-tuning QLoRA (15 menit di L4)
│   └── 02_serve_kaba_backend.ipynb      # Notebook server FastAPI + Qwen2.5-VL + SDXL + TTS + Tunnel
└── frontend/                            # Dikerjakan besok saat sesi offline (Vite + React + Tailwind)
    ├── public/audio/                    # Loop musik: saluang.mp3, talempong.mp3, rabab.mp3
    └── src/
        ├── components/
        │   ├── StoryForm.jsx            # Input cerita + dialek + preset
        │   ├── MotionPlayer.jsx         # Ken Burns player + audio auto-ducking + subtitle
        │   ├── CulturalXRayOverlay.jsx  # Pin hotspot & modal filosofi
        │   ├── BranchChoiceModal.jsx    # Pilihan Kato Nan Ampek (P1)
        │   ├── CompareMode.jsx          # Tab AI Biasa vs KabaAI (P1)
        │   └── PusakoCollection.jsx     # Kartu koleksi literasi (P1)
        └── services/api.js              # Client ke Cloudflare Tunnel / Mock fallback
```

---

## 6. Pembagian Tugas Tim (Rekomendasi 2–3 Orang)

| Peran | Malam Ini (Persiapan) | Besok (Sesi Offline) |
| :--- | :--- | :--- |
| **AI & Colab Engineer** | Buat `01_finetune_bakaba_unsloth.ipynb` & `02_serve_kaba_backend.ipynb` (FastAPI + Qwen2.5-VL + SDXL-Lightning + TTS + Cloudflare Tunnel). Tes endpoint via Swagger. | Nyalakan server Colab Pro, pantau tunnel & VRAM, bantu integrasi API, generate 2–3 cerita backup ke `presets/`. |
| **Data Budaya & Pitch Lead** | Kurasi `minang_kb.json` (petatah-petitih, dialek *Luhak Nan Tigo*, 15–20 objek adat) & validasi bahasa Minang pada dataset. Cari 3 loop audio bebas royalti (*Saluang, Talempong, Rabab*). | Siapkan konten Tab Komparasi (*AI Biasa vs KabaAI*), siapkan slide/alur demo 3 menit, QA keautentikan bahasa & budaya. |
| **Frontend Engineer** | Review kontrak JSON & wireframe ringan saja *(kode frontend ditahan untuk sesi offline)*. | Bangun seluruh UI di `frontend/` (`Vite + React + Tailwind`), hubungkan ke API, pastikan mulus di laptop presentasi. |

*(Jika tim hanya 2 orang: gabungkan peran **Data Budaya & Frontend** atau **AI & Data Budaya**).*

---

## 7. Timeline Eksekusi (Realistis Sampai Demo)

### Malam Ini (~3–4 Jam)
- **Jam 1:** Finalisasi `minang_kb.json` (kamus budaya + visual guardrail) & `dataset_bakaba.jsonl` (100–150 contoh).
- **Jam 2:** Jalankan `01_finetune_bakaba_unsloth.ipynb` di Colab Pro (~15–20 menit) & simpan adapter ke Google Drive.
- **Jam 3–4:** Jalankan `02_serve_kaba_backend.ipynb`, uji `/api/generate` & `/api/branch` sampai keluar JSON + gambar + audio + koordinat hotspot yang valid. Simpan 1–2 hasil JSON sebagai contoh untuk frontend besok.

### Besok — Sesi Offline
- **2–3 Jam Pertama (P0):** Setup `Vite + React + Tailwind`, bangun **StoryForm**, **MotionPlayer** (Ken Burns + Audio + Dual Subtitle), dan **CulturalXRayOverlay**. Tes dulu pakai data mock/preset agar tidak terhambat jaringan.
- **1–2 Jam Berikutnya (P1 + Integrasi):** Sambungkan ke URL Cloudflare Tunnel Colab, tambahkan **BranchChoiceModal (*Kato Nan Ampek*)**, **CompareMode**, dan **PusakoCollection**.
- **1 Jam Terakhir (Lock & Rehearsal):**
  - Generate 2–3 cerita terbaik dan simpan ke galeri `presets/` (backup anti-gagal).
  - Latihan demo 3 menit: **Masalah (Tab Komparasi) -> Live Generate 1 Cerita -> Klik Hotspot X-Ray -> Pilih Cabang Kato Nan Ampek -> Penutup Dampak Literasi.**

---

## 8. Checklist Anti-Panik Saat Presentasi

- [ ] **Colab Anti-Idle:** Pastikan tab Colab aktif 15 menit sebelum giliran demo & sudah tes `GET /api/health`.
- [ ] **Plan B Instan:** Galeri *Pre-Generated* berisi 3 cerita penuh (gambar + audio lokal) siap diputar 1 klik jika internet ruangan mendadak putus.
- [ ] **Audio Cek:** Tes volume *voice-over* vs *backsound* Saluang/Talempong di speaker ruangan sebelum tampil.
- [ ] **Bukti Teknis Siap Tampil:** Buka tab notebook fine-tuning Unsloth (loss curve / log training) di browser sebagai bukti jika juri menanyakan proses AI custom.

# KabaAI — Interactive AI Minang Storyteller-to-Video (Konsep Final v10 — Hackathon)

**Tema:** Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau  
**Target Infrastruktur:** **100% Rp 0 API Key** — Google Colab (**GPU A100 40GB/80GB**, fallback L4/T4) + FastAPI + Pinggy.io Tunnel Port 443 + `local_proxy.py` + Web Frontend Ringan (`Vite + React + Tailwind`, aman di laptop RAM 4–8 GB tanpa GPU)

---

## 1. Deskripsi Konsep (1 Kalimat Pitching)

> *"KabaAI adalah platform Generative AI multimodal interaktif yang mengubah cerita rakyat atau teks sejarah apa pun menjadi **video animasi 2.5D Hybrid Cutout/Puppet** bertema budaya Minangkabau secara otomatis (~35–45 detik di A100)—lengkap dengan gaya bertutur tradisi lisan **Bakaba** hasil fine-tuning QLoRA v10 + **RAG Kamus Mini Minang–Indonesia**, tata krama **Kato Nan Ampek** bercabang, sulih suara (**voice-over**) Bahasa Minang tersinkronisasi per kata, **Floating Cultural Info Cards**, latar 2.5D Toon bebas halusinasi, serta fitur **Interactive Cultural X-Ray**."*

---

## 2. Masalah & 4 Pilar *Cultural Guardrails* (Pembeda dari AI Umum)

AI generatif umum (ChatGPT, Midjourney, video I2V open-source) sering mengalami **halusinasi budaya dan distorsi visual**: Rumah Gadang berubah jadi Joglo, busana Melayu-Minang berubah menjadi hanfu/kimono, karakter kartun meleleh (*morphing*) saat dianimasikan AI video, dan bahasa Minang terdengar kaku seperti terjemahan mesin. **KabaAI v10** mengunci keautentikan lewat 4 lapis pengaman:

1. **2-Stage LLM + QLoRA *Bakaba* v10 + RAG Kamus Mini Minang (`minang_kb.json`):**
   - **Stage 1** (`Qwen2.5-VL-7B` base, `disable_adapter()`): meriset cerita publik (Wikipedia ID/Minang) lalu menyusun kronologi 2–6 adegan (12–22 kata/adegan), pemeran, latar, dan koreografi aksi.
   - **Stage 2** (`QLoRA Bakaba v10`, `enable_adapter()`, ~260+ sampel 4 dialek nyata lintas-domain) + **RAG Kamus Mini Minang–Indonesia (~150+ kata & override dialek)** + *Minang Quality Gate*: menerjemahkan & menggayakan narasi serta cabang *Kato Nan Ampek* ke Baso Minangkabau autentik tanpa mengarang pepatah palsu.
2. **Mesin *Kato Nan Ampek* + *Choose-Your-Own-Adat* (Branching Interaktif):**
   - Menyesuaikan tingkat tutur (*Kato Mandaki, Manurun, Mandata, Malereang*) beserta **Floating Cultural Info Cards** yang muncul tepat saat adegan berjalan.
   - Di akhir cerita pembuka, pengguna **memilih respon tokoh** (*Kato Mandaki* santun vs *Sumbang Kato*) yang menghasilkan adegan penutup baru + edukasi *Sumbang Duo Baleh*.
3. **Mode Dialek *Luhak Nan Tigo* (+ Rantau Pesisir):**
   - Mendukung variasi kosakata, kata ganti, partikel, dan lanskap **Agam (Bukittinggi)**, **Tanah Datar (Pagaruyung)**, **Limapuluh Kota (Harau)**, dan **Pesisir (Padang)** dengan 4 dialek berbeda nyata di dataset & RAG.
4. **2.5D Hybrid Cutout/Puppet Engine + *Interactive Cultural X-Ray*:**
   - **Latar belakang 2.5D Toon (tanpa manusia)** dirender `FLUX.1-schnell` pada resolusi native HD (`1024×576` / `576×1024`, 100% prompt positif `< 180` kata) + `Depth-Anything-V2-Small` untuk paralaks 2.5D halus.
   - **Karakter 2D Skeletal Puppet (24 FPS, 2x Supersampled PIL)** bergaya *bean-body* outline hitam tebal (terinspirasi *Vernalta* / *@logika.kampung*) dengan kostum adat Minang modular — **0% wajah meleleh, 0% tangan cacat, 0% jalan mundur (rewind)**.
   - **Pin X-Ray presisi:** `Qwen2.5-VL-7B` (`disable_adapter()`) mendeteksi objek latar + koordinat eksak kostum puppet (default *hidden* sampai diaktifkan).

---

## 3. Arsitektur Teknis v10 (100% Open-Source di Google Colab A100, Rp 0 API Key)

Seluruh komputasi AI dijalankan di Google Colab A100 (40GB/80GB, fallback L4/T4). Laptop klien cukup menjalankan `local_proxy.py` dan browser ringan.

| Tahap | Teknologi / Model | Peran Utama | Estimasi Waktu (A100) |
| :--- | :--- | :--- | :--- |
| **1. Plot & Koreografi (Stage 1)** | `Qwen2.5-VL-7B-Instruct` (`disable_adapter()`) + Riset Wikipedia ID/Minang | Alur kronologis 2–6 adegan (12–22 kata), cast karakter, prompt latar positif, koreografi puppet & deteksi X-Ray latar | ~4–6 dtk |
| **2. Dialek Bakaba (Stage 2)** | **QLoRA Bakaba v10** (`enable_adapter()`) + **RAG Kamus Mini Minang** | Narasi Baso Minang 4 dialek nyata, *Kato Nan Ampek*, idiom, `branch_choice`, & Minang Quality Gate | ~6–8 dtk |
| **3. Latar 2.5D Toon + Paralaks** | `FLUX.1-schnell` (4-step, HD `1024×576`/`576×1024`, *background-only*) + `Depth-Anything-V2-Small` | Latar bersih tanpa manusia/anatomi cacat + depth map untuk gerak kamera paralaks 2.5D halus | ~15–20 dtk (5 adegan) |
| **4. Animasi Karakter & Cards** | **2D Skeletal Puppet Rigging Engine** (PIL 2x supersampled, 24 FPS) | 8 kostum Minang modular (`pemuda_minang`, `saudagar`, `bundo`, `datuak`, `gadis`, `anak_daro`, `pendekar`, `warga`), 10 aksi gerak, 5 ekspresi, blink, lip-sync, bayangan lantai, & **Floating Cultural Cards** | ~8–12 dtk |
| **5. Voice-Over & Kompositor** | `edge-tts` (`id-ID-ArdiNeural` & `id-ID-GadisNeural`) `WordBoundary` + Fonetik Minang (~80+ kata) + FFmpeg H.264/AAC | Tepat 2 suara kurasi (*Datuak* & *Bundo*), subtitle sinkron per kata, Host Tukang Kaba berbingkai Ukiran Minang, & kartu penutup infografis (3,2 dtk) | ~5–8 dtk |

**Total Estimasi Generate 5 Adegan Penuh:** **~35–45 detik** (layak *live demo* di depan juri!).

---

## 4. Fitur Utama yang Didemokan ke Juri

### Wajib Jalan (MVP)
- **Form Input & Riset Publik Otomatis:** Ketik judul cerita rakyat (*Malin Kundang, Sabai Nan Aluih, Siti Nurbaya, Cindua Mato*, dll.) -> riset Wikipedia ID/Minang otomatis dengan fallback alur manual (**0% preset hardcode**).
- **2.5D Hybrid Video Player:** Animasi puppet 24 FPS di atas latar paralaks 2.5D, dual subtitle Minang–Indo sinkron per kata (*WordBoundary*), **Floating Cultural Info Cards**, Host Tukang Kaba berbingkai Ukiran Minang (`9:16` Kiri Bawah, `16:9` Kanan Bawah), dan kartu penutup infografis.
- **Interactive Cultural X-Ray:** Pin objek adat latar & kostum puppet akurat (default tersembunyi agar video bersih; klik tombol *toggle* untuk menampilkan & *inspect* filosofi).
- **Kualitas Bahasa & Evaluasi Transparan:** Kurva *Train vs Validation Loss* QLoRA v10 + uji generalisasi cerita *out-of-distribution* (OOD) pada 2 dialek berbeda.

### Fitur "Wow" Pembeda
- **Branching *Choose-Your-Own-Adat*:** Pilihan respon *Kato Nan Ampek* (*Mandaki* vs *Sumbang*) yang langsung menghasilkan 1 adegan penutup baru + render ulang MP4 (~15–20 dtk).
- **Tab Komparasi *"AI Generik vs KabaAI"*:** Bukti *side-by-side* keunggulan guardrail budaya & bebas distorsi visual.
- **Koleksi *"Kartu Pusako"*:** Gamifikasi ringan di browser (`localStorage`) pada Frontend Final (`Vite + React + Tailwind`).

---

## 5. Status & Strategi Demo Hackathon

- **Branch Kerja Aktif:** `training` (perubahan kode lokal siap direview user sebelum commit/push).
- **Notebook Aktif (Cukup 2 Notebook):**
  1. `colab/01_finetune_bakaba_unsloth.ipynb` — Training QLoRA v10 (`SFTConfig`, *response-only loss*, 90/10 split, grafik Train vs Eval Loss, uji OOD).
  2. `colab/02_serve_kaba_backend.ipynb` — Backend Server FastAPI v10 + Pinggy.io Port 443.
  *(Notebook `03_train_minang_visual_lora_a100.ipynb` sudah deprecated.)*

### Alur Demo 3 Menit di Depan Juri
1. **0:00 – 0:40 (Masalah & Bukti):** Tunjukkan perbedaan AI umum (halusinasi Rumah Gadang, karakter meleleh di I2V, bahasa kaku) vs **KabaAI v10** (2.5D Hybrid Cutout + 4 Cultural Guardrails + kurva Train/Val QLoRA v10).
2. **0:40 – 1:40 (Live Generate ~40 dtk):** Masukkan judul cerita (mis. *Malin Kundang* atau *Sabai Nan Aluih*), pilih dialek & narator (*Datuak* / *Bundo*). Selama ~40 detik proses async progress bar, jelaskan pipeline 2-Stage + RAG Kamus + FLUX Background + 2D Puppet Engine.
3. **1:40 – 2:30 (Interaksi Aktif):** Putar video MP4 24 FPS -> tunjukkan *Floating Cultural Cards* & subtitle sinkron per kata -> aktifkan **Pin Cultural X-Ray** -> klik *Kato Nan Ampek* cabang penutup.
4. **2:30 – 3:00 (Penutup):** Tunjukkan **Kartu Penutup Infografis** & potensi pengembangan literasi budaya Nusantara lainnya.

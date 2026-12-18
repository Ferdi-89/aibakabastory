# KabaAI — Interactive AI Minang Storyteller-to-Video (Konsep Final Hackathon)

**Tema:** Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau  
**Target Infrastruktur:** **100% Rp 0 API Key** — Google Colab (**GPU T4 15 GB**, puncak VRAM ~9,8 GB) + FastAPI + Cloudflare Tunnel + Web Frontend Ringan (`Vite + React + Tailwind`, aman di laptop RAM 4–8 GB tanpa GPU)

---

## 1. Deskripsi Konsep (1 Kalimat Pitching)

> *"KabaAI adalah platform Generative AI multimodal interaktif yang mengubah cerita rakyat atau teks sejarah menjadi dongeng visual bernuansa budaya Minangkabau secara otomatis—lengkap dengan gaya bertutur tradisi lisan **Bakaba**, tata krama **Kato Nan Ampek** yang bisa dipilih alurnya, sulih suara (**voice-over**) Bahasa Minang, ilustrasi arsitektur & busana adat anti-halusinasi, serta fitur **Interactive Cultural X-Ray** agar generasi muda aktif belajar filosofi budaya."*

---

## 2. Masalah & 4 Pilar *Cultural Guardrails* (Pembeda dari AI Umum)

AI generatif umum (ChatGPT, Midjourney, dll.) sering mengalami **halusinasi budaya**: Rumah Gadang digambar mirip Joglo Jawa, busana adat bercampur kebaya/batik generik, dan bahasa Minang terdengar kaku seperti terjemahan mesin. **KabaAI** mengunci autentisitas lewat 4 lapisan pengaman:

1. **Fine-Tuned LLM *Bakaba* + RAG Terverifikasi (`minang_kb.json`):**
   - Model `Qwen2.5-VL-3B` di-*fine-tune* dengan QLoRA Unsloth (120 sampel *Bakaba* + *Kato Nan Ampek*) dan dipadukan dengan basis pengetahuan terverifikasi (20 *petatah-petitih* asli & 16 objek adat) agar AI **tidak mengarang pepatah palsu**.
2. **Mesin *Kato Nan Ampek* + *Choose-Your-Own-Adat* (Branching Interaktif):**
   - AI menyesuaikan tingkat tutur secara otomatis (*Kato Mandaki, Manurun, Mandata, Malereang*).
   - Di tengah cerita (setelah Scene 2), cerita berhenti dan pengguna **memilih respon tokoh** (*Kato Mandaki* yang santun vs *Sumbang Kato*). Pilihan ini menentukan akhir cerita + memunculkan edukasi *Sumbang Duo Baleh*.
3. **Mode Dialek *Luhak Nan Tigo* (+ Rantau Pesisir):**
   - Pengguna dapat memilih asal daerah cerita (**Agam/Bukittinggi, Tanah Datar, Limapuluh Kota/Payakumbuh, Pesisir/Padang**) sehingga nuansa kosakata dan lanskap alam visual (*Ngarai Sianok, Pagaruyung, Lembah Harau, Pantai Pesisir*) ikut menyesuaikan.
4. **Visual Guardrail + *Interactive Cultural X-Ray*:**
   - Prompt visual dikunci ke pakem arsitektur & busana asli (*Atap Bagonjong, Baju Kurung Basiba, Tikuluak Tanduak, Suntiang, Saluak, Ukiran Pucuak Rabuang, Rangkiang, Marawa*).
   - Objek adat di gambar dan kata kiasan emas di subtitle **bisa diklik langsung** (*auto-pause*) untuk membedah filosofinya dan mengoleksi **Kartu Pusako**.

---

## 3. Arsitektur Teknis Ringan (Muat di 1x GPU T4 15 GB, Rp 0 API Key)

Seluruh komputasi AI dijalankan di cloud (Google Colab T4). Laptop hanya menjalankan browser ringan (~150–300 MB RAM).

| Tahap | Teknologi / Model | Lokasi | VRAM | Fungsi Utama |
| :--- | :--- | :--- | :--- | :--- |
| **1. Story Engine + Deteksi Hotspot (2-in-1)** | `Qwen2.5-VL-3B-Instruct` (4-bit Unsloth + QLoRA *Bakaba*) + RAG `minang_kb.json` | GPU T4 | **~2,8 GB** | Membuat naskah *Bakaba*, dialek, *Kato Nan Ampek*, cabang cerita, **sekaligus** mendeteksi koordinat `(x%, y%)` objek adat di gambar (*menggantikan GroundingDINO*). |
| **2. Visual Generator** | `SDXL-Lightning` (4-Step FP16, `896×512`) + `enable_model_cpu_offload()` | GPU T4 (Offload) | **~5,5 GB peak** | Menghasilkan ilustrasi buku dongeng 2D autentik Minang dalam ~4–6 detik/gambar tanpa OOM. |
| **3. Voice-Over Minang** | `facebook/mms-tts-min` (model resmi Meta khusus Bahasa Minang) + `edge-tts` (*opsional narator hangat*) | CPU Colab | **0 GB** | Membacakan narasi Bahasa Minang (<1 detik/scene, gratis tanpa API key). |
| **4. Motion Story-Player & Musik Adat** | Frontend `Vite + React + Tailwind` (CSS *Ken Burns* + Web Audio *auto-ducking*) | Browser Laptop | **0 GB** | Memutar cerita secara instan (~15–20 detik total) dengan animasi halus 60fps, dual subtitle Minang–Indo, hotspot interaktif, dan backsound *Saluang / Talempong / Rabab*. |

**Total Puncak VRAM:** **~9,8 GB / 15 GB T4** (aman, cepat, tanpa biaya API).

---

## 4. Fitur Utama yang Akan Didemokan ke Juri

### Wajib Jalan (MVP)
- **Form Input & Preset Instan:** Ketik cerita bebas atau pilih cerita rakyat (*Malin Kundang, Cindua Mato, Pasan Bundo*) + pilih Dialek *Luhak Nan Tigo* + pilih Suara Narator.
- **Motion Story-Player:** Animasi zoom/pan halus, dual subtitle (Minang & Indonesia), musik latar adaptif (*Saluang syahdu / Talempong ceria / Rabab tegang*) yang otomatis mengecil saat narator berbicara.
- **Interactive Cultural X-Ray:** Pin hotspot berkedip di atas gambar + sorotan emas pada kata kiasan di subtitle; klik -> *pause* otomatis + kartu filosofi adat.
- **Galeri Backup (*Pre-Generated*):** 2–3 cerita tersimpan siap putar 1 klik sebagai cadangan instan anti-WiFi lemot saat demo.

### Fitur "Wow" Pembeda
- **Branching *Choose-Your-Own-Adat*:** Pilihan respon *Kato Nan Ampek* di tengah cerita yang mengubah ending & memberi *feedback* moral.
- **Tab Komparasi *"AI Generik vs KabaAI"*:** Bukti *side-by-side* yang langsung memperlihatkan bagaimana KabaAI mengatasi halusinasi budaya AI umum.
- **Koleksi *Kartu Pusako*:** Gamifikasi ringan di browser yang mencatat objek budaya & *petatah-petitih* yang berhasil ditemukan user.

---

## 5. Status Progress & Pembagian Kerja (Patuh Aturan Offline)

### Sudah Selesai Disiapkan (Fondasi AI & Backend — Malam Ini)
- [x] Basis pengetahuan budaya terverifikasi (`data/minang_kb.json`)
- [x] Dataset fine-tuning 120 sampel *Bakaba* + *Kato Nan Ampek* (`data/dataset_bakaba.jsonl`)
- [x] Notebook Fine-Tuning QLoRA di Colab T4 (`colab/01_finetune_bakaba_unsloth.ipynb`)
- [x] Notebook Backend FastAPI + Cloudflare Tunnel (`colab/02_serve_kaba_backend.ipynb`)
- [x] Data *mock* terstruktur sesuai kontrak API (`data/presets/mock_stories.json`)

### Dikerjakan Besok Saat Sesi Offline
- [ ] **Frontend Web Interaktif (`Vite + React + Tailwind`):** Form input, Motion Story-Player, Cultural X-Ray Overlay, Branching Modal, Tab Komparasi, dan Kartu Pusako.
- [ ] **Integrasi & Uji Demo:** Hubungkan frontend ke URL Cloudflare Tunnel Colab + simpan 2–3 cerita backup.

### Bantuan Cepat dari Teman Tim (5–10 Menit)
1. **Cari 3 file MP3 musik tradisional bebas royalti** (~20–30 detik untuk di-loop di frontend):
   - `saluang.mp3` (nuansa syahdu/haru)
   - `talempong.mp3` (nuansa ceria/perayaan)
   - `rabab.mp3` (nuansa tegang/dramatis)
2. **Cek cepat bahasa & istilah Minang** di `data/minang_kb.json` supaya makin autentik.
3. **Siapkan alur pitching 3 menit** menggunakan poin di bawah ini.

---

## 6. Alur Demo 3 Menit di Depan Juri

1. **0:00 – 0:40 (Masalah & Bukti):** Buka **Tab Komparasi *"AI Generik vs KabaAI"*** -> tunjukkan bagaimana AI umum menghalusinasikan Rumah Gadang & kaku berbahasa Minang.
2. **0:40 – 1:40 (Live Demo + Guardrails):** Masukkan 1 cerita singkat, pilih dialek *Luhak Agam*, klik **Generate**. Selama ~15 detik loading, jelaskan **4 Cultural Guardrails** + bukti kurva *fine-tuning QLoRA* di 1 GPU T4 (hemat biaya & *open-source*).
3. **1:40 – 2:30 (Interaksi Aktif):** Putar cerita -> klik **hotspot Rumah Gadang & Baju Kurung Basiba** (*Cultural X-Ray*) -> klik kata emas *marantau* di subtitle -> pilih cabang **Kato Nan Ampek** di akhir Scene 2 -> tunjukkan *ending* & *feedback* moral.
4. **2:30 – 3:00 (Penutup):** Tunjukkan **Kartu Pusako** sebagai bukti dampak literasi aktif generasi muda & kesiapan skala pengembangan ke budaya Nusantara lainnya.

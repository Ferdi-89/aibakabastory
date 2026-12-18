# Konsep Hackathon: Interactive AI Minang Storyteller-to-Video

**Tema:** Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau\
**Target Infrastruktur:** Google Colab Pro (GPU L4 24GB / A100 40GB) + FastAPI + Cloudflare Tunnel + Frontend Web Interaktif

---

## 1. Deskripsi Konsep (1 Kalimat Pitching)

> *"Sebuah platform Generative AI multimodal yang mengubah input cerita rakyat atau teks sejarah apa pun menjadi video animasi dongeng interaktif bernuansa budaya Minangkabau secara otomatis—lengkap dengan alih bahasa dan gaya bertutur tradisi lisan **Bakaba** yang kaya **petatah-petitih** hasil fine-tuning LLM, sulih suara (**voice-over**) berlogat lokal, ilustrasi visual autentik arsitektur dan busana adat Minang, serta alunan musik tradisional sebagai media literasi generasi muda."*

---

## 2. Kenapa Harus Pakai Aplikasi Ini? (Pembeda dari AI Umum)

AI global (ChatGPT, Midjourney, Sora, Kling) sering mengalami **halusinasi budaya** (Rumah Gadang digambar mirip Joglo, busana adat tidak sesuai pakem, bahasa Minang kaku seperti terjemahan mesin). Platform ini mengunci autentisitas melalui 4 pilar **Cultural Guardrails**:

1. **Visual LoRA Khas Minang (Anti-Halusinasi Adat):**
   * Tidak hanya mengandalkan *prompt* teks, sistem menyuntikkan *Visual Adapter (LoRA)* yang dilatih dengan aset asli **Rumah Gadang Bagonjong**, **Baju Kurung Basiba**, **Suntiang**, **Saluak/Deta**, dan motif ukiran seperti **Pucuak Rabuang**.
2. **Mesin Tingkat Tutur (*Kato Nan Ampek* Engine):**
   * LLM hasil *fine-tuning* memahami tata krama bertutur Minang dan menyesuaikan struktur kalimat otomatis sesuai konteks tokoh:
     * *Kato Mandaki* (kepada orang tua/tetua)
     * *Kato Manurun* (kepada yang lebih muda)
     * *Kato Mandata* (kepada teman sebaya)
     * *Kato Malereang* (sindiran halus/kiasan adat kepada ipar/besan)
3. **Mode Dialek *Luhak Nan Tigo* (Hyper-Local):**
   * Pengguna dapat memilih asal daerah cerita (Padang, Agam/Bukittinggi, Limapuluh Kota/Payakumbuh, Pesisir Selatan) sehingga kosakata, akhiran fonetik, hingga lanskap alam dalam visual ikut menyesuaikan.
4. **Interactive Cultural X-Ray (Literasi Aktif, Bukan Nonton Pasif):**
   * Objek adat di dalam layar (*Rumah Gadang, ukiran dinding, busana*) dan kata kiasan di *subtitle* bersifat **interaktif (bisa diklik/di-inspect)** untuk membedah filosofi budayanya secara langsung.

---

## 3. Arsitektur Teknis (Automated Storytelling Pipeline)

Sistem bekerja secara berantai dalam sekali klik (*zero manual editing*):

### Tahap 1: Story & Script Engine (*Fine-Tuned LLM*)

* **Model:** `Qwen-2.5-7B-Instruct` atau `Llama-3.1-8B-Instruct` (di-*fine-tune* dengan **Unsloth + QLoRA 4-bit** di Colab Pro).
* **Fungsi:** Menerima cerita mentah dari user, memecahnya menjadi 4–6 adegan (*scenes*), dan menghasilkan output **JSON terstruktur** berisi:
  * Narasi *Bakaba* dalam Bahasa Minang + terjemahan Indonesia.
  * *Visual Prompt* detail khas Minangkabau (bahasa Inggris).
  * Daftar objek adat beserta koordinat estimasi dan penjelasan filosofisnya.

### Tahap 2: Consistent Visual Generator (*Image Generation + LoRA*)

* **Model:** `Flux.1 Schnell` atau `SDXL Turbo` (+ Minang Cultural LoRA).
* **Fungsi:** Menghasilkan ilustrasi tiap adegan secara cepat (3–5 detik/gambar) dengan gaya visual yang konsisten (misal: gaya ilustrasi buku dongeng modern / *2D storybook*).

### Tahap 3: Voice-Over Bahasa Minang (*Text-to-Speech + Voice Cloning*)

* **Model:** `F5-TTS` atau `Fish Speech` (*zero-shot voice cloning*).
* **Fungsi:** Membacakan naskah Bahasa Minang dari LLM menggunakan sampel suara narator/pendongeng Minang asli berdurasi 10–15 detik agar intonasi dan logatnya alami.

### Tahap 4: Deteksi Aset untuk Fitur *Inspect*

* **Model:** `GroundingDINO` atau *LLM Layout-Guided Generation*.
* **Fungsi:** Menghasilkan koordinat kotak (`x, y`) untuk setiap objek adat di dalam adegan dan menyimpannya ke dalam `metadata.json`.

### Tahap 5: Pemutaran Video & Layer Interaktif

Tersedia dua opsi eksekusi yang fleksibel:

* **Opsi Ringan / Instant Play (Direkomendasikan untuk Live Demo):** Frontend Web bertindak sebagai *Motion Story-Player* yang langsung memutar gambar dengan animasi CSS halus (*slow zoom-in/pan*), audio TTS, *subtitle*, serta *hotspot overlay* dari `metadata.json` secara *real-time* (waktu tunggu hanya **\~10–15 detik** tanpa proses *rendering* berat).
* **Opsi Export MP4:** Menggunakan script Python (`FFmpeg` / `MoviePy`) untuk menggabungkan gambar, efek *Ken Burns*, audio *voice-over*, musik latar *Saluang/Talempong*, dan *subtitle* menjadi file `.mp4` siap unduh.

---

## 4. Contoh Struktur Output `metadata.json` (Untuk Fitur Inspect)

```json
{
  "scenes": [
    {
      "scene_id": 1,
      "start_time": 0,
      "end_time": 8,
      "narration_minang": "Di bawah atok gonjong nan manjulang, Bundo Kanduang mananti anak nan marantau...",
      "narration_indonesia": "Di bawah atap gonjong yang menjulang, Bundo Kanduang menanti anak yang merantau...",
      "hotspots": [
        {
          "x": "45%",
          "y": "30%",
          "asset_name": "Atap Gonjong Rumah Gadang",
          "philosophy": "Bentuk melengkung tajam seperti tanduk kerbau, melambangkan kemenangan serta hubungan vertikal ke Tuhan dan horizontal ke sesama."
        },
        {
          "x": "60%",
          "y": "65%",
          "asset_name": "Baju Kurung Basiba",
          "philosophy": "Potongan longgar dengan tambahan kain 'siba' di bagian ketiak, melambangkan kelapangan dada perempuan Minangkabau."
        }
      ],
      "idioms": [
        {
          "word": "Marantau",
          "meaning": "Tradisi pergi keluar kampung halaman untuk menuntut ilmu dan kemandirian sebelum kembali membangun nagari."
        }
      ]
    }
  ]
}
```

---

## 5. Strategi Eksekusi di Google Colab Pro

1. **Tahap Training:** Gunakan GPU **A100 / L4** untuk *fine-tuning* LLM (15–25 menit) dan Visual LoRA (30–45 menit). Simpan *adapter* ke Google Drive atau Hugging Face Hub.
2. **Tahap Development:** Gunakan GPU **T4** untuk merakit server **FastAPI** dan integrasi *frontend*.
3. **Tahap Live Demo:** Nyalakan GPU **L4 / A100** untuk memuat *pipeline* sekaligus dan hubungkan ke *frontend* laptop menggunakan **Cloudflare Tunnel** (`cloudflared`). Sediakan juga 2–3 cerita yang sudah di-*pre-generate* di galeri sebagai cadangan instan.
# HANDOFF — KabaAI (`aibakabastory`)

Panduan serah-terima teknis dan riwayat pengembangan untuk tim **KabaAI** (Tekinfo Hackathon 2026 — Kategori Non-Game).

## 1. Status Terakhir Proyek

| Item | Nilai |
|---|---|
| **Branch aktif** | `training` |
| **Commit teknis terakhir** | `8cd52fe` (`feat(colab): eliminate scene hallucinations and upgrade natural studio voice`) |
| **Knowledge Base** | `data/minang_kb.json` **`v2.8`** (12 cerita kurasi, 403 entri kamus, 56 idiom terverifikasi, 16 aset budaya X-Ray, 20 petatah-petitih, 108 aturan fonetik) |
| **Dataset QLoRA** | `data/dataset_bakaba.jsonl` (**440 baris**: 400 `bakaba_translate_scene` + 40 `bakaba_branch_stylize`; 110 baris × 4 dialek; `0` typo `Mangkudun`/`basabuik`) |
| **Engine Visual** | `FLUX.1-schnell` Native HD (**20 setting Sumatera Barat**, whitelist prompt lock) + `Depth-Anything-V2-Small` parallax + Jointed Puppet Rig v2 (**12 peran beragam**, 20 ekspresi, **19 properti 2D animasi**, 24 fps) |
| **Engine Audio** | 3-Tier TTS (`Edge-TTS` `pitch=+0Hz` + fallback Neural Melayu `ms-MY-OsmanNeural`/`ms-MY-YasminNeural` + `gTTS` tanpa `asetrate` + silent MP3) + Mastering EQ studio + BGM *Saluang + Talempong* (`normalize=0`, opsional `bgm_minang.mp3` dari Drive) |
| **Biaya API** | **Rp 0** (100% open-source di Google Colab A100, fallback L4/T4) |

---

## 2. Riwayat Pekerjaan Kronologis (`f744cc7` → `8cd52fe`)

| Commit | Ringkasan Perubahan |
|---|---|
| `f744cc7` | Overhaul ke arsitektur **2.5D Hybrid Puppet Animation**, dataset QLoRA 4 dialek, RAG kamus Minang, dan latar FLUX HD. |
| `9b071af` | Pembersihan AI slop, file deprecated, dan perapihan struktur repositori. |
| `c59ac39` | Perbaikan typo glosarium/dataset, auto-upgrade file Google Drive, optimasi parallax 2.5D & FFmpeg. |
| `d8e3cf5` | Integrasi puppet engine 10 peran, 12 setting FLUX, dataset 440 sampel, ekstraksi sinopsis Wikipedia, dan audio ambience. |
| `9ce624d` | Upgrade `KB v2.2`, latar Sumatera Barat, puppet bersendi 2-segmen + arah pandang, intro title card (2.2s), speech bubble, balanced 2-line subtitle dock, dan 2-Pass Auto Scene Count (5–9 babak). |
| `0f85708` | Tambah 3-tier resilient TTS (atasi `ConnectionClosedBeforeAudio` close code 1006), skip generic role lock (`Ibu`/`Nenek`), bersihkan noise Wikipedia, blokir raw JSON `{}` di narasi. |
| `1e73592` | Upgrade `KB v2.3`: 12 cerita Minang kurasi, strict domain guard (`not_minangkabau` + `suggested_stories`), dan prompt FLUX **Minangkabau-First** (aman dalam batas 77 token CLIP-L). |
| `bc2e7c2` | Upgrade `KB v2.4`: 14 properti 2D animasi, 2 peran baru (`ulama`, `bajak_laut`, bekas luka Malin), 18 setting FLUX, mood-dynamic TTS & lighting, anti-duplikat latar berurutan. |
| `9b7dafc` | Mode strict live-AI (tanpa hardcode skrip cerita), validasi `key_plot_points` & `ending_keywords`, `sync_story_assets_with_meta()` (fix bug `kayu bakar` vs `api_kebakaran`). |
| `1551666` | Upgrade `KB v2.6`: pematangan seluruh 12 cerita asli Minangkabau, 20 setting FLUX (`danau_gunung`, `air_terjun_harau`), 19 properti 2D animasi, 12 tombol cerita di `test_client.html`. |
| `c63632c` | Upgrade `KB v2.7`: audit fakta sejarah & folklore 12 cerita (koreksi 8 cerita termasuk *Putri Sari Banilai* Lembah Harau, *Mangkutak Alam* di Sabai Nan Aluih, *Anggun Nan Tongga* Gunung Ledang, *Danau Maninjau*, *Rancak di Labuah*), rebuild `dataset_bakaba.jsonl`. |
| `5e157f0` | Perampingan `test_client.html` (hapus `#manualStoryBox`, kunci `puppet_25d` & `enable_branching: true`), **auto-sync `default_dialect`**, nama file download `.mp4` dinamis, bersihkan empty catch. |
| `a69aa4e` | Upgrade `KB v2.8`: `VLM_LOCK` + `_get_gpu_lock()` (aman untuk event loop Uvicorn), `_extract_beats_list()` fleksibel, `summary` bersih (pisahkan `scene_assets_guide` ke Pass 1B), fallback `key_plot_points`, validator dataset NB01 anti `Mangkudun`/`basabuik`, perbaikan prop `anggun_nan_tongga`/`lembah_harau`, perpanjang poin 3 `danau_maninjau`. |
| `958560a` | Sinkronisasi *narration-first* untuk `infer_setting_type()`, `infer_scene_prop()` (gate prop klimaks), dan `_find_mentioned_cast_ids()`; evolusi kostum *Malin Kundang* (`pemuda_minang` → `saudagar`) + pose kutukan; keragaman visual 12 karakter (3 tone kulit, janggut `ulama`, eyepatch `bajak_laut`, pendekar wanita *Sabai Nan Aluih*, kumis/bros/selendang/syal); upgrade BGM **Saluang + Talempong** (`peak=0.78`, `normalize=0`, opsi custom `bgm_minang.mp3` dari Drive). |
| `8cd52fe` | Anti-halusinasi final: whitelist kata cuaca/waktu FLUX (`_SAFE_WEATHER_WORDS`), trope guard Pass 1A (`_HALLUCINATION_TROPES`), mood/emotion/action/speaker guard di `sync_story_assets_with_meta()`, suara natural (`pitch=+0Hz`, cadangan `ms-MY-OsmanNeural`/`ms-MY-YasminNeural`, hapus `asetrate` gTTS, jeda napas koma, Mastering EQ studio di `ffmpeg`). |

---

## 3. Daftar 12 Cerita Asli Minangkabau (`KB v2.8`)

| ID (`story_key`) | Judul | Wilayah Asli | `default_dialect` | Babak | Panduan Aset & Properti Utama |
|---|---|---|---|---|---|
| `malin_kundang` | Malin Kundang | Pantai Air Manis, Padang | `pesisir` | 7 | awal=`pondok_pesisir` + `kayu_bakar` (`Mande Rubayah=ibu`, `Malin=pemuda_minang`); pamit=`dermaga` + `buku_surat`; merantau=`kapal_besar_dek` + `bajak_laut`; kaya=`kapal_besar_dek` + `peti_harta` (`Malin=saudagar`); pulang=`pantai` + `peti_harta`; badai=`badai_laut` + `kapal_karam`; akhir=`pantai` + `batu_malin`. |
| `sitti_nurbaya` | Sitti Nurbaya | Padang | `pesisir` | 6 | awal=`kampung_kota` + `buku_surat`; iri=`pasar_nagari` + `carano_adat`; kebakaran=`kebakaran_toko` + `api_kebakaran`; utang=`dalam_rumah` + `gulungan_utang`; racun=`dalam_rumah` + `kue_lemang`; duel=`dermaga` + `senjata_duel`; akhir=`puncak_gunung_padang` + `bunga_duka`. |
| `sabai_nan_aluih` | Sabai Nan Aluih | Padang Tarok, Agam | `agam` | 6 | awal=`rumah_gadang` + `buku_surat`; lamaran=`istano_balairung` + `carano_adat`; duel=`ladang_sawah` + `senjata_duel`; duka=`hutan_sungai` + `bunga_duka`; akhir=`pasar_nagari` + `senjata_duel`. |
| `cindua_mato` | Cindua Mato | Istano Pagaruyung, Tanah Datar | `tanah_datar` | 6 | awal=`istano_balairung` + `carano_adat`; utusan=`rumah_gadang` + `kuda_gumarang`; perjalanan=`hutan_sungai` + `kuda_gumarang`; hadang=`gelanggang_adu` + `senjata_duel`; akhir=`istano_balairung` + `panji_marapalam`. |
| `van_der_wijck` | Tenggelamnya Kapal Van der Wijck | Batipuh, Padang Panjang | `tanah_datar` | 6 | awal=`rumah_gadang` + `buku_surat`; pertemuan=`dalam_rumah` + `buku_surat`; penolakan=`istano_balairung` + `carano_adat`; bangkit=`kampung_kota` + `buku_surat`; karam=`badai_laut` + `kapal_karam`; akhir=`pantai` + `bunga_duka`. |
| `danau_maninjau` | Legenda Danau Maninjau (Bujang Sembilan) | Maninjau, Agam | `agam` | 6 | awal=`rumah_gadang` + `buku_surat`; kasih=`ladang_sawah` + `carano_adat`; fitnah=`istano_balairung` + `senjata_duel`; kawah=`hutan_sungai` + `bunga_duka`; akhir=`danau_gunung` + `letusan_danau`. |
| `batu_batikam` | Batu Batikam | Lima Kaum, Tanah Datar | `tanah_datar` | 6 | awal=`istano_balairung` + `carano_adat`; selisih=`rumah_gadang` + `senjata_duel`; renungan=`surau_malam` + `buku_surat`; tikam=`hutan_sungai` + `batu_batikam`; akhir=`ladang_sawah` + `batu_batikam`. |
| `asal_usul_minangkabau` | Asal Usul Minangkabau (Adu Kerbau) | Pagaruyung, Tanah Datar | `tanah_datar` | 6 | ancaman=`dermaga` + `kapal_besar_dek` (`Panglima Tamu=bajak_laut`); musyawarah=`istano_balairung` + `carano_adat`; persiapan=`rumah_gadang` + `senjata_duel`; adu=`gelanggang_adu` + `kerbau_adu`; menang=`ladang_sawah` + `panji_marapalam`. |
| `rancak_di_labuah` | Kaba Rancak di Labuah | Darek Minangkabau | `agam` | 6 | awal=`kampung_kota` + `cermin_hias`; utang=`pasar_nagari` + `gulungan_utang`; nasihat=`rumah_gadang` + `buku_surat`; belajar=`surau_malam` + `buku_surat`; kerja=`ladang_sawah` + `kayu_bakar`; akhir=`istano_balairung` + `carano_adat`. |
| `anggun_nan_tongga` | Anggun Nan Tongga | Pariaman, Pesisir | `pesisir` | 6 | awal=`rumah_gadang` + `carano_adat`; pamit=`dermaga` + `buku_surat`; badai=`badai_laut` + `kapal_karam`; lawan=`kapal_besar_dek` + `senjata_duel`; fitnah=`pantai` + `buku_surat`; akhir=`puncak_gunung_padang` + `bunga_duka`. |
| `tuanku_imam_bonjol` | Tuanku Imam Bonjol & Sumpah Sati Bukit Marapalam | Bonjol, Pasaman | `agam` | 6 | awal=`surau_malam` + `buku_surat` (`Tuanku Imam Bonjol=ulama`); sumpah=`istano_balairung` + `panji_marapalam`; benteng=`benteng_bukit` + `benteng_bonjol`; perjuangan=`hutan_sungai` + `senjata_duel`; akhir=`benteng_bukit` + `panji_marapalam`. |
| `lembah_harau` | Legenda Lembah Harau (Putri Sari Banilai) | Lembah Harau, Limapuluh Kota | `limapuluh_kota` | 6 | janji=`dermaga` + `carano_adat`; badai=`badai_laut` + `kapal_karam`; terdampar=`air_terjun_harau` + `air_terjun_sarasah`; menikah=`rumah_gadang` + `carano_adat`; tersadar=`hutan_sungai` + `bunga_duka`; akhir=`air_terjun_harau` + `batu_malin`. |

---

## 4. Kontrak API Backend (`v1.0.0`) & Checklist Integrasi Dashboard UI

Backend CORS terbuka (`allow_origins=["*"]`), siap dihubungkan langsung dari frontend tim (**Bakaba — Studio Anak**, mis. `http://localhost:5173`) maupun `test_client.html`.

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/api/health` | Status GPU, versi KB/engine, jumlah cerita, daftar narator & mode animasi. |
| `GET` | `/api/kb` | Mengembalikan `dialects`, `kato_nan_ampek`, `petatah_petitih`, `cultural_assets`, dan `curated_stories` (`[{ id, title, region, default_dialect }]`). |
| `POST` | `/api/research-story` | Body `{ "query": "Malin Kundang" }`. Memvalidasi apakah cerita termasuk 12 kisah asli Minangkabau (`status: "found"` atau `"not_minangkabau"` + `suggested_stories`). |
| `POST` | `/api/generate-async` | Memulai job render video MP4 di antrean GPU (anti-timeout Pinggy). Mengembalikan `{ "status": "queued", "job_id": "..." }`. |
| `GET` | `/api/jobs/{job_id}` | Polling progres job (`progress`, `stage`, `status`: `queued`/`running`/`done`/`error`, `result`). |
| `GET` | `/api/jobs/latest` | Mengambil status/hasil job terakhir untuk fitur resume saat koneksi sempat putus. |
| `POST` | `/api/branch-async` | Render ending tambahan sesuai pilihan *Kato Nan Ampek* untuk `story_id` aktif. |
| `GET` | `/api/bg-cache` | Daftar latar terkurasi yang sudah ter-cache di Drive (`bg_cache/`). |
| `POST` | `/api/bg-cache/prewarm` | Pre-generate latar `setting × mood` ke Drive sebelum demo (`0 dtk` saat live generate). |

### Payload `POST /api/generate-async`
```json
{
  "story_title": "Malin Kundang",
  "story_input": "",
  "dialect": "pesisir",
  "kato_mode": "auto",
  "narrator_character": "datuak",
  "animation_type": "puppet_25d",
  "aspect_ratio": "16:9",
  "num_scenes": 0,
  "enable_branching": true,
  "auto_render_video": true
}
```
> Penting: kirim `num_scenes: 0` (atau `null`) agar AI otomatis memilih **5–9 babak**. Nilai `narrator_character`: `"datuak"` (Niniak Mamak / pria) atau `"bundo"` (Bundo Kanduang / wanita).

### Payload `POST /api/branch-async`
```json
{
  "story_id": "kaba_xxxxxxxx",
  "choice_id": "mandaki",
  "narrator_character": "datuak",
  "animation_type": "puppet_25d",
  "aspect_ratio": "16:9",
  "auto_render_video": true
}
```

### Checklist Penyesuaian Dashboard UI (`Bakaba — Studio Anak`)
- [ ] Ubah helper text input dari referensi Wikipedia menjadi validasi 12 kisah asli Minangkabau.
- [ ] **Auto-sync pill Dialek** mengikuti `data.default_dialect` saat `POST /api/research-story` mengembalikan `status === "found"` (tetap bisa diganti manual).
- [ ] Saat `status === "not_minangkabau"`, tampilkan `data.message` + tombol saran dari `data.suggested_stories`.
- [ ] Isi menu **Pustaka Cerita** secara dinamis dari `GET /api/kb` → `curated_stories`.
- [ ] Sembunyikan pill `Animasi 2.5D Puppet` dan kunci `animation_type: "puppet_25d"` di payload.
- [ ] Set Pin Cultural X-Ray **default tersembunyi** (`showPins = false`) dengan tombol toggle agar tidak menutupi video.
- [ ] Pastikan `Mode Demo` menyimpan 2–3 video `.mp4` hasil render Colab terbaru sebagai cadangan presentasi.

---

## 5. Panduan Menjalankan Google Colab & Struktur Drive

### Link Langsung Colab (Branch `training`)
1. **NB01 — Fine-Tuning QLoRA (Opsional, bila adapter Drive belum ada / ingin melatih ulang):**
   `https://colab.research.google.com/github/Ferdi-89/aibakabastory/blob/training/colab/01_finetune_bakaba_unsloth.ipynb`
2. **NB02 — Backend Server & Video Engine (Wajib untuk API & render MP4):**
   `https://colab.research.google.com/github/Ferdi-89/aibakabastory/blob/training/colab/02_serve_kaba_backend.ipynb`

> Selalu buka tab **fresh** dari link di atas, pilih **Runtime → Change runtime type → A100 GPU**, lalu **Run all**. Setelah Sel 7 menampilkan `API BASE URL: https://xxxx.free.pinggy.net`, masukkan URL tersebut ke UI.

### Struktur Folder Google Drive
```text
/content/drive/MyDrive/KabaAI/
├── data/
│   ├── minang_kb.json          # Auto-upgrade ke v2.8 dari branch 'training'
│   ├── dataset_bakaba.jsonl    # Auto-upgrade jika masih memuat Mangkudun/basabuik
│   └── bgm_minang.mp3          # Opsional: BGM instrumen Minang custom (override sintesis)
├── bg_cache/                   # Cache permanen latar FLUX (.webp) + depth (.depth.npy)
└── adapters/
    └── qwen25_vl_7b_bakaba_lora/   # Adapter LoRA 7B (otomatis terdeteksi NB02)
```

### Invarian Teknis (Jangan Diubah)
1. NB02 Cell 1 baris pertama harus tetap `!pip install -q --upgrade "protobuf>=7.36.1" sentencepiece` sebelum `from google.colab` (syarat tokenizer T5 FLUX).
2. NB02 Cell 7 harus tetap menjalankan Uvicorn dengan `asyncio.new_event_loop()` + tunnel SSH Pinggy port `443`.
3. Pertahankan `VLM_LOCK` (Cell 3) dan `_get_gpu_lock()` (Cell 6) agar request serentak dari banyak laptop tidak bertabrakan di GPU.
4. **Jangan** tambahkan `max_length=None` pada `vlm_model.generate()` (memicu `TypeError` di Unsloth/Transformers).
5. Jangan hardcode skrip narasi — Pass 1A & Pass 1B tetap digenerate live oleh `Qwen2.5-VL-7B`.

---

## 6. Sisa Tugas & Skenario Demo Presentasi

- [ ] Jalankan NB02 commit terbaru (`8cd52fe`) di Colab A100 dan pastikan kualitas visual, keragaman karakter, suara natural, serta backsound *Saluang + Talempong* sudah memuaskan.
- [ ] Render & download 2–3 video `.mp4` terbaik (*Malin Kundang*, *Tuanku Imam Bonjol*, *Asal Usul Minangkabau* atau *Sitti Nurbaya*) untuk *Mode Demo*.
- [ ] Uji integrasi end-to-end dari Dashboard UI laptop tim (validasi cerita, polling async, video playback, Cultural X-Ray, cabang *Kato Nan Ampek*).
- [ ] Bila juri memeriksa repositori GitHub di branch utama, lakukan merge `training` → branch default.

### 4 Poin Demo Unggulan untuk Juri
1. **Domain Guard:** ketik `"Danau Toba"` → ditolak sopan dengan saran 12 cerita asli Minangkabau.
2. **Multi-Dialek QLoRA + 2 Narator:** pilih cerita berbeda → dialek otomatis mengikuti wilayah asal, lalu bandingkan suara **Datuak** vs **Bundo Kanduang**.
3. **Cultural X-Ray & *Kato Nan Ampek*:** klik pin/idiom (video otomatis pause & tampil filosofi adat) + pilih cabang alur interaktif.
4. **Multi-Rasio:** tunjukkan output `16:9` (desktop, Tukang Kaba kanan bawah) dan `9:16` (Reels/TikTok, Tukang Kaba kiri bawah).

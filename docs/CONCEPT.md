# Konsep KabaAI — Tekinfo Hackathon 2026 (Non-Game)

## Ringkasan

**Tema:** Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau.

KabaAI mengubah judul atau alur cerita rakyat menjadi video animasi 2.5D Hybrid Cutout/Puppet (24 FPS) bergaya tradisi lisan *Bakaba*. Pendekatan ini menghindari distorsi anatomi dan efek putar-balik yang sering muncul pada model video I2V open-source saat menganimasikan karakter kartun 2D.

## 4 Pilar Cultural Guardrails

1. **2-Stage LLM + QLoRA *Bakaba* + RAG Kamus Mini:**
   - Stage 1 (base model) menyusun kronologi setia terhadap sumber cerita.
   - Stage 2 (QLoRA 288 sampel lintas-domain, 4 dialek unik) + injeksi kamus mini dari `data/minang_kb.json` menghasilkan narasi Bahasa Minang yang lebih konsisten, diperiksa oleh *Quality Gate* otomatis.
2. **Kato Nan Ampek & Cabang Interaktif:**
   - Setiap adegan menyertakan kartu info *Kato Nan Ampek* dan idiom.
   - Pengguna dapat memilih respons santun (*Kato Mandaki*) atau kurang sopan (*Sumbang Kato*) untuk menghasilkan akhir cerita yang berbeda.
3. **Dialek Luhak Nan Tigo (+ Pesisir):**
   - Mendukung *Agam*, *Tanah Datar*, *Limapuluh Kota*, dan *Pesisir* dengan perbedaan kosakata dan lanskap.
4. **Latar Bebas Halusinasi & Cultural X-Ray:**
   - `FLUX.1-schnell` hanya menggambar latar 2.5D toon tanpa manusia dengan prompt positif ringkas.
   - Karakter digerakkan oleh *2D Skeletal Puppet Rigging Engine* berkostum adat Minang.
   - Pin X-Ray menggabungkan deteksi VLM latar (`disable_adapter()`) dan koordinat eksak kostum puppet.

## Estimasi Waktu Eksekusi (Colab A100)

| Tahap | Estimasi (5 adegan) |
| :--- | :--- |
| Stage 1 (plot, cast, koreografi) | ~4–6 detik |
| Stage 2 (QLoRA + RAG per adegan & cabang) | ~6–8 detik |
| Latar FLUX HD + Depth Map | ~15–20 detik |
| TTS `WordBoundary` + Render 2D Puppet 24 FPS | ~10–14 detik |
| **Total** | **~35–48 detik** |

## Alur Presentasi (15 Menit — Pasal 20)

1. **Pitching (5 menit):** Masalah halusinasi budaya AI umum, arsitektur 2.5D Hybrid, evaluasi kurva *train vs validation loss* QLoRA, dan uji OOD 2 dialek.
2. **Demonstrasi (5 menit):** Generate cerita secara langsung dari judul (riset Wikipedia -> MP4), tampilkan *Floating Cultural Cards*, aktifkan pin *Cultural X-Ray*, dan pilih cabang *Kato Nan Ampek*. Sediakan 1–2 video cadangan lokal jika jaringan bermasalah.
3. **Tanya Jawab (5 menit):** Penjelasan teknis pipeline, dataset, guardrail, dan batasan sistem.

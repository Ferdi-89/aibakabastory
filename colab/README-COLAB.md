# Panduan Cepat Menjalankan Google Colab A100 (3 Notebook Lengkap)

## 1. Upload Data Awal ke Google Drive (Akun A100)
Buat folder **`MyDrive/KabaAI/data/`** di Google Drive, lalu upload:
- `data/minang_kb.json`
- `data/dataset_bakaba.jsonl`
*(Opsional: jika punya foto pribadi Rumah Gadang / Baju Kurung Basiba / Suntiang, taruh di `MyDrive/KabaAI/visual_dataset_custom/` — Notebook 03 juga otomatis mengambil 20–30 foto autentik CC dari Wikimedia Commons).*

---

## 2. Urutan Eksekusi di GPU A100 (40 GB)

### Langkah A — Fine-Tuning LLM *Bakaba* (`colab/01_finetune_bakaba_unsloth.ipynb`) — ~5 Menit
1. Buka di Colab -> **Runtime -> A100 GPU** -> **Run all**.
2. Output otomatis tersimpan ke Google Drive:
   - `MyDrive/KabaAI/adapters/qwen25_vl_7b_bakaba_lora/`
   - `MyDrive/KabaAI/training_loss_curve.png` *(simpan untuk slide juri!)*
3. Setelah selesai, **Disconnect and delete runtime**.

### Langkah B — Training Visual LoRA Anti-Halusinasi Jawa (`colab/03_train_minang_visual_lora_a100.ipynb`) — ~8–10 Menit
1. Buka di Colab -> **Runtime -> A100 GPU** -> **Run all**.
2. Otomatis mengumpulkan foto autentik Rumah Gadang Bagonjong, Istano Pagaruyung, Baju Kurung Basiba, Suntiang, & Rangkiang lalu melatih **SDXL Minang Cultural LoRA** (`500 steps`, `bf16`).
3. Output otomatis tersimpan ke Google Drive:
   - `MyDrive/KabaAI/adapters/minang_visual_lora/pytorch_lora_weights.safetensors`
   - `MyDrive/KabaAI/visual_lora_before_after.png` *(bukti komparasi SDXL Biasa vs SDXL + Minang LoRA untuk juri!)*
4. Setelah selesai, **Disconnect and delete runtime**.

### Langkah C — Server Backend v5 (`colab/02_serve_kaba_backend.ipynb`) — Full 2D AI Animation di A100!
1. Buka di Colab -> **Runtime -> A100 GPU** -> **Run all**.
2. Notebook otomatis memuat:
   - **`Qwen2.5-VL-7B + QLoRA Bakaba`** (sekaligus *Scene Director*: membuat `visual_prompt_en` + `motion_prompt_en` yang 100% terikat medan area & cerita)
   - **`SDXL 24-step (CFG=7.5 Anti-Kota & Anti-Jawa) + Minang Visual LoRA`** (gaya lukis tangan 2D Nusantara — bisa manusia, hewan, kapal, Rumah Gadang!)
   - **`THUDM/CogVideoX1.5-5B-I2V` (`bfloat16`, 16fps)** — animasi gerak 2D penuh di medan area (mendukung native `16:9` `1280×768` & `9:16` `768×1280`!)
   - **Live Story Research (Wikipedia ID & Minang)** + fallback manual jika cerita publik tidak cukup
   - **Pinggy.io Port 443 HTTPS Tunnel** -> salin `API BASE URL` ke `test_client.html` (via `python local_proxy.py`, timeout 600s) atau Frontend!

/* Bakaba Storytelling Web Studio — App Logic & KabaAI v9.2 Integration */
(() => {
  'use strict';

  // =========================================================================
  // 1. INITIAL DATA (Matches Stitch Screens 1-6)
  // =========================================================================
  const STARTER_PROMPTS = {
    malin: {
      title: 'Petualangan Si Malin di Pantai Air Manis',
      text: 'Pada suatu pagi yang cerah di Pantai Air Manis, Si Malin kecil berpamitan kepada Ibu Mande untuk berlayar dengan perahu kayu bercat emas. Ia berjanji akan selalu mengingat nasihat ibunya dan menjaga sopan santun di negeri rantau.',
      dialect: 'pesisir',
    },
    maninjau: {
      title: 'Legenda Danau Maninjau & Bujang Sembilan',
      text: 'Di lembah hijau dekat Danau Maninjau, sembilan bersaudara belajar arti persaudaraan, ketulusan hati, dan musyawarah mufakat sebelum mengambil keputusan besar bagi nagari mereka.',
      dialect: 'agam',
    },
    kancil: {
      title: 'Kancil Cerdik di Halaman Rumah Gadang',
      text: 'Suatu sore di halaman Rumah Gadang beratap gonjong, Si Kancil membantu warga nagari menyelesaikan teka-teki panen padi menggunakan akal sehat, kerja sama, dan tata krama Kato Nan Ampek.',
      dialect: 'limapuluh_kota',
    },
  };

  const PUBLIC_STORIES = [
    {
      id: 'pub-malin',
      title: 'Kisah Malin & Perahu Layar',
      source: 'Pustaka Dongeng Nusantara',
      category: 'Legenda Minang',
      summary: 'Petualangan anak pesisir Minangkabau yang menolong lumba-lumba di laut biru dan menjaga janji kepada Ibu Mande.',
    },
    {
      id: 'pub-seruling',
      title: 'Putri Bungsu & Seruling Bambu',
      source: 'Cerita Rakyat Sumbar',
      category: 'Cerita Rakyat',
      summary: 'Kisah musik bambu ajaib dari lereng Gunung Marapi yang mendamaikan seluruh penduduk nagari.',
    },
    {
      id: 'pub-kancil',
      title: 'Kancil di Danau Singkarak',
      source: 'Koleksi Cerita Anak Publik',
      category: 'Fabel Anak',
      summary: 'Fabel seru tentang kerja sama hewan rimba membangun jembatan bambu di tepi Danau Singkarak.',
    },
  ];

  const TEMPLATE_STORIES = [
    {
      title: 'Cindua Mato & Pagaruyung',
      meta: 'Legenda Minang • Pustaka Publik',
      prompt: 'Di istana Pagaruyung yang megah, Cindua Mato mengemban amanah Bundo Kanduang untuk menjaga kehormatan nagari dengan kebijaksanaan dan keberanian.',
    },
    {
      title: 'Sabai Nan Aluih Pemberani',
      meta: 'Cerita Rakyat • Arsip Dongeng',
      prompt: 'Sabai Nan Aluih, gadis bijak dan pemberani dari Padang Tarab, membela keadilan keluarganya dengan keteguhan hati dan tutur kata bermartabat.',
    },
    {
      title: 'Kisah Bujang Sembilan',
      meta: 'Legenda Danau • Portal Anak',
      prompt: 'Sembilan bersaudara dari lereng perbukitan Maninjau belajar pentingnya saling percaya dan tidak tergesa-gesa menghakimi sesama.',
    },
    {
      title: 'Si Kancil & Buaya Sungai',
      meta: 'Fabel Nusantara • Internet',
      prompt: 'Dengan kecerdikan dan sopan santun, Si Kancil mengajak para buaya sungai bekerja sama menjaga kebersihan aliran air desa.',
    },
    {
      title: 'Putri Pinang Masak',
      meta: 'Dongeng Sumatra • Koleksi Web',
      prompt: 'Petualangan seorang anak yang menyalakan lentera harapan di sepanjang jalan desa Rumah Gadang saat malam bulan purnama.',
    },
  ];

  const INITIAL_LIBRARY_STORIES = [
    {
      id: 'lib-1',
      title: 'Petualangan Si Malin di Pantai Air Manis',
      summary: 'Kisah Si Malin kecil yang belajar menjaga janji kepada Ibu Mande sebelum berlayar menaklukkan ombak pagi.',
      category: 'Legenda Minang',
      scenesCount: 3,
      aspectRatio: '16:9',
      narrator: 'Niniak Mamak',
      narratorKey: 'datuak',
      dialectLabel: 'Dialek Padang',
      dialectKey: 'pesisir',
      style: 'Kartun Edukasi',
      image: 'images/gen_pantai_air_manis.jpg',
    },
    {
      id: 'lib-2',
      title: 'Legenda Danau Maninjau & Bujang Sembilan',
      summary: 'Pesan persaudaraan dan ketulusan hati dari lembah Danau Maninjau yang dikelilingi bukit hijau.',
      category: 'Legenda Minang',
      scenesCount: 4,
      aspectRatio: '16:9',
      narrator: 'Bundo Kanduang',
      narratorKey: 'bundo',
      dialectLabel: 'Dialek Bukittinggi',
      dialectKey: 'agam',
      style: 'AI Motion',
      image: 'images/gen_danau_maninjau.jpg',
    },
    {
      id: 'lib-3',
      title: 'Kancil Cerdik di Halaman Rumah Gadang',
      summary: 'Si Kancil membantu warga nagari menyelesaikan teka-teki panen padi dengan akal sehat dan sopan santun.',
      category: 'Fabel Anak',
      scenesCount: 3,
      aspectRatio: '16:9',
      narrator: 'Niniak Mamak',
      narratorKey: 'datuak',
      dialectLabel: 'Dialek Payakumbuh',
      dialectKey: 'limapuluh_kota',
      style: 'Kartun Edukasi',
      image: 'images/gen_kancil_rumah_gadang.jpg',
    },
    {
      id: 'lib-4',
      title: 'Asal Usul Minangkabau & Anak Kerbau Pintar',
      summary: 'Cerita kecerdasan masyarakat Minang memenangkan persahabatan lewat adu strategi yang damai.',
      category: 'Legenda Minang',
      scenesCount: 4,
      aspectRatio: '16:9',
      narrator: 'Niniak Mamak',
      narratorKey: 'datuak',
      dialectLabel: 'Dialek Tanah Datar',
      dialectKey: 'tanah_datar',
      style: 'Kartun Edukasi',
      image: 'images/gen_adu_kerbau_minang.jpg',
    },
    {
      id: 'lib-5',
      title: 'Putri Pinang Masak & Lentera Kampung',
      summary: 'Petualangan seorang anak yang menyalakan lentera harapan di sepanjang jalan desa Rumah Gadang.',
      category: 'Cerita Saya',
      scenesCount: 3,
      aspectRatio: '16:9',
      narrator: 'Bundo Kanduang',
      narratorKey: 'bundo',
      dialectLabel: 'Dialek Pariaman',
      dialectKey: 'pesisir',
      style: 'Kartun Edukasi',
      image: 'images/style_kartun_edukasi.jpg',
    },
    {
      id: 'lib-6',
      title: 'Burung Enggang & Rahasia Hutan Lembah Harau',
      summary: 'Sahabat burung hutan belajar menjaga mata air Lembah Harau tetap jernih untuk semua penghuni rimba.',
      category: 'Fabel Anak',
      scenesCount: 3,
      aspectRatio: '16:9',
      narrator: 'Bundo Kanduang',
      narratorKey: 'bundo',
      dialectLabel: 'Dialek Payakumbuh',
      dialectKey: 'limapuluh_kota',
      style: 'Storybook Size',
      image: 'images/style_storybook_size.jpg',
    },
  ];

  const INITIAL_LIBRARY_IMAGES = [
    {
      id: 'img-1',
      title: 'Perahu Kayu di Pantai Air Manis',
      storyRef: 'Petualangan Si Malin',
      sceneLabel: 'Adegan 1',
      ratio: '16:9',
      style: 'Kartun Edukasi',
      src: 'images/gen_pantai_air_manis.jpg',
    },
    {
      id: 'img-2',
      title: 'Senja Emas di Danau Maninjau',
      storyRef: 'Legenda Danau Maninjau',
      sceneLabel: 'Adegan 2',
      ratio: '16:9',
      style: 'AI Motion',
      src: 'images/gen_danau_maninjau.jpg',
    },
    {
      id: 'img-3',
      title: 'Si Kancil di Halaman Rumah Gadang',
      storyRef: 'Kancil Cerdik',
      sceneLabel: 'Adegan 1',
      ratio: '16:9',
      style: 'Kartun Edukasi',
      src: 'images/gen_kancil_rumah_gadang.jpg',
    },
    {
      id: 'img-4',
      title: 'Anak Kerbau Pintar di Lembah Hijau',
      storyRef: 'Asal Usul Minangkabau',
      sceneLabel: 'Adegan 3',
      ratio: '16:9',
      style: 'Storybook Size',
      src: 'images/gen_adu_kerbau_minang.jpg',
    },
    {
      id: 'img-5',
      title: 'Pagi Cerah di Kampung Rumah Gadang',
      storyRef: 'Putri Pinang Masak',
      sceneLabel: 'Adegan 2',
      ratio: '16:9',
      style: 'Kartun Edukasi',
      src: 'images/style_kartun_edukasi.jpg',
    },
    {
      id: 'img-6',
      title: 'Perahu Cahaya di Lembah Minang',
      storyRef: 'Legenda Danau Maninjau',
      sceneLabel: 'Adegan 4',
      ratio: '16:9',
      style: 'AI Motion',
      src: 'images/style_ai_motion.jpg',
    },
  ];

  const MINANG_FUN_FACTS = [
    'Info Minang: Atap Gonjong melambangkan tanduk kerbau yang menjulang ke langit!',
    'Info Minang: Marawa memiliki 3 warna—Hitam (Tahan Tapo), Merah (Barani), Kuning (Kaaguangan)!',
    'Info Minang: Kato Nan Ampek mengajarkan cara berbicara santun kepada yang lebih tua, sebaya, maupun lebih muda.',
    'Info Minang: Alam takambang jadi guru — alam semesta adalah sumber pelajaran hidup orang Minangkabau.',
  ];

  // =========================================================================
  // 2. APPLICATION STATE
  // =========================================================================
  const state = {
    view: 'studio',
    aspectRatio: '16:9',
    dialect: 'pesisir',
    dialectLabel: 'Pesisir',
    style: 'Kartun Edukasi',
    animationType: 'wan22_animation',
    voiceModel: 'EDGE WARM',
    narrator: 'datuak',
    narratorLabel: 'Niniak Mamak (Pria)',
    selectedImageRef: null,
    publicCategory: 'Semua',
    storyLibCategory: 'Semua',
    imageLibStyle: 'Semua Gaya',
    apiBaseUrl: loadStorage('bakaba_api_url', ''),
    serverOnline: false,
    stories: loadStorage('bakaba_stories', INITIAL_LIBRARY_STORIES),
    images: loadStorage('bakaba_images', INITIAL_LIBRARY_IMAGES),
    currentStory: null,
    activeSceneIdx: 0,
    showPins: false, // Default HIDDEN per HANDOFF-AI-CONTEXT.md
    cancelLoadingFlag: false,
    previewImageObj: null,
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  // =========================================================================
  // 3. PROXY & API HELPERS (KabaAI v9.2)
  // =========================================================================
  function cleanBaseUrl() {
    return (state.apiBaseUrl || '').trim().replace(/\/+$/, '');
  }

  function apiEndpoint(path) {
    const target = cleanBaseUrl() + path;
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return '/proxy?url=' + encodeURIComponent(target);
    }
    return target;
  }

  function fullAssetUrl(path) {
    if (!path) return '';
    if (path.startsWith('images/') || path.startsWith('data:')) return path;
    const target = path.startsWith('http') ? path : cleanBaseUrl() + path;
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return '/proxy?url=' + encodeURIComponent(target);
    }
    return target;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  // =========================================================================
  // 4. VIEW NAVIGATION & SIDEBAR
  // =========================================================================
  function switchView(viewName, updateUrl = true) {
    state.view = viewName;
    const sections = {
      studio: document.getElementById('viewStudio'),
      loading: document.getElementById('viewLoading'),
      player: document.getElementById('viewPlayer'),
      'pustaka-cerita': document.getElementById('viewPustakaCerita'),
      'pustaka-gambar': document.getElementById('viewPustakaGambar'),
    };
    Object.entries(sections).forEach(([k, el]) => {
      if (!el) return;
      el.classList.toggle('hidden', k !== viewName);
    });

    // Update sidebar active highlight
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const active = btn.dataset.nav === viewName;
      btn.classList.toggle('bg-light-primary-container', active);
      btn.classList.toggle('text-light-on-primary-container', active);
    });

    if (viewName === 'pustaka-cerita') renderStoryLibrary();
    if (viewName === 'pustaka-gambar') renderImageLibrary();

    if (updateUrl && ['studio', 'pustaka-cerita', 'pustaka-gambar'].includes(viewName)) {
      const url = new URL(window.location.href);
      if (viewName === 'studio') url.searchParams.delete('view');
      else url.searchParams.set('view', viewName);
      window.history.replaceState({}, '', url);
    }
  }

  function renderSavedStoriesSidebar() {
    const list = document.getElementById('savedStoriesList');
    list.innerHTML = '';
    const topItems = state.stories.slice(0, 4);
    topItems.forEach((st) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sidebar-center-collapsed w-full px-3.5 py-2 rounded-full flex items-center gap-2.5 text-[13px] font-bold text-light-on-surface hover:bg-light-surface-container transition-colors text-left';
      btn.innerHTML = `<span class="material-symbols-outlined filled text-[16px] text-light-secondary shrink-0">star</span><span class="sidebar-label truncate">${escapeHtml(st.title)}</span>`;
      btn.onclick = () => playLibraryStory(st);
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  // =========================================================================
  // 5. STUDIO DROPDOWNS & CONTROLS
  // =========================================================================
  function closeAllDropdowns() {
    document.querySelectorAll('[data-dropdown] .dropdown-menu').forEach((m) => m.classList.add('hidden'));
  }

  function initDropdowns() {
    document.querySelectorAll('[data-dropdown]').forEach((wrap) => {
      const trigger = wrap.querySelector('.dropdown-trigger');
      const menu = wrap.querySelector('.dropdown-menu');
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = menu.classList.contains('hidden');
        closeAllDropdowns();
        if (isHidden) menu.classList.remove('hidden');
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-dropdown]')) closeAllDropdowns();
      if (!e.target.closest('#serverPopover') && !e.target.closest('#btnServerPopover')) {
        document.getElementById('serverPopover').classList.add('hidden');
      }
    });

    // Ratio
    document.querySelectorAll('.ratio-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aspectRatio = btn.dataset.setRatio;
        document.getElementById('labelRatio').textContent = `Rasio: ${state.aspectRatio}`;
        document.querySelectorAll('.ratio-opt .check-icon').forEach((c) => c.classList.add('hidden'));
        btn.querySelector('.check-icon').classList.remove('hidden');
        closeAllDropdowns();
      });
    });

    // Dialect
    document.querySelectorAll('.dialect-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dialect = btn.dataset.setDialect;
        state.dialectLabel = btn.dataset.label;
        document.getElementById('labelDialect').textContent = `Dialek: ${state.dialectLabel}`;
        document.querySelectorAll('.dialect-opt .check-icon').forEach((c) => c.classList.add('hidden'));
        btn.querySelector('.check-icon').classList.remove('hidden');
        closeAllDropdowns();
      });
    });

    // Animation Style
    document.querySelectorAll('.style-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.style = btn.dataset.setStyle;
        state.animationType = btn.dataset.apiAnim || 'wan22_animation';
        document.getElementById('labelStyle').textContent = state.style;
        document.querySelectorAll('.style-opt').forEach((el) => {
          el.classList.remove('border-2', 'border-light-secondary');
          el.classList.add('border', 'border-light-outline-variant');
        });
        btn.classList.remove('border', 'border-light-outline-variant');
        btn.classList.add('border-2', 'border-light-secondary');
        closeAllDropdowns();
      });
    });

    // Voice Model
    document.querySelectorAll('.voice-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.voiceModel = btn.dataset.setVoice;
        document.getElementById('labelVoice').textContent = state.voiceModel;
        document.querySelectorAll('.voice-opt .check-icon').forEach((c) => c.classList.add('hidden'));
        btn.querySelector('.check-icon').classList.remove('hidden');
        closeAllDropdowns();
      });
    });

    // Narrator
    document.querySelectorAll('.narrator-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.narrator = btn.dataset.setNarrator;
        state.narratorLabel = btn.dataset.label;
        document.getElementById('labelNarrator').textContent = state.narratorLabel;
        document.querySelectorAll('.narrator-opt .check-icon').forEach((c) => c.classList.add('hidden'));
        btn.querySelector('.check-icon').classList.remove('hidden');
        closeAllDropdowns();
      });
    });
  }

  // =========================================================================
  // 6. PANEL CARI CERITA PUBLIK + LIVE WIKIPEDIA RESEARCH
  // =========================================================================
  function renderPublicStories() {
    const q = (document.getElementById('publicSearchInput').value || '').trim().toLowerCase();
    const grid = document.getElementById('publicStoriesGrid');
    const filtered = PUBLIC_STORIES.filter((item) => {
      const catOk = state.publicCategory === 'Semua' || item.category === state.publicCategory;
      const qOk = !q || item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById('publicStatusHint').textContent =
      `Menampilkan ${filtered.length} cerita publik ramah anak dari internet`;

    grid.innerHTML = '';
    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-6 text-[13px] text-light-on-surface-variant">Tidak ada cerita publik yang cocok dengan filter ini.</div>`;
      return;
    }
    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex flex-col justify-between gap-2.5 shadow-sm hover:border-light-secondary transition-colors';
      card.innerHTML = `
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-pastel-amber text-on-pastel-amber text-[11px] font-bold mb-1.5">${escapeHtml(item.category)}</span>
          <h3 class="font-headline font-semibold text-[15px] text-light-on-surface leading-snug">${escapeHtml(item.title)}</h3>
          <div class="text-[11px] font-bold text-light-outline mt-0.5">${escapeHtml(item.source)}</div>
          <p class="text-[12px] text-light-on-surface-variant mt-1.5 leading-relaxed">${escapeHtml(item.summary)}</p>
        </div>
        <button type="button" class="use-pub-btn inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-full bg-light-primary-container text-light-on-primary-container hover:bg-light-primary hover:text-white font-headline font-semibold text-[13px] transition-colors">
          <span class="material-symbols-outlined text-[17px]">add_circle</span>
          <span>Pakai Cerita</span>
        </button>
      `;
      card.querySelector('.use-pub-btn').onclick = () => {
        document.getElementById('storyTextarea').value = `${item.title}\n\n${item.summary}`;
        showToast(`Cerita "${item.title}" dimuat ke editor!`);
      };
      grid.appendChild(card);
    });
  }

  async function runPublicSearch() {
    renderPublicStories();
    const q = (document.getElementById('publicSearchInput').value || '').trim();
    const liveBox = document.getElementById('liveResearchResult');
    if (!q || !cleanBaseUrl()) {
      liveBox.classList.add('hidden');
      return;
    }
    liveBox.classList.remove('hidden');
    liveBox.className = 'mt-3 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-3.5 text-[13px]';
    liveBox.textContent = 'Mencari cerita publik di Wikipedia Indonesia & Minangkabau melalui server Colab...';
    try {
      const res = await fetch(apiEndpoint('/api/research-story'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (data.status === 'found') {
        liveBox.className = 'mt-3 rounded-2xl border border-light-tertiary/40 bg-pastel-teal p-3.5 text-[13px] text-on-pastel-teal';
        liveBox.innerHTML = `
          <div class="font-headline font-bold text-[14px]">[Ditemukan] ${escapeHtml(data.matched_title)} (${escapeHtml(data.source_name || 'Wikipedia')})</div>
          <p class="mt-1">${escapeHtml((data.summary || '').slice(0, 260))}...</p>
          <div class="mt-2 flex items-center gap-2">
            <button type="button" id="btnUseLiveWiki" class="px-3.5 py-1.5 rounded-full bg-light-primary text-white font-headline text-[12px] font-semibold">Pakai Cerita Ini</button>
            ${data.source_url ? `<a href="${escapeAttr(data.source_url)}" target="_blank" class="underline font-bold text-[12px]">Buka Sumber</a>` : ''}
          </div>
        `;
        document.getElementById('btnUseLiveWiki').onclick = () => {
          document.getElementById('storyTextarea').value = `${data.matched_title}\n\n${data.summary || ''}`;
          showToast(`Hasil Wikipedia "${data.matched_title}" dimuat!`);
        };
      } else {
        liveBox.className = 'mt-3 rounded-2xl border border-light-primary/30 bg-pastel-rose p-3.5 text-[13px] text-on-pastel-rose';
        liveBox.textContent = data.message || 'Data publik belum cukup. Kamu bisa menulis alur ceritamu sendiri di kotak atas!';
      }
    } catch (err) {
      liveBox.className = 'mt-3 rounded-2xl border border-light-primary/30 bg-pastel-rose p-3.5 text-[13px] text-on-pastel-rose';
      liveBox.textContent = `Gagal menghubungi riset publik Colab (${err.message}). Menampilkan koleksi cerita lokal.`;
    }
  }

  // =========================================================================
  // 7. TEMPLATE MODAL
  // =========================================================================
  function renderTemplates() {
    const q = (document.getElementById('templateFilterInput').value || '').trim().toLowerCase();
    const list = document.getElementById('templateList');
    list.innerHTML = '';
    TEMPLATE_STORIES.filter((t) => !q || t.title.toLowerCase().includes(q) || t.meta.toLowerCase().includes(q)).forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full rounded-2xl border border-light-outline-variant bg-light-background hover:bg-light-secondary-container p-3.5 text-left flex items-center justify-between gap-3 transition-colors';
      btn.innerHTML = `
        <div>
          <div class="font-headline font-semibold text-[15px] text-light-on-surface">${escapeHtml(t.title)}</div>
          <div class="text-[12px] text-light-on-surface-variant">${escapeHtml(t.meta)}</div>
        </div>
        <span class="material-symbols-outlined text-light-primary">add_circle</span>
      `;
      btn.onclick = () => {
        document.getElementById('storyTextarea').value = `${t.title}\n\n${t.prompt}`;
        document.getElementById('templateModal').classList.add('hidden');
        showToast(`Template "${t.title}" diterapkan!`);
      };
      list.appendChild(btn);
    });
  }

  // =========================================================================
  // 8. GENERATE ANIMATION FLOW (LIVE COLAB ASYNC OR DEMO SIMULATION)
  // =========================================================================
  function updateLoadingUI(percent, stageText, activeStep) {
    document.getElementById('loadingPercent').textContent = `${percent}%`;
    document.getElementById('loadingProgressBar').style.width = `${Math.max(5, percent)}%`;
    document.getElementById('loadingEta').textContent = stageText;

    const steps = [
      { id: 'stepCard1', doneText: 'Alur cerita siap', runText: 'Membaca & menyusun adegan...' },
      { id: 'stepCard2', doneText: `${state.narratorLabel.split(' ')[0]} • Dialek ${state.dialectLabel}`, runText: 'Menyiapkan narasi & suara...' },
      { id: 'stepCard3', doneText: 'Ilustrasi adegan selesai', runText: 'Menggambar & mewarnai adegan...' },
      { id: 'stepCard4', doneText: 'Video final siap diputar', runText: 'Merangkai musik & video final...' },
    ];
    steps.forEach((s, i) => {
      const card = document.getElementById(s.id);
      const icon = card.querySelector('.step-icon');
      const desc = card.querySelector('.step-desc');
      const num = i + 1;
      card.classList.remove('border-light-secondary', 'bg-pastel-amber/40', 'border-light-tertiary/40', 'bg-pastel-teal/40');
      if (num < activeStep) {
        card.classList.add('border-light-tertiary/40', 'bg-pastel-teal/40');
        icon.textContent = 'check_circle';
        icon.className = 'step-icon material-symbols-outlined filled text-[20px] text-light-tertiary';
        desc.textContent = s.doneText;
      } else if (num === activeStep) {
        card.classList.add('border-light-secondary', 'bg-pastel-amber/40');
        icon.textContent = 'autorenew';
        icon.className = 'step-icon material-symbols-outlined text-[20px] text-light-primary animate-spin';
        desc.textContent = s.runText;
      } else {
        icon.textContent = ['menu_book', 'record_voice_over', 'palette', 'movie'][i];
        icon.className = 'step-icon material-symbols-outlined text-[20px] text-light-outline';
        desc.textContent = 'Menunggu tahap sebelumnya';
      }
    });
  }

  async function pollColabJob(jobId) {
    saveStorage('bakaba_last_job_id', jobId);
    let consecutiveErr = 0;
    const MAX_RETRIES = 40;
    while (!state.cancelLoadingFlag) {
      await sleep(2500);
      if (state.cancelLoadingFlag) return null;
      try {
        const res = await fetch(apiEndpoint('/api/jobs/' + encodeURIComponent(jobId)));
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const job = await res.json();
        consecutiveErr = 0;
        const pct = job.progress ?? 15;
        const step = pct < 25 ? 1 : pct < 50 ? 2 : pct < 85 ? 3 : 4;
        updateLoadingUI(pct, job.stage || `Memproses job ${jobId}...`, step);
        if (job.status === 'done') return job.result;
        if (job.status === 'error') throw new Error(job.error || 'Job gagal di server Colab');
      } catch (err) {
        const msg = err.message || '';
        const isTransient = msg.startsWith('HTTP 502') || msg.startsWith('HTTP 503') || msg.startsWith('HTTP 504') ||
          msg.includes('Failed to fetch') || msg.includes('NetworkError');
        if (!isTransient) throw err;
        consecutiveErr++;
        updateLoadingUI(50, `Tunnel jeda, menyambung ulang (${consecutiveErr}/${MAX_RETRIES})...`, 3);
        if (consecutiveErr >= MAX_RETRIES) throw err;
      }
    }
    return null;
  }

  async function startGenerateFlow(overrideTitle = '', overrideText = '') {
    const rawText = (overrideText || document.getElementById('storyTextarea').value || '').trim();
    if (!rawText) {
      showToast('Tulis ceritamu dulu atau pilih salah satu Ide Cerita!');
      document.getElementById('storyTextarea').focus();
      return;
    }

    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
    const storyTitle = overrideTitle || (lines[0].length <= 65 ? lines[0] : 'Cerita Petualangan Minang');

    // Prepare Loading View
    state.cancelLoadingFlag = false;
    document.getElementById('loadBadgeRatio').innerHTML = `<span class="material-symbols-outlined text-[15px] text-light-primary">aspect_ratio</span>${state.aspectRatio}`;
    document.getElementById('loadBadgeDialect').innerHTML = `<span class="material-symbols-outlined text-[15px] text-light-primary">record_voice_over</span>Dialek ${state.dialectLabel}`;
    document.getElementById('loadBadgeStyle').innerHTML = `<span class="material-symbols-outlined text-[15px] text-light-primary">movie_filter</span>${state.style}`;
    document.getElementById('loadBadgeNarrator').innerHTML = `<span class="material-symbols-outlined text-[15px] text-light-primary">diversity_3</span>${state.narratorLabel}`;
    document.getElementById('loadingExcerpt').textContent = `“Adegan 1 (Pembuka): ${rawText.slice(0, 175)}${rawText.length > 175 ? '...' : ''}”`;
    document.getElementById('loadingFunFact').textContent = MINANG_FUN_FACTS[Math.floor(Math.random() * MINANG_FUN_FACTS.length)];
    switchView('loading', false);

    // LIVE COLAB MODE
    if (cleanBaseUrl()) {
      try {
        updateLoadingUI(8, 'Mengirim permintaan ke server Colab KabaAI v9.2...', 1);
        const payload = {
          story_title: storyTitle,
          story_input: rawText,
          dialect: state.dialect,
          kato_mode: 'auto',
          narrator_character: state.narrator,
          animation_type: state.animationType,
          aspect_ratio: state.aspectRatio,
          num_scenes: 4,
          enable_branching: true,
          auto_render_video: true,
        };
        const res = await fetch(apiEndpoint('/api/generate-async'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const initData = await res.json();
        const result = initData.job_id ? await pollColabJob(initData.job_id) : initData;
        if (state.cancelLoadingFlag || !result) return;
        saveGeneratedToLibraries(result);
        openStoryPlayer(result, false);
        return;
      } catch (err) {
        showToast(`Backend Colab tidak merespons (${err.message}), beralih ke Mode Demo.`);
      }
    }

    // DEMO / OFFLINE SIMULATION MODE
    const stages = [
      { pct: 22, eta: 'Estimasi: ~9 detik lagi', step: 1 },
      { pct: 48, eta: 'Estimasi: ~6 detik lagi', step: 2 },
      { pct: 76, eta: 'Estimasi: ~3 detik lagi', step: 3 },
      { pct: 100, eta: 'Selesai! Membuka pemutar animasi...', step: 5 },
    ];
    for (const st of stages) {
      if (state.cancelLoadingFlag) return;
      updateLoadingUI(st.pct, st.eta, st.step);
      await sleep(550);
    }
    if (state.cancelLoadingFlag) return;

    const demoStory = buildDemoStoryResult(storyTitle, rawText);
    saveGeneratedToLibraries(demoStory);
    openStoryPlayer(demoStory, true);
  }

  function buildDemoStoryResult(title, rawText) {
    const img1 = state.selectedImageRef ? state.selectedImageRef.src : 'images/gen_pantai_air_manis.jpg';
    return {
      story_id: 'demo_' + Date.now(),
      title,
      dialect: state.dialectLabel,
      aspect_ratio: state.aspectRatio,
      narrator_character: state.narrator,
      animation_type: state.animationType,
      total_duration_sec: 28,
      video_url: null,
      petatah_petitih_used: {
        text: 'Alam takambang jadi guru',
        meaning: 'Alam semesta yang terbentang luas menjadi guru dan sumber pelajaran hidup.',
      },
      scenes: [
        {
          scene_id: 1,
          start_time: 0,
          end_time: 10,
          mood: 'Ceria',
          kato_type: 'Kato Mandaki',
          image_url: img1,
          narration_minang: `Assalamualaikum dunsanak! Di pagi nan cerah, kisah "${title}" dimulai dengan penuh semangat jo sopan santun.`,
          narration_indonesia: rawText.slice(0, 180),
          hotspots: [
            { x: 28, y: 42, asset_name: 'Atap Bagonjong', category: 'Arsitektur Adat', philosophy: 'Melambangkan tanduk kerbau kemenangan dan semangat menjunjung tinggi nilai luhur menuju Tuhan.' },
            { x: 68, y: 58, asset_name: 'Marawa Minang', category: 'Simbol Adat', philosophy: 'Bendera tiga warna (Hitam, Merah, Kuning) simbol keteguhan, keberanian, dan keagungan adat Minangkabau.' },
          ],
          idioms: [
            { word: 'Alam takambang jadi guru', meaning: 'Segala peristiwa di alam memberi hikmah bagi orang yang mau belajar.' },
            { word: 'Dunsanak', meaning: 'Saudara atau kerabat dekat dalam masyarakat Minangkabau.' },
          ],
        },
        {
          scene_id: 2,
          start_time: 10,
          end_time: 20,
          mood: 'Petualangan',
          kato_type: 'Kato Mandata',
          image_url: 'images/gen_danau_maninjau.jpg',
          narration_minang: 'Di tangah perjalanan, tokoh kito batamu tantangan nan manguji kasabaran jo kacerdikan hati.',
          narration_indonesia: 'Di tengah perjalanan, tokoh kita menghadapi tantangan yang menguji kesabaran dan kecerdikan hati.',
          hotspots: [
            { x: 52, y: 48, asset_name: 'Baju Kurung Basiba', category: 'Busana Adat', philosophy: 'Busana longgar yang melambangkan kesopanan, kehormatan, dan kelapangan hati.' },
          ],
          idioms: [
            { word: 'Bareh sapiriang', meaning: 'Kebersamaan dan saling berbagi rezeki antar warga nagari.' },
          ],
        },
        {
          scene_id: 3,
          start_time: 20,
          end_time: 28,
          mood: 'Bijaksana',
          kato_type: 'Kato Manurun',
          image_url: 'images/gen_kancil_rumah_gadang.jpg',
          narration_minang: 'Kini tibolah maso mamutuihkan langkah terbaik sasuai adaik basandi syarak.',
          narration_indonesia: 'Kini tibalah saat memutuskan langkah terbaik sesuai adat dan sopan santun Minangkabau.',
          hotspots: [
            { x: 40, y: 38, asset_name: 'Rangkiang', category: 'Arsitektur Adat', philosophy: 'Lumbung padi di halaman Rumah Gadang simbol ketahanan pangan dan kepedulian sosial.' },
          ],
          idioms: [
            { word: 'Adaik basandi syarak', meaning: 'Adat Minangkabau berlandaskan nilai-nilai kebaikan dan ajaran agama.' },
          ],
        },
      ],
      branch_choice: {
        prompt_minang: 'Baa sikap nan elok saat batamu urang tuo di jalan nagari?',
        prompt_indonesia: 'Bagaimana sikap yang paling baik saat bertemu orang yang lebih tua di jalan desa?',
        options: [
          { choice_id: 'mandaki', label: 'Kato Mandaki (Santun)', text_minang: 'Manyapo jo suaro lambuik sarato mamintak izin lalu.' },
          { choice_id: 'sumbang', label: 'Sumbang Kato (Kurang Sopan)', text_minang: 'Langsuang balari kancang tanpa manyapo.' },
        ],
      },
    };
  }

  function saveGeneratedToLibraries(story) {
    const coverImg = (story.scenes && story.scenes[0] && story.scenes[0].image_url)
      ? fullAssetUrl(story.scenes[0].image_url)
      : 'images/gen_pantai_air_manis.jpg';

    // Avoid duplicate title spam
    const existsIdx = state.stories.findIndex((s) => s.title.toLowerCase() === (story.title || '').toLowerCase());
    const entry = {
      id: story.story_id || ('user-' + Date.now()),
      title: story.title || 'Cerita Baru Minang',
      summary: (story.scenes && story.scenes[0] && story.scenes[0].narration_indonesia) || 'Cerita animasi buatanmu di Bakaba Studio.',
      category: 'Cerita Saya',
      scenesCount: (story.scenes || []).length || 3,
      aspectRatio: story.aspect_ratio || state.aspectRatio,
      narrator: state.narratorLabel.split(' ')[0],
      narratorKey: state.narrator,
      dialectLabel: `Dialek ${state.dialectLabel}`,
      dialectKey: state.dialect,
      style: state.style,
      image: coverImg,
      fullStory: story,
    };
    if (existsIdx >= 0) state.stories[existsIdx] = entry;
    else state.stories.unshift(entry);
    saveStorage('bakaba_stories', state.stories.slice(0, 24));
    renderSavedStoriesSidebar();
  }

  // =========================================================================
  // 9. VIDEO PLAYER + CULTURAL X-RAY + KATO NAN AMPEK BRANCHING
  // =========================================================================
  function openStoryPlayer(story, isDemo) {
    state.currentStory = JSON.parse(JSON.stringify(story));
    state.activeSceneIdx = 0;
    state.showPins = false; // Default HIDDEN

    document.getElementById('playerModeTag').textContent = isDemo
      ? 'Mode Demo Interaktif (Storyboard + Cultural X-Ray)'
      : 'Video MP4 Live dari Colab KabaAI v9.2';
    document.getElementById('playerTitle').textContent = story.title || 'Cerita Bakaba';
    const pp = story.petatah_petitih_used ? ` • Petatah: "${story.petatah_petitih_used.text}"` : '';
    document.getElementById('playerMeta').textContent =
      `Dialek ${story.dialect || state.dialectLabel} • ${(story.scenes || []).length} Adegan • ${story.aspect_ratio || '16:9'}${pp}`;

    // Aspect ratio sizing
    const stage = document.getElementById('videoStageWrapper');
    if (story.aspect_ratio === '9:16') {
      stage.classList.remove('max-w-4xl', 'aspect-video');
      stage.classList.add('max-w-xs', 'aspect-[9/16]');
    } else {
      stage.classList.remove('max-w-xs', 'aspect-[9/16]');
      stage.classList.add('max-w-4xl', 'aspect-video');
    }

    const videoEl = document.getElementById('storyVideoEl');
    const demoImg = document.getElementById('demoSceneImg');
    const dlBtn = document.getElementById('btnDownloadMp4');

    if (story.video_url) {
      const vUrl = fullAssetUrl(story.video_url);
      videoEl.src = vUrl;
      videoEl.load();
      videoEl.classList.remove('hidden');
      demoImg.classList.add('hidden');
      dlBtn.href = vUrl;
      dlBtn.classList.remove('hidden');
      videoEl.ontimeupdate = () => {
        const t = videoEl.currentTime;
        const idx = (state.currentStory.scenes || []).findIndex((s) => t >= (s.start_time ?? 0) && t < (s.end_time ?? 9999));
        if (idx >= 0 && idx !== state.activeSceneIdx) renderPlayerScene(idx);
      };
    } else {
      videoEl.pause();
      videoEl.classList.add('hidden');
      demoImg.classList.remove('hidden');
      dlBtn.classList.add('hidden');
    }

    document.getElementById('xrayHotspotLayer').classList.add('hidden');
    document.getElementById('labelTogglePins').textContent = 'Tampilkan Pin X-Ray';
    document.getElementById('moralFeedbackCard').classList.add('hidden');

    renderSceneJumpPills();
    renderPlayerScene(0);
    renderBranchCard();
    switchView('player', false);
  }

  function renderSceneJumpPills() {
    const bar = document.getElementById('sceneJumpContainer');
    bar.innerHTML = '<span class="text-[12px] font-extrabold text-light-on-surface-variant mr-1">Adegan:</span>';
    (state.currentStory.scenes || []).forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scene-pill px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-colors ${
        idx === state.activeSceneIdx
          ? 'bg-light-primary text-white border-light-primary'
          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-secondary-container'
      }`;
      btn.textContent = `Adegan ${sc.scene_id || idx + 1}`;
      btn.onclick = () => {
        renderPlayerScene(idx);
        const videoEl = document.getElementById('storyVideoEl');
        if (!videoEl.classList.contains('hidden')) {
          videoEl.currentTime = sc.start_time || 0;
          videoEl.play().catch(() => {});
        }
      };
      bar.appendChild(btn);
    });
  }

  function renderPlayerScene(idx) {
    const scenes = (state.currentStory && state.currentStory.scenes) || [];
    if (!scenes[idx]) return;
    state.activeSceneIdx = idx;
    const sc = scenes[idx];

    document.getElementById('playerActiveSceneLabel').textContent =
      `Adegan ${sc.scene_id || idx + 1} / ${scenes.length} • Mood: ${sc.mood || 'Ceria'} • ${sc.kato_type || 'Kato Nan Ampek'}`;
    document.getElementById('playerSubMinang').textContent = sc.narration_minang || '';
    document.getElementById('playerSubIndo').textContent = sc.narration_indonesia || '';

    const demoImg = document.getElementById('demoSceneImg');
    if (!demoImg.classList.contains('hidden') && sc.image_url) {
      demoImg.src = fullAssetUrl(sc.image_url);
    }

    // Hotspots
    const layer = document.getElementById('xrayHotspotLayer');
    layer.innerHTML = '';
    (sc.hotspots || []).forEach((hs) => {
      const wrap = document.createElement('div');
      wrap.className = 'xray-pin';
      wrap.style.left = `${hs.x ?? 50}%`;
      wrap.style.top = `${hs.y ?? 50}%`;
      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'xray-pin-btn inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary border-2 border-light-primary font-headline font-semibold text-[12px] shadow-md hover:scale-105 transition-transform';
      pinBtn.innerHTML = `<span class="material-symbols-outlined text-[15px]">auto_awesome</span>${escapeHtml(hs.asset_name)}`;
      pinBtn.onclick = () => openXrayModal(hs.asset_name, hs.category || 'Objek Adat', hs.philosophy);
      wrap.appendChild(pinBtn);
      layer.appendChild(wrap);
    });

    // Idioms
    const idiomRow = document.getElementById('playerIdiomRow');
    idiomRow.innerHTML = '';
    if ((sc.idioms || []).length) {
      const lbl = document.createElement('span');
      lbl.className = 'text-[12px] font-extrabold text-light-on-surface-variant';
      lbl.textContent = 'Klik Idiom / Kiasan:';
      idiomRow.appendChild(lbl);
      sc.idioms.forEach((id) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'px-3 py-1 rounded-full bg-pastel-rose text-on-pastel-rose border border-light-outline-variant text-[12px] font-bold hover:brightness-95';
        chip.textContent = id.word;
        chip.onclick = () => openXrayModal(id.word, 'Idiom / Kiasan Minang', id.meaning);
        idiomRow.appendChild(chip);
      });
    }

    renderSceneJumpPills();
  }

  function openXrayModal(title, category, desc) {
    const videoEl = document.getElementById('storyVideoEl');
    if (!videoEl.paused) videoEl.pause();
    document.getElementById('xrayModalCat').textContent = category;
    document.getElementById('xrayModalTitle').textContent = title;
    document.getElementById('xrayModalDesc').textContent = desc;
    document.getElementById('xrayModal').classList.remove('hidden');
  }

  function renderBranchCard() {
    const card = document.getElementById('branchCard');
    const bc = state.currentStory && state.currentStory.branch_choice;
    if (!bc) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    document.getElementById('branchPromptMinang').textContent = bc.prompt_minang || '';
    document.getElementById('branchPromptIndo').textContent = bc.prompt_indonesia || '';
    document.getElementById('branchStatusText').textContent = '';

    const container = document.getElementById('branchOptionsContainer');
    container.innerHTML = '';
    (bc.options || []).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary p-3.5 text-left transition-all shadow-sm';
      btn.innerHTML = `
        <div class="font-headline font-bold text-[14px] text-light-primary">${escapeHtml(opt.label)}</div>
        <div class="text-[13px] text-light-on-surface mt-1">“${escapeHtml(opt.text_minang)}”</div>
      `;
      btn.onclick = () => handleBranchChoice(opt.choice_id);
      container.appendChild(btn);
    });
  }

  async function handleBranchChoice(choiceId) {
    const st = document.getElementById('branchStatusText');
    if (cleanBaseUrl() && state.currentStory && !String(state.currentStory.story_id).startsWith('demo_')) {
      st.textContent = 'Merender adegan penutup cabang Kato Nan Ampek di Colab...';
      try {
        const res = await fetch(apiEndpoint('/api/branch-async'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            story_id: state.currentStory.story_id,
            choice_id: choiceId,
            narrator_character: state.currentStory.narrator_character || state.narrator,
            animation_type: state.currentStory.animation_type || state.animationType,
            aspect_ratio: state.currentStory.aspect_ratio || state.aspectRatio,
            auto_render_video: true,
          }),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const initData = await res.json();
        const data = initData.job_id ? await pollColabJob(initData.job_id) : initData;
        if (!data) return;
        state.currentStory.scenes = data.all_scenes || state.currentStory.scenes.concat(data.scenes || []);
        state.currentStory.video_url = data.video_url || state.currentStory.video_url;
        state.currentStory.branch_choice = null;
        openStoryPlayer(state.currentStory, false);
        showMoralFeedback(data.moral_feedback);
        return;
      } catch (err) {
        st.textContent = `Gagal merender cabang di Colab: ${err.message}`;
        return;
      }
    }

    // Demo branch ending
    const isGood = choiceId === 'mandaki';
    const newScene = {
      scene_id: (state.currentStory.scenes || []).length + 1,
      mood: isGood ? 'Harmonis' : 'Reflektif',
      kato_type: isGood ? 'Kato Mandaki' : 'Edukasi Sumbang Kato',
      image_url: isGood ? 'images/gen_adu_kerbau_minang.jpg' : 'images/gen_kancil_rumah_gadang.jpg',
      narration_minang: isGood
        ? 'Urang tuo tasanyum sanang mandanga sapoan lambuik. Nagari manjadi damai jo panuah berkah!'
        : 'Urang tuo maagiah nasihat elok supayo kito salalu manjago sopan santun dalam Kato Nan Ampek.',
      narration_indonesia: isGood
        ? 'Orang tua tersenyum hangat mendengar sapaan lembut. Nagari pun menjadi damai dan penuh berkah!'
        : 'Orang tua memberi nasihat bijak agar kita selalu menjaga sopan santun sesuai Kato Nan Ampek.',
      hotspots: [],
      idioms: [],
    };
    state.currentStory.scenes.push(newScene);
    state.currentStory.branch_choice = null;
    renderBranchCard();
    renderPlayerScene(state.currentStory.scenes.length - 1);
    showMoralFeedback({
      kato_badge: isGood ? '✨ Pilihan Tepat — Kato Mandaki!' : '💡 Pelajaran Adat — Hindari Sumbang Kato',
      explanation: isGood
        ? 'Hebat! Menyapa orang yang lebih tua dengan lembut adalah wujud hormat dalam tata krama Minangkabau.'
        : 'Tidak apa-apa belajar! Dalam Sumbang Duo Baleh, kita diajarkan untuk selalu menyapa dan bersikap santun kepada orang yang lebih tua.',
    });
  }

  function showMoralFeedback(mf) {
    if (!mf) return;
    document.getElementById('moralBadgeTitle').textContent = mf.kato_badge || 'Pesan Moral Budaya';
    document.getElementById('moralBadgeDesc').textContent = mf.explanation || '';
    document.getElementById('moralFeedbackCard').classList.remove('hidden');
  }

  // =========================================================================
  // 10. PUSTAKA CERITA (?view=pustaka-cerita)
  // =========================================================================
  function renderStoryLibrary() {
    const q = (document.getElementById('storyLibSearch').value || '').trim().toLowerCase();
    const grid = document.getElementById('storyLibraryGrid');
    const filtered = state.stories.filter((st) => {
      const catOk = state.storyLibCategory === 'Semua' || st.category === state.storyLibCategory;
      const qOk = !q || st.title.toLowerCase().includes(q) || st.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById('storyLibCount').textContent = `${filtered.length} Cerita Tersedia`;
    grid.innerHTML = '';

    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-12 rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-bold">Belum ada cerita pada kategori ini.</div>`;
      return;
    }

    filtered.forEach((st) => {
      const card = document.createElement('article');
      card.className = 'rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant shadow-tactile overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform';
      card.innerHTML = `
        <div class="relative h-44 overflow-hidden bg-pastel-amber">
          <img src="${escapeAttr(st.image)}" alt="${escapeAttr(st.title)}" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-marawa-charcoal/80 text-white text-[11px] font-bold backdrop-blur-xs">
            ${st.scenesCount} Adegan • ${escapeHtml(st.aspectRatio)}
          </span>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3 class="font-headline font-bold text-[17px] text-light-on-surface leading-snug">${escapeHtml(st.title)}</h3>
            <p class="text-[13px] text-light-on-surface-variant mt-1.5 leading-relaxed">${escapeHtml(st.summary)}</p>
            <div class="mt-3 flex flex-wrap items-center gap-2 text-[12px] font-bold text-light-on-surface-variant">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low"><span class="material-symbols-outlined text-[15px] text-light-primary">${st.narratorKey === 'bundo' ? 'face_3' : 'face_6'}</span>${escapeHtml(st.narrator)}</span>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pastel-amber text-on-pastel-amber">${escapeHtml(st.dialectLabel)}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-2 border-t border-light-outline-variant/60">
            <button type="button" class="btn-play-story flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-light-primary text-white font-headline font-semibold text-[13px] hover:opacity-95">
              <span class="material-symbols-outlined text-[18px]">play_arrow</span>
              <span>Putar Cerita</span>
            </button>
            <button type="button" class="btn-use-story inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-full bg-light-surface-container-low hover:bg-light-secondary-container text-light-on-surface font-headline font-semibold text-[13px]">
              <span class="material-symbols-outlined text-[17px]">edit_note</span>
              <span>Pakai Cerita</span>
            </button>
          </div>
        </div>
      `;
      card.querySelector('.btn-play-story').onclick = () => playLibraryStory(st);
      card.querySelector('.btn-use-story').onclick = () => {
        document.getElementById('storyTextarea').value = `${st.title}\n\n${st.summary}`;
        switchView('studio');
        showToast(`Cerita "${st.title}" dimuat ke Studio!`);
      };
      grid.appendChild(card);
    });
  }

  function playLibraryStory(st) {
    if (st.fullStory) {
      openStoryPlayer(st.fullStory, !st.fullStory.video_url);
      return;
    }
    startGenerateFlow(st.title, st.summary);
  }

  // =========================================================================
  // 11. PUSTAKA HASIL GAMBAR (?view=pustaka-gambar)
  // =========================================================================
  function renderImageLibrary() {
    const q = (document.getElementById('imageLibSearch').value || '').trim().toLowerCase();
    const grid = document.getElementById('imageLibraryGrid');
    const filtered = state.images.filter((im) => {
      const styleOk = state.imageLibStyle === 'Semua Gaya' || im.style === state.imageLibStyle;
      const qOk = !q || im.title.toLowerCase().includes(q) || im.storyRef.toLowerCase().includes(q);
      return styleOk && qOk;
    });

    document.getElementById('imageLibCount').textContent = `${filtered.length} Ilustrasi Tersimpan`;
    grid.innerHTML = '';

    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-12 rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-bold">Tidak ada ilustrasi untuk filter ini.</div>`;
      return;
    }

    filtered.forEach((im) => {
      const card = document.createElement('article');
      card.className = 'rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant shadow-tactile overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform';
      card.innerHTML = `
        <div class="relative h-44 overflow-hidden bg-pastel-teal">
          <img src="${escapeAttr(im.src)}" alt="${escapeAttr(im.title)}" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-marawa-charcoal/80 text-white text-[11px] font-bold">${escapeHtml(im.ratio)} • ${escapeHtml(im.sceneLabel)}</span>
          <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-pastel-amber text-on-pastel-amber text-[11px] font-bold">${escapeHtml(im.style)}</span>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3 class="font-headline font-bold text-[16px] text-light-on-surface leading-snug">${escapeHtml(im.title)}</h3>
            <p class="text-[12px] text-light-on-surface-variant mt-1">Dari cerita: <span class="font-bold">${escapeHtml(im.storyRef)}</span></p>
          </div>
          <div class="flex items-center gap-2 pt-2 border-t border-light-outline-variant/60">
            <button type="button" class="btn-preview-img flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-light-surface-container-low hover:bg-light-secondary-container text-light-on-surface font-headline font-semibold text-[13px]">
              <span class="material-symbols-outlined text-[17px]">visibility</span>
              <span>Lihat</span>
            </button>
            <button type="button" class="btn-apply-img flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-light-primary text-white font-headline font-semibold text-[13px] hover:opacity-95">
              <span class="material-symbols-outlined text-[17px]">add_photo_alternate</span>
              <span>Pakai</span>
            </button>
          </div>
        </div>
      `;
      card.querySelector('.btn-preview-img').onclick = () => openImagePreviewModal(im);
      card.querySelector('.btn-apply-img').onclick = () => applyImageToStudio(im);
      grid.appendChild(card);
    });
  }

  function openImagePreviewModal(im) {
    state.previewImageObj = im;
    document.getElementById('previewModalImg').src = im.src;
    document.getElementById('previewModalTitle').textContent = im.title;
    document.getElementById('previewModalMeta').textContent = `${im.sceneLabel} • ${im.style} • Dari cerita: ${im.storyRef}`;
    document.getElementById('imagePreviewModal').classList.remove('hidden');
  }

  function applyImageToStudio(im) {
    state.selectedImageRef = im;
    document.getElementById('selectedImageName').textContent = im.title;
    document.getElementById('selectedImageBadge').classList.remove('hidden');
    document.getElementById('imagePreviewModal').classList.add('hidden');
    switchView('studio');
    showToast(`Ilustrasi "${im.title}" dipilih untuk cerita!`);
  }

  // =========================================================================
  // 12. SERVER CONNECTION POPOVER (PINGGY COLAB)
  // =========================================================================
  async function checkServerHealth() {
    const inputVal = (document.getElementById('apiBaseUrlInput').value || '').trim();
    state.apiBaseUrl = inputVal;
    saveStorage('bakaba_api_url', inputVal);

    const msgBox = document.getElementById('serverHealthMsg');
    msgBox.classList.remove('hidden');

    if (!inputVal) {
      state.serverOnline = false;
      updateServerBadge();
      msgBox.textContent = 'URL kosong — aplikasi berjalan dalam Mode Demo offline.';
      return;
    }

    msgBox.textContent = 'Mengecek koneksi ke /api/health...';
    try {
      const res = await fetch(apiEndpoint('/api/health'));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      state.serverOnline = true;
      updateServerBadge();
      msgBox.textContent = `Terhubung! GPU: ${data.gpu || 'Aktif'} • Model: ${data.vlm_model || 'KabaAI v9.2'}`;
      showToast('Terhubung ke Backend Colab KabaAI v9.2!');
    } catch (err) {
      state.serverOnline = false;
      updateServerBadge();
      msgBox.textContent = `Belum terhubung (${err.message}). Mode Demo tetap bisa dipakai.`;
    }
  }

  async function resumeLatestJob() {
    if (!cleanBaseUrl()) {
      showToast('Masukkan URL Backend Colab terlebih dahulu di pengaturan kanan atas.');
      return;
    }
    showToast('Mengecek job terakhir di Colab...');
    try {
      const res = await fetch(apiEndpoint('/api/jobs/latest'));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const job = await res.json();
      if (!job || !job.job_id) {
        showToast('Belum ada job aktif di server Colab.');
        return;
      }
      if (job.status === 'done' && job.result) {
        saveGeneratedToLibraries(job.result);
        openStoryPlayer(job.result, false);
      } else {
        state.cancelLoadingFlag = false;
        switchView('loading', false);
        const result = await pollColabJob(job.job_id);
        if (result) {
          saveGeneratedToLibraries(result);
          openStoryPlayer(result, false);
        }
      }
    } catch (err) {
      showToast(`Gagal mengambil job terakhir: ${err.message}`);
    }
  }

  function updateServerBadge() {
    const dot = document.getElementById('serverDot');
    const lbl = document.getElementById('serverBadgeLabel');
    const resumeBtn = document.getElementById('btnResumeJob');
    if (state.serverOnline) {
      dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
      lbl.textContent = 'Colab Aktif';
      resumeBtn.classList.remove('hidden');
    } else if (cleanBaseUrl()) {
      dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400';
      lbl.textContent = 'Colab Diset';
      resumeBtn.classList.remove('hidden');
    } else {
      dot.className = 'w-2.5 h-2.5 rounded-full bg-light-outline';
      lbl.textContent = 'Mode Demo';
      resumeBtn.classList.add('hidden');
    }
  }

  // =========================================================================
  // 13. UTILITIES & BOOTSTRAP
  // =========================================================================
  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  function init() {
    // Sidebar collapse toggle
    document.getElementById('btnToggleSidebar').onclick = () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    };

    // Nav links
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(el.dataset.nav);
      });
    });

    // New Story buttons
    const resetStudio = () => {
      document.getElementById('storyTextarea').value = '';
      state.selectedImageRef = null;
      document.getElementById('selectedImageBadge').classList.add('hidden');
      switchView('studio');
      document.getElementById('storyTextarea').focus();
    };
    document.getElementById('btnNewStory').onclick = resetStudio;
    document.getElementById('btnWriteFromLibrary').onclick = resetStudio;
    document.getElementById('btnGenFromImageLib').onclick = () => switchView('studio');
    document.getElementById('btnBackToStudio').onclick = () => switchView('studio');

    // Clear selected image ref
    document.getElementById('btnClearSelectedImage').onclick = () => {
      state.selectedImageRef = null;
      document.getElementById('selectedImageBadge').classList.add('hidden');
    };

    // Public Search Panel toggle
    const pubPanel = document.getElementById('publicSearchPanel');
    const togglePubBtn = document.getElementById('btnTogglePublicSearch');
    togglePubBtn.onclick = () => {
      const opening = pubPanel.classList.contains('hidden');
      pubPanel.classList.toggle('hidden', !opening);
      togglePubBtn.setAttribute('aria-expanded', String(opening));
      if (opening) renderPublicStories();
    };
    document.getElementById('btnClosePublicSearch').onclick = () => {
      pubPanel.classList.add('hidden');
      togglePubBtn.setAttribute('aria-expanded', 'false');
    };
    document.getElementById('btnRunPublicSearch').onclick = runPublicSearch;
    document.getElementById('publicSearchInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runPublicSearch();
    });
    document.querySelectorAll('.pub-cat-chip').forEach((btn) => {
      btn.onclick = () => {
        state.publicCategory = btn.dataset.pubCat;
        document.querySelectorAll('.pub-cat-chip').forEach((c) => {
          const active = c === btn;
          c.className = active
            ? 'pub-cat-chip px-3 py-1 rounded-full text-[12px] font-bold bg-light-primary text-white'
            : 'pub-cat-chip px-3 py-1 rounded-full text-[12px] font-bold bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-secondary-container';
        });
        renderPublicStories();
      };
    });

    // Starter Chips
    document.querySelectorAll('.starter-chip').forEach((btn) => {
      btn.onclick = () => {
        const st = STARTER_PROMPTS[btn.dataset.starter];
        if (!st) return;
        document.getElementById('storyTextarea').value = `${st.title}\n\n${st.text}`;
        showToast(`Ide cerita "${st.title}" siap diedit!`);
      };
    });

    // Template Modal
    document.getElementById('btnOpenTemplates').onclick = () => {
      renderTemplates();
      document.getElementById('templateModal').classList.remove('hidden');
    };
    document.getElementById('btnCloseTemplateModal').onclick = () => {
      document.getElementById('templateModal').classList.add('hidden');
    };
    document.getElementById('templateFilterInput').addEventListener('input', renderTemplates);

    // Generate & Cancel
    document.getElementById('btnGenerateAnimation').onclick = () => startGenerateFlow();
    document.getElementById('btnCancelLoading').onclick = () => {
      state.cancelLoadingFlag = true;
      switchView('studio');
      showToast('Pembuatan animasi dibatalkan.');
    };

    // Player X-Ray toggle & modal
    document.getElementById('btnToggleXrayPins').onclick = () => {
      state.showPins = !state.showPins;
      document.getElementById('xrayHotspotLayer').classList.toggle('hidden', !state.showPins);
      document.getElementById('labelTogglePins').textContent = state.showPins
        ? 'Sembunyikan Pin X-Ray'
        : 'Tampilkan Pin X-Ray';
    };
    document.getElementById('btnCloseXrayModal').onclick = () => {
      document.getElementById('xrayModal').classList.add('hidden');
      const v = document.getElementById('storyVideoEl');
      if (!v.classList.contains('hidden')) v.play().catch(() => {});
    };

    // Pustaka Cerita filters
    document.getElementById('storyLibSearch').addEventListener('input', renderStoryLibrary);
    document.querySelectorAll('.story-cat-chip').forEach((btn) => {
      btn.onclick = () => {
        state.storyLibCategory = btn.dataset.storyCat;
        document.querySelectorAll('.story-cat-chip').forEach((c) => {
          const active = c === btn;
          c.classList.toggle('bg-light-primary', active);
          c.classList.toggle('text-white', active);
          c.classList.toggle('bg-light-surface-container-low', !active);
          c.classList.toggle('border', !active);
          c.classList.toggle('border-light-outline-variant', !active);
        });
        renderStoryLibrary();
      };
    });

    // Pustaka Gambar filters & modal
    document.getElementById('imageLibSearch').addEventListener('input', renderImageLibrary);
    document.querySelectorAll('.img-style-chip').forEach((btn) => {
      btn.onclick = () => {
        state.imageLibStyle = btn.dataset.imgStyle;
        document.querySelectorAll('.img-style-chip').forEach((c) => {
          const active = c === btn;
          c.classList.toggle('bg-light-primary', active);
          c.classList.toggle('text-white', active);
          c.classList.toggle('bg-light-surface-container-low', !active);
          c.classList.toggle('border', !active);
          c.classList.toggle('border-light-outline-variant', !active);
        });
        renderImageLibrary();
      };
    });
    document.getElementById('btnCloseImagePreview').onclick = () => document.getElementById('imagePreviewModal').classList.add('hidden');
    document.getElementById('btnDismissImagePreview').onclick = () => document.getElementById('imagePreviewModal').classList.add('hidden');
    document.getElementById('btnUsePreviewImage').onclick = () => {
      if (state.previewImageObj) applyImageToStudio(state.previewImageObj);
    };

    // Server Config Popover
    document.getElementById('apiBaseUrlInput').value = state.apiBaseUrl;
    updateServerBadge();
    document.getElementById('btnServerPopover').onclick = (e) => {
      e.stopPropagation();
      document.getElementById('serverPopover').classList.toggle('hidden');
    };
    document.getElementById('btnCloseServerPopover').onclick = () => {
      document.getElementById('serverPopover').classList.add('hidden');
    };
    document.getElementById('btnCheckHealth').onclick = checkServerHealth;
    document.getElementById('btnFetchLatestJob').onclick = resumeLatestJob;
    document.getElementById('btnResumeJob').onclick = resumeLatestJob;

    initDropdowns();
    renderSavedStoriesSidebar();

    // Initial URL routing
    const params = new URLSearchParams(window.location.search);
    const initialView = params.get('view');
    if (['pustaka-cerita', 'pustaka-gambar'].includes(initialView)) {
      switchView(initialView, false);
    } else {
      switchView('studio', false);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

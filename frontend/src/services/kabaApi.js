/**
 * KabaAI Backend API Client — 100% aligned with `test_client.html` & branch `main` (1e73592)
 */

export function cleanBaseUrl(raw) {
  return String(raw || '').trim().replace(/\/+$/, '');
}

export function apiEndpoint(baseUrl, path) {
  const target = cleanBaseUrl(baseUrl) + path;
  if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return '/proxy?url=' + encodeURIComponent(target);
  }
  return target;
}

export function fullAssetUrl(baseUrl, path) {
  if (!path) return '';
  if (
    path.startsWith('/local-api/') ||
    path.startsWith('/images/') ||
    path.startsWith('images/') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path.startsWith('images/') ? '/' + path : path;
  }
  const target = path.startsWith('http') ? path : cleanBaseUrl(baseUrl) + path;
  if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return '/proxy?url=' + encodeURIComponent(target);
  }
  return target;
}

export async function checkHealth(baseUrl) {
  const res = await fetch(apiEndpoint(baseUrl, '/api/health'));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function researchStory(baseUrl, query) {
  const res = await fetch(apiEndpoint(baseUrl, '/api/research-story'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Exact GenerateRequest payload matching `test_client.html`:
 * - animation_type: "puppet_25d" | "fast_storybook"
 * - num_scenes: 0 (Auto 5-9 babak by AI)
 */
export async function generateStoryAsync(baseUrl, payload) {
  const body = {
    story_title: payload.story_title || '',
    story_input: payload.story_input || '',
    dialect: payload.dialect || 'pesisir',
    kato_mode: 'auto',
    narrator_character: payload.narrator_character || 'datuak',
    animation_type: payload.animation_type || 'puppet_25d',
    aspect_ratio: payload.aspect_ratio || '16:9',
    num_scenes: 0,
    enable_branching: payload.enable_branching ?? true,
    auto_render_video: true,
  };
  const res = await fetch(apiEndpoint(baseUrl, '/api/generate-async'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
  return res.json();
}

export async function branchStoryAsync(baseUrl, payload) {
  const res = await fetch(apiEndpoint(baseUrl, '/api/branch-async'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      story_id: payload.story_id,
      choice_id: payload.choice_id,
      narrator_character: payload.narrator_character || 'datuak',
      animation_type: payload.animation_type || 'puppet_25d',
      aspect_ratio: payload.aspect_ratio || '16:9',
      auto_render_video: true,
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
  return res.json();
}

/**
 * Matches `resumeLatestJob()` in `test_client.html`:
 * tries GET /api/jobs/latest, then falls back to GET /api/jobs/{kaba_last_job_id}
 */
export async function fetchLatestJob(baseUrl) {
  let job = null;
  try {
    const res = await fetch(apiEndpoint(baseUrl, '/api/jobs/latest'));
    if (res.ok) job = await res.json();
  } catch (_) {}

  if (!job || !job.job_id) {
    let savedId = null;
    try {
      savedId = localStorage.getItem('kaba_last_job_id');
    } catch (_) {}
    if (savedId) {
      const res2 = await fetch(apiEndpoint(baseUrl, '/api/jobs/' + encodeURIComponent(savedId)));
      if (res2.ok) job = await res2.json();
    }
  }
  return job;
}

export async function pollJob(baseUrl, jobId, onProgress, isCancelledRef) {
  try {
    localStorage.setItem('kaba_last_job_id', jobId);
  } catch (_) {}

  let consecutiveErr = 0;
  const MAX_RETRIES = 40;

  while (!isCancelledRef?.current) {
    await new Promise((r) => setTimeout(r, 2500));
    if (isCancelledRef?.current) return null;

    try {
      const res = await fetch(apiEndpoint(baseUrl, '/api/jobs/' + encodeURIComponent(jobId)));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const job = await res.json();
      consecutiveErr = 0;

      const pct = job.progress ?? 15;
      const step = pct < 25 ? 1 : pct < 50 ? 2 : pct < 85 ? 3 : 4;
      onProgress?.(pct, job.stage || `Memproses job ${jobId}...`, step);

      if (job.status === 'done') return job.result;
      if (job.status === 'error') throw new Error(job.error || 'Job gagal di server Colab');
    } catch (err) {
      const msg = err?.message || '';
      const isTransient =
        msg.startsWith('HTTP 502') ||
        msg.startsWith('HTTP 503') ||
        msg.startsWith('HTTP 504') ||
        msg.includes('Failed to fetch') ||
        msg.includes('NetworkError') ||
        msg.includes('Load failed');
      if (!isTransient) throw err;
      consecutiveErr += 1;
      onProgress?.(50, `Tunnel jeda, menyambung ulang otomatis (${consecutiveErr}/${MAX_RETRIES})...`, 3);
      if (consecutiveErr >= MAX_RETRIES) throw err;
    }
  }
  return null;
}

export function buildDemoStoryResult({
  title,
  rawText,
  wikiInfo,
  coverImage,
  dialectLabel,
  aspectRatio,
  narrator,
  animationType,
}) {
  const img1 = coverImage || '/images/gen_pantai_air_manis.jpg';
  const summaryText =
    wikiInfo?.summary ||
    `${rawText} Kisah ini merupakan bagian dari khazanah budaya Minangkabau yang sarat dengan nilai musyawarah, bakti kepada orang tua, dan tata krama Kato Nan Ampek.`;

  return {
    story_id: 'demo_' + Date.now(),
    title,
    dialect: dialectLabel,
    aspect_ratio: aspectRatio,
    narrator_character: narrator,
    animation_type: animationType,
    total_duration_sec: 28,
    video_url: null,
    story_source: {
      matched_title: wikiInfo?.matched_title || title,
      source_name: wikiInfo?.source_name || 'Wikipedia Bahasa Indonesia & Arsip Minangkabau (Mode Demo)',
      source_url: wikiInfo?.source_url || 'https://id.wikipedia.org/wiki/Minangkabau',
      summary: summaryText,
    },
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
        narration_indonesia: rawText.slice(0, 220),
        hotspots: [
          {
            x: 28,
            y: 42,
            asset_name: 'Atap Bagonjong',
            category: 'Arsitektur Adat',
            philosophy: 'Melambangkan tanduk kerbau kemenangan dan semangat menjunjung tinggi nilai luhur menuju Tuhan.',
          },
          {
            x: 68,
            y: 58,
            asset_name: 'Marawa Minang',
            category: 'Simbol Adat',
            philosophy: 'Bendera tiga warna (Hitam, Merah, Kuning) simbol keteguhan, keberanian, dan keagungan adat Minangkabau.',
          },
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
        image_url: '/images/gen_danau_maninjau.jpg',
        narration_minang: 'Di tangah perjalanan, tokoh kito batamu tantangan nan manguji kasabaran jo kacerdikan hati.',
        narration_indonesia: 'Di tengah perjalanan, tokoh kita menghadapi tantangan yang menguji kesabaran dan kecerdikan hati.',
        hotspots: [
          {
            x: 52,
            y: 48,
            asset_name: 'Baju Kurung Basiba',
            category: 'Busana Adat',
            philosophy: 'Busana longgar yang melambangkan kesopanan, kehormatan, dan kelapangan hati.',
          },
        ],
        idioms: [{ word: 'Bareh sapiriang', meaning: 'Kebersamaan dan saling berbagi rezeki antar warga nagari.' }],
      },
      {
        scene_id: 3,
        start_time: 20,
        end_time: 28,
        mood: 'Bijaksana',
        kato_type: 'Kato Manurun',
        image_url: '/images/gen_kancil_rumah_gadang.jpg',
        narration_minang: 'Kini tibolah maso mamutuihkan langkah terbaik sasuai adaik basandi syarak.',
        narration_indonesia: 'Kini tibalah saat memutuskan langkah terbaik sesuai adat dan sopan santun Minangkabau.',
        hotspots: [
          {
            x: 40,
            y: 38,
            asset_name: 'Rangkiang',
            category: 'Arsitektur Adat',
            philosophy: 'Lumbung padi di halaman Rumah Gadang simbol ketahanan pangan dan kepedulian sosial.',
          },
        ],
        idioms: [{ word: 'Adaik basandi syarak', meaning: 'Adat Minangkabau berlandaskan nilai-nilai kebaikan dan ajaran agama.' }],
      },
    ],
    branch_choice: {
      prompt_minang: 'Baa sikap nan elok saat batamu urang tuo di jalan nagari?',
      prompt_indonesia: 'Dari cerita yang baru ditonton, bagaimana sikap yang paling baik saat bertemu orang yang lebih tua di jalan desa?',
      options: [
        { choice_id: 'mandaki', label: 'Kato Mandaki (Santun)', text_minang: 'Manyapo jo suaro lambuik sarato mamintak izin lalu.' },
        { choice_id: 'sumbang', label: 'Sumbang Kato (Kurang Sopan)', text_minang: 'Langsuang balari kancang tanpa manyapo.' },
      ],
    },
  };
}

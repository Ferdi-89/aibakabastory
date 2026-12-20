import { useRef, useEffect, useState } from 'react';
import { fullAssetUrl } from '../services/kabaApi';
import { getCachedVideoBlobUrl } from '../services/videoCache';

export default function PlayerView({
  story,
  isDemo,
  activeSceneIdx,
  onSelectScene,
  showPins,
  onTogglePins,
  apiBaseUrl,
  onInspectXray,
  onChooseBranch,
  onRetryQuestion,
  branchStatus,
  moralFeedback,
  jumpToTime,
  onClearJumpToTime,
  onBackToStudio,
}) {
  const videoRef = useRef(null);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState('');
  const [videoError, setVideoError] = useState(false);

  // Prefer local disk URL (/local-api/videos/...) or IndexedDB Blob; avoid redundant parallel Pinggy downloads
  useEffect(() => {
    let active = true;
    let createdBlobUrl = null;
    setVideoError(false);

    if (!story?.video_url) {
      setResolvedVideoUrl('');
      return () => {};
    }

    const directUrl = fullAssetUrl(apiBaseUrl, story.video_url);
    if (directUrl.startsWith('/local-api/')) {
      setResolvedVideoUrl(directUrl);
      return () => {};
    }

    (async () => {
      const cached = await getCachedVideoBlobUrl(story.story_id);
      if (!active) {
        if (cached) URL.revokeObjectURL(cached);
        return;
      }
      if (cached) {
        createdBlobUrl = cached;
        setResolvedVideoUrl(cached);
      } else {
        setResolvedVideoUrl(directUrl);
      }
    })();

    return () => {
      active = false;
      if (createdBlobUrl) URL.revokeObjectURL(createdBlobUrl);
    };
  }, [story?.story_id, story?.video_url, apiBaseUrl]);

  useEffect(() => {
    if (jumpToTime == null || !videoRef.current) return;
    const v = videoRef.current;
    const handleMeta = () => {
      v.currentTime = jumpToTime;
      v.play().catch(() => {});
      onClearJumpToTime?.();
    };
    if (v.readyState >= 1) {
      handleMeta();
    } else {
      v.addEventListener('loadedmetadata', handleMeta, { once: true });
      return () => v.removeEventListener('loadedmetadata', handleMeta);
    }
  }, [jumpToTime, resolvedVideoUrl, onClearJumpToTime]);

  if (!story) return null;

  const scenes = story.scenes || [];
  const activeScene = scenes[activeSceneIdx] || scenes[0] || {};
  const videoUrl = resolvedVideoUrl;
  const isVertical = story.aspect_ratio === '9:16';

  // Aggregate unique idioms across story scenes so viewers can inspect them anytime
  const allIdioms = [];
  const seenWords = new Set();
  scenes.forEach((sc) => {
    (sc.idioms || []).forEach((id) => {
      if (id?.word && !seenWords.has(id.word)) {
        seenWords.add(id.word);
        allIdioms.push(id);
      }
    });
  });

  const wikiTitle = story.story_source?.matched_title || story.title || 'Cerita Minangkabau';
  const wikiSourceName = story.story_source?.source_name || 'Wikipedia & Arsip Budaya Minangkabau';
  const wikiSourceUrl = story.story_source?.source_url || '';
  const wikiSummary =
    story.story_source?.summary ||
    scenes
      .map((s) => s.narration_indonesia)
      .filter(Boolean)
      .join(' ');

  const handleTimeUpdate = () => {
    if (!videoRef.current || !scenes.length) return;
    const t = videoRef.current.currentTime;
    const idx = scenes.findIndex((s) => t >= (s.start_time ?? 0) && t < (s.end_time ?? 9999));
    if (idx >= 0 && idx !== activeSceneIdx) onSelectScene(idx);
  };

  const handleInspect = (title, category, desc) => {
    if (videoRef.current && !videoRef.current.paused) videoRef.current.pause();
    onInspectXray({ title, category, desc, resumeVideo: () => videoRef.current?.play().catch(() => {}) });
  };

  return (
    <main id="viewPlayer" className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 pb-16 pt-2 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-teal text-on-pastel-teal text-[12px] font-extrabold mb-1">
            <span className="material-symbols-outlined filled text-[15px]">check_circle</span>
            <span>
              {isDemo ? 'Mode Pratinjau Cerita' : 'Animasi Siap Ditonton'}
            </span>
          </div>
          <h2 className="font-display font-bold text-[26px] sm:text-[32px] text-light-on-surface">
            {story.title || 'Cerita Bakaba'}
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Dialek {story.dialect || 'Pesisir'}
            {story.total_duration_sec
              ? ` • Durasi ${
                  Math.round(story.total_duration_sec) >= 60
                    ? `${Math.floor(Math.round(story.total_duration_sec) / 60)} menit${
                        Math.round(story.total_duration_sec) % 60
                          ? ` ${Math.round(story.total_duration_sec) % 60} detik`
                          : ''
                      }`
                    : `${Math.round(story.total_duration_sec)} detik`
                }`
              : ''}
            {story.petatah_petitih_used?.text ? ` • Petatah: "${story.petatah_petitih_used.text}"` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btnToggleXrayPins"
            type="button"
            onClick={onTogglePins}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-pastel-amber text-[13px] font-bold"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary">visibility</span>
            <span>{showPins ? 'Sembunyikan Detail Unik' : 'Tampilkan Detail Unik'}</span>
          </button>

          {videoUrl && (
            <a
              href={videoUrl}
              download={`${story.story_id || 'bakaba_video'}.mp4`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-headline font-semibold text-[13px] shadow-sm hover:brightness-105"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Unduh Video</span>
            </a>
          )}
        </div>
      </div>

      {/* Stage */}
      <section className="rounded-3xl bg-light-surface-container-lowest border-2 border-light-secondary shadow-tactile p-4 sm:p-5">
        <div
          className={`relative mx-auto w-full rounded-2xl overflow-hidden bg-marawa-charcoal ${
            isVertical ? 'max-w-xs aspect-[9/16]' : 'max-w-4xl aspect-video'
          }`}
        >
          {videoUrl && !videoError ? (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onError={() => setVideoError(true)}
              className="w-full h-full object-contain bg-black"
            />
          ) : videoError ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-light-surface-container-low text-light-on-surface">
              <span className="material-symbols-outlined text-[42px] text-light-primary mb-2">videocam_off</span>
              <div className="font-headline font-bold text-[18px]">Video Belum Berhasil Dimuat</div>
              <p className="text-[13px] text-light-on-surface-variant max-w-md mt-1.5 leading-relaxed">
                Koneksi sempat terputus atau sesi video sebelumnya sudah berakhir. Coba muat ulang video terlebih dahulu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVideoError(false);
                  setResolvedVideoUrl((prev) => (prev ? `${prev.split('#')[0]}#t=0` : prev));
                }}
                className="mt-4 px-5 py-2 rounded-full bg-light-primary text-white font-headline font-semibold text-[13px] hover:opacity-95"
              >
                Coba Muat Ulang Video
              </button>
            </div>
          ) : (
            <img
              src={fullAssetUrl(apiBaseUrl, activeScene.image_url) || '/images/gen_pantai_air_manis.jpg'}
              alt="Tampilan cerita Bakaba"
              className="w-full h-full object-cover"
            />
          )}

          {/* Hotspot X-Ray Layer (default hidden per HANDOFF rules) */}
          <div
            id="xrayHotspotLayer"
            className={`absolute inset-0 bottom-10 pointer-events-none ${showPins ? '' : 'hidden'}`}
          >
            {(activeScene.hotspots || []).map((hs, i) => (
              <div
                key={`${hs.asset_name}-${i}`}
                className="xray-pin"
                style={{ left: `${hs.x ?? 50}%`, top: `${hs.y ?? 50}%` }}
              >
                <button
                  type="button"
                  onClick={() => handleInspect(hs.asset_name, hs.category || 'Objek Adat', hs.philosophy)}
                  className="xray-pin-btn inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary border-2 border-light-primary font-headline font-semibold text-[12px] shadow-md hover:scale-105 transition-transform"
                >
                  <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                  {hs.asset_name}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Ringkasan Cerita dari Search Wikipedia (Menggantikan tombol Adegan 1/2/3) */}
        <div id="wikiSummaryCard" className="mt-5 rounded-2xl bg-light-background border border-light-outline-variant p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-light-primary">public</span>
              <span className="font-headline font-bold text-[15px] text-light-primary">
                Ringkasan Cerita (Sumber Wikipedia)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-pastel-amber text-on-pastel-amber text-[11px] font-bold">
                {wikiSourceName}
              </span>
            </div>
            {wikiSourceUrl && (
              <a
                href={wikiSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-bold text-light-primary hover:underline"
              >
                <span>Buka Sumber Wikipedia</span>
                <span className="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>
            )}
          </div>

          <h3 className="font-headline font-bold text-[18px] text-light-on-surface">{wikiTitle}</h3>
          <p className="text-[14px] leading-relaxed text-light-on-surface-variant mt-1.5">{wikiSummary}</p>

          {allIdioms.length > 0 && (
            <div className="mt-3.5 pt-3 border-t border-light-outline-variant/60 flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-extrabold text-light-on-surface-variant">
                Klik Idiom / Kiasan Minang:
              </span>
              {allIdioms.map((id, idx) => (
                <button
                  key={`${id.word}-${idx}`}
                  type="button"
                  onClick={() => handleInspect(id.word, 'Idiom / Kiasan Minang', id.meaning)}
                  className="px-3 py-1 rounded-full bg-pastel-rose text-on-pastel-rose border border-light-outline-variant text-[12px] font-bold hover:brightness-95"
                >
                  {id.word}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Kuis Penonton Video: Ayo Jawab Pertanyaan! (Menggantikan Pilih Alur Adat) */}
        {story.branch_choice && (
          <div id="quizQuestionCard" className="mt-4 rounded-2xl bg-pastel-amber/70 border-2 border-light-secondary p-4 sm:p-5">
            <div className="flex items-center gap-2 font-headline font-bold text-[18px] text-light-primary">
              <span className="material-symbols-outlined">quiz</span>
              <span>Ayo Jawab Pertanyaan!</span>
            </div>
            <p className="text-[12px] font-bold text-on-pastel-amber/80 mt-0.5">
              Sudah menonton videonya? Jawab pertanyaan berikut untuk mengetahui hikmah budaya Minangkabau!
            </p>

            <div className="mt-3 rounded-2xl bg-light-surface-container-lowest/90 border border-light-secondary/40 p-3.5">
              <p className="font-headline font-semibold text-[16px] text-light-on-surface">
                {story.branch_choice.prompt_indonesia || story.branch_choice.prompt_minang || ''}
              </p>
              {story.branch_choice.prompt_minang && story.branch_choice.prompt_indonesia && (
                <p className="text-[13px] italic text-light-on-surface-variant mt-1">
                  Baso Minang: “{story.branch_choice.prompt_minang}”
                </p>
              )}
            </div>

            <div id="branchOptionsContainer" className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(story.branch_choice.options || []).map((opt, idx) => (
                <button
                  key={opt.choice_id}
                  type="button"
                  onClick={() => onChooseBranch(opt.choice_id)}
                  className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary hover:-translate-y-0.5 p-3.5 text-left transition-all shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-light-primary text-white font-headline font-bold text-[12px] flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-headline font-bold text-[14px] text-light-primary">{opt.label}</span>
                  </div>
                  <div className="text-[13px] text-light-on-surface mt-1.5">“{opt.text_minang}”</div>
                </button>
              ))}
            </div>
            {branchStatus && <div className="mt-2.5 text-[13px] font-bold text-light-primary">{branchStatus}</div>}
          </div>
        )}

        {/* Moral Feedback setelah menjawab */}
        {moralFeedback && (
          <div id="moralFeedbackCard" className="mt-4 rounded-2xl bg-pastel-teal border border-light-tertiary/40 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-headline font-bold text-[17px] text-on-pastel-teal">
                {moralFeedback.kato_badge || 'Jawaban Diterima!'}
              </div>
              {isDemo && onRetryQuestion && (
                <button
                  type="button"
                  onClick={onRetryQuestion}
                  className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-tertiary/30 text-on-pastel-teal font-bold text-[12px] hover:brightness-95"
                >
                  Jawab Lagi
                </button>
              )}
            </div>
            <p className="text-[14px] text-on-pastel-teal/90 mt-1.5 leading-relaxed">
              {moralFeedback.explanation || ''}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

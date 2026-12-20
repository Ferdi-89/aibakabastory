import { useState, useEffect, useRef } from 'react';
import {
  OFFICIAL_MINANG_STORIES,
  DIALECT_OPTIONS,
  STYLE_OPTIONS,
  NARRATOR_OPTIONS,
} from '../data/catalog';
import { cleanBaseUrl, researchStory } from '../services/kabaApi';

export default function StudioView({
  storyText,
  onChangeStoryText,
  selectedWikiInfo,
  onSelectWikiInfo,
  config,
  onUpdateConfig,
  apiBaseUrl,
  rejectionData,
  onClearRejection,
  onGenerate,
  onOpenLibrary,
  onToast,
}) {
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null); // { type: 'rejected' | 'insufficient' | 'error', message, suggested? }
  const [manualPlot, setManualPlot] = useState('');
  const [openMenu, setOpenMenu] = useState(null);
  const toolbarRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Ready to generate if Wikipedia/KB story was found OR user provided manual plot after insufficient_data
  const canCreateStory = Boolean(selectedWikiInfo) || (searchError?.type === 'insufficient' && manualPlot.trim().length > 0);

  async function handleSearchStory(overrideQuery) {
    const q = (overrideQuery ?? storyText).trim();
    if (!q) {
      onToast('Ketik judul cerita Minangkabau terlebih dahulu!');
      return;
    }

    onClearRejection?.();
    setSearchError(null);
    setManualPlot('');
    setSearching(true);

    // 1. LIVE COLAB MODE -> POST /api/research-story
    if (cleanBaseUrl(apiBaseUrl)) {
      try {
        const data = await researchStory(apiBaseUrl, q);
        if (data.status === 'found') {
          onSelectWikiInfo({
            matched_title: data.matched_title || q,
            source_name: data.source_name || 'Wikipedia & Arsip Minangkabau',
            source_url: data.source_url || '',
            summary: data.summary || '',
          });
          onToast(`Cerita "${data.matched_title || q}" ditemukan! Klik Buat Cerita ✨`);
        } else if (data.status === 'not_minangkabau' || data.rejected_non_minang) {
          onSelectWikiInfo(null);
          setSearchError({
            type: 'rejected',
            message: data.message || 'Cerita tidak terkait budaya Minangkabau.',
            suggested: Array.isArray(data.suggested_stories) ? data.suggested_stories : [],
          });
        } else {
          onSelectWikiInfo(null);
          setSearchError({
            type: 'insufficient',
            message:
              data.message ||
              'Data Wikipedia untuk judul ini belum cukup. Kamu bisa menuliskan alur cerita manual di bawah lalu klik Buat Cerita.',
          });
        }
      } catch (_err) {
        onSelectWikiInfo(null);
        setSearchError({
          type: 'error',
          message:
            'Studio AI sedang tidak terhubung. Perbarui tautan di Pengaturan Studio AI (kanan atas) atau klik Putus untuk memakai Mode Pratinjau.',
        });
      } finally {
        setSearching(false);
      }
      return;
    }

    // 2. DEMO / OFFLINE MODE -> Match against 12 Official KB v2.3 Minang Stories
    await new Promise((r) => setTimeout(r, 250));
    const qLow = q.toLowerCase();
    const match = OFFICIAL_MINANG_STORIES.find((s) => {
      if (s.title.toLowerCase().includes(qLow) || qLow.includes(s.title.toLowerCase())) return true;
      if ((s.aliases || []).some((a) => a.toLowerCase().includes(qLow) || qLow.includes(a.toLowerCase()))) return true;
      if ((s.region || '').toLowerCase().includes(qLow)) return true;
      if ((s.mainCharacters || []).some((c) => c.toLowerCase().includes(qLow))) return true;
      return false;
    });

    if (match) {
      const matchedDialect = DIALECT_OPTIONS.find((d) => d.value === match.dialectKey);
      if (matchedDialect) {
        onUpdateConfig({ dialect: matchedDialect.value, dialectLabel: matchedDialect.label });
      }
      onSelectWikiInfo({
        matched_title: match.title,
        source_name: `Wikipedia & Arsip KB v2.3 • ${match.region}`,
        source_url: '',
        summary: match.summary,
        coverImage: match.image,
      });
      onToast(`Cerita "${match.title}" ditemukan! Klik Buat Cerita ✨`);
    } else {
      onSelectWikiInfo(null);
      setSearchError({
        type: 'rejected',
        message: `Cerita "${q}" tidak ditemukan di database 12 cerita Minangkabau (Mode Demo). Pilih salah satu cerita resmi di bawah atau buka Pustaka Cerita.`,
        suggested: OFFICIAL_MINANG_STORIES.slice(0, 5).map((s) => s.title),
      });
    }
    setSearching(false);
  }

  function handlePickSuggested(title) {
    onChangeStoryText(title);
    onClearRejection?.();
    setSearchError(null);
    handleSearchStory(title);
  }

  function handlePrimaryAction() {
    if (canCreateStory) {
      if (searchError?.type === 'insufficient' && manualPlot.trim()) {
        onGenerate({ title: storyText.trim(), text: manualPlot.trim() });
      } else {
        onGenerate();
      }
    } else {
      handleSearchStory();
    }
  }

  const activeRejection =
    rejectionData ||
    (searchError?.type === 'rejected' ? { message: searchError.message, suggested: searchError.suggested } : null);
  const activeDialect = DIALECT_OPTIONS.find((d) => d.value === config.dialect) || DIALECT_OPTIONS[0];

  return (
    <main id="viewStudio" className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pb-16 pt-2 flex flex-col items-center">
      {/* Hero Header (Exact Stitch Centered BAKABA STORYTELLING) */}
      <header className="w-full flex flex-col sm:flex-row items-center justify-center gap-3.5 text-center mb-5">
        <img
          src="/images/mascot_studio.png"
          alt="Maskot Kucing Minang Bakaba"
          className="animate-bob w-16 h-16 object-contain shrink-0"
        />
        <div className="flex flex-col items-center">
          <h1 className="font-display font-bold text-[30px] sm:text-[40px] leading-tight text-light-primary tracking-tight">
            BAKABA STORYTELLING
          </h1>
          <p className="text-[15px] sm:text-[16px] text-light-on-surface-variant mt-0.5">
            Tulis ceritamu, jadikan animasi Minang!
          </p>
        </div>
      </header>

      {/* Hero Story Input Box crowned with Rumah Gadang (Atap Bagonjong) Roof */}
      <section aria-label="Kotak Cerita Utama" className="w-full flex flex-col items-center">
        <div className="w-full max-w-2xl px-2 -mb-0.5 relative z-10" aria-hidden="true">
          <img
            src="/images/loading_scene.svg"
            alt=""
            width="814"
            height="129"
            className="w-full h-auto block drop-shadow-sm"
          />
        </div>

        <div className="w-full rounded-3xl bg-light-surface-container-lowest border-2 border-light-secondary shadow-tactile p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="storyTextarea"
            className="font-headline font-semibold text-[16px] text-light-on-surface flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-light-primary text-[20px]">edit_note</span>
            <span>Judul Cerita Minangkabau</span>
          </label>
        </div>

        <textarea
          id="storyTextarea"
          rows={3}
          value={storyText}
          onChange={(e) => {
            onChangeStoryText(e.target.value);
            if (selectedWikiInfo) onSelectWikiInfo(null);
            if (searchError) setSearchError(null);
            onClearRejection?.();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !canCreateStory) {
              e.preventDefault();
              handleSearchStory();
            }
          }}
          placeholder="Contoh: Malin Kundang, Sabai Nan Aluih, Cindua Mato, Legenda Danau Maninjau..."
          className="w-full rounded-2xl border border-light-outline-variant bg-light-background/60 p-4 text-[15px] leading-relaxed text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-2 focus:ring-light-secondary/30 resize-y"
        />

        {/* Result Card: Wikipedia / Arsip Minangkabau Found */}
        {selectedWikiInfo && (
          <div
            id="studioWikiResultCard"
            className="mt-4 rounded-2xl border border-light-tertiary/40 bg-pastel-teal/80 p-4 text-on-pastel-teal"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined filled text-[19px] text-light-tertiary">check_circle</span>
                <span className="font-headline font-bold text-[15px]">
                  {selectedWikiInfo.matched_title}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest text-on-pastel-teal text-[11px] font-bold">
                  {selectedWikiInfo.source_name || 'Wikipedia & Arsip Minang'}
                </span>
              </div>
              {selectedWikiInfo.source_url && (
                <a
                  href={selectedWikiInfo.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] font-bold underline"
                >
                  <span>Buka Sumber</span>
                  <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                </a>
              )}
            </div>
            <p className="text-[13px] leading-relaxed opacity-95">{selectedWikiInfo.summary}</p>
          </div>
        )}

        {/* Non-Minang Rejection Banner */}
        {activeRejection && (
          <div
            id="studioRejectionCard"
            className="mt-4 rounded-2xl border border-light-primary/30 bg-pastel-rose p-4 text-[13px] text-on-pastel-rose"
          >
            <div className="font-headline font-bold text-[14px]">
              Cerita Tidak Ditemukan / Khusus Budaya Minangkabau
            </div>
            <p className="mt-0.5">{activeRejection.message}</p>
            {activeRejection.suggested?.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] font-bold mr-1">Coba kisah resmi Minang:</span>
                {activeRejection.suggested.map((title) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => handlePickSuggested(title)}
                    className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-primary/30 text-light-primary font-bold text-[12px] hover:bg-light-primary hover:text-white transition-colors"
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Insufficient Data -> Manual Plot Fallback */}
        {searchError?.type === 'insufficient' && (
          <div className="mt-4 rounded-2xl border border-light-secondary bg-pastel-amber/60 p-4">
            <div className="font-headline font-bold text-[14px] text-on-pastel-amber">
              Data Wikipedia Belum Cukup — Tulis Alur Manual
            </div>
            <p className="text-[12px] text-on-pastel-amber/90 mt-0.5">{searchError.message}</p>
            <textarea
              rows={3}
              value={manualPlot}
              onChange={(e) => setManualPlot(e.target.value)}
              placeholder="Tuliskan ringkasan alur cerita Minangkabau kamu di sini..."
              className="mt-2.5 w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>
        )}

        {/* Connection Error */}
        {searchError?.type === 'error' && (
          <div className="mt-4 rounded-2xl border border-light-primary/30 bg-pastel-rose p-3.5 text-[13px] text-on-pastel-rose">
            {searchError.message}
          </div>
        )}

        {/* Action Row: Left = Interactive Pustaka Shortcut, Right = Dynamic CTA (Cari Cerita -> Buat Cerita ✨) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            id="btnShortcutPustaka"
            type="button"
            onClick={onOpenLibrary}
            className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-pastel-amber/90 text-on-pastel-amber border border-light-secondary/60 font-headline font-semibold text-[13px] hover:bg-light-secondary hover:text-light-on-secondary hover:-translate-y-0.5 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">auto_stories</span>
            <span>Belum tahu ceritanya? Kamu bisa cari tahu di sini</span>
            <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </button>

          <button
            id="btnPrimaryStudioAction"
            type="button"
            disabled={searching}
            onClick={handlePrimaryAction}
            className={`btn-press inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full font-headline font-semibold text-[15px] transition-all disabled:opacity-60 ${
              canCreateStory
                ? 'bg-light-primary text-white shadow-cta-primary hover:brightness-110'
                : 'bg-light-secondary text-light-on-secondary shadow-cta-gold hover:brightness-105'
            }`}
          >
            {searching ? (
              <>
                <span className="material-symbols-outlined text-[19px] animate-spin">autorenew</span>
                <span>Mencari Cerita...</span>
              </>
            ) : canCreateStory ? (
              <span>Buat Cerita ✨</span>
            ) : (
              <>
                <span className="material-symbols-outlined text-[19px]">search</span>
                <span>Cari Cerita</span>
              </>
            )}
          </button>
        </div>
        </div>
      </section>

      {/* 4 Active Studio Controls (100% backed by test_client.html) */}
      <section
        id="studioToolbar"
        ref={toolbarRef}
        className="w-full mt-5 flex flex-wrap items-center justify-center gap-2.5 relative z-20"
      >
        {/* 1. Rasio */}
        <div className="relative" data-toolbar-control="ratio">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'ratio' ? null : 'ratio'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low font-headline font-semibold text-[14px] text-light-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary">aspect_ratio</span>
            <span>Rasio: {config.aspectRatio}</span>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">expand_more</span>
          </button>
          {openMenu === 'ratio' && (
            <div className="popover-panel absolute left-0 mt-2 w-60 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-popover p-2.5 z-30">
              <div className="px-2.5 py-1.5 text-[12px] font-extrabold text-light-on-surface-variant">
                Pilih Ukuran Layar Video
              </div>
              {[
                { val: '16:9', sub: 'Layar Lebar (Landscape)', icon: 'crop_16_9' },
                { val: '9:16', sub: 'Layar HP / Reels (Portrait)', icon: 'smartphone' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    onUpdateConfig({ aspectRatio: opt.val });
                    setOpenMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-light-secondary-container text-left"
                >
                  <span className="material-symbols-outlined text-light-primary">{opt.icon}</span>
                  <div className="flex-1">
                    <div className="font-headline font-semibold text-[14px]">{opt.val}</div>
                    <div className="text-[12px] text-light-on-surface-variant">{opt.sub}</div>
                  </div>
                  {config.aspectRatio === opt.val && (
                    <span className="material-symbols-outlined filled text-[18px] text-light-primary">check_circle</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Dialek */}
        <div className="relative" data-toolbar-control="dialect">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'dialect' ? null : 'dialect'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low font-headline font-semibold text-[14px] text-light-on-surface transition-colors"
          >
            <img
              src={activeDialect.logo}
              alt=""
              className="w-5 h-5 object-contain shrink-0"
            />
            <span id="labelDialect">Dialek: {config.dialectLabel}</span>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">expand_more</span>
          </button>
          {openMenu === 'dialect' && (
            <div className="popover-panel absolute left-0 mt-2 w-64 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-popover p-2.5 z-30">
              <div className="px-2.5 py-1.5 text-[12px] font-extrabold text-light-on-surface-variant">
                Pilih Dialek Daerah Minangkabau
              </div>
              {DIALECT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  data-set-dialect={opt.value}
                  onClick={() => {
                    onUpdateConfig({ dialect: opt.value, dialectLabel: opt.label });
                    setOpenMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-light-secondary-container text-left"
                >
                  <img
                    src={opt.logo}
                    alt={`Logo ${opt.label}`}
                    className="w-7 h-7 object-contain shrink-0"
                  />
                  <span className="flex-1 font-bold text-[14px]">{opt.label}</span>
                  {config.dialect === opt.value && (
                    <span className="material-symbols-outlined filled text-[18px] text-light-primary">check_circle</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. Pilih Animasi (2 Opsi Persis Backend) */}
        <div className="relative" data-toolbar-control="style">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'style' ? null : 'style'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low font-headline font-semibold text-[14px] text-light-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary">movie_filter</span>
            <span>{config.style}</span>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">expand_more</span>
          </button>
          {openMenu === 'style' && (
            <div className="popover-panel absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-2 w-[310px] sm:w-[340px] rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-popover p-3.5 z-30">
              <div className="flex items-center justify-between px-1 mb-2.5">
                <span className="font-headline font-semibold text-[14px] text-light-on-surface">
                  Pilih Tipe Animasi
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-pastel-amber text-on-pastel-amber">
                  2 pilihan mode
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      onUpdateConfig({ style: opt.label, animationType: opt.apiAnim });
                      setOpenMenu(null);
                    }}
                    className={`rounded-2xl bg-light-surface-container-lowest p-2 text-left hover:-translate-y-0.5 transition-all ${
                      config.style === opt.label
                        ? 'border-2 border-light-secondary'
                        : 'border border-light-outline-variant hover:border-light-secondary'
                    }`}
                  >
                    <img src={opt.img} alt={opt.alt} className="w-full h-20 rounded-xl object-cover mb-1.5" />
                    <div className="font-headline font-semibold text-[13px] leading-tight">{opt.label}</div>
                    <div className="text-[11px] text-light-on-surface-variant">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4. Pilih Narrator */}
        <div className="relative" data-toolbar-control="narrator">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'narrator' ? null : 'narrator'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low font-headline font-semibold text-[14px] text-light-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary">interpreter_mode</span>
            <span>{config.narratorLabel}</span>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">expand_more</span>
          </button>
          {openMenu === 'narrator' && (
            <div className="popover-panel absolute right-0 mt-2 w-72 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-popover p-2.5 z-30">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-[12px] font-extrabold text-light-on-surface-variant">
                  Pilih Narator &amp; Suara
                </span>
                <span className="text-[11px] font-bold text-light-primary">2 tokoh Minang</span>
              </div>
              {NARRATOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onUpdateConfig({ narrator: opt.value, narratorLabel: opt.label });
                    setOpenMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-light-secondary-container text-left"
                >
                  <span className="material-symbols-outlined text-light-primary">{opt.icon}</span>
                  <div className="flex-1">
                    <div className="font-headline font-semibold text-[14px]">{opt.label}</div>
                    <div className="text-[12px] text-light-on-surface-variant">{opt.desc}</div>
                  </div>
                  {config.narrator === opt.value && (
                    <span className="material-symbols-outlined filled text-[18px] text-light-primary">check_circle</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

import { useState } from 'react';

const STORY_THEMES = {
  malin_kundang: { icon: 'sailing', bg: 'from-[#134E3A] to-[#2D6A5B]', pill: 'bg-pastel-teal text-on-pastel-teal' },
  sitti_nurbaya: { icon: 'history_edu', bg: 'from-[#7A1315] to-[#9E2A2B]', pill: 'bg-pastel-rose text-on-pastel-rose' },
  sabai_nan_aluih: { icon: 'shield', bg: 'from-[#6E1416] to-[#8C5A3C]', pill: 'bg-pastel-rose text-on-pastel-rose' },
  cindua_mato: { icon: 'fort', bg: 'from-[#8C5A3C] to-[#B67A28]', pill: 'bg-pastel-amber text-on-pastel-amber' },
  kapal_van_der_wijck: { icon: 'directions_boat', bg: 'from-[#2B2625] to-[#4A403E]', pill: 'bg-light-surface-container text-light-on-surface' },
  danau_maninjau: { icon: 'water', bg: 'from-[#1D5B6B] to-[#2D6A5B]', pill: 'bg-pastel-teal text-on-pastel-teal' },
  batu_batikam: { icon: 'landscape', bg: 'from-[#6B4423] to-[#8C5A3C]', pill: 'bg-pastel-amber text-on-pastel-amber' },
  asal_usul_minangkabau: { icon: 'castle', bg: 'from-[#7A1315] to-[#B57B1C]', pill: 'bg-pastel-amber text-on-pastel-amber' },
  rancak_di_labuah: { icon: 'school', bg: 'from-[#9A6318] to-[#C88D2A]', pill: 'bg-pastel-amber text-on-pastel-amber' },
  anggun_nan_tongga: { icon: 'explore', bg: 'from-[#1B5E4B] to-[#3B7D68]', pill: 'bg-pastel-teal text-on-pastel-teal' },
  tuanku_imam_bonjol: { icon: 'military_tech', bg: 'from-[#5C0D0F] to-[#7A1315]', pill: 'bg-pastel-rose text-on-pastel-rose' },
  lembah_harau: { icon: 'park', bg: 'from-[#1F5C43] to-[#3D7A5E]', pill: 'bg-pastel-teal text-on-pastel-teal' },
};

const DEFAULT_THEME = { icon: 'auto_stories', bg: 'from-[#7A1315] to-[#8C5A3C]', pill: 'bg-pastel-amber text-on-pastel-amber' };

export default function StoryLibraryView({ stories, onWriteNew, onUseStory }) {
  const [search, setSearch] = useState('');

  const filtered = stories.filter((st) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const inTitle = st.title.toLowerCase().includes(q);
    const inSummary = (st.summary || '').toLowerCase().includes(q);
    const inRegion = (st.region || '').toLowerCase().includes(q);
    const inDialect = (st.dialectLabel || '').toLowerCase().includes(q);
    const inAliases = (st.aliases || []).some((a) => String(a).toLowerCase().includes(q));
    const inChars = (st.mainCharacters || []).some((c) => String(c).toLowerCase().includes(q));
    return inTitle || inSummary || inRegion || inDialect || inAliases || inChars;
  });

  return (
    <main id="viewPustakaCerita" className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 pb-16 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <img
            src="/images/mascot_baca.png"
            alt="Maskot Kucing Minang membaca buku cerita"
            className="animate-bob w-16 h-16 object-contain shrink-0"
          />
          <div>
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-light-primary">
              DATABASE PUSTAKA CERITA
            </span>
            <h1 className="font-display font-bold text-[26px] sm:text-[32px] leading-tight text-light-on-surface">
              12 Cerita Resmi Minangkabau
            </h1>
            <p className="text-[14px] text-light-on-surface-variant">
              Cari cerita rakyat Minangkabau yang tersedia, lalu klik <b>Pakai Cerita</b> untuk langsung membuat animasinya.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onWriteNew}
          className="btn-press inline-flex items-center gap-2 px-5 py-3 rounded-full bg-light-primary text-white font-headline font-semibold text-[14px] shadow-cta-primary shrink-0 self-start sm:self-center"
        >
          <span className="material-symbols-outlined text-[19px]">add</span>
          <span>Tulis Cerita Baru</span>
        </button>
      </div>

      {/* Clean Search Bar + Counter */}
      <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 shadow-sm mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <span className="material-symbols-outlined text-[19px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              id="storyLibSearch"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul cerita, tokoh, atau daerah (misal: Malin, Sabai, Bonjol, Pagaruyung)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-background text-[14px] focus:border-light-secondary focus:outline-none focus:ring-2 focus:ring-light-secondary/30"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pastel-amber text-on-pastel-amber font-headline font-semibold text-[13px]">
            <span className="material-symbols-outlined text-[18px]">library_books</span>
            <span id="storyLibCount">{filtered.length} Cerita Tersedia</span>
          </div>
        </div>
      </div>

      {/* 12 Official Editorial Catalog Cards (Zero AI Slop) */}
      <div id="storyLibraryGrid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-12 rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-bold">
            Tidak ada cerita yang cocok dengan kata kunci “{search}”.
          </div>
        ) : (
          filtered.map((st, idx) => {
            const theme = STORY_THEMES[st.id] || DEFAULT_THEME;
            const chars = (st.mainCharacters || []).slice(0, 3);
            return (
              <article
                key={st.id}
                className="rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant shadow-tactile overflow-hidden flex flex-col hover:-translate-y-0.5 hover:border-light-secondary transition-all"
              >
                {/* Editorial Book Header Banner */}
                <div className={`relative bg-gradient-to-r ${theme.bg} px-4 py-3.5 text-white flex items-center justify-between`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px] text-light-secondary">
                        {theme.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/80">
                        Kisah #{idx + 1}
                      </div>
                      <div className="text-[12px] font-bold text-white truncate">{st.dialectLabel}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/20 text-[11px] font-bold text-white/95 shrink-0 max-w-[48%] truncate">
                    <span className="material-symbols-outlined text-[13px] shrink-0">location_on</span>
                    <span className="truncate">{st.region}</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-headline font-bold text-[18px] text-light-on-surface leading-snug">
                      {st.title}
                    </h3>

                    {chars.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {chars.map((c) => (
                          <span
                            key={c}
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${theme.pill}`}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-[13px] text-light-on-surface-variant mt-2.5 leading-relaxed line-clamp-3">
                      {st.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant/60">
                    <button
                      type="button"
                      onClick={() => onUseStory(st)}
                      className="btn-use-story btn-press w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-light-primary text-white font-headline font-semibold text-[14px] shadow-sm hover:brightness-110 transition-all"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit_note</span>
                      <span>Pakai Cerita</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}

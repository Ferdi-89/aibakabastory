export default function LandingView({ onGetStarted, onOpenLibrary }) {
  const pillars = [
    {
      icon: 'record_voice_over',
      tone: 'bg-pastel-amber text-on-pastel-amber',
      title: '4 Dialek Asli Minangkabau',
      desc: 'Nikmati tuturan hangat Niniak Mamak & Bundo Kanduang dalam dialek Pesisir, Agam, Tanah Datar, dan Lima Puluh Kota.',
    },
    {
      icon: 'visibility',
      tone: 'bg-pastel-teal text-on-pastel-teal',
      title: 'Detail Unik & Filosofi Adat',
      desc: 'Temukan makna Atap Bagonjong, Marawa, busana adat, dan kiasan Minang langsung saat menonton animasinya.',
    },
    {
      icon: 'quiz',
      tone: 'bg-pastel-rose text-on-pastel-rose',
      title: 'Kuis Tata Krama Kato Nan Ampek',
      desc: 'Penonton diajak menjawab pertanyaan hikmah cerita untuk mengenal sopan santun dan nilai budaya Ranah Minang.',
    },
  ];

  const steps = [
    { num: '1', title: 'Pilih atau Cari Cerita', desc: 'Ketik judul kisah Minang atau pilih dari 12 cerita resmi di Pustaka Cerita.' },
    { num: '2', title: 'Atur Dialek & Narator', desc: 'Pilih rasio layar, dialek daerah, gaya animasi, dan tokoh pencerita favoritmu.' },
    { num: '3', title: 'Tonton & Berinteraksi', desc: 'Putar video animasinya, klik Detail Unik budaya, lalu jawab pertanyaan cerita.' },
  ];

  return (
    <div id="viewLanding" className="min-h-screen flex flex-col">
      {/* Top Marawa Strip */}
      <div className="h-1.5 w-full ukiran-border shrink-0" />

      {/* Minimal Top Navbar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-light-primary text-white flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined filled text-[22px] text-light-secondary">auto_awesome</span>
          </div>
          <div>
            <div className="font-headline font-bold text-[18px] leading-tight text-light-primary">Bakaba</div>
            <div className="text-[11px] font-extrabold text-light-on-surface-variant tracking-wide uppercase">
              Storytelling Studio
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-[13px] font-bold text-light-on-surface hover:bg-light-secondary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary">menu_book</span>
            <span>Pustaka 12 Cerita</span>
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-light-primary text-white font-headline font-semibold text-[14px] shadow-cta-primary hover:brightness-110 transition-all"
          >
            <span>Mulai Bercerita</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-4 pb-16 flex flex-col items-center">
        {/* Hero Card crowned with Rumah Gadang Roof */}
        <section className="w-full flex flex-col items-center">
          <div className="w-full max-w-md px-4 -mb-1 relative z-10" aria-hidden="true">
            <svg viewBox="0 0 520 118" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-sm">
              <path d="M44 14C66 64 118 82 178 86L156 106H46C38 78 36 44 44 14Z" fill="#7A1315" stroke="#5C0D0F" strokeWidth="3" strokeLinejoin="round" />
              <path d="M476 14C454 64 402 82 342 86L364 106H474C482 78 484 44 476 14Z" fill="#7A1315" stroke="#5C0D0F" strokeWidth="3" strokeLinejoin="round" />
              <path d="M132 28C152 66 196 80 260 82V106H122C120 78 124 50 132 28Z" fill="#8E191B" stroke="#5C0D0F" strokeWidth="3" strokeLinejoin="round" />
              <path d="M388 28C368 66 324 80 260 82V106H398C400 78 396 50 388 28Z" fill="#8E191B" stroke="#5C0D0F" strokeWidth="3" strokeLinejoin="round" />
              <path d="M260 12C242 46 218 68 188 86L212 106H308L332 86C302 68 278 46 260 12Z" fill="#7A1315" stroke="#5C0D0F" strokeWidth="3" strokeLinejoin="round" />
              <path d="M44 14C78 72 138 86 260 86C382 86 442 72 476 14" stroke="#E5A93C" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="44" cy="14" r="5" fill="#E5A93C" stroke="#5C0D0F" strokeWidth="2" />
              <circle cx="132" cy="28" r="4.5" fill="#E5A93C" stroke="#5C0D0F" strokeWidth="2" />
              <circle cx="260" cy="12" r="6" fill="#E5A93C" stroke="#5C0D0F" strokeWidth="2" />
              <circle cx="388" cy="28" r="4.5" fill="#E5A93C" stroke="#5C0D0F" strokeWidth="2" />
              <circle cx="476" cy="14" r="5" fill="#E5A93C" stroke="#5C0D0F" strokeWidth="2" />
              <rect x="28" y="96" width="464" height="20" rx="10" fill="#8C5A3C" stroke="#5C0D0F" strokeWidth="2.5" />
              <circle cx="64" cy="106" r="3" fill="#E5A93C" />
              <circle cx="110" cy="106" r="3" fill="#E5A93C" />
              <circle cx="156" cy="106" r="3" fill="#E5A93C" />
              <circle cx="208" cy="106" r="3" fill="#E5A93C" />
              <rect x="242" y="101" width="36" height="10" rx="5" fill="#E5A93C" />
              <circle cx="312" cy="106" r="3" fill="#E5A93C" />
              <circle cx="364" cy="106" r="3" fill="#E5A93C" />
              <circle cx="410" cy="106" r="3" fill="#E5A93C" />
              <circle cx="456" cy="106" r="3" fill="#E5A93C" />
            </svg>
          </div>

          <div className="w-full rounded-3xl bg-light-surface-container-lowest border-2 border-light-secondary shadow-tactile px-6 py-8 sm:px-10 sm:py-10 text-center flex flex-col items-center">
            <img
              src="/images/mascot_studio.png"
              alt="Maskot Kucing Minang Bakaba"
              className="animate-bob w-20 h-20 object-contain mb-3"
            />
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-headline font-semibold text-[12px] tracking-wide mb-3">
              <span className="material-symbols-outlined filled text-[15px]">auto_awesome</span>
              <span>STUDIO DONGENG BUDAYA MINANGKABAU</span>
            </span>

            <h1 className="font-display font-bold text-[30px] sm:text-[44px] leading-tight text-light-primary max-w-3xl">
              Hidupkan Cerita Rakyat Minangkabau Menjadi Animasi Interaktif
            </h1>

            <p className="text-[15px] sm:text-[17px] leading-relaxed text-light-on-surface-variant max-w-2xl mt-3">
              <b>Bakaba Storytelling</b> membantu generasi muda mengenal tradisi lisan <i>Bakaba</i> secara menyenangkan.
              Ubah kisah klasik Ranah Minang menjadi video animasi berbahasa Minang, jelajahi filosofi adatnya, dan
              pelajari tata krama <i>Kato Nan Ampek</i>.
            </p>

            {/* Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                id="btnGetStarted"
                type="button"
                onClick={onGetStarted}
                className="btn-press inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[52px] rounded-full bg-light-primary text-white font-headline font-semibold text-[16px] shadow-cta-primary hover:brightness-110 transition-all"
              >
                <span>Mulai Bercerita ✨</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
              <button
                id="btnLandingPustaka"
                type="button"
                onClick={onOpenLibrary}
                className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[52px] rounded-full bg-pastel-amber text-on-pastel-amber border border-light-secondary/70 font-headline font-semibold text-[15px] hover:bg-light-secondary hover:text-light-on-secondary transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">auto_stories</span>
                <span>Lihat 12 Kisah Minang</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3 Key Pillars */}
        <section className="w-full mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          {pillars.map((p) => (
            <article
              key={p.title}
              className="rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant shadow-tactile p-5 flex flex-col gap-3"
            >
              <div className={`w-11 h-11 rounded-2xl ${p.tone} flex items-center justify-center`}>
                <span className="material-symbols-outlined text-[24px]">{p.icon}</span>
              </div>
              <h2 className="font-headline font-bold text-[17px] text-light-on-surface">{p.title}</h2>
              <p className="text-[13.5px] leading-relaxed text-light-on-surface-variant">{p.desc}</p>
            </article>
          ))}
        </section>

        {/* 3 Simple Steps */}
        <section className="w-full mt-10 rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-7">
          <div className="text-center mb-5">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-light-primary">
              CARA MULAI
            </span>
            <h2 className="font-display font-bold text-[22px] sm:text-[26px] text-light-on-surface mt-0.5">
              3 Langkah Mudah Membuat Animasi Minang
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {steps.map((s) => (
              <div
                key={s.num}
                className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-start gap-3"
              >
                <span className="w-8 h-8 rounded-full bg-light-primary text-white font-display font-bold text-[15px] flex items-center justify-center shrink-0">
                  {s.num}
                </span>
                <div>
                  <h3 className="font-headline font-bold text-[15px] text-light-on-surface">{s.title}</h3>
                  <p className="text-[13px] text-light-on-surface-variant mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-light-outline-variant/70 py-5 text-center text-[12.5px] text-light-on-surface-variant">
        <b>Bakaba Storytelling</b> — Melestarikan Tradisi Lisan &amp; Budaya Minangkabau untuk Generasi Muda.
      </footer>
    </div>
  );
}

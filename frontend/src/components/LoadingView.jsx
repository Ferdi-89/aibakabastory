import { DIALECT_OPTIONS } from '../data/catalog';

export default function LoadingView({ loadingState, config, onCancel }) {
  const { percent, stageText, activeStep, excerpt, funFact } = loadingState;
  const activeDialect = DIALECT_OPTIONS.find((d) => d.value === config.dialect) || DIALECT_OPTIONS[0];

  const steps = [
    { num: 1, title: '1. Membaca Cerita', icon: 'menu_book', done: 'Alur cerita siap', run: 'Membaca & menyusun adegan...' },
    {
      num: 2,
      title: '2. Menyiapkan Suara',
      icon: 'record_voice_over',
      done: `${config.narratorLabel.split(' ')[0]} • Dialek ${config.dialectLabel}`,
      run: 'Menyiapkan narasi & suara...',
    },
    { num: 3, title: '3. Menggambar Adegan', icon: 'palette', done: 'Ilustrasi adegan selesai', run: 'Menggambar & mewarnai adegan...' },
    { num: 4, title: '4. Musik & Video Final', icon: 'movie', done: 'Video final siap diputar', run: 'Merangkai musik & video final...' },
  ];

  return (
    <main id="viewLoading" className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pb-16 pt-2 flex flex-col items-center">
      {/* Top Status Pill */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pastel-amber text-on-pastel-amber font-headline font-semibold text-[13px] mb-4">
        <span className="material-symbols-outlined text-[18px] animate-spin-slow">autorenew</span>
        <span>Sedang Memproses Animasi</span>
      </div>

      <section aria-label="Proses Pembuatan Animasi" aria-live="polite" className="w-full flex flex-col items-center">
        {/* Rumah Gadang (Gonjong) Roof sitting directly on top of the Parchment Loading Card (exact Stitch design) */}
        <div className="w-full max-w-2xl px-2 -mb-0.5 relative z-10" aria-hidden="true">
          <img
            src="/images/loading_scene.svg"
            alt=""
            width="814"
            height="129"
            className="w-full h-auto block drop-shadow-sm"
          />
        </div>

        {/* Parchment Loading Card */}
        <div className="w-full rounded-3xl bg-light-surface-container-lowest border-2 border-light-secondary shadow-tactile p-5 sm:p-6 flex flex-col items-center gap-5">
          {/* Animated Pixel Mascot + Golden Sparkle Badge */}
          <div className="relative flex items-center justify-center animate-bob">
            <img
              src="/images/mascot_baca.png"
              alt="Maskot Kucing Minang sedang menyiapkan cerita"
              className="w-28 h-28 object-contain"
            />
            <span
              className="absolute -top-1 -right-2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary shadow-sm"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined filled text-[18px]">auto_awesome</span>
            </span>
          </div>

          {/* Main Loading Title & Subtitle */}
          <div className="text-center flex flex-col items-center gap-1 max-w-xl">
            <h2 className="font-display font-bold text-[24px] sm:text-[30px] text-light-primary leading-tight">
              Sedang Merangkai Animasi Minangmu...
            </h2>
            <p className="text-[14px] sm:text-[15px] text-light-on-surface-variant">
              Niniak Mamak &amp; Si Kaba sedang menggambar adegan dan mengisi suara ceritamu.
            </p>
          </div>

          {/* Progress Bar & Active Config Badges */}
          <div className="w-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] font-bold text-light-on-surface-variant">{stageText}</span>
              <span className="font-display font-bold text-[24px] text-light-primary">{percent}%</span>
            </div>
            <div className="w-full h-4 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-light-primary to-light-secondary transition-all duration-300"
                style={{ width: `${Math.max(5, percent)}%` }}
              />
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low text-[12px] font-bold">
                <span className="material-symbols-outlined text-[15px] text-light-primary">aspect_ratio</span>
                <span>Rasio: {config.aspectRatio}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low text-[12px] font-bold">
                <img
                  src={activeDialect.logo}
                  alt=""
                  className="w-4 h-4 object-contain shrink-0"
                />
                <span>Dialek: {config.dialectLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low text-[12px] font-bold">
                <span className="material-symbols-outlined text-[15px] text-light-primary">movie_filter</span>
                <span>{config.style}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low text-[12px] font-bold">
                <span className="material-symbols-outlined text-[15px] text-light-primary">interpreter_mode</span>
                <span>{config.narratorLabel}</span>
              </span>
            </div>
          </div>

          {/* 4 Progress Steps */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {steps.map((s) => {
              const isDone = s.num < activeStep;
              const isCurrent = s.num === activeStep;
              return (
                <div
                  key={s.num}
                  className={`rounded-2xl border p-3.5 flex flex-col justify-between ${
                    isDone
                      ? 'border-light-tertiary/40 bg-pastel-teal/40'
                      : isCurrent
                      ? 'border-light-secondary bg-pastel-amber/40'
                      : 'border-light-outline-variant bg-light-background'
                  }`}
                >
                  <div className="flex items-start gap-2 font-headline font-semibold text-[14px] leading-snug">
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 mt-0.5 ${
                        isDone
                          ? 'filled text-light-tertiary'
                          : isCurrent
                          ? 'text-light-primary animate-spin-slow'
                          : 'text-light-outline'
                      }`}
                    >
                      {isDone ? 'check_circle' : isCurrent ? 'autorenew' : s.icon}
                    </span>
                    <span>{s.title}</span>
                  </div>
                  <p className="text-[12px] text-light-on-surface-variant mt-1.5">
                    {isDone ? s.done : isCurrent ? s.run : 'Menunggu tahap sebelumnya'}
                  </p>
                </div>
              );
            })}
          </div>

          <blockquote className="w-full rounded-2xl bg-pastel-amber/60 border border-light-secondary/40 px-4 py-3 text-[14px] italic text-on-pastel-amber">
            {excerpt}
          </blockquote>

          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pastel-teal text-on-pastel-teal text-[13px] font-bold min-w-0">
              <span className="material-symbols-outlined text-[18px] shrink-0">lightbulb</span>
              <span>{funFact}</span>
            </div>
            <button
              id="btnCancelLoading"
              type="button"
              onClick={onCancel}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-low hover:bg-pastel-rose hover:text-on-pastel-rose border border-light-outline-variant text-[13px] font-bold transition-colors shrink-0 self-end sm:self-center"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
              <span>Batalkan</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

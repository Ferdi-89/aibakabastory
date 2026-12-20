export function XrayModal({ info, onClose }) {
  if (!info) return null;
  return (
    <div id="xrayModal" className="fixed inset-0 bg-marawa-charcoal/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="popover-panel w-full max-w-md rounded-3xl bg-light-surface-container-lowest border-2 border-light-secondary shadow-popover p-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-amber text-on-pastel-amber text-[12px] font-extrabold mb-2">
          {info.category || 'Objek Adat'}
        </div>
        <h3 className="font-display font-bold text-[22px] text-light-primary">{info.title}</h3>
        <p className="text-[14px] leading-relaxed text-light-on-surface mt-2">{info.desc}</p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => {
              info.resumeVideo?.();
              onClose();
            }}
            className="px-5 py-2.5 rounded-full bg-light-primary text-white font-headline font-semibold text-[14px] hover:opacity-95"
          >
            Tutup &amp; Lanjut Putar
          </button>
        </div>
      </div>
    </div>
  );
}

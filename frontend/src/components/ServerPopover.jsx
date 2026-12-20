import { useState, useRef, useEffect } from 'react';
import { cleanBaseUrl } from '../services/kabaApi';

export default function ServerPopover({
  apiBaseUrl,
  serverOnline,
  healthMsg,
  onSaveAndCheck,
  onResetUrl,
  onResumeLatestJob,
}) {
  const [open, setOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(apiBaseUrl);
  const wrapRef = useRef(null);

  useEffect(() => {
    setDraftUrl(apiBaseUrl);
  }, [apiBaseUrl]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const hasUrl = Boolean(cleanBaseUrl(apiBaseUrl));
  const dotClass = serverOnline
    ? 'bg-emerald-500'
    : hasUrl
    ? 'bg-amber-400'
    : 'bg-light-outline';
  const badgeText = serverOnline ? 'Studio Siap' : hasUrl ? 'Menghubungkan' : 'Mode Pratinjau';

  return (
    <header className="w-full px-6 py-3 flex items-center justify-end relative z-20">
      <div className="relative" ref={wrapRef}>
        <button
          id="btnServerPopover"
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low text-[13px] font-bold text-light-on-surface transition-colors"
        >
          <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
          <span>{badgeText}</span>
          <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">tune</span>
        </button>

        {open && (
          <div className="popover-panel absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-popover p-4 z-40">
            <div className="flex items-center justify-between mb-2">
              <div className="font-headline font-semibold text-[15px] text-light-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[19px] text-light-primary">tune</span>
                <span>Pengaturan Studio AI</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full hover:bg-light-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[12px] text-light-on-surface-variant mb-3">
              Tempel alamat server aktif untuk membuat video animasi AI. Kosongkan atau klik <b>Putus</b> untuk Mode Pratinjau.
            </p>
            <label className="block text-[12px] font-bold text-light-on-surface mb-1" htmlFor="apiBaseUrlInput">
              Alamat Server Studio
            </label>
            <input
              id="apiBaseUrlInput"
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://xxxx.free.pinggy.net"
              className="w-full rounded-xl border border-light-outline-variant bg-light-background text-[13px] px-3 py-2 focus:border-light-secondary focus:outline-none focus:ring-2 focus:ring-light-secondary/30"
            />
            <div className="flex items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => onSaveAndCheck(draftUrl)}
                className="flex-1 px-3 py-2 rounded-full bg-light-primary text-white font-headline text-[13px] font-semibold hover:opacity-95 transition"
              >
                Hubungkan
              </button>
              <button
                type="button"
                onClick={onResumeLatestJob}
                className="px-3 py-2 rounded-full bg-light-surface-container text-light-on-surface font-bold text-[12px] hover:bg-light-surface-container-high transition"
              >
                Muat Terakhir
              </button>
              <button
                id="btnResetColabUrl"
                type="button"
                onClick={() => {
                  setDraftUrl('');
                  onResetUrl();
                }}
                className="px-3 py-2 rounded-full bg-pastel-rose text-on-pastel-rose font-bold text-[12px] hover:brightness-95 transition"
              >
                Putus
              </button>
            </div>
            {healthMsg && (
              <div className="mt-2.5 text-[12px] text-light-on-surface-variant bg-light-surface-container-low rounded-xl p-2.5">
                {healthMsg}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

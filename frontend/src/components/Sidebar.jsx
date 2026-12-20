export default function Sidebar({
  collapsed,
  onToggleCollapse,
  activeView,
  onNavigate,
  onNewStory,
  savedStories,
  onPlayStory,
  onDeleteStory,
}) {
  return (
    <aside
      id="sidebar"
      className={`sidebar-shell shrink-0 bg-light-surface-container-low border-r border-light-outline-variant flex flex-col justify-between p-4 z-30 ${
        collapsed ? 'collapsed' : ''
      }`}
    >
      <div className="flex flex-col gap-5">
        {/* Brand & Collapse Toggle (No overlap when collapsed!) */}
        <div className={`flex items-center gap-2 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('landing');
              }}
              title="Kembali ke Halaman Awal"
              className="flex items-center gap-2.5 min-w-0 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-light-primary text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined filled text-[22px] text-light-secondary">auto_awesome</span>
              </div>
              <div className="min-w-0">
                <div className="font-headline font-bold text-[17px] leading-tight text-light-primary truncate">
                  Bakaba
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-light-secondary-container text-light-on-secondary-container">
                  Studio Anak
                </span>
              </div>
            </a>
          )}
          <button
            id="btnToggleSidebar"
            type="button"
            aria-label="Toggle sidebar menu"
            title={collapsed ? 'Buka Sidebar' : 'Kecilkan Sidebar'}
            onClick={onToggleCollapse}
            className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-container transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
        </div>

        {/* Cerita Baru */}
        <button
          id="btnNewStory"
          type="button"
          title="Cerita Baru"
          onClick={onNewStory}
          className={`btn-press w-full min-h-[48px] py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-headline font-semibold text-[15px] shadow-cta-gold flex items-center gap-2.5 hover:brightness-105 transition-all ${
            collapsed ? 'justify-center px-0' : 'px-4'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">edit</span>
          {!collapsed && <span>Cerita Baru</span>}
        </button>

        {/* Pustaka Navigation (Hanya Pustaka Cerita) */}
        <nav aria-label="Pustaka" className="flex flex-col gap-1.5">
          {!collapsed && (
            <div className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-light-on-surface-variant">
              Pustaka
            </div>
          )}
          <button
            type="button"
            data-nav="pustaka-cerita"
            title="Pustaka Cerita"
            onClick={() => onNavigate('pustaka-cerita')}
            className={`w-full py-2.5 rounded-full flex items-center gap-3 text-[14px] font-bold transition-colors ${
              collapsed ? 'justify-center px-0' : 'px-3.5'
            } ${
              activeView === 'pustaka-cerita'
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px] text-light-primary">menu_book</span>
            {!collapsed && <span className="truncate">Pustaka Cerita</span>}
          </button>
        </nav>

        {/* Cerita Tersimpan (Kosong sampai ada hasil generate berhasil) */}
        <div className="flex flex-col gap-1.5">
          {!collapsed && (
            <div className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-light-on-surface-variant">
              Cerita Tersimpan
            </div>
          )}
          {savedStories.length === 0 ? (
            !collapsed && (
              <div
                id="savedStoriesEmpty"
                className="px-3 py-2.5 rounded-2xl bg-light-surface-container/60 text-[12px] leading-snug text-light-on-surface-variant"
              >
                Belum ada cerita tersimpan. Buat animasi dulu!
              </div>
            )
          ) : (
            <ul id="savedStoriesList" className="flex flex-col gap-1">
              {savedStories.slice(0, 6).map((st) => (
                <li key={st.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    title={st.title}
                    onClick={() => onPlayStory(st)}
                    className={`flex-1 min-w-0 py-2 rounded-full flex items-center gap-2.5 text-[13px] font-bold text-light-on-surface hover:bg-light-surface-container transition-colors text-left ${
                      collapsed ? 'justify-center px-0' : 'px-3.5'
                    }`}
                  >
                    <span className="material-symbols-outlined filled text-[16px] text-light-secondary shrink-0">
                      star
                    </span>
                    {!collapsed && <span className="truncate">{st.title}</span>}
                  </button>
                  {!collapsed && onDeleteStory && (
                    <button
                      type="button"
                      aria-label={`Hapus ${st.title}`}
                      title="Hapus cerita"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteStory(st);
                      }}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-light-outline opacity-60 group-hover:opacity-100 hover:bg-pastel-rose hover:text-on-pastel-rose transition-all shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Cultural Fun Fact Card */}
      {!collapsed && (
        <div className="mt-6 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 shadow-tactile">
          <div className="flex items-start gap-2.5">
            <img
              src="/images/mascot_ide.png"
              alt="Maskot Bakaba memberi ide"
              className="w-12 h-12 rounded-xl object-cover shrink-0 bg-pastel-amber"
            />
            <div className="min-w-0">
              <div className="font-headline font-semibold text-[13px] text-light-primary">Tahukah Kamu?</div>
              <p className="text-[12px] leading-snug text-light-on-surface-variant mt-0.5">
                Bakaba artinya bercerita dengan irama khas Minangkabau!
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

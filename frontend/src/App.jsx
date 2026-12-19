import { useState, useRef, useEffect } from 'react';
import LandingView from './components/LandingView';
import Sidebar from './components/Sidebar';
import ServerPopover from './components/ServerPopover';
import StudioView from './components/StudioView';
import LoadingView from './components/LoadingView';
import PlayerView from './components/PlayerView';
import StoryLibraryView from './components/StoryLibraryView';
import { XrayModal } from './components/Modals';
import { OFFICIAL_MINANG_STORIES, DIALECT_OPTIONS, MINANG_FUN_FACTS } from './data/catalog';
import {
  cleanBaseUrl,
  fullAssetUrl,
  checkHealth,
  researchStory,
  generateStoryAsync,
  branchStoryAsync,
  fetchLatestJob,
  pollJob,
  buildDemoStoryResult,
} from './services/kabaApi';
import { cacheVideoFromUrl, deleteCachedVideo } from './services/videoCache';
import { fetchStoriesFromDb, saveStoryToDb, deleteStoryFromDb } from './services/localDb';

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

function getInitialView() {
  const v = new URLSearchParams(window.location.search).get('view');
  if (v === 'studio' || v === 'pustaka-cerita') return v;
  return 'landing';
}

export default function App() {
  const [view, setView] = useState(getInitialView);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Studio Form & Config (4 real controls synced to test_client.html)
  const [storyText, setStoryText] = useState('');
  const [selectedWikiInfo, setSelectedWikiInfo] = useState(null);
  const [rejectionData, setRejectionData] = useState(null);
  const [config, setConfig] = useState({
    aspectRatio: '16:9',
    dialect: 'pesisir',
    dialectLabel: 'Pesisir',
    style: 'Animasi 2.5D Puppet',
    animationType: 'puppet_25d',
    narrator: 'datuak',
    narratorLabel: 'Niniak Mamak (Pria)',
  });

  // Manual Server URL (key matches test_client.html: `kaba_api_url`)
  const [apiBaseUrl, setApiBaseUrl] = useState(() => {
    try {
      return localStorage.getItem('kaba_api_url') || '';
    } catch (_) {
      return '';
    }
  });
  const [serverOnline, setServerOnline] = useState(false);
  const [healthMsg, setHealthMsg] = useState('');

  // Saved Stories (Sidebar — starts EMPTY until generation succeeds!)
  const [savedStories, setSavedStories] = useState(() => loadStorage('bakaba_saved_stories', []));

  // Loading & Player
  const cancelLoadingRef = useRef(false);
  const [loadingState, setLoadingState] = useState({
    percent: 10,
    stageText: 'Estimasi: ~12 detik lagi',
    activeStep: 1,
    excerpt: '',
    funFact: MINANG_FUN_FACTS[0],
  });
  const [currentStory, setCurrentStory] = useState(null);
  const [originalBranchChoice, setOriginalBranchChoice] = useState(null);
  const [isDemoPlayer, setIsDemoPlayer] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [showPins, setShowPins] = useState(false); // Default HIDDEN
  const [branchStatus, setBranchStatus] = useState('');
  const [moralFeedback, setMoralFeedback] = useState(null);
  const [jumpToTime, setJumpToTime] = useState(null);

  // Modal & Toast
  const [xrayInfo, setXrayInfo] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3400);
  };

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  // Load persisted stories from local SQLite database on startup
  useEffect(() => {
    let active = true;
    (async () => {
      const dbStories = await fetchStoriesFromDb();
      if (!active || dbStories === null) return;
      if (dbStories.length > 0) {
        setSavedStories(dbStories);
        saveStorage('bakaba_saved_stories', dbStories);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const navigate = (nextView, syncUrl = true) => {
    setView(nextView);
    if (syncUrl && ['landing', 'studio', 'pustaka-cerita'].includes(nextView)) {
      const url = new URL(window.location.href);
      if (nextView === 'landing') url.searchParams.delete('view');
      else url.searchParams.set('view', nextView);
      window.history.replaceState({}, '', url);
    }
  };

  const resetToNewStory = () => {
    setStoryText('');
    setSelectedWikiInfo(null);
    setRejectionData(null);
    navigate('studio');
  };

  const upsertSavedStory = (storyObj, fallbackCover) => {
    const firstImg = storyObj.scenes?.[0]?.image_url
      ? fullAssetUrl(apiBaseUrl, storyObj.scenes[0].image_url)
      : fallbackCover || '/images/gen_pantai_air_manis.jpg';

    const entry = {
      id: storyObj.story_id || 'user-' + Date.now(),
      title: storyObj.title || 'Cerita Baru Minang',
      summary:
        storyObj.story_source?.summary?.slice(0, 140) ||
        storyObj.scenes?.[0]?.narration_indonesia ||
        'Cerita animasi buatanmu di Bakaba Studio.',
      aspectRatio: storyObj.aspect_ratio || config.aspectRatio,
      narrator: config.narratorLabel.split(' ')[0],
      narratorKey: config.narrator,
      dialectLabel: `Dialek ${config.dialectLabel}`,
      dialectKey: config.dialect,
      style: config.style,
      image: firstImg,
      fullStory: storyObj,
    };

    setSavedStories((prev) => {
      const idx = prev.findIndex(
        (s) => s.id === entry.id || s.title.toLowerCase() === entry.title.toLowerCase()
      );
      const next = idx >= 0 ? prev.map((s, i) => (i === idx ? entry : s)) : [entry, ...prev];
      const trimmed = next.slice(0, 20);
      saveStorage('bakaba_saved_stories', trimmed);
      return trimmed;
    });

    // Persist to local SQLite DB + download MP4 to local disk storage/videos/
    const rawVideo = storyObj.video_url || '';
    const remoteVideoUrl =
      rawVideo && !rawVideo.startsWith('/local-api/') && !rawVideo.startsWith('blob:')
        ? rawVideo.startsWith('http')
          ? rawVideo
          : cleanBaseUrl(apiBaseUrl)
          ? cleanBaseUrl(apiBaseUrl) + rawVideo
          : ''
        : '';

    saveStoryToDb(entry, remoteVideoUrl).then((res) => {
      if (res?.localVideoUrl) {
        setSavedStories((prev) => {
          const next = prev.map((s) =>
            s.id === entry.id && s.fullStory
              ? { ...s, videoFile: res.videoFile, fullStory: { ...s.fullStory, video_url: res.localVideoUrl } }
              : s
          );
          saveStorage('bakaba_saved_stories', next);
          return next;
        });
      }
    });
  };

  const openPlayer = (storyObj, isDemo) => {
    const cloned = JSON.parse(JSON.stringify(storyObj));
    setCurrentStory(cloned);
    setOriginalBranchChoice(cloned.branch_choice ? JSON.parse(JSON.stringify(cloned.branch_choice)) : null);
    setIsDemoPlayer(isDemo);
    setActiveSceneIdx(0);
    setShowPins(false); // Default HIDDEN
    setBranchStatus('');
    setMoralFeedback(null);
    setJumpToTime(null);
    navigate('player', false);
  };

  const handleGenerate = async (override = null) => {
    const rawText = (override?.text ?? storyText ?? '').trim();
    if (!rawText) {
      showToast('Ketik judul cerita Minangkabau terlebih dahulu!');
      return;
    }

    setRejectionData(null);
    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
    const isShortTitleOnly = !override?.text && lines.length === 1 && rawText.length <= 65;
    const storyTitle = override?.title || (lines[0].length <= 65 ? lines[0] : 'Cerita Petualangan Minang');
    const manualStoryInput = isShortTitleOnly ? '' : rawText;

    cancelLoadingRef.current = false;
    setLoadingState({
      percent: 10,
      stageText: 'Menyiapkan cerita...',
      activeStep: 1,
      excerpt: `“${rawText.slice(0, 175)}${rawText.length > 175 ? '...' : ''}”`,
      funFact: MINANG_FUN_FACTS[Math.floor(Math.random() * MINANG_FUN_FACTS.length)],
    });
    navigate('loading', false);

    // LIVE AI SERVER MODE
    if (cleanBaseUrl(apiBaseUrl)) {
      try {
        setLoadingState((prev) => ({
          ...prev,
          percent: 8,
          stageText: 'Mengirim permintaan ke Studio AI...',
          activeStep: 1,
        }));

        let cachedWiki = override?.wikiInfo || selectedWikiInfo;
        if (!cachedWiki?.summary) {
          try {
            const r = await researchStory(apiBaseUrl, storyTitle);
            if (r.status === 'found') {
              cachedWiki = {
                matched_title: r.matched_title,
                source_name: r.source_name,
                source_url: r.source_url,
                summary: r.summary,
              };
            }
          } catch (_) {}
        }

        const initData = await generateStoryAsync(apiBaseUrl, {
          story_title: storyTitle,
          story_input: manualStoryInput,
          dialect: config.dialect,
          narrator_character: config.narrator,
          animation_type: config.animationType,
          aspect_ratio: config.aspectRatio,
          enable_branching: true,
        });

        if (initData.status === 'not_minangkabau' || initData.rejected_non_minang) {
          setRejectionData({
            message: initData.message || 'Cerita tidak terkait budaya Minangkabau.',
            suggested: Array.isArray(initData.suggested_stories) ? initData.suggested_stories : [],
          });
          navigate('studio');
          showToast('KabaAI khusus menyajikan cerita asli Minangkabau.');
          return;
        }

        if (initData.status === 'insufficient_data' || initData.need_manual_story) {
          navigate('studio');
          showToast(initData.message || 'Data Wikipedia belum cukup — silakan tulis alur manual.');
          return;
        }

        const result = initData.job_id
          ? await pollJob(
              apiBaseUrl,
              initData.job_id,
              (percent, stageText, activeStep) =>
                setLoadingState((prev) => ({ ...prev, percent, stageText, activeStep })),
              cancelLoadingRef
            )
          : initData;

        if (cancelLoadingRef.current || !result) return;
        if (result.status === 'not_minangkabau' || result.rejected_non_minang) {
          setRejectionData({
            message: result.message || 'Cerita tidak terkait budaya Minangkabau.',
            suggested: Array.isArray(result.suggested_stories) ? result.suggested_stories : [],
          });
          navigate('studio');
          return;
        }

        if (cachedWiki?.summary) {
          result.story_source = {
            ...(result.story_source || {}),
            matched_title: result.story_source?.matched_title || cachedWiki.matched_title,
            source_name: result.story_source?.source_name || cachedWiki.source_name,
            source_url: result.story_source?.source_url || cachedWiki.source_url,
            summary: cachedWiki.summary,
          };
        }

        upsertSavedStory(result, override?.coverImage);
        if (result.video_url && result.story_id) {
          cacheVideoFromUrl(result.story_id, fullAssetUrl(apiBaseUrl, result.video_url));
        }
        openPlayer(result, false);
        return;
      } catch (_err) {
        showToast('Studio AI sedang tidak terhubung — beralih ke Mode Pratinjau.');
      }
    }

    // PREVIEW / DEMO MODE
    const stages = [
      { percent: 24, stageText: 'Estimasi: ~9 detik lagi', activeStep: 1 },
      { percent: 50, stageText: 'Estimasi: ~6 detik lagi', activeStep: 2 },
      { percent: 78, stageText: 'Estimasi: ~3 detik lagi', activeStep: 3 },
      { percent: 100, stageText: 'Selesai! Membuka pemutar animasi...', activeStep: 5 },
    ];
    for (const st of stages) {
      if (cancelLoadingRef.current) return;
      setLoadingState((prev) => ({ ...prev, ...st }));
      await new Promise((r) => setTimeout(r, 450));
    }
    if (cancelLoadingRef.current) return;

    const demoStory = buildDemoStoryResult({
      title: storyTitle,
      rawText,
      wikiInfo: override?.wikiInfo || selectedWikiInfo,
      coverImage: override?.coverImage || selectedWikiInfo?.coverImage,
      dialectLabel: config.dialectLabel,
      aspectRatio: config.aspectRatio,
      narrator: config.narrator,
      animationType: config.animationType,
    });
    upsertSavedStory(demoStory, override?.coverImage || selectedWikiInfo?.coverImage);
    openPlayer(demoStory, true);
  };

  const handleChooseBranch = async (choiceId) => {
    if (!currentStory) return;

    if (cleanBaseUrl(apiBaseUrl) && !String(currentStory.story_id).startsWith('demo_')) {
      setBranchStatus('Menyiapkan adegan penutup sesuai jawabanmu...');
      try {
        const initData = await branchStoryAsync(apiBaseUrl, {
          story_id: currentStory.story_id,
          choice_id: choiceId,
          narrator_character: currentStory.narrator_character || config.narrator,
          animation_type: currentStory.animation_type || config.animationType,
          aspect_ratio: currentStory.aspect_ratio || config.aspectRatio,
        });
        const data = initData.job_id
          ? await pollJob(
              apiBaseUrl,
              initData.job_id,
              (pct, stage) => setBranchStatus(`[${pct}%] ${stage}`),
              cancelLoadingRef
            )
          : initData;
        if (!data) return;

        const allScenes = data.all_scenes || (currentStory.scenes || []).concat(data.scenes || []);
        const lastSceneStart = allScenes[allScenes.length - 1]?.start_time ?? 0;
        const updated = {
          ...currentStory,
          scenes: allScenes,
          video_url: data.video_url || currentStory.video_url,
          total_duration_sec: data.total_duration_sec || currentStory.total_duration_sec,
          branch_choice: null,
        };
        setCurrentStory(updated);
        upsertSavedStory(updated); // Sync updated ending video into Cerita Tersimpan!
        if (updated.video_url && updated.story_id) {
          cacheVideoFromUrl(updated.story_id, fullAssetUrl(apiBaseUrl, updated.video_url));
        }
        setActiveSceneIdx(allScenes.length - 1);
        setJumpToTime(lastSceneStart);
        setMoralFeedback(data.moral_feedback || null);
        setBranchStatus('');
        return;
      } catch (err) {
        setBranchStatus(`Gagal memproses jawaban: ${err.message}`);
        return;
      }
    }

    // Preview Q&A feedback
    const isGood = choiceId === 'mandaki';
    const updated = { ...currentStory, branch_choice: null };
    setCurrentStory(updated);
    setMoralFeedback({
      kato_badge: isGood ? '✨ Jawaban Tepat — Kato Mandaki!' : '💡 Pelajaran Adat — Hindari Sumbang Kato',
      explanation: isGood
        ? 'Hebat! Menyapa orang yang lebih tua dengan suara lembut adalah wujud hormat dalam tata krama Kato Nan Ampek Minangkabau.'
        : 'Tidak apa-apa belajar! Dalam Sumbang Duo Baleh, kita diajarkan untuk selalu menyapa dan bersikap santun kepada orang yang lebih tua.',
    });
  };

  const handleRetryQuestion = () => {
    if (!currentStory || !originalBranchChoice) return;
    setCurrentStory((prev) => ({ ...prev, branch_choice: originalBranchChoice }));
    setMoralFeedback(null);
  };

  const handleSaveAndCheckServer = async (nextUrl) => {
    const trimmed = nextUrl.trim();
    setApiBaseUrl(trimmed);
    try {
      localStorage.setItem('kaba_api_url', trimmed);
    } catch (_) {}

    if (!trimmed) {
      setServerOnline(false);
      setHealthMsg('Alamat kosong — aplikasi berjalan dalam Mode Pratinjau.');
      return;
    }

    setHealthMsg('Menghubungkan ke Studio AI...');
    try {
      await checkHealth(trimmed);
      setServerOnline(true);
      setHealthMsg('Studio AI terhubung dan siap membuat animasi!');
      showToast('Studio AI siap digunakan!');
    } catch (_err) {
      setServerOnline(false);
      setHealthMsg('Studio AI belum terhubung. Tempel tautan terbaru jika sesi sebelumnya sudah berakhir.');
    }
  };

  const handleResetServerUrl = () => {
    setApiBaseUrl('');
    setServerOnline(false);
    setHealthMsg('Koneksi diputus — kembali ke Mode Pratinjau.');
    try {
      localStorage.removeItem('kaba_api_url');
    } catch (_) {}
    showToast('Kembali ke Mode Pratinjau.');
  };

  const handleResumeLatestJob = async () => {
    if (!cleanBaseUrl(apiBaseUrl)) {
      showToast('Masukkan alamat server di Pengaturan Studio AI terlebih dahulu.');
      return;
    }
    showToast('Memuat cerita terakhir dari Studio AI...');
    try {
      const job = await fetchLatestJob(apiBaseUrl);
      if (!job || !job.job_id) {
        showToast('Belum ada cerita aktif di sesi server saat ini.');
        return;
      }
      if (job.status === 'done' && job.result) {
        upsertSavedStory(job.result);
        if (job.result.video_url && job.result.story_id) {
          cacheVideoFromUrl(job.result.story_id, fullAssetUrl(apiBaseUrl, job.result.video_url));
        }
        openPlayer(job.result, false);
      } else if (job.status === 'error') {
        showToast(`Proses terakhir gagal: ${job.error || 'unknown'}`);
      } else {
        cancelLoadingRef.current = false;
        navigate('loading', false);
        const result = await pollJob(
          apiBaseUrl,
          job.job_id,
          (percent, stageText, activeStep) =>
            setLoadingState((prev) => ({ ...prev, percent, stageText, activeStep })),
          cancelLoadingRef
        );
        if (result) {
          upsertSavedStory(result);
          if (result.video_url && result.story_id) {
            cacheVideoFromUrl(result.story_id, fullAssetUrl(apiBaseUrl, result.video_url));
          }
          openPlayer(result, false);
        }
      }
    } catch (err) {
      showToast(`Gagal memuat cerita terakhir: ${err.message}`);
    }
  };

  const handlePlaySavedStory = (st) => {
    if (st.fullStory) {
      openPlayer(st.fullStory, !st.fullStory.video_url);
      return;
    }
    handleGenerate({ title: st.title, text: st.summary, coverImage: st.image });
  };

  const handleDeleteSavedStory = (st) => {
    setSavedStories((prev) => {
      const next = prev.filter((item) => item.id !== st.id);
      saveStorage('bakaba_saved_stories', next);
      return next;
    });
    deleteCachedVideo(st.id);
    deleteStoryFromDb(st.id);
    if (currentStory && (currentStory.story_id === st.id || currentStory.title === st.title)) {
      setCurrentStory(null);
      if (view === 'player') navigate('studio');
    }
    showToast(`Cerita "${st.title}" dihapus.`);
  };

  if (view === 'landing') {
    return (
      <LandingView
        onGetStarted={() => navigate('studio')}
        onOpenLibrary={() => navigate('pustaka-cerita')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-1.5 w-full ukiran-border shrink-0" />

      <div className="flex flex-1 min-h-0 relative">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          activeView={view}
          onNavigate={navigate}
          onNewStory={resetToNewStory}
          savedStories={savedStories}
          onPlayStory={handlePlaySavedStory}
          onDeleteStory={handleDeleteSavedStory}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <ServerPopover
            apiBaseUrl={apiBaseUrl}
            serverOnline={serverOnline}
            healthMsg={healthMsg}
            onSaveAndCheck={handleSaveAndCheckServer}
            onResetUrl={handleResetServerUrl}
            onResumeLatestJob={handleResumeLatestJob}
          />

          {view === 'studio' && (
            <StudioView
              storyText={storyText}
              onChangeStoryText={setStoryText}
              selectedWikiInfo={selectedWikiInfo}
              onSelectWikiInfo={setSelectedWikiInfo}
              config={config}
              onUpdateConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
              apiBaseUrl={apiBaseUrl}
              rejectionData={rejectionData}
              onClearRejection={() => setRejectionData(null)}
              onGenerate={(override) => handleGenerate(override)}
              onOpenLibrary={() => navigate('pustaka-cerita')}
              onToast={showToast}
            />
          )}

          {view === 'loading' && (
            <LoadingView
              loadingState={loadingState}
              config={config}
              onCancel={() => {
                cancelLoadingRef.current = true;
                navigate('studio');
                showToast('Pembuatan animasi dibatalkan.');
              }}
            />
          )}

          {view === 'player' && (
            <PlayerView
              story={currentStory}
              isDemo={isDemoPlayer}
              activeSceneIdx={activeSceneIdx}
              onSelectScene={setActiveSceneIdx}
              showPins={showPins}
              onTogglePins={() => setShowPins((v) => !v)}
              apiBaseUrl={apiBaseUrl}
              onInspectXray={setXrayInfo}
              onChooseBranch={handleChooseBranch}
              onRetryQuestion={handleRetryQuestion}
              branchStatus={branchStatus}
              moralFeedback={moralFeedback}
              jumpToTime={jumpToTime}
              onClearJumpToTime={() => setJumpToTime(null)}
            />
          )}

          {view === 'pustaka-cerita' && (
            <StoryLibraryView
              stories={OFFICIAL_MINANG_STORIES}
              onWriteNew={resetToNewStory}
              onUseStory={(st) => {
                const matchedDialect = DIALECT_OPTIONS.find((d) => d.value === st.dialectKey);
                if (matchedDialect) {
                  setConfig((prev) => ({
                    ...prev,
                    dialect: matchedDialect.value,
                    dialectLabel: matchedDialect.label,
                  }));
                }
                setStoryText(st.title);
                setRejectionData(null);
                setSelectedWikiInfo(null);
                navigate('studio');
                showToast(`Judul "${st.title}" siap! Klik Cari Cerita untuk mengambil referensinya.`);
              }}
            />
          )}
        </div>
      </div>

      <XrayModal info={xrayInfo} onClose={() => setXrayInfo(null)} />

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-marawa-charcoal text-light-background font-bold text-[13px] shadow-popover flex items-center gap-2">
          <span className="material-symbols-outlined text-light-secondary text-[18px]">auto_awesome</span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { BriefingStage } from './components/BriefingStage';
import { CreateChallengeStage } from './components/CreateChallengeStage';
import { ExhibitionStage } from './components/ExhibitionStage';
import { HomeView } from './components/HomeView';
import { InvestigasiStage } from './components/InvestigasiStage';
import { TopNav } from './components/TopNav';
import { SEED_EXHIBITION_WORKS } from './data/curriculum';
import type {
  AppView,
  ExhibitionWork,
  MissionProgress,
  MissionStageId,
} from './types/mission';
import { getMissionProgressSummary } from './utils/missionLogic';

const STORAGE_PROGRESS_KEY = 'misi-bank-sampah-progress-v1';
const STORAGE_WORKS_KEY = 'misi-bank-sampah-works-v1';

const INITIAL_PROGRESS: MissionProgress = {
  briefing: false,
  investigasi: false,
  create: false,
  exhibition: false,
};

function loadInitialProgress(): MissionProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<MissionProgress>;
    return {
      briefing: Boolean(parsed.briefing),
      investigasi: Boolean(parsed.investigasi),
      create: Boolean(parsed.create),
      exhibition: Boolean(parsed.exhibition),
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

function loadInitialWorks(): ExhibitionWork[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_WORKS_KEY);
    if (!raw) return SEED_EXHIBITION_WORKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SEED_EXHIBITION_WORKS;
  } catch {
    return SEED_EXHIBITION_WORKS;
  }
}

function getInitialView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'briefing';
    }
  } catch {
    // ignore
  }
  return 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [progress, setProgress] = useState<MissionProgress>(loadInitialProgress);
  const [works, setWorks] = useState<ExhibitionWork[]>(loadInitialWorks);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WORKS_KEY, JSON.stringify(works));
    } catch {
      // ignore storage quota errors
    }
  }, [works]);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo(0, 0);
  };

  const markStageComplete = (stageId: MissionStageId) => {
    setProgress((prev) => ({ ...prev, [stageId]: true }));
  };

  const toggleStageComplete = (stageId: MissionStageId) => {
    setProgress((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
  };

  const handlePublishWork = (newWork: ExhibitionWork) => {
    setWorks((prev) => [newWork, ...prev]);
  };

  const handleLikeWork = (workId: string) => {
    setWorks((prev) =>
      prev.map((w) => (w.id === workId ? { ...w, likes: w.likes + 1 } : w)),
    );
  };

  const handleAddComment = (workId: string, author: string, text: string) => {
    setWorks((prev) =>
      prev.map((w) =>
        w.id === workId
          ? {
              ...w,
              comments: [
                ...w.comments,
                {
                  id: `komentar-${Date.now()}`,
                  author,
                  text,
                  createdAt: 'Baru saja',
                },
              ],
            }
          : w,
      ),
    );
  };

  const summary = getMissionProgressSummary(progress);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-[#111B18]">
      <TopNav
        activeView={activeView}
        progress={progress}
        nextRecommendedStage={summary.nextRecommendedStage}
        onNavigate={handleNavigate}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView
            progress={progress}
            onNavigate={handleNavigate}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeView === 'briefing' && (
          <BriefingStage
            isCompleted={progress.briefing}
            onComplete={() => markStageComplete('briefing')}
            onToggleComplete={() => toggleStageComplete('briefing')}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'investigasi' && (
          <InvestigasiStage
            isCompleted={progress.investigasi}
            onComplete={() => markStageComplete('investigasi')}
            onToggleComplete={() => toggleStageComplete('investigasi')}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'create' && (
          <CreateChallengeStage
            isCompleted={progress.create}
            onComplete={() => markStageComplete('create')}
            onToggleComplete={() => toggleStageComplete('create')}
            onPublishWork={handlePublishWork}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'exhibition' && (
          <ExhibitionStage
            works={works}
            progress={progress}
            isCompleted={progress.exhibition}
            onComplete={() => markStageComplete('exhibition')}
            onToggleComplete={() => toggleStageComplete('exhibition')}
            onLikeWork={handleLikeWork}
            onAddComment={handleAddComment}
            onNavigate={handleNavigate}
          />
        )}
      </div>

      <footer className="bg-white border-t border-[#0F231C]/10 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475852]">
          <p>Misi Bank Sampah Kreatif · MPI STEAM Prakarya SMP Kelas 8</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#111B18] transition-colors"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('briefing')}
              className="hover:text-[#111B18] transition-colors"
            >
              01. Briefing
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('investigasi')}
              className="hover:text-[#111B18] transition-colors"
            >
              02. Investigasi
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('create')}
              className="hover:text-[#111B18] transition-colors"
            >
              03. Create
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('exhibition')}
              className="hover:text-[#111B18] transition-colors"
            >
              04. Exhibition
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { CheckCircle2, Home } from 'lucide-react';
import { MISSION_STAGES } from '../data/curriculum';
import type { AppView, MissionProgress, MissionStageId } from '../types/mission';

interface TopNavProps {
  activeView: AppView;
  progress: MissionProgress;
  nextRecommendedStage: MissionStageId;
  onNavigate: (view: AppView) => void;
}

export function TopNav({
  activeView,
  progress,
  nextRecommendedStage,
  onNavigate,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 border-b border-[#0F231C]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#111B18] hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 rounded"
        >
          Misi Bank Sampah Kreatif
        </button>

        {/* Zone 2: 4 Sequential Stage Links */}
        <nav
          aria-label="Navigasi Tahapan Misi"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {MISSION_STAGES.map((stage) => {
            const isActive = activeView === stage.id;
            const isDone = progress[stage.id];
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onNavigate(stage.id)}
                className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'border-teal-700 text-teal-800 font-semibold'
                    : 'border-transparent text-[#475852] hover:text-[#111B18] hover:border-[#0F231C]/20'
                }`}
              >
                <span>
                  {stage.number}. {stage.shortTitle}
                </span>
                {isDone && (
                  <CheckCircle2
                    className="w-4 h-4 text-teal-700 shrink-0"
                    aria-label="Selesai"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {activeView === 'home' ? (
            <button
              key="nav-start-mission"
              type="button"
              onClick={() => onNavigate(nextRecommendedStage)}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Mulai Misi
            </button>
          ) : (
            <button
              key="nav-back-home"
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#111B18] bg-[#ECF1EE] hover:bg-[#DFE7E3] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile stage strip */}
      <nav
        aria-label="Navigasi Tahapan Mobile"
        className="lg:hidden border-t border-[#0F231C]/10 px-4 py-1.5 flex items-center gap-3 overflow-x-auto text-xs font-medium bg-[#F6F8F7]"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
            activeView === 'home'
              ? 'bg-teal-700 text-white font-semibold'
              : 'text-[#475852]'
          }`}
        >
          Beranda
        </button>
        {MISSION_STAGES.map((stage) => {
          const isActive = activeView === stage.id;
          const isDone = progress[stage.id];
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onNavigate(stage.id)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-teal-700 text-white font-semibold'
                  : 'text-[#475852] hover:text-[#111B18]'
              }`}
            >
              <span>
                {stage.number}. {stage.shortTitle}
              </span>
              {isDone && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-teal-700'
                  }`}
                  aria-label="Selesai"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

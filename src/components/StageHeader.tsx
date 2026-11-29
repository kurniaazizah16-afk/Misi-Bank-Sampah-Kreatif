import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import type { MissionStageInfo } from '../types/mission';

interface StageHeaderProps {
  stage: MissionStageInfo;
  isCompleted: boolean;
  onBackHome: () => void;
  onToggleComplete?: () => void;
}

export function StageHeader({
  stage,
  isCompleted,
  onBackHome,
  onToggleComplete,
}: StageHeaderProps) {
  return (
    <div className="bg-white border-b border-[#0F231C]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#475852]">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-semibold text-teal-800 hover:text-teal-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 rounded"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{stage.steamFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Estimasi {stage.estimatedMinutes} menit</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111B18]">
            {stage.fullTitle}
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-teal-50 border-teal-200 text-teal-800'
                : 'bg-[#F6F8F7] border-[#0F231C]/12 text-[#475852]'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
            ) : (
              <Circle className="w-4 h-4 text-[#64746E]" aria-hidden="true" />
            )}
            <span>{isCompleted ? 'Bagian Selesai' : 'Belum Selesai'}</span>
          </div>

          {onToggleComplete && (
            <button
              type="button"
              onClick={onToggleComplete}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                isCompleted
                  ? 'bg-[#ECF1EE] text-[#111B18] hover:bg-[#DFE7E3]'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              {isCompleted ? 'Batalkan Tanda Selesai' : 'Tandai Selesai'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

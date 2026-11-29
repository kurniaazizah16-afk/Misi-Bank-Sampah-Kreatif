import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  XCircle,
} from 'lucide-react';
import { BOTTLE_PARTS, MATERIAL_QUIZ, MISSION_STAGES } from '../data/curriculum';
import { ThreeViewport } from '../three/ThreeViewport';
import type { AppView, BottlePartInfo } from '../types/mission';
import { StageHeader } from './StageHeader';

interface InvestigasiStageProps {
  isCompleted: boolean;
  onComplete: () => void;
  onToggleComplete: () => void;
  onNavigate: (view: AppView) => void;
}

export function InvestigasiStage({
  isCompleted,
  onComplete,
  onToggleComplete,
  onNavigate,
}: InvestigasiStageProps) {
  const stage = MISSION_STAGES[1];
  const [exploded, setExploded] = useState(0.45);
  const [selectedPart, setSelectedPart] = useState<BottlePartInfo['id']>('body');
  const [cameraPreset, setCameraPreset] = useState<'default' | 'top' | 'detail'>('default');
  const [dockOpen, setDockOpen] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const activePart = BOTTLE_PARTS.find((p) => p.id === selectedPart) ?? BOTTLE_PARTS[3];

  const correctQuizCount = MATERIAL_QUIZ.filter(
    (q) => quizAnswers[q.id] === q.correctOptionId,
  ).length;
  const allQuizAnswered = Object.keys(quizAnswers).length === MATERIAL_QUIZ.length;
  const quizPassed = correctQuizCount >= 2;

  const handleAnswerQuiz = (questionId: string, optionId: string) => {
    const next = { ...quizAnswers, [questionId]: optionId };
    setQuizAnswers(next);
    const nextCorrect = MATERIAL_QUIZ.filter(
      (q) => next[q.id] === q.correctOptionId,
    ).length;
    if (Object.keys(next).length === MATERIAL_QUIZ.length && nextCorrect >= 2 && !isCompleted) {
      onComplete();
    }
  };

  return (
    <main className="pb-16">
      <StageHeader
        stage={stage}
        isCompleted={isCompleted}
        onBackHome={() => onNavigate('home')}
        onToggleComplete={onToggleComplete}
      />

      {/* Full-Width 3D Bottle Anatomy Viewport with Collapsible Bottom Dock */}
      <section className="relative w-full h-[70vh] min-h-[500px] bg-[#EAF0ED] border-b border-[#0F231C]/10 overflow-hidden">
        <ThreeViewport
          mode="bottle-anatomy"
          exploded={exploded}
          selectedBottlePart={selectedPart}
          onSelectBottlePart={(partId) => setSelectedPart(partId)}
          cameraPreset={cameraPreset}
          testId="investigasi-3d-bottle"
        />

        {/* Compact Top-Left Part Inspector Readout (Solid surface, no backdrop-filter) */}
        <div className="absolute top-4 left-4 z-10 w-[min(320px,calc(100vw-2rem))] bg-[#FFFFFF]/95 border border-[#0F231C]/12 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#475852]">
            <span className="font-semibold text-teal-800">{activePart.polymerCode}</span>
            <span>Klik bagian botol 3D</span>
          </div>
          <h2 className="font-display text-base font-bold text-[#111B18]">
            {activePart.name}
          </h2>
          <p className="text-xs text-[#2C3E38] leading-relaxed">
            <span className="font-semibold">Sifat:</span> {activePart.properties}
          </p>
          <p className="text-xs text-[#2C3E38] leading-relaxed">
            <span className="font-semibold">Potensi Produk:</span> {activePart.craftPotential}
          </p>
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-md p-2 leading-relaxed">
            <span className="font-semibold">Keselamatan:</span> {activePart.safetyNote}
          </p>
        </div>

        {/* Collapsible Bottom Control Dock (Solid/rgba surface, no backdrop-filter) */}
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
          style={{ width: 'min(920px, 94vw)' }}
        >
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#111B18]/92 text-white text-xs font-medium hover:bg-[#111B18] transition-colors"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sembunyikan Kontrol</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tampilkan Kontrol Bedah 3D</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="w-full bg-[#FFFFFF]/96 border border-[#0F231C]/15 rounded-xl px-4 py-3 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Exploded Slider */}
              <div className="flex items-center gap-3 min-w-[210px]">
                <label
                  htmlFor="exploded-bottle-slider"
                  className="text-xs font-semibold text-[#111B18] whitespace-nowrap"
                >
                  Mode Bedah: <span className="font-mono text-teal-800 tabular-nums">{Math.round(exploded * 100)}%</span>
                </label>
                <input
                  id="exploded-bottle-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  className="w-28 accent-teal-700 cursor-pointer"
                />
              </div>

              {/* Part Selector */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg">
                {BOTTLE_PARTS.map((part) => {
                  const active = part.id === selectedPart;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setSelectedPart(part.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-teal-800 shadow-sm font-semibold'
                          : 'text-[#475852] hover:text-[#111B18]'
                      }`}
                    >
                      {part.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg shrink-0">
                {(['default', 'detail', 'top'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      cameraPreset === preset
                        ? 'bg-white text-[#111B18] shadow-sm font-semibold'
                        : 'text-[#475852] hover:text-[#111B18]'
                    }`}
                  >
                    {preset === 'default' ? 'Utama' : preset === 'detail' ? 'Dekat' : 'Atas'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Material Comparison & Diagnostic Check */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <section className="bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#111B18]">
              Perbandingan Bahan: Badan Botol PET (#1) vs Tutup HDPE (#2)
            </h2>
            <p className="text-sm text-[#475852]">
              Kenali perbedaan karakteristik dua jenis polimer utama pada satu botol air mineral.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#0F231C]/12 text-xs text-[#475852]">
                  <th className="py-3 pr-4 font-semibold">Karakteristik</th>
                  <th className="py-3 px-4 font-semibold">Badan Botol (PET #1)</th>
                  <th className="py-3 pl-4 font-semibold">Tutup & Cincin (HDPE #2 / PP #5)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F231C]/8 text-[#2C3E38]">
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#111B18]">Transparansi Optik</td>
                  <td className="py-3 px-4">Bening jernih, membiaskan cahaya LED hingga 88%</td>
                  <td className="py-3 pl-4">Buram/solid berwarna, cocok untuk aksen & penutup</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#111B18]">Teknik Pemotongan</td>
                  <td className="py-3 px-4">Mudah dipotong dengan cutter dan gunting tajam</td>
                  <td className="py-3 pl-4">Lebih tebal dan kaku; gunakan bor tangan / paku panas terpantau</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#111B18]">Tepian & Keamanan</td>
                  <td className="py-3 px-4">Hasil potongan bisa tajam; wajib dilapisi tali rami/pita</td>
                  <td className="py-3 pl-4">Tepi tumpul dan kuat menahan beban tarik/dudukan</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick 3-Question Verification */}
        <section className="bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111B18]">
                Cek Pemahaman Investigasi Bahan
              </h2>
              <p className="text-sm text-[#475852]">
                Jawab minimal 2 dari 3 pertanyaan dengan benar untuk menuntaskan Tahap 02.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#111B18] tabular-nums">
              Benar: {correctQuizCount} / {MATERIAL_QUIZ.length}
            </span>
          </div>

          <div className="space-y-5">
            {MATERIAL_QUIZ.map((q, idx) => {
              const selected = quizAnswers[q.id];
              const isCorrect = selected === q.correctOptionId;
              return (
                <div
                  key={q.id}
                  className="bg-[#F6F8F7] border border-[#0F231C]/10 rounded-xl p-5 space-y-3"
                >
                  <p className="font-display text-sm sm:text-base font-bold text-[#111B18]">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt) => {
                      const active = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleAnswerQuiz(q.id, opt.id)}
                          className={`px-4 py-2.5 text-sm rounded-lg border text-left transition-colors ${
                            active
                              ? opt.id === q.correctOptionId
                                ? 'bg-teal-700 text-white border-teal-700 font-medium'
                                : 'bg-red-700 text-white border-red-700 font-medium'
                              : 'bg-white text-[#111B18] border-[#0F231C]/15 hover:border-teal-700'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {selected && (
                    <div
                      className={`flex items-start gap-2 text-xs p-3 rounded-lg border ${
                        isCorrect
                          ? 'bg-teal-50 border-teal-200 text-teal-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-700" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {allQuizAnswered && quizPassed && (
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-teal-900">
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>
                  Investigasi tuntas! Kamu siap merancang produk kreatif di tahap berikutnya.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Lanjut ke 03. Create Challenge</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        {/* Bottom Stage Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#0F231C]/10">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#111B18] bg-[#ECF1EE] hover:bg-[#DFE7E3] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {!isCompleted && (
              <button
                type="button"
                onClick={onComplete}
                className="px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Tandai 02. Investigasi Selesai
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!isCompleted) onComplete();
                onNavigate('create');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lanjut ke 03. Create Challenge</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

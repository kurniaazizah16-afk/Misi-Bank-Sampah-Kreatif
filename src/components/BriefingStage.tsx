import { useState } from 'react';
import { ArrowRight, CheckCircle2, Home, XCircle } from 'lucide-react';
import {
  MISSION_STAGES,
  PROBLEM_STATEMENT,
  SORTING_BINS,
  SORTING_ITEMS,
  STEAM_PILLARS,
} from '../data/curriculum';
import type { AppView } from '../types/mission';
import { calculateWasteImpact, evaluateSorting } from '../utils/missionLogic';
import { StageHeader } from './StageHeader';

interface BriefingStageProps {
  isCompleted: boolean;
  onComplete: () => void;
  onToggleComplete: () => void;
  onNavigate: (view: AppView) => void;
}

export function BriefingStage({
  isCompleted,
  onComplete,
  onToggleComplete,
  onNavigate,
}: BriefingStageProps) {
  const stage = MISSION_STAGES[0];
  const [activePillar, setActivePillar] = useState<'S' | 'T' | 'E' | 'A' | 'M'>('S');
  const [studentCount, setStudentCount] = useState(32);
  const [weeklyBottles, setWeeklyBottles] = useState(3);
  const [sortingAnswers, setSortingAnswers] = useState<Record<string, string>>({});
  const [imgError, setImgError] = useState(false);

  const impact = calculateWasteImpact(studentCount, weeklyBottles);
  const sortingEval = evaluateSorting(sortingAnswers);
  const answeredCount = Object.keys(sortingAnswers).length;
  const selectedPillar = STEAM_PILLARS.find((p) => p.letter === activePillar) ?? STEAM_PILLARS[0];

  const handleSelectBin = (itemId: string, binId: string) => {
    const next = { ...sortingAnswers, [itemId]: binId };
    setSortingAnswers(next);
    const nextEval = evaluateSorting(next);
    if (nextEval.allCorrect && !isCompleted) {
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {/* 1. Masalah Sekolah + Foto Lapangan */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-teal-800">
                Tantangan Kontekstual Sekolah
              </p>
              <h2 className="font-display text-2xl font-bold text-[#111B18]">
                Mengapa Botol Air Mineral Menumpuk?
              </h2>
              <p className="text-base text-[#2C3E38] leading-relaxed">
                {PROBLEM_STATEMENT}
              </p>
              <p className="text-sm text-[#475852] leading-relaxed">
                Botol plastik bekas air mineral sering dibuang tercampur dengan sisa makanan sehingga terlihat kotor dan kurang bernilai. Jika diolah menjadi produk fungsional dan menarik, warga sekolah termotivasi memilah sejak dari sumbernya.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#0F231C]/10">
              <div>
                <p className="text-xs text-[#475852]">Kode Polimer Botol</p>
                <p className="font-mono text-lg font-semibold text-[#111B18] tabular-nums">
                  PET #1
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475852]">Lama Terurai Alami</p>
                <p className="font-mono text-lg font-semibold text-[#111B18] tabular-nums">
                  ± 450 tahun
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475852]">Target Solusi</p>
                <p className="font-display text-base font-semibold text-teal-800">
                  3 Produk Upcycling
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#0F231C]/10 rounded-xl overflow-hidden flex flex-col">
            <div className="flex-1 min-h-[240px] bg-[#ECF1EE]">
              {!imgError ? (
                <img
                  src="/src/assets/images/school_bottle_problem_1795915560280.jpg"
                  alt="Penumpukan botol plastik air mineral di area pemilahan sampah sekolah SMP"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-[#475852]">
                  Ilustrasi pemilahan botol plastik di bank sampah sekolah.
                </div>
              )}
            </div>
            <div className="px-5 py-3.5 text-xs text-[#475852] border-t border-[#0F231C]/10">
              Area Bank Sampah Sekolah · Botol PET bersih dipisahkan dari sampah basah agar siap diolah di ruang Prakarya.
            </div>
          </div>
        </section>

        {/* 2. 5 Pilar STEAM */}
        <section className="bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#111B18]">
              Lensa STEAM dalam Pengolahan Limbah Anorganik
            </h2>
            <p className="text-sm text-[#475852]">
              Pilih huruf S, T, E, A, atau M untuk melihat peran masing-masing disiplin ilmu dalam misimu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 p-1 bg-[#ECF1EE] rounded-lg w-fit">
            {STEAM_PILLARS.map((pillar) => {
              const active = pillar.letter === activePillar;
              return (
                <button
                  key={pillar.letter}
                  type="button"
                  onClick={() => setActivePillar(pillar.letter)}
                  className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-teal-800 shadow-sm'
                      : 'text-[#475852] hover:text-[#111B18]'
                  }`}
                >
                  {pillar.letter} · {pillar.title}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 border-t border-[#0F231C]/10">
            <div className="md:col-span-7 space-y-2">
              <h3 className="font-display text-lg font-bold text-[#111B18]">
                {selectedPillar.title} — {selectedPillar.indonesianLabel}
              </h3>
              <p className="text-sm text-[#2C3E38] leading-relaxed">
                {selectedPillar.description}
              </p>
            </div>
            <div className="md:col-span-5 bg-[#F6F8F7] border border-[#0F231C]/10 rounded-lg p-4 space-y-1.5">
              <p className="text-xs font-semibold text-teal-800">Penerapan di Proyek Ini</p>
              <p className="text-sm text-[#2C3E38]">{selectedPillar.exampleInMission}</p>
            </div>
          </div>
        </section>

        {/* 3. Kalkulator Dampak Limbah Sekolah (Mathematics) */}
        <section className="bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#111B18]">
              Simulasi Potensi Pengumpulan Botol di Kelasmu
            </h2>
            <p className="text-sm text-[#475852]">
              Geser parameter untuk menghitung berapa banyak botol dan produk kreatif yang dapat dihasilkan dalam sebulan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="slider-students" className="font-medium text-[#111B18]">
                  Jumlah Siswa Aktif Memilah
                </label>
                <span className="font-mono font-semibold text-teal-800 tabular-nums">
                  {studentCount} siswa
                </span>
              </div>
              <input
                id="slider-students"
                type="range"
                min={10}
                max={120}
                step={2}
                value={studentCount}
                onChange={(e) => setStudentCount(Number(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="slider-bottles" className="font-medium text-[#111B18]">
                  Rata-rata Botol Terkumpul per Siswa
                </label>
                <span className="font-mono font-semibold text-teal-800 tabular-nums">
                  {weeklyBottles} botol/minggu
                </span>
              </div>
              <input
                id="slider-bottles"
                type="range"
                min={1}
                max={7}
                step={1}
                value={weeklyBottles}
                onChange={(e) => setWeeklyBottles(Number(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#0F231C]/10">
            <div className="bg-[#F6F8F7] rounded-lg p-4 space-y-1">
              <p className="text-xs text-[#475852]">Total Terkumpul / Bulan</p>
              <p className="font-mono text-2xl font-bold text-[#111B18] tabular-nums">
                {impact.monthlyBottles} botol
              </p>
            </div>
            <div className="bg-[#F6F8F7] rounded-lg p-4 space-y-1">
              <p className="text-xs text-[#475852]">Massa Limbah PET Dicegah</p>
              <p className="font-mono text-2xl font-bold text-[#111B18] tabular-nums">
                {impact.monthlyWeightKg} kg
              </p>
            </div>
            <div className="bg-[#F6F8F7] rounded-lg p-4 space-y-1">
              <p className="text-xs text-[#475852]">Potensi Lampu LED / Organizer</p>
              <p className="font-mono text-2xl font-bold text-teal-800 tabular-nums">
                {impact.potentialLamps} unit
              </p>
            </div>
            <div className="bg-[#F6F8F7] rounded-lg p-4 space-y-1">
              <p className="text-xs text-[#475852]">Potensi Pot Gantung</p>
              <p className="font-mono text-2xl font-bold text-teal-800 tabular-nums">
                {impact.potentialPots} unit
              </p>
            </div>
          </div>
        </section>

        {/* 4. Latihan Pemilahan Sampah Sekolah */}
        <section className="bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111B18]">
                Uji Pemilahan Awal Bank Sampah
              </h2>
              <p className="text-sm text-[#475852]">
                Kelompokkan 4 benda berikut ke wadah yang tepat untuk menuntaskan Briefing Misi.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#111B18] tabular-nums">
              Skor Pemilahan: {sortingEval.score} / {sortingEval.total}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SORTING_ITEMS.map((item) => {
              const chosen = sortingAnswers[item.id];
              const isAnswered = Boolean(chosen);
              const isCorrect = sortingEval.results[item.id];

              return (
                <div
                  key={item.id}
                  className="bg-[#F6F8F7] border border-[#0F231C]/10 rounded-xl p-5 space-y-3"
                >
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[#111B18]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#475852]">{item.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {SORTING_BINS.map((bin) => {
                      const active = chosen === bin.id;
                      return (
                        <button
                          key={bin.id}
                          type="button"
                          onClick={() => handleSelectBin(item.id, bin.id)}
                          className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors ${
                            active
                              ? bin.id === item.correctBin
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-red-700 text-white border-red-700'
                              : 'bg-white text-[#111B18] border-[#0F231C]/15 hover:border-teal-700'
                          }`}
                        >
                          {bin.label}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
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
                      <div>
                        <span className="font-semibold">
                          {isCorrect ? 'Tepat! ' : 'Kurang tepat. '}
                        </span>
                        {item.reason}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {answeredCount === SORTING_ITEMS.length && sortingEval.allCorrect && (
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-teal-900">
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>
                  Pemilahan sempurna! Bagian 01. Briefing Misi ditandai Selesai.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('investigasi')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Lanjut ke 02. Investigasi</span>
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
                Tandai 01. Briefing Selesai
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!isCompleted) onComplete();
                onNavigate('investigasi');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lanjut ke 02. Investigasi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

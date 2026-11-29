import { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { MISSION_STAGES, PROBLEM_STATEMENT, PRODUCT_OPTIONS } from '../data/curriculum';
import { ThreeViewport, type SceneMode } from '../three/ThreeViewport';
import type { AppView, MissionProgress, MissionStageId, ProductType } from '../types/mission';
import { getMissionProgressSummary } from '../utils/missionLogic';

interface HomeViewProps {
  progress: MissionProgress;
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

type PreviewSelection = 'botol' | ProductType;

export function HomeView({ progress, onNavigate, onResetProgress }: HomeViewProps) {
  const [preview, setPreview] = useState<PreviewSelection>('lampu-led');
  const [schoolImgError, setSchoolImgError] = useState(false);
  const [benchImgError, setBenchImgError] = useState(false);

  const summary = getMissionProgressSummary(progress);

  const sceneMode: SceneMode = preview === 'botol' ? 'bottle-anatomy' : 'product-prototype';
  const sceneProduct: ProductType = preview === 'botol' ? 'lampu-led' : preview;

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Hero 2-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#475852]">
              <span>Prakarya SMP Kelas 8</span>
              <span aria-hidden="true">·</span>
              <span>Pengolahan Limbah Anorganik</span>
              <span aria-hidden="true">·</span>
              <span>Pendekatan STEAM</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-[#111B18]">
              Misi Bank Sampah Kreatif
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-[#2C3E38]">
              {PROBLEM_STATEMENT}
            </p>
          </div>

          <div className="space-y-5 pt-2 border-t border-[#0F231C]/10">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#475852]">Progres Misi Kamu</span>
              <span className="font-mono font-semibold text-[#111B18] tabular-nums">
                {summary.completedCount} / {summary.totalCount} Tahap Selesai ({summary.percent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#ECF1EE] rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-700 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.max(0.02, summary.percent / 100)})` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(summary.nextRecommendedStage)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <span>
                  {summary.completedCount === 0
                    ? 'Mulai 01. Briefing Misi'
                    : summary.allComplete
                      ? 'Lihat Eco Exhibition'
                      : `Lanjut Tahap ${summary.nextRecommendedStage === 'briefing' ? '01' : summary.nextRecommendedStage === 'investigasi' ? '02' : summary.nextRecommendedStage === 'create' ? '03' : '04'}`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {summary.completedCount > 0 && (
                <button
                  type="button"
                  onClick={onResetProgress}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#475852] hover:text-[#111B18] bg-[#ECF1EE] hover:bg-[#DFE7E3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Ulangi Progres</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Interactive 3D Preview Stage */}
        <div className="lg:col-span-6 flex flex-col bg-[#EAF0ED] border border-[#0F231C]/10 rounded-xl overflow-hidden min-h-[380px] lg:min-h-[440px]">
          <div className="relative flex-1 min-h-[320px]">
            <ThreeViewport
              mode={sceneMode}
              productType={sceneProduct}
              bottleColor={
                preview === 'lampu-led'
                  ? 'kuning-amber'
                  : preview === 'pot-gantung'
                    ? 'hijau-zamrud'
                    : preview === 'tempat-alat-tulis'
                      ? 'biru-aqua'
                      : 'bening'
              }
              pattern={
                preview === 'lampu-led'
                  ? 'kelopak'
                  : preview === 'pot-gantung'
                    ? 'anyaman'
                    : 'geometris'
              }
              featureActive={true}
              autoRotate={false}
              darkGallery={preview === 'lampu-led'}
              testId="home-3d-preview"
            />
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-[#FFFFFF]/92 border border-[#0F231C]/10 text-xs font-medium text-[#111B18]">
              Pratinjau 3D Interaktif · Seret untuk memutar
            </div>
          </div>

          <div className="bg-white border-t border-[#0F231C]/10 p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg">
              <button
                type="button"
                onClick={() => setPreview('botol')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  preview === 'botol'
                    ? 'bg-white text-[#111B18] shadow-sm'
                    : 'text-[#475852] hover:text-[#111B18]'
                }`}
              >
                Botol PET #1
              </button>
              {PRODUCT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPreview(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    preview === opt.id
                      ? 'bg-white text-[#111B18] shadow-sm'
                      : 'text-[#475852] hover:text-[#111B18]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Menu 4 Bagian Berurutan */}
      <section aria-labelledby="mission-menu-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="mission-menu-heading"
              className="font-display text-2xl font-bold text-[#111B18]"
            >
              Alur Misi 4 Tahap Berurutan
            </h2>
            <p className="text-sm text-[#475852]">
              Selesaikan setiap tahapan secara berurutan. Bagian yang telah tuntas akan ditandai centang.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MISSION_STAGES.map((stage) => {
            const isDone = progress[stage.id as MissionStageId];
            return (
              <div
                key={stage.id}
                className={`bg-white border rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors ${
                  isDone ? 'border-teal-600/40' : 'border-[#0F231C]/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#475852]">
                      {stage.steamFocus} · {stage.estimatedMinutes} mnt
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isDone ? 'text-teal-800' : 'text-[#64746E]'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" aria-hidden="true" />
                          <span>Belum Selesai</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#111B18]">
                    {stage.fullTitle}
                  </h3>
                  <p className="text-sm text-[#475852] leading-relaxed">
                    {stage.subtitle}
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(stage.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      isDone
                        ? 'bg-[#ECF1EE] text-[#111B18] hover:bg-[#DFE7E3]'
                        : 'bg-teal-700 text-white hover:bg-teal-800'
                    }`}
                  >
                    <span>{isDone ? 'Buka Kembali Tahap' : `Buka Tahap ${stage.number}`}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Konteks Nyata di Sekolah & Meja Prakarya */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <article className="bg-white border border-[#0F231C]/10 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-video bg-[#ECF1EE] relative overflow-hidden">
            {!schoolImgError ? (
              <img
                src="/src/assets/images/school_bottle_problem_1795915560280.jpg"
                alt="Penumpukan botol plastik air mineral di tempat pemilahan sampah sekolah SMP"
                referrerPolicy="no-referrer"
                onError={() => setSchoolImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#ECF1EE]">
                <p className="font-display font-semibold text-[#111B18]">
                  Situasi Bank Sampah Sekolah
                </p>
                <p className="text-xs text-[#475852]">
                  Botol plastik air mineral menumpuk menunggu pemilahan.
                </p>
              </div>
            )}
          </div>
          <div className="p-5 space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#111B18]">
              Realitas di Lingkungan Sekolah
            </h3>
            <p className="text-sm text-[#475852]">
              Ratusan botol air mineral terkumpul setiap pekan di area kantin dan lapangan. Dengan pemilahan PET (#1) dan HDPE (#2), limbah dapat diubah menjadi barang berguna.
            </p>
          </div>
        </article>

        <article className="bg-white border border-[#0F231C]/10 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-video bg-[#ECF1EE] relative overflow-hidden">
            {!benchImgError ? (
              <img
                src="/src/assets/images/steam_workshop_bench_1795915560830.jpg"
                alt="Meja kerja Prakarya berisi botol PET bersih, tali rami, untaian LED hangat, gunting, dan penggaris kayu"
                referrerPolicy="no-referrer"
                onError={() => setBenchImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#ECF1EE]">
                <p className="font-display font-semibold text-[#111B18]">
                  Meja Kerja Prakarya STEAM
                </p>
                <p className="text-xs text-[#475852]">
                  Alat dan bahan sederhana: botol PET, tali rami, LED 3V, gunting.
                </p>
              </div>
            )}
          </div>
          <div className="p-5 space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#111B18]">
              Target 3 Produk Bernilai Guna
            </h3>
            <p className="text-sm text-[#475852]">
              Melalui sentuhan Sains, Teknologi, Rekayasa, Seni, dan Matematika, botol bekas diolah menjadi Lampu Hias LED, Pot Gantung, atau Tempat Alat Tulis.
            </p>
          </div>
        </article>
      </section>
    </main>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Home,
  MessageSquare,
  Moon,
  Sun,
} from 'lucide-react';
import {
  BOTTLE_COLORS,
  CRAFT_PATTERNS,
  MISSION_STAGES,
  PRODUCT_OPTIONS,
} from '../data/curriculum';
import { ThreeViewport } from '../three/ThreeViewport';
import type { AppView, ExhibitionWork, MissionProgress, ProductType } from '../types/mission';
import { filterExhibitionWorks, getMissionProgressSummary } from '../utils/missionLogic';
import { StageHeader } from './StageHeader';

interface ExhibitionStageProps {
  works: ExhibitionWork[];
  progress: MissionProgress;
  isCompleted: boolean;
  onComplete: () => void;
  onToggleComplete: () => void;
  onLikeWork: (workId: string) => void;
  onAddComment: (workId: string, author: string, text: string) => void;
  onNavigate: (view: AppView) => void;
}

export function ExhibitionStage({
  works,
  progress,
  isCompleted,
  onComplete,
  onToggleComplete,
  onLikeWork,
  onAddComment,
  onNavigate,
}: ExhibitionStageProps) {
  const stage = MISSION_STAGES[3];
  const [filter, setFilter] = useState<'semua' | ProductType>('semua');
  const [selectedWorkId, setSelectedWorkId] = useState<string>(works[0]?.id ?? '');

  useEffect(() => {
    if (works[0]?.isUserCreated) {
      setSelectedWorkId(works[0].id);
    }
  }, [works]);
  const [darkGallery, setDarkGallery] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  const [reflectionChecks, setReflectionChecks] = useState({
    attractive: false,
    sorted: false,
    safe: false,
  });

  const filteredWorks = filterExhibitionWorks(works, filter);
  const selectedWork =
    works.find((w) => w.id === selectedWorkId) ?? filteredWorks[0] ?? works[0];

  const summary = getMissionProgressSummary(progress);
  const allReflected =
    reflectionChecks.attractive && reflectionChecks.sorted && reflectionChecks.safe;

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedWork) return;
    if (commentAuthor.trim().length < 2 || commentText.trim().length < 5) {
      setCommentError('Isi nama dan komentar apresiasi minimal 5 karakter.');
      return;
    }
    setCommentError('');
    onAddComment(selectedWork.id, commentAuthor.trim(), commentText.trim());
    setCommentText('');
  };

  const getProductLabel = (type: ProductType) =>
    PRODUCT_OPTIONS.find((p) => p.id === type)?.label ?? type;
  const getColorLabel = (id: ExhibitionWork['bottleColor']) =>
    BOTTLE_COLORS.find((c) => c.id === id)?.label ?? id;
  const getPatternLabel = (id: ExhibitionWork['pattern']) =>
    CRAFT_PATTERNS.find((p) => p.id === id)?.label ?? id;

  return (
    <main className="pb-16">
      <StageHeader
        stage={stage}
        isCompleted={isCompleted}
        onBackHome={() => onNavigate('home')}
        onToggleComplete={onToggleComplete}
      />

      {/* Full-Width 3D Museum Plinth Showcase */}
      {selectedWork && (
        <section className="relative w-full h-[64vh] min-h-[460px] bg-[#131D1B] border-b border-[#0F231C]/15 overflow-hidden">
          <ThreeViewport
            mode="product-prototype"
            productType={selectedWork.productType}
            bottleColor={selectedWork.bottleColor}
            pattern={selectedWork.pattern}
            featureActive={selectedWork.featureActive}
            darkGallery={darkGallery}
            autoRotate={false}
            testId="exhibition-3d-plinth"
          />

          {/* Selected Work Museum Placard (Solid/rgba surface, no backdrop-filter) */}
          <div className="absolute top-4 left-4 z-10 w-[min(340px,calc(100vw-2rem))] bg-[#FFFFFF]/95 border border-[#0F231C]/12 rounded-xl p-4 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#475852]">
              <span>
                {getProductLabel(selectedWork.productType)} · Kelas {selectedWork.classLabel}
              </span>
              <span className="font-mono font-semibold text-teal-800 tabular-nums">
                {selectedWork.bottleCount} botol
              </span>
            </div>
            <h2 className="font-display text-base font-bold text-[#111B18]">
              {selectedWork.title}
            </h2>
            <p className="text-xs font-medium text-[#475852]">
              Karya {selectedWork.creatorName}
            </p>
            <p className="text-xs text-[#2C3E38] leading-relaxed pt-1">
              {selectedWork.description}
            </p>
          </div>

          {/* Collapsible Gallery Bottom Dock */}
          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
            style={{ width: 'min(760px, 92vw)' }}
          >
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#111B18]/92 text-white text-xs font-medium hover:bg-[#111B18] transition-colors"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sembunyikan Kontrol Galeri</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tampilkan Kontrol Galeri</span>
                </>
              )}
            </button>

            {dockOpen && (
              <div className="w-full bg-[#FFFFFF]/96 border border-[#0F231C]/15 rounded-xl px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#475852]">
                  <span>{getColorLabel(selectedWork.bottleColor)}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{getPatternLabel(selectedWork.pattern)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDarkGallery((d) => !d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#ECF1EE] hover:bg-[#DFE7E3] text-[#111B18] transition-colors whitespace-nowrap shrink-0"
                  >
                    {darkGallery ? (
                      <>
                        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pencahayaan Terang</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mode Galeri Gelap</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onLikeWork(selectedWork.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="tabular-nums">Apresiasi ({selectedWork.likes})</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Gallery Grid & Peer Feedback */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 space-y-10">
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111B18]">
                Katalog Karya Pameran Bank Sampah Sekolah
              </h2>
              <p className="text-sm text-[#475852]">
                Pilih karya untuk memeriksa model 3D-nya di panggung galeri dan berikan umpan balik konstruktif.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setFilter('semua')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'semua'
                    ? 'bg-white text-[#111B18] shadow-sm'
                    : 'text-[#475852] hover:text-[#111B18]'
                }`}
              >
                Semua ({works.length})
              </button>
              {PRODUCT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === opt.id
                      ? 'bg-white text-[#111B18] shadow-sm'
                      : 'text-[#475852] hover:text-[#111B18]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredWorks.map((work) => {
              const isSelected = selectedWork?.id === work.id;
              return (
                <div
                  key={work.id}
                  className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                    isSelected ? 'border-teal-700 ring-1 ring-teal-700/20' : 'border-[#0F231C]/10'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#475852]">
                      <span>
                        {getProductLabel(work.productType)} · {work.classLabel}
                      </span>
                      <span className="font-mono tabular-nums">{work.bottleCount} botol</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#111B18]">
                      {work.title}
                    </h3>
                    <p className="text-xs font-medium text-teal-800">{work.creatorName}</p>
                    <p className="text-sm text-[#475852] line-clamp-3">{work.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#0F231C]/8">
                    <button
                      type="button"
                      onClick={() => setSelectedWorkId(work.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-teal-700 text-white'
                          : 'bg-[#ECF1EE] text-[#111B18] hover:bg-[#DFE7E3]'
                      }`}
                    >
                      {isSelected ? 'Sedang Ditampilkan' : 'Tampilkan 3D'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onLikeWork(work.id)}
                      aria-label={`Apresiasi karya ${work.title}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#475852] hover:text-teal-800 rounded-lg"
                    >
                      <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{work.likes}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Peer Review & Reflection */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Peer Comment Box */}
          {selectedWork && (
            <div className="lg:col-span-6 bg-white border border-[#0F231C]/10 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#111B18]">
                  Umpan Balik untuk “{selectedWork.title}”
                </h3>
                <span className="inline-flex items-center gap-1 text-xs text-[#475852] font-mono tabular-nums">
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  {selectedWork.comments.length}
                </span>
              </div>

              <div className="text-xs text-[#475852] space-y-1 bg-[#F6F8F7] rounded-lg p-3.5">
                <p>
                  <span className="font-semibold text-[#111B18]">Alat & Bahan:</span>{' '}
                  {selectedWork.toolsAndMaterials}
                </p>
                <p>
                  <span className="font-semibold text-[#111B18]">Langkah Singkat:</span>{' '}
                  {selectedWork.stepsSummary}
                </p>
              </div>

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {selectedWork.comments.length === 0 ? (
                  <p className="text-sm text-[#64746E]">
                    Belum ada catatan apresiasi. Jadilah yang pertama memberi masukan!
                  </p>
                ) : (
                  selectedWork.comments.map((c) => (
                    <div
                      key={c.id}
                      className="bg-[#F6F8F7] border border-[#0F231C]/8 rounded-lg p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#111B18]">{c.author}</span>
                        <span className="text-[#64746E]">{c.createdAt}</span>
                      </div>
                      <p className="text-sm text-[#2C3E38]">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleCommentSubmit} className="space-y-3 pt-2 border-t border-[#0F231C]/8">
                <input
                  type="text"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="Namamu (misal: Rina VIII-B)"
                  aria-label="Nama pemberi komentar"
                  className="w-full px-3.5 py-2 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                />
                <textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tuliskan keunggulan produk atau saran perbaikannya..."
                  aria-label="Komentar umpan balik"
                  className="w-full px-3.5 py-2 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                />
                {commentError && (
                  <p className="text-xs text-red-700 font-medium">{commentError}</p>
                )}
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                >
                  Kirim Umpan Balik
                </button>
              </form>
            </div>
          )}

          {/* Final Reflection & Mission Certificate */}
          <div className="lg:col-span-6 bg-white border border-[#0F231C]/10 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-[#111B18]">
                Refleksi Akhir Misi Bank Sampah Kreatif
              </h3>
              <p className="text-sm text-[#475852]">
                Centang ketiga evaluasi diri di bawah ini untuk menyelesaikan Tahap 04. Eco Exhibition.
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 bg-[#F6F8F7] rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={reflectionChecks.attractive}
                  onChange={(e) =>
                    setReflectionChecks((p) => ({ ...p, attractive: e.target.checked }))
                  }
                  className="mt-1 accent-teal-700 w-4 h-4"
                />
                <span className="text-sm text-[#2C3E38]">
                  Produk yang dirancang cukup menarik dan fungsional sehingga memotivasi warga sekolah mengumpulkan dan memilah botol plastik.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 bg-[#F6F8F7] rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={reflectionChecks.sorted}
                  onChange={(e) =>
                    setReflectionChecks((p) => ({ ...p, sorted: e.target.checked }))
                  }
                  className="mt-1 accent-teal-700 w-4 h-4"
                />
                <span className="text-sm text-[#2C3E38]">
                  Saya memahami pemisahan botol PET (#1) dan tutup HDPE (#2) serta membersihkan label sebelum berkarya.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 bg-[#F6F8F7] rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={reflectionChecks.safe}
                  onChange={(e) =>
                    setReflectionChecks((p) => ({ ...p, safe: e.target.checked }))
                  }
                  className="mt-1 accent-teal-700 w-4 h-4"
                />
                <span className="text-sm text-[#2C3E38]">
                  Tepi potongan plastik sudah diamankan dengan tali rami/pita dan rangkaian LED bertegangan rendah yang aman.
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={onComplete}
              disabled={!allReflected && !isCompleted}
              className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                isCompleted
                  ? 'bg-teal-50 text-teal-800 border border-teal-200'
                  : allReflected
                    ? 'bg-teal-700 text-white hover:bg-teal-800'
                    : 'bg-[#ECF1EE] text-[#64746E] cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {isCompleted
                  ? '04. Eco Exhibition Telah Selesai'
                  : 'Selesaikan Misi Eco Exhibition'}
              </span>
            </button>

            {summary.allComplete && (
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-teal-900 font-display font-bold text-base">
                  <Award className="w-5 h-5 text-teal-700" aria-hidden="true" />
                  <span>Selamat! Seluruh 4 Tahap Misi Bank Sampah Kreatif Tuntas</span>
                </div>
                <p className="text-sm text-teal-900/90">
                  Kamu telah mengenali masalah sampah plastik sekolah, membedah anatomi botol PET, menciptakan purwarupa produk 3D, dan memamerkannya di Eco Exhibition.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Stage Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#0F231C]/10">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </main>
  );
}

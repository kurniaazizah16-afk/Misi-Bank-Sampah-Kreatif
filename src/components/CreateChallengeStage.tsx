import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  Lightbulb,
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
import type {
  AppView,
  ExhibitionWork,
  PrototypeConfig,
} from '../types/mission';
import {
  calculatePrototypeSpec,
  formatRupiah,
  validateExhibitionForm,
  type ExhibitionFormErrors,
} from '../utils/missionLogic';
import { StageHeader } from './StageHeader';

interface CreateChallengeStageProps {
  isCompleted: boolean;
  onComplete: () => void;
  onToggleComplete: () => void;
  onPublishWork: (work: ExhibitionWork) => void;
  onNavigate: (view: AppView) => void;
}

export function CreateChallengeStage({
  isCompleted,
  onComplete,
  onToggleComplete,
  onPublishWork,
  onNavigate,
}: CreateChallengeStageProps) {
  const stage = MISSION_STAGES[2];

  const [config, setConfig] = useState<PrototypeConfig>({
    productType: 'lampu-led',
    bottleColor: 'kuning-amber',
    pattern: 'kelopak',
    featureActive: true,
    exploded: 0,
  });

  const [darkGallery, setDarkGallery] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);

  const [title, setTitle] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [classLabel, setClassLabel] = useState('VIII-A');
  const [description, setDescription] = useState('');
  const [toolsAndMaterials, setToolsAndMaterials] = useState(
    '2 botol PET bekas air mineral, untaian lampu LED 3V, tali rami, gunting, lem tembak',
  );
  const [stepsSummary, setStepsSummary] = useState(
    'Cuci botol hingga bersih, potong sesuai pola, rapikan tepi dengan tali rami, lalu pasang komponen utama.',
  );
  const [errors, setErrors] = useState<ExhibitionFormErrors>({});
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  const activeProduct =
    PRODUCT_OPTIONS.find((p) => p.id === config.productType) ?? PRODUCT_OPTIONS[0];
  const spec = calculatePrototypeSpec(config);

  const handleProductChange = (productType: PrototypeConfig['productType']) => {
    setConfig((prev) => ({
      ...prev,
      productType,
      featureActive: true,
    }));
    setDarkGallery(productType === 'lampu-led');

    if (productType === 'pot-gantung') {
      setToolsAndMaterials(
        '1 botol PET bekas, 3 meter tali rami, media tanam tanah/sekam, bibit tanaman hias, gunting & paku pelubang',
      );
    } else if (productType === 'tempat-alat-tulis') {
      setToolsAndMaterials(
        '2 botol PET bekas, alas kayu/karton tebal, tali rami pelapis tepi, tutup HDPE hias, gunting & lem tembak',
      );
    } else {
      setToolsAndMaterials(
        '2 botol PET bekas air mineral, untaian lampu LED 3V, tali rami, gunting, lem tembak',
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateExhibitionForm({
      title,
      creatorName,
      classLabel,
      description,
      toolsAndMaterials,
      stepsSummary,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const newWork: ExhibitionWork = {
      id: `karya-${Date.now()}`,
      title: title.trim(),
      creatorName: creatorName.trim(),
      classLabel: classLabel.trim(),
      productType: config.productType,
      bottleColor: config.bottleColor,
      pattern: config.pattern,
      featureActive: config.featureActive,
      bottleCount: spec.bottlesUsed,
      description: description.trim(),
      toolsAndMaterials: toolsAndMaterials.trim(),
      stepsSummary: stepsSummary.trim(),
      likes: 1,
      comments: [],
      isUserCreated: true,
    };

    onPublishWork(newWork);
    onComplete();
    setPublishedSuccess(true);
  };

  return (
    <main className="pb-16">
      <StageHeader
        stage={stage}
        isCompleted={isCompleted}
        onBackHome={() => onNavigate('home')}
        onToggleComplete={onToggleComplete}
      />

      {/* Full-Width 3D Prototyping Viewport */}
      <section className="relative w-full h-[72vh] min-h-[520px] bg-[#EAF0ED] border-b border-[#0F231C]/10 overflow-hidden">
        <ThreeViewport
          mode="product-prototype"
          productType={config.productType}
          bottleColor={config.bottleColor}
          pattern={config.pattern}
          featureActive={config.featureActive}
          exploded={config.exploded}
          darkGallery={darkGallery}
          testId="create-3d-studio"
        />

        {/* Compact Top-Left Studio Spec Overlay (Solid/rgba surface, no backdrop-filter) */}
        <div className="absolute top-4 left-4 z-10 w-[min(300px,calc(100vw-2rem))] bg-[#FFFFFF]/95 border border-[#0F231C]/12 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-[#475852]">
            <span>Studio Purwarupa 3D</span>
            <button
              type="button"
              onClick={() => setDarkGallery((d) => !d)}
              className="inline-flex items-center gap-1 font-semibold text-[#111B18] hover:text-teal-800"
              aria-label={darkGallery ? 'Aktifkan Pencahayaan Terang' : 'Aktifkan Mode Gelap Uji Lampu'}
            >
              {darkGallery ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gelap</span>
                </>
              )}
            </button>
          </div>
          <h2 className="font-display text-base font-bold text-[#111B18]">
            {activeProduct.label}
          </h2>
          <p className="text-xs text-[#475852] leading-relaxed">
            {activeProduct.engineeringSummary}
          </p>
        </div>

        {/* Collapsible Bottom Control Dock (<= 15% viewport height, no backdrop-filter) */}
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
          style={{ width: 'min(980px, 95vw)' }}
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
                <span>Tampilkan Kontrol Studio 3D</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="w-full bg-[#FFFFFF]/96 border border-[#0F231C]/15 rounded-xl px-4 py-3 shadow-md space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Product Type Selector */}
                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg">
                  {PRODUCT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleProductChange(opt.id)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        config.productType === opt.id
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'text-[#475852] hover:text-[#111B18]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Color Swatches */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#475852]">Warna Botol:</span>
                  <div className="flex items-center gap-1.5">
                    {BOTTLE_COLORS.map((c) => {
                      const active = config.bottleColor === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, bottleColor: c.id }))}
                          title={c.label}
                          aria-label={`Pilih warna ${c.label}`}
                          className={`w-6 h-6 rounded-full border-2 transition-transform ${
                            active
                              ? 'border-[#111B18] scale-110'
                              : 'border-[#0F231C]/20 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#0F231C]/8">
                {/* Craft Pattern */}
                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECF1EE] rounded-lg">
                  {CRAFT_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, pattern: pat.id }))}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        config.pattern === pat.id
                          ? 'bg-white text-[#111B18] shadow-sm font-semibold'
                          : 'text-[#475852] hover:text-[#111B18]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>

                {/* Feature Test Toggle + Exploded Slider */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, featureActive: !prev.featureActive }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      config.featureActive
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-white border-[#0F231C]/15 text-[#475852]'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {activeProduct.featureToggleLabel}:{' '}
                      {config.featureActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="proto-exploded-slider"
                      className="text-xs font-medium text-[#111B18] whitespace-nowrap"
                    >
                      Rakitan:{' '}
                      <span className="font-mono text-teal-800 tabular-nums">
                        {Math.round(config.exploded * 100)}%
                      </span>
                    </label>
                    <input
                      id="proto-exploded-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={config.exploded}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, exploded: Number(e.target.value) }))
                      }
                      className="w-24 accent-teal-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Engineering Specs & Submission Form */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Live STEAM Spec Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#0F231C]/10 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#111B18]">
              Kalkulasi Rancangan STEAM
            </h2>

            <div className="space-y-3 text-sm divide-y divide-[#0F231C]/8">
              <div className="flex justify-between py-2">
                <span className="text-[#475852]">Jenis Produk</span>
                <span className="font-semibold text-[#111B18]">{activeProduct.label}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#475852]">Botol PET Terpakai</span>
                <span className="font-mono font-semibold text-teal-800 tabular-nums">
                  {spec.bottlesUsed} botol
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#475852]">Estimasi Bahan Pendukung</span>
                <span className="font-mono font-semibold text-[#111B18] tabular-nums">
                  {formatRupiah(spec.estimatedCostIdr)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#475852]">Estimasi Waktu Kerja</span>
                <span className="font-mono font-semibold text-[#111B18] tabular-nums">
                  {spec.estimatedMinutes} menit
                </span>
              </div>
            </div>

            <div className="bg-[#F6F8F7] border border-[#0F231C]/10 rounded-lg p-3.5 text-xs text-[#2C3E38] leading-relaxed">
              <span className="font-semibold text-[#111B18]">Catatan Keselamatan: </span>
              {spec.safetyNote}
            </div>
          </aside>

          {/* Right: Publish Prototype Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-white border border-[#0F231C]/10 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#111B18]">
                Dokumentasikan & Pamerkan Karyamu
              </h2>
              <p className="text-sm text-[#475852]">
                Lengkapi kartu identitas karya untuk mempublikasikan purwarupa 3D ini ke 04. Eco Exhibition.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="work-title" className="block text-sm font-medium text-[#111B18]">
                  Judul Karya
                </label>
                <input
                  id="work-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Lampu Meja Kunang Amber"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                />
                {errors.title && (
                  <p className="text-xs text-red-700 font-medium">{errors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="work-creator" className="block text-sm font-medium text-[#111B18]">
                    Nama / Kelompok
                  </label>
                  <input
                    id="work-creator"
                    type="text"
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    placeholder="Contoh: Kelompok 1"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                  {errors.creatorName && (
                    <p className="text-xs text-red-700 font-medium">{errors.creatorName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="work-class" className="block text-sm font-medium text-[#111B18]">
                    Kelas
                  </label>
                  <input
                    id="work-class"
                    type="text"
                    value={classLabel}
                    onChange={(e) => setClassLabel(e.target.value)}
                    placeholder="VIII-A"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                  {errors.classLabel && (
                    <p className="text-xs text-red-700 font-medium">{errors.classLabel}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="work-desc" className="block text-sm font-medium text-[#111B18]">
                Mengapa Produk Ini Menarik Minat Memilah Botol?
              </label>
              <textarea
                id="work-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kegunaan, nilai estetika, dan daya tarik karyamu bagi warga sekolah..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
              />
              {errors.description && (
                <p className="text-xs text-red-700 font-medium">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="work-tools" className="block text-sm font-medium text-[#111B18]">
                  Alat & Bahan
                </label>
                <textarea
                  id="work-tools"
                  rows={2}
                  value={toolsAndMaterials}
                  onChange={(e) => setToolsAndMaterials(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                />
                {errors.toolsAndMaterials && (
                  <p className="text-xs text-red-700 font-medium">{errors.toolsAndMaterials}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="work-steps" className="block text-sm font-medium text-[#111B18]">
                  Ringkasan Langkah Pembuatan
                </label>
                <textarea
                  id="work-steps"
                  rows={2}
                  value={stepsSummary}
                  onChange={(e) => setStepsSummary(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#0F231C]/15 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            {publishedSuccess && (
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-teal-900">
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>
                    Karya berhasil dipublikasikan ke Eco Exhibition! Tahap 03 ditandai Selesai.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('exhibition')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Lihat di Eco Exhibition</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Publikasikan ke Eco Exhibition</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('exhibition')}
                className="px-4 py-2.5 text-sm font-semibold text-[#111B18] bg-[#ECF1EE] hover:bg-[#DFE7E3] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Buka Galeri 04. Eco Exhibition
              </button>
            </div>
          </form>
        </div>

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

          {!isCompleted && (
            <button
              type="button"
              onClick={onComplete}
              className="px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Tandai 03. Create Challenge Selesai
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

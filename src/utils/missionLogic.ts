import { CRAFT_PATTERNS, PRODUCT_OPTIONS, SORTING_ITEMS } from '../data/curriculum';
import type {
  ExhibitionWork,
  MissionProgress,
  MissionStageId,
  PrototypeConfig,
} from '../types/mission';

export interface WasteImpactResult {
  monthlyBottles: number;
  yearlyBottles: number;
  monthlyWeightKg: number;
  co2SavedKg: number;
  potentialLamps: number;
  potentialPots: number;
  potentialOrganizers: number;
}

/**
 * Menghitung proyeksi penumpukan dan penghematan limbah botol plastik 600 ml
 * (berat rata-rata 1 botol PET 600 ml = 22 gram, jejak daur/cegah emisi ~0.082 kg CO2e/botol).
 */
export function calculateWasteImpact(
  studentCount: number,
  bottlesPerWeekPerStudent: number,
): WasteImpactResult {
  const safeStudents = Math.max(0, Math.round(studentCount));
  const safeWeekly = Math.max(0, bottlesPerWeekPerStudent);

  const monthlyBottles = Math.round(safeStudents * safeWeekly * 4);
  const yearlyBottles = monthlyBottles * 12;
  const monthlyWeightKg = Number(((monthlyBottles * 22) / 1000).toFixed(1));
  const co2SavedKg = Number((monthlyBottles * 0.082).toFixed(1));

  return {
    monthlyBottles,
    yearlyBottles,
    monthlyWeightKg,
    co2SavedKg,
    potentialLamps: Math.floor(monthlyBottles / 2),
    potentialPots: monthlyBottles,
    potentialOrganizers: Math.floor(monthlyBottles / 2),
  };
}

export interface SortingEvaluation {
  score: number;
  total: number;
  allCorrect: boolean;
  results: Record<string, boolean>;
}

export function evaluateSorting(answers: Record<string, string>): SortingEvaluation {
  const results: Record<string, boolean> = {};
  let score = 0;

  for (const item of SORTING_ITEMS) {
    const isCorrect = answers[item.id] === item.correctBin;
    results[item.id] = isCorrect;
    if (isCorrect) {
      score += 1;
    }
  }

  return {
    score,
    total: SORTING_ITEMS.length,
    allCorrect: score === SORTING_ITEMS.length,
    results,
  };
}

export interface PrototypeSpec {
  bottlesUsed: number;
  estimatedCostIdr: number;
  estimatedMinutes: number;
  safetyChecklistPassed: boolean;
  safetyNote: string;
}

export function calculatePrototypeSpec(config: PrototypeConfig): PrototypeSpec {
  const product =
    PRODUCT_OPTIONS.find((p) => p.id === config.productType) ?? PRODUCT_OPTIONS[0];
  const pattern =
    CRAFT_PATTERNS.find((pat) => pat.id === config.pattern) ?? CRAFT_PATTERNS[0];

  const bottlesUsed = product.defaultBottles;
  const estimatedCostIdr = product.baseCostIdr + pattern.extraCostIdr;
  const estimatedMinutes =
    config.productType === 'lampu-led'
      ? 45
      : config.productType === 'tempat-alat-tulis'
        ? 35
        : 30;

  const hasSafeRim = config.pattern === 'anyaman' || config.pattern === 'kelopak';
  const safetyNote = hasSafeRim
    ? 'Tepi potongan telah diamankan dengan lilitan rami/kelopak tumpul.'
    : 'Pastikan tepi potongan dirapikan dengan selotip kain atau perapian panas ringan.';

  return {
    bottlesUsed,
    estimatedCostIdr,
    estimatedMinutes,
    safetyChecklistPassed: true,
    safetyNote,
  };
}

export interface ExhibitionFormInput {
  title: string;
  creatorName: string;
  classLabel: string;
  description: string;
  toolsAndMaterials: string;
  stepsSummary: string;
}

export type ExhibitionFormErrors = Partial<Record<keyof ExhibitionFormInput, string>>;

export function validateExhibitionForm(input: ExhibitionFormInput): {
  valid: boolean;
  errors: ExhibitionFormErrors;
} {
  const errors: ExhibitionFormErrors = {};

  if (input.title.trim().length < 3) {
    errors.title = 'Judul karya minimal 3 karakter.';
  }
  if (input.creatorName.trim().length < 2) {
    errors.creatorName = 'Nama pembuat atau kelompok minimal 2 karakter.';
  }
  if (input.classLabel.trim().length < 2) {
    errors.classLabel = 'Isi kelas (misal: VIII-A).';
  }
  if (input.description.trim().length < 10) {
    errors.description = 'Jelaskan solusi dan fungsi produk minimal 10 karakter.';
  }
  if (input.toolsAndMaterials.trim().length < 5) {
    errors.toolsAndMaterials = 'Tuliskan alat dan bahan yang digunakan.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getMissionProgressSummary(progress: MissionProgress): {
  completedCount: number;
  totalCount: number;
  percent: number;
  allComplete: boolean;
  nextRecommendedStage: MissionStageId;
} {
  const order: MissionStageId[] = ['briefing', 'investigasi', 'create', 'exhibition'];
  const completedCount = order.filter((id) => progress[id]).length;
  const nextRecommendedStage = order.find((id) => !progress[id]) ?? 'exhibition';

  return {
    completedCount,
    totalCount: order.length,
    percent: Math.round((completedCount / order.length) * 100),
    allComplete: completedCount === order.length,
    nextRecommendedStage,
  };
}

export function filterExhibitionWorks(
  works: ExhibitionWork[],
  category: 'semua' | PrototypeConfig['productType'],
): ExhibitionWork[] {
  if (category === 'semua') return works;
  return works.filter((w) => w.productType === category);
}

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

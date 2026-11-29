import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePrototypeSpec,
  calculateWasteImpact,
  evaluateSorting,
  filterExhibitionWorks,
  getMissionProgressSummary,
  validateExhibitionForm,
} from './missionLogic';
import { SEED_EXHIBITION_WORKS } from '../data/curriculum';

test('calculateWasteImpact computes monthly bottles, weight, and product conversions deterministically', () => {
  const impact = calculateWasteImpact(32, 3);
  assert.equal(impact.monthlyBottles, 384);
  assert.equal(impact.yearlyBottles, 4608);
  assert.equal(impact.monthlyWeightKg, 8.4);
  assert.equal(impact.potentialLamps, 192);
  assert.equal(impact.potentialPots, 384);
});

test('evaluateSorting detects full correct answers vs partial answers', () => {
  const perfect = evaluateSorting({
    'botol-air': 'pet',
    'tutup-biru': 'hdpe',
    'bungkus-snack': 'residu',
    'daun-kantin': 'organik',
  });
  assert.equal(perfect.score, 4);
  assert.equal(perfect.allCorrect, true);

  const partial = evaluateSorting({
    'botol-air': 'pet',
    'tutup-biru': 'pet',
  });
  assert.equal(partial.score, 1);
  assert.equal(partial.allCorrect, false);
});

test('calculatePrototypeSpec adjusts cost and bottle count by product and pattern', () => {
  const lampSpec = calculatePrototypeSpec({
    productType: 'lampu-led',
    bottleColor: 'kuning-amber',
    pattern: 'anyaman',
    featureActive: true,
    exploded: 0,
  });
  assert.equal(lampSpec.bottlesUsed, 2);
  assert.equal(lampSpec.estimatedCostIdr, 11000);

  const potSpec = calculatePrototypeSpec({
    productType: 'pot-gantung',
    bottleColor: 'hijau-zamrud',
    pattern: 'polos',
    featureActive: false,
    exploded: 0,
  });
  assert.equal(potSpec.bottlesUsed, 1);
  assert.equal(potSpec.estimatedCostIdr, 4500);
});

test('validateExhibitionForm rejects empty or too-short inputs and accepts valid data', () => {
  const invalid = validateExhibitionForm({
    title: 'ab',
    creatorName: '',
    classLabel: '8',
    description: 'pendek',
    toolsAndMaterials: 'bot',
    stepsSummary: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.creatorName);
  assert.ok(invalid.errors.description);

  const valid = validateExhibitionForm({
    title: 'Lampu Botol Geometris',
    creatorName: 'Dina Safitri',
    classLabel: 'VIII-C',
    description: 'Lampu hias belajar berbahan botol PET bekas air mineral dengan LED hemat daya.',
    toolsAndMaterials: '2 botol PET, LED 3V, tali rami, gunting',
    stepsSummary: 'Potong, rapikan, pasang LED',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('getMissionProgressSummary tracks completed stages and recommends next stage', () => {
  const start = getMissionProgressSummary({
    briefing: false,
    investigasi: false,
    create: false,
    exhibition: false,
  });
  assert.equal(start.completedCount, 0);
  assert.equal(start.nextRecommendedStage, 'briefing');
  assert.equal(start.allComplete, false);

  const mid = getMissionProgressSummary({
    briefing: true,
    investigasi: true,
    create: false,
    exhibition: false,
  });
  assert.equal(mid.completedCount, 2);
  assert.equal(mid.percent, 50);
  assert.equal(mid.nextRecommendedStage, 'create');

  const done = getMissionProgressSummary({
    briefing: true,
    investigasi: true,
    create: true,
    exhibition: true,
  });
  assert.equal(done.completedCount, 4);
  assert.equal(done.allComplete, true);
});

test('filterExhibitionWorks filters seed works accurately', () => {
  const all = filterExhibitionWorks(SEED_EXHIBITION_WORKS, 'semua');
  assert.equal(all.length, 3);
  const lamps = filterExhibitionWorks(SEED_EXHIBITION_WORKS, 'lampu-led');
  assert.equal(lamps.length, 1);
  assert.equal(lamps[0].productType, 'lampu-led');
});

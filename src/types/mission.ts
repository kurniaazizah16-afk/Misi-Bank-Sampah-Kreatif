export type AppView = 'home' | 'briefing' | 'investigasi' | 'create' | 'exhibition';

export type MissionStageId = 'briefing' | 'investigasi' | 'create' | 'exhibition';

export type ProductType = 'lampu-led' | 'pot-gantung' | 'tempat-alat-tulis';

export type BottleColorId = 'bening' | 'biru-aqua' | 'hijau-zamrud' | 'kuning-amber';

export type CraftPatternId = 'polos' | 'geometris' | 'kelopak' | 'anyaman';

export interface MissionStageInfo {
  id: MissionStageId;
  number: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  steamFocus: string;
  estimatedMinutes: number;
}

export interface SteamPillar {
  letter: 'S' | 'T' | 'E' | 'A' | 'M';
  title: string;
  indonesianLabel: string;
  description: string;
  exampleInMission: string;
}

export interface SortingItem {
  id: string;
  name: string;
  description: string;
  correctBin: 'pet' | 'hdpe' | 'residu' | 'organik';
  reason: string;
}

export interface BottlePartInfo {
  id: 'cap' | 'neckRing' | 'shoulder' | 'body' | 'label' | 'base';
  name: string;
  polymerCode: string;
  properties: string;
  craftPotential: string;
  safetyNote: string;
}

export interface MaterialQuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface PrototypeConfig {
  productType: ProductType;
  bottleColor: BottleColorId;
  pattern: CraftPatternId;
  featureActive: boolean;
  exploded: number;
}

export interface ExhibitionWork {
  id: string;
  title: string;
  creatorName: string;
  classLabel: string;
  productType: ProductType;
  bottleColor: BottleColorId;
  pattern: CraftPatternId;
  featureActive: boolean;
  bottleCount: number;
  description: string;
  toolsAndMaterials: string;
  stepsSummary: string;
  likes: number;
  comments: { id: string; author: string; text: string; createdAt: string }[];
  isUserCreated?: boolean;
}

export interface MissionProgress {
  briefing: boolean;
  investigasi: boolean;
  create: boolean;
  exhibition: boolean;
}

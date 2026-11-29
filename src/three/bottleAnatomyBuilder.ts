import * as THREE from 'three';
import type { BottlePartInfo } from '../types/mission';
import {
  createBottleLabelTexture,
  createBottleRibBumpTexture,
} from './proceduralTextures';

export interface BottleAnatomyHandles {
  root: THREE.Group;
  parts: Record<BottlePartInfo['id'], THREE.Object3D>;
  baseY: Record<BottlePartInfo['id'], number>;
  explodeOffsets: Record<BottlePartInfo['id'], number>;
  meshesByPart: Record<BottlePartInfo['id'], THREE.Mesh[]>;
  dispose: () => void;
}

export function buildBottleAnatomyModel(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): BottleAnatomyHandles {
  const root = new THREE.Group();
  root.name = 'BottleAnatomyGroup';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const ribBump = createBottleRibBumpTexture(maxAnisotropy);
  const labelTex = createBottleLabelTexture(maxAnisotropy);
  textures.push(ribBump, labelTex);

  const petMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xdbf0f5,
    roughness: 0.16,
    metalness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.72,
    thickness: 0.35,
    ior: 1.52,
    clearcoat: isSoftwareGl ? 0 : 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.56 : 0.92,
    bumpMap: ribBump,
    bumpScale: 0.015,
    side: THREE.DoubleSide,
  });
  materials.push(petMaterial);

  const petBaseMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xcbe8f0,
    roughness: 0.2,
    metalness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.55,
    thickness: 0.5,
    ior: 1.52,
    clearcoat: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.72 : 0.95,
  });
  materials.push(petBaseMaterial);

  const hdpeCapMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.42,
    metalness: 0.04,
  });
  materials.push(hdpeCapMat);

  const neckRingMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.38,
    metalness: 0.06,
  });
  materials.push(neckRingMat);

  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    color: 0xffffff,
    roughness: 0.65,
    metalness: 0.0,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  materials.push(labelMat);

  // 1. Dasar Petaloid (0.0 -> 0.35)
  const baseGroup = new THREE.Group();
  const baseProfile = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.41, 0.06),
    new THREE.Vector2(0.45, 0.2),
    new THREE.Vector2(0.44, 0.34),
  ];
  const baseGeo = new THREE.LatheGeometry(baseProfile, 32);
  geometries.push(baseGeo);
  const baseMesh = new THREE.Mesh(baseGeo, petBaseMaterial.clone());
  materials.push(baseMesh.material as THREE.Material);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseMesh.userData.partId = 'base';
  baseGroup.add(baseMesh);

  const footGeo = new THREE.SphereGeometry(0.11, 14, 12);
  geometries.push(footGeo);
  const baseMeshes: THREE.Mesh[] = [baseMesh];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const foot = new THREE.Mesh(footGeo, baseMesh.material);
    foot.scale.set(1.2, 0.55, 1.0);
    foot.position.set(Math.cos(angle) * 0.28, 0.06, Math.sin(angle) * 0.28);
    foot.userData.partId = 'base';
    baseGroup.add(foot);
    baseMeshes.push(foot);
  }

  // 2. Badan Silinder Bergelombang (0.34 -> 1.58)
  const bodyGroup = new THREE.Group();
  const bodyPts: THREE.Vector2[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = 0.34 + t * 1.24;
    const wave = Math.sin(t * Math.PI * 8) * 0.016;
    const waist = t > 0.38 && t < 0.72 ? -0.028 * Math.sin(((t - 0.38) / 0.34) * Math.PI) : 0;
    bodyPts.push(new THREE.Vector2(0.44 + wave + waist, y));
  }
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 36);
  geometries.push(bodyGeo);
  const bodyMat = petMaterial.clone();
  materials.push(bodyMat);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.userData.partId = 'body';
  bodyGroup.add(bodyMesh);

  // 3. Label Kemasan (0.72 -> 1.32)
  const labelGroup = new THREE.Group();
  const labelGeo = new THREE.CylinderGeometry(0.456, 0.456, 0.56, 36, 1, true);
  geometries.push(labelGeo);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat.clone());
  materials.push(labelMesh.material as THREE.Material);
  labelMesh.position.y = 1.02;
  labelMesh.rotation.y = Math.PI * 0.25;
  labelMesh.userData.partId = 'label';
  labelGroup.add(labelMesh);

  // 4. Bahu & Leher Botol (1.58 -> 2.18)
  const shoulderGroup = new THREE.Group();
  const shoulderPts = [
    new THREE.Vector2(0.44, 1.58),
    new THREE.Vector2(0.41, 1.72),
    new THREE.Vector2(0.32, 1.88),
    new THREE.Vector2(0.2, 2.02),
    new THREE.Vector2(0.165, 2.08),
    new THREE.Vector2(0.165, 2.22),
  ];
  const shoulderGeo = new THREE.LatheGeometry(shoulderPts, 32);
  geometries.push(shoulderGeo);
  const shoulderMat = petMaterial.clone();
  materials.push(shoulderMat);
  const shoulderMesh = new THREE.Mesh(shoulderGeo, shoulderMat);
  shoulderMesh.castShadow = true;
  shoulderMesh.userData.partId = 'shoulder';
  shoulderGroup.add(shoulderMesh);

  // 5. Cincin Pengaman Leher (2.06)
  const neckRingGroup = new THREE.Group();
  const ringGeo = new THREE.TorusGeometry(0.178, 0.024, 12, 28);
  ringGeo.rotateX(Math.PI / 2);
  geometries.push(ringGeo);
  const ringMesh = new THREE.Mesh(ringGeo, neckRingMat.clone());
  materials.push(ringMesh.material as THREE.Material);
  ringMesh.position.y = 2.06;
  ringMesh.castShadow = true;
  ringMesh.userData.partId = 'neckRing';
  neckRingGroup.add(ringMesh);

  // 6. Tutup Botol HDPE (2.12 -> 2.34)
  const capGroup = new THREE.Group();
  const capGeo = new THREE.CylinderGeometry(0.185, 0.19, 0.22, 28);
  geometries.push(capGeo);
  const capMat = hdpeCapMat.clone();
  materials.push(capMat);
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 2.24;
  capMesh.castShadow = true;
  capMesh.userData.partId = 'cap';
  capGroup.add(capMesh);

  const ridgeGeo = new THREE.BoxGeometry(0.02, 0.19, 0.025);
  geometries.push(ridgeGeo);
  const capMeshes: THREE.Mesh[] = [capMesh];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const ridge = new THREE.Mesh(ridgeGeo, capMat);
    ridge.position.set(Math.cos(a) * 0.186, 2.24, Math.sin(a) * 0.186);
    ridge.rotation.y = -a;
    ridge.userData.partId = 'cap';
    capGroup.add(ridge);
    capMeshes.push(ridge);
  }

  root.add(baseGroup, bodyGroup, labelGroup, shoulderGroup, neckRingGroup, capGroup);

  const parts: Record<BottlePartInfo['id'], THREE.Object3D> = {
    base: baseGroup,
    body: bodyGroup,
    label: labelGroup,
    shoulder: shoulderGroup,
    neckRing: neckRingGroup,
    cap: capGroup,
  };

  const baseY: Record<BottlePartInfo['id'], number> = {
    base: 0,
    body: 0,
    label: 0,
    shoulder: 0,
    neckRing: 0,
    cap: 0,
  };

  const explodeOffsets: Record<BottlePartInfo['id'], number> = {
    base: -0.25,
    body: 0.05,
    label: 0.15,
    shoulder: 0.55,
    neckRing: 0.9,
    cap: 1.25,
  };

  const meshesByPart: Record<BottlePartInfo['id'], THREE.Mesh[]> = {
    base: baseMeshes,
    body: [bodyMesh],
    label: [labelMesh],
    shoulder: [shoulderMesh],
    neckRing: [ringMesh],
    cap: capMeshes,
  };

  return {
    root,
    parts,
    baseY,
    explodeOffsets,
    meshesByPart,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

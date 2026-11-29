import * as THREE from 'three';
import type { BottleColorId, CraftPatternId, ProductType } from '../types/mission';
import {
  createBottleRibBumpTexture,
  createJuteTexture,
  createSoilTexture,
  createWoodGrainTexture,
} from './proceduralTextures';

const COLOR_HEX_MAP: Record<BottleColorId, number> = {
  bening: 0xd9f0f4,
  'biru-aqua': 0x38bdf8,
  'hijau-zamrud': 0x10b981,
  'kuning-amber': 0xfbbf24,
};

const CAP_HEX_MAP: Record<BottleColorId, number> = {
  bening: 0x0f766e,
  'biru-aqua': 0x0284c7,
  'hijau-zamrud': 0x047857,
  'kuning-amber': 0xd97706,
};

export interface ProductModelHandles {
  root: THREE.Group;
  layers: { obj: THREE.Object3D; basePos: THREE.Vector3; explodeOffset: THREE.Vector3 }[];
  ledLight: THREE.PointLight | null;
  dispose: () => void;
}

export function buildProductPrototypeModel(
  params: {
    productType: ProductType;
    bottleColor: BottleColorId;
    pattern: CraftPatternId;
    featureActive: boolean;
  },
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ProductModelHandles {
  const root = new THREE.Group();
  root.name = `Prototype_${params.productType}`;

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const layers: ProductModelHandles['layers'] = [];

  const woodTex = createWoodGrainTexture(maxAnisotropy);
  const juteTex = createJuteTexture(maxAnisotropy);
  const ribBump = createBottleRibBumpTexture(maxAnisotropy);
  const soilTex = createSoilTexture(maxAnisotropy);
  textures.push(woodTex, juteTex, ribBump, soilTex);

  const bottleTint = COLOR_HEX_MAP[params.bottleColor];
  const capTint = CAP_HEX_MAP[params.bottleColor];

  const petMat = new THREE.MeshPhysicalMaterial({
    color: bottleTint,
    roughness: params.pattern === 'geometris' ? 0.24 : 0.14,
    metalness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.72,
    thickness: 0.35,
    ior: 1.52,
    clearcoat: isSoftwareGl ? 0 : 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.58 : 0.92,
    bumpMap: ribBump,
    bumpScale: params.pattern === 'geometris' ? 0.028 : 0.012,
    side: THREE.DoubleSide,
  });

  const capMat = new THREE.MeshStandardMaterial({
    color: capTint,
    roughness: 0.42,
    metalness: 0.06,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.02,
  });

  const juteMat = new THREE.MeshStandardMaterial({
    map: juteTex,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.0,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd99b38,
    roughness: 0.26,
    metalness: 0.88,
  });

  materials.push(petMat, capMat, woodMat, juteMat, brassMat);

  let ledLight: THREE.PointLight | null = null;

  const registerLayer = (obj: THREE.Object3D, explodeOffset: THREE.Vector3) => {
    layers.push({
      obj,
      basePos: obj.position.clone(),
      explodeOffset,
    });
  };

  if (params.productType === 'lampu-led') {
    // Part 1: Wooden plinth base + switch box (bottom-center flush y=0)
    const baseGroup = new THREE.Group();
    const woodBaseGeo = new THREE.CylinderGeometry(0.56, 0.62, 0.16, 36);
    geometries.push(woodBaseGeo);
    const woodBase = new THREE.Mesh(woodBaseGeo, woodMat);
    woodBase.position.y = 0.08;
    woodBase.castShadow = true;
    woodBase.receiveShadow = true;
    baseGroup.add(woodBase);

    const switchHousingGeo = new THREE.BoxGeometry(0.24, 0.08, 0.14);
    geometries.push(switchHousingGeo);
    const switchMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.15,
    });
    materials.push(switchMat);
    const switchBox = new THREE.Mesh(switchHousingGeo, switchMat);
    switchBox.position.set(0.45, 0.1, 0);
    baseGroup.add(switchBox);

    const switchPinGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12);
    geometries.push(switchPinGeo);
    const switchPinMat = new THREE.MeshStandardMaterial({
      color: params.featureActive ? 0x10b981 : 0xef4444,
      emissive: params.featureActive ? 0x059669 : 0x000000,
      emissiveIntensity: params.featureActive ? 0.8 : 0,
      roughness: 0.3,
    });
    materials.push(switchPinMat);
    const switchPin = new THREE.Mesh(switchPinGeo, switchPinMat);
    switchPin.position.set(0.46, 0.16, 0);
    baseGroup.add(switchPin);
    root.add(baseGroup);
    registerLayer(baseGroup, new THREE.Vector3(0, -0.15, 0));

    // Part 2: Lower collar (jute or decorative ring)
    const collarGroup = new THREE.Group();
    const collarGeo = new THREE.CylinderGeometry(0.45, 0.46, 0.22, 32, 1, true);
    geometries.push(collarGeo);
    const collarMesh = new THREE.Mesh(
      collarGeo,
      params.pattern === 'anyaman' ? juteMat : capMat,
    );
    collarMesh.position.y = 0.27;
    collarMesh.castShadow = true;
    collarGroup.add(collarMesh);
    root.add(collarGroup);
    registerLayer(collarGroup, new THREE.Vector3(0, 0.05, 0));

    // Part 3: Inner copper wire LED spiral + emissive bulbs
    const ledGroup = new THREE.Group();
    const spiralPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const angle = t * Math.PI * 8;
      const rad = 0.14 + Math.sin(t * Math.PI) * 0.1;
      spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, 0.3 + t * 1.15, Math.sin(angle) * rad));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
    const wireGeo = new THREE.TubeGeometry(spiralCurve, 64, 0.012, 8, false);
    geometries.push(wireGeo);
    const wireMesh = new THREE.Mesh(wireGeo, brassMat);
    ledGroup.add(wireMesh);

    const bulbGeo = new THREE.SphereGeometry(0.032, 10, 10);
    geometries.push(bulbGeo);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: params.featureActive ? 0xfff3c4 : 0x94a3b8,
      emissive: params.featureActive ? 0xffb703 : 0x000000,
      emissiveIntensity: params.featureActive ? 2.6 : 0,
      roughness: 0.2,
    });
    materials.push(bulbMat);

    const bulbCount = 14;
    const bulbInstanced = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bulbCount; i++) {
      const pt = spiralCurve.getPointAt((i + 0.5) / bulbCount);
      dummy.position.copy(pt);
      dummy.updateMatrix();
      bulbInstanced.setMatrixAt(i, dummy.matrix);
    }
    bulbInstanced.instanceMatrix.needsUpdate = true;
    bulbInstanced.computeBoundingSphere();
    ledGroup.add(bulbInstanced);

    if (params.featureActive) {
      ledLight = new THREE.PointLight(0xffbe55, 3.2, 6.5, 1.8);
      ledLight.position.set(0, 0.9, 0);
      ledGroup.add(ledLight);
    }
    root.add(ledGroup);
    registerLayer(ledGroup, new THREE.Vector3(0, 0.35, 0));

    // Part 4: Sculpted PET Lantern Diffuser Body
    const bodyGroup = new THREE.Group();
    const bodyProfile = [
      new THREE.Vector2(0.42, 0.22),
      new THREE.Vector2(0.46, 0.55),
      new THREE.Vector2(0.41, 0.95),
      new THREE.Vector2(0.45, 1.35),
      new THREE.Vector2(0.24, 1.65),
      new THREE.Vector2(0.17, 1.82),
    ];
    const lanternGeo = new THREE.LatheGeometry(bodyProfile, params.pattern === 'geometris' ? 8 : 32);
    geometries.push(lanternGeo);
    const lanternMesh = new THREE.Mesh(lanternGeo, petMat);
    lanternMesh.castShadow = true;
    bodyGroup.add(lanternMesh);

    if (params.pattern === 'kelopak') {
      const petalGeo = new THREE.ConeGeometry(0.18, 0.42, 5);
      geometries.push(petalGeo);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const petal = new THREE.Mesh(petalGeo, petMat);
        petal.position.set(Math.cos(a) * 0.43, 1.32, Math.sin(a) * 0.43);
        petal.rotation.z = -Math.cos(a) * 0.65;
        petal.rotation.x = Math.sin(a) * 0.65;
        bodyGroup.add(petal);
      }
    }
    root.add(bodyGroup);
    registerLayer(bodyGroup, new THREE.Vector3(0, 0.72, 0));

    // Part 5: Crown Cap & Brass Loop Finial
    const topGroup = new THREE.Group();
    const topCapGeo = new THREE.CylinderGeometry(0.19, 0.195, 0.16, 24);
    geometries.push(topCapGeo);
    const topCap = new THREE.Mesh(topCapGeo, capMat);
    topCap.position.y = 1.86;
    topCap.castShadow = true;
    topGroup.add(topCap);

    const finialGeo = new THREE.TorusGeometry(0.08, 0.018, 10, 24);
    geometries.push(finialGeo);
    const finial = new THREE.Mesh(finialGeo, brassMat);
    finial.position.y = 2.02;
    topGroup.add(finial);
    root.add(topGroup);
    registerLayer(topGroup, new THREE.Vector3(0, 1.15, 0));
  } else if (params.productType === 'pot-gantung') {
    // Part 1: Drainage Catch Cap & Saucer at bottom (y=0)
    const drainGroup = new THREE.Group();
    const capGeo = new THREE.CylinderGeometry(0.16, 0.14, 0.14, 24);
    geometries.push(capGeo);
    const drainCap = new THREE.Mesh(capGeo, capMat);
    drainCap.position.y = 0.07;
    drainCap.castShadow = true;
    drainGroup.add(drainCap);

    const ringSupportGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.12, 24);
    geometries.push(ringSupportGeo);
    const ringSupport = new THREE.Mesh(ringSupportGeo, juteMat);
    ringSupport.position.y = 0.18;
    drainGroup.add(ringSupport);
    root.add(drainGroup);
    registerLayer(drainGroup, new THREE.Vector3(0, -0.22, 0));

    // Part 2: Inverted/Cut PET Planter Vessel
    const vesselGroup = new THREE.Group();
    const vesselPts = [
      new THREE.Vector2(0.15, 0.14),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.46, 0.56),
      new THREE.Vector2(0.52, 0.92),
      new THREE.Vector2(0.5, 1.24),
    ];
    const vesselGeo = new THREE.LatheGeometry(vesselPts, params.pattern === 'geometris' ? 10 : 32);
    geometries.push(vesselGeo);
    const vesselMesh = new THREE.Mesh(vesselGeo, petMat);
    vesselMesh.castShadow = true;
    vesselGroup.add(vesselMesh);

    // Protective rim collar
    const rimGeo = new THREE.TorusGeometry(0.5, 0.032, 12, 32);
    rimGeo.rotateX(Math.PI / 2);
    geometries.push(rimGeo);
    const rimMesh = new THREE.Mesh(
      rimGeo,
      params.pattern === 'anyaman' ? juteMat : capMat,
    );
    rimMesh.position.y = 1.24;
    vesselGroup.add(rimMesh);

    if (params.pattern === 'kelopak') {
      const scallopedGeo = new THREE.ConeGeometry(0.14, 0.22, 4);
      geometries.push(scallopedGeo);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const sc = new THREE.Mesh(scallopedGeo, petMat);
        sc.position.set(Math.cos(a) * 0.5, 1.32, Math.sin(a) * 0.5);
        sc.rotation.z = -Math.cos(a) * 0.35;
        sc.rotation.x = Math.sin(a) * 0.35;
        vesselGroup.add(sc);
      }
    }
    root.add(vesselGroup);
    registerLayer(vesselGroup, new THREE.Vector3(0, 0.08, 0));

    // Part 3: Soil Dome & Botanical Plant
    const plantGroup = new THREE.Group();
    const soilGeo = new THREE.SphereGeometry(0.46, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45);
    geometries.push(soilGeo);
    const soilMat = new THREE.MeshStandardMaterial({
      map: soilTex,
      color: params.featureActive ? 0xd9c7b8 : 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    });
    materials.push(soilMat);
    const soilMesh = new THREE.Mesh(soilGeo, soilMat);
    soilMesh.position.y = 0.88;
    soilMesh.scale.set(1, 0.45, 1);
    plantGroup.add(soilMesh);

    const leafMat1 = new THREE.MeshStandardMaterial({
      color: params.featureActive ? 0x16a34a : 0x15803d,
      roughness: 0.45,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const leafMat2 = new THREE.MeshStandardMaterial({
      color: params.featureActive ? 0x4ade80 : 0x22c55e,
      roughness: 0.38,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    materials.push(leafMat1, leafMat2);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.14, 0.25, 0, 0.55);
    leafShape.quadraticCurveTo(-0.14, 0.25, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    geometries.push(leafGeo);

    const leafCount = params.featureActive ? 9 : 6;
    for (let i = 0; i < leafCount; i++) {
      const a = (i / leafCount) * Math.PI * 2;
      const tier = i % 2;
      const leaf = new THREE.Mesh(leafGeo, tier === 0 ? leafMat1 : leafMat2);
      leaf.position.set(Math.cos(a) * 0.1, 1.05 + tier * 0.08, Math.sin(a) * 0.1);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.55 + tier * 0.25;
      leaf.castShadow = true;
      plantGroup.add(leaf);
    }

    if (params.featureActive) {
      // Water droplets / fresh mist indicator ring
      const dropGeo = new THREE.SphereGeometry(0.028, 8, 8);
      geometries.push(dropGeo);
      const dropMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.1,
        metalness: 0.1,
      });
      materials.push(dropMat);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const drop = new THREE.Mesh(dropGeo, dropMat);
        drop.position.set(Math.cos(a) * 0.25, 1.32, Math.sin(a) * 0.25);
        plantGroup.add(drop);
      }
    }
    root.add(plantGroup);
    registerLayer(plantGroup, new THREE.Vector3(0, 0.55, 0));

    // Part 4: 3-Point Jute Suspension Ropes & Brass Top Ring
    const ropeGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.5, 1.24, Math.sin(a) * 0.5),
        new THREE.Vector3(Math.cos(a) * 0.34, 1.78, Math.sin(a) * 0.34),
        new THREE.Vector3(0, 2.28, 0),
      ]);
      const ropeGeo = new THREE.TubeGeometry(curve, 20, 0.018, 8, false);
      geometries.push(ropeGeo);
      const ropeMesh = new THREE.Mesh(ropeGeo, juteMat);
      ropeMesh.castShadow = true;
      ropeGroup.add(ropeMesh);
    }

    const hookRingGeo = new THREE.TorusGeometry(0.11, 0.022, 12, 24);
    geometries.push(hookRingGeo);
    const hookRing = new THREE.Mesh(hookRingGeo, brassMat);
    hookRing.position.y = 2.38;
    ropeGroup.add(hookRing);
    root.add(ropeGroup);
    registerLayer(ropeGroup, new THREE.Vector3(0, 0.95, 0));
  } else {
    // Tempat Alat Tulis (Dual-compartment PET desk caddy)
    // Part 1: Beveled wooden base tray (y=0)
    const trayGroup = new THREE.Group();
    const trayShape = new THREE.Shape();
    const w = 0.74;
    const d = 0.46;
    const r = 0.14;
    trayShape.moveTo(-w + r, -d);
    trayShape.lineTo(w - r, -d);
    trayShape.quadraticCurveTo(w, -d, w, -d + r);
    trayShape.lineTo(w, d - r);
    trayShape.quadraticCurveTo(w, d, w - r, d);
    trayShape.lineTo(-w + r, d);
    trayShape.quadraticCurveTo(-w, d, -w, d - r);
    trayShape.lineTo(-w, -d + r);
    trayShape.quadraticCurveTo(-w, -d, -w + r, -d);

    const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    trayGeo.rotateX(-Math.PI / 2);
    geometries.push(trayGeo);
    const trayMesh = new THREE.Mesh(trayGeo, woodMat);
    trayMesh.position.y = 0.02;
    trayMesh.castShadow = true;
    trayMesh.receiveShadow = true;
    trayGroup.add(trayMesh);

    // Decorative HDPE cap feet / accents on front edge
    const accentCapGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 20);
    accentCapGeo.rotateX(Math.PI / 2);
    geometries.push(accentCapGeo);
    const cap1 = new THREE.Mesh(accentCapGeo, capMat);
    cap1.position.set(-0.32, 0.08, 0.47);
    const cap2 = new THREE.Mesh(accentCapGeo, capMat);
    cap2.position.set(0.32, 0.08, 0.47);
    trayGroup.add(cap1, cap2);

    root.add(trayGroup);
    registerLayer(trayGroup, new THREE.Vector3(0, -0.18, 0));

    // Part 2: Tall PET Cylinder Compartment (left)
    const tallGroup = new THREE.Group();
    const tallGeo = new THREE.CylinderGeometry(
      0.32,
      0.32,
      1.18,
      params.pattern === 'geometris' ? 8 : 32,
      1,
      true,
    );
    geometries.push(tallGeo);
    const tallMesh = new THREE.Mesh(tallGeo, petMat);
    tallMesh.position.set(-0.32, 0.7, 0);
    tallMesh.castShadow = true;
    tallGroup.add(tallMesh);

    const tallRimGeo = new THREE.TorusGeometry(0.32, 0.028, 12, 28);
    tallRimGeo.rotateX(Math.PI / 2);
    geometries.push(tallRimGeo);
    const tallRim = new THREE.Mesh(
      tallRimGeo,
      params.pattern === 'anyaman' ? juteMat : capMat,
    );
    tallRim.position.set(-0.32, 1.29, 0);
    tallGroup.add(tallRim);
    root.add(tallGroup);
    registerLayer(tallGroup, new THREE.Vector3(-0.22, 0.25, 0));

    // Part 3: Short PET Cylinder Compartment (right)
    const shortGroup = new THREE.Group();
    const shortGeo = new THREE.CylinderGeometry(
      0.28,
      0.28,
      0.76,
      params.pattern === 'geometris' ? 8 : 32,
      1,
      true,
    );
    geometries.push(shortGeo);
    const shortMesh = new THREE.Mesh(shortGeo, petMat);
    shortMesh.position.set(0.34, 0.49, 0);
    shortMesh.castShadow = true;
    shortGroup.add(shortMesh);

    const shortRimGeo = new THREE.TorusGeometry(0.28, 0.028, 12, 28);
    shortRimGeo.rotateX(Math.PI / 2);
    geometries.push(shortRimGeo);
    const shortRim = new THREE.Mesh(
      shortRimGeo,
      params.pattern === 'anyaman' ? juteMat : capMat,
    );
    shortRim.position.set(0.34, 0.87, 0);
    shortGroup.add(shortRim);

    if (params.pattern === 'kelopak') {
      const tabGeo = new THREE.CylinderGeometry(0.08, 0.04, 0.16, 4);
      geometries.push(tabGeo);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tab = new THREE.Mesh(tabGeo, petMat);
        tab.position.set(0.34 + Math.cos(a) * 0.29, 0.92, Math.sin(a) * 0.29);
        tab.rotation.z = -Math.cos(a) * 0.38;
        tab.rotation.x = Math.sin(a) * 0.38;
        shortGroup.add(tab);
      }
    }
    root.add(shortGroup);
    registerLayer(shortGroup, new THREE.Vector3(0.22, 0.25, 0));

    // Part 4: Procedural Stationery Props (when featureActive is true)
    if (params.featureActive) {
      const propsGroup = new THREE.Group();

      // Wooden Pencil 1 & 2
      const pencilShaftGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.25, 6);
      const pencilTipGeo = new THREE.ConeGeometry(0.032, 0.14, 6);
      const eraserGeo = new THREE.CylinderGeometry(0.033, 0.033, 0.1, 12);
      geometries.push(pencilShaftGeo, pencilTipGeo, eraserGeo);

      const pencilMat1 = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
      const pencilMat2 = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45 });
      const tipMat = new THREE.MeshStandardMaterial({ color: 0xe6c79c, roughness: 0.7 });
      const eraserMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.65 });
      materials.push(pencilMat1, pencilMat2, tipMat, eraserMat);

      const makePencil = (mat: THREE.Material, x: number, y: number, z: number, rz: number, rx: number) => {
        const pg = new THREE.Group();
        const shaft = new THREE.Mesh(pencilShaftGeo, mat);
        const tip = new THREE.Mesh(pencilTipGeo, tipMat);
        tip.position.y = 0.69;
        const er = new THREE.Mesh(eraserGeo, eraserMat);
        er.position.y = -0.66;
        pg.add(shaft, tip, er);
        pg.position.set(x, y, z);
        pg.rotation.set(rx, 0, rz);
        pg.castShadow = true;
        return pg;
      };

      propsGroup.add(makePencil(pencilMat1, -0.4, 0.96, 0.05, 0.14, 0.08));
      propsGroup.add(makePencil(pencilMat2, -0.22, 1.02, -0.06, -0.11, -0.06));

      // Clear Acrylic Ruler in tall compartment
      const rulerGeo = new THREE.BoxGeometry(0.18, 1.45, 0.025);
      geometries.push(rulerGeo);
      const rulerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.2,
        transparent: true,
        opacity: 0.72,
      });
      materials.push(rulerMat);
      const ruler = new THREE.Mesh(rulerGeo, rulerMat);
      ruler.position.set(-0.33, 0.92, -0.14);
      ruler.rotation.z = -0.08;
      ruler.rotation.y = 0.2;
      propsGroup.add(ruler);

      // Marker Pen in short compartment
      const markerGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.85, 16);
      geometries.push(markerGeo);
      const markerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });
      materials.push(markerMat);
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(0.36, 0.68, 0.04);
      marker.rotation.z = -0.15;
      propsGroup.add(marker);

      const highlighterGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.76, 16);
      geometries.push(highlighterGeo);
      const highlighterMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.35 });
      materials.push(highlighterMat);
      const highlighter = new THREE.Mesh(highlighterGeo, highlighterMat);
      highlighter.position.set(0.24, 0.62, -0.08);
      highlighter.rotation.z = 0.12;
      propsGroup.add(highlighter);

      root.add(propsGroup);
      registerLayer(propsGroup, new THREE.Vector3(0, 0.85, 0));
    }
  }

  return {
    root,
    layers,
    ledLight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

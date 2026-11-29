import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  BottleColorId,
  BottlePartInfo,
  CraftPatternId,
  ProductType,
} from '../types/mission';
import { buildBottleAnatomyModel, type BottleAnatomyHandles } from './bottleAnatomyBuilder';
import { buildProductPrototypeModel, type ProductModelHandles } from './productPrototypeBuilder';
import { createSoftShadowTexture } from './proceduralTextures';

export type SceneMode = 'bottle-anatomy' | 'product-prototype';

export interface ThreeViewportProps {
  mode: SceneMode;
  productType?: ProductType;
  bottleColor?: BottleColorId;
  pattern?: CraftPatternId;
  featureActive?: boolean;
  exploded?: number;
  selectedBottlePart?: BottlePartInfo['id'] | null;
  onSelectBottlePart?: (partId: BottlePartInfo['id']) => void;
  autoRotate?: boolean;
  darkGallery?: boolean;
  cameraPreset?: 'default' | 'top' | 'detail';
  testId?: string;
}

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ThreeViewport({
  mode,
  productType = 'lampu-led',
  bottleColor = 'bening',
  pattern = 'polos',
  featureActive = true,
  exploded = 0,
  selectedBottlePart = null,
  onSelectBottlePart,
  autoRotate = false,
  darkGallery = false,
  cameraPreset = 'default',
  testId = 'three-viewport',
}: ThreeViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({
    mode,
    productType,
    bottleColor,
    pattern,
    featureActive,
    exploded,
    selectedBottlePart,
    onSelectBottlePart,
    autoRotate,
    darkGallery,
    cameraPreset,
  });
  propsRef.current = {
    mode,
    productType,
    bottleColor,
    pattern,
    featureActive,
    exploded,
    selectedBottlePart,
    onSelectBottlePart,
    autoRotate,
    darkGallery,
    cameraPreset,
  };

  const triggerRebuildRef = useRef<(() => void) | null>(null);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const triggerCameraRef = useRef<((preset: 'default' | 'top' | 'detail') => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgHex = propsRef.current.darkGallery ? 0x131d1b : 0xeaf0ed;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 9, 22);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(2.9, 2.25, 3.3);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.05, 0);

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b4d46, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
    keyLight.position.set(4.2, 6.4, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x99f6e4, 0.75);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    // Studio floor + pedestal plinth + soft radial contact shadow
    const floorGeo = new THREE.CircleGeometry(14, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: propsRef.current.darkGallery ? 0x162220 : 0xdfe7e3,
      roughness: 0.88,
      metalness: 0.02,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.18;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const plinthGeo = new THREE.CylinderGeometry(1.15, 1.24, 0.18, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: propsRef.current.darkGallery ? 0x22332f : 0xf4f7f5,
      roughness: 0.55,
      metalness: 0.06,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.09;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    const shadowTex = createSoftShadowTexture();
    const contactShadowGeo = new THREE.CircleGeometry(0.95, 32);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.y = 0.012;
    scene.add(contactShadow);

    const subjectHolder = new THREE.Group();
    scene.add(subjectHolder);

    let bottleHandle: BottleAnatomyHandles | null = null;
    let productHandle: ProductModelHandles | null = null;
    let currentExploded = propsRef.current.exploded;
    let cameraGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const rebuildSubject = () => {
      if (bottleHandle) {
        subjectHolder.remove(bottleHandle.root);
        bottleHandle.dispose();
        bottleHandle = null;
      }
      if (productHandle) {
        subjectHolder.remove(productHandle.root);
        productHandle.dispose();
        productHandle = null;
      }

      const cur = propsRef.current;
      const isDark = cur.darkGallery;
      const nextBg = isDark ? 0x111a18 : 0xeaf0ed;
      (scene.background as THREE.Color).setHex(nextBg);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.setHex(nextBg);
      }
      floorMat.color.setHex(isDark ? 0x15201d : 0xdfe7e3);
      plinthMat.color.setHex(isDark ? 0x21302c : 0xf4f7f5);
      hemiLight.intensity = isDark ? 0.55 : 0.85;
      keyLight.intensity = isDark ? 1.35 : 1.9;

      if (cur.mode === 'bottle-anatomy') {
        bottleHandle = buildBottleAnatomyModel(isSoftwareGl, maxAnisotropy);
        subjectHolder.add(bottleHandle.root);
      } else {
        productHandle = buildProductPrototypeModel(
          {
            productType: cur.productType,
            bottleColor: cur.bottleColor,
            pattern: cur.pattern,
            featureActive: cur.featureActive,
          },
          isSoftwareGl,
          maxAnisotropy,
        );
        subjectHolder.add(productHandle.root);
      }
    };

    rebuildSubject();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting for bottle anatomy inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (propsRef.current.mode !== 'bottle-anatomy' || !bottleHandle) return;
      const dx = ev.clientX - downX;
      const dy = ev.clientY - downY;
      if (dx * dx + dy * dy > 36) return;

      const rect = canvas.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObject(bottleHandle.root, true);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId as BottlePartInfo['id'] | undefined;
        if (partId && propsRef.current.onSelectBottlePart) {
          propsRef.current.onSelectBottlePart(partId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let destroyed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (destroyed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 16);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 16);
      }
    }

    const requestRender = () => {
      if (destroyed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (destroyed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        const cur = propsRef.current;

        // Smooth exploded damping
        let needsFollowup = false;
        if (Math.abs(currentExploded - cur.exploded) > 0.002) {
          currentExploded = isSoftwareGl
            ? cur.exploded
            : THREE.MathUtils.damp(currentExploded, cur.exploded, 8, dt);
          if (!isSoftwareGl && Math.abs(currentExploded - cur.exploded) > 0.002) {
            needsFollowup = true;
          }
        } else {
          currentExploded = cur.exploded;
        }

        if (bottleHandle) {
          (Object.keys(bottleHandle.parts) as BottlePartInfo['id'][]).forEach((partId) => {
            const obj = bottleHandle!.parts[partId];
            obj.position.y =
              bottleHandle!.baseY[partId] + bottleHandle!.explodeOffsets[partId] * currentExploded;

            const isSelected = cur.selectedBottlePart === partId;
            bottleHandle!.meshesByPart[partId].forEach((mesh) => {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat && 'emissive' in mat) {
                mat.emissive.setHex(isSelected ? 0x0d9488 : 0x000000);
                mat.emissiveIntensity = isSelected ? 0.55 : 0;
              }
            });
          });
        }

        if (productHandle) {
          productHandle.layers.forEach((layer) => {
            _vec3.copy(layer.explodeOffset).multiplyScalar(currentExploded);
            layer.obj.position.copy(layer.basePos).add(_vec3);
          });
        }

        // Camera preset transition
        if (cameraGoal) {
          if (isSoftwareGl) {
            camera.position.copy(cameraGoal.pos);
            controls.target.copy(cameraGoal.target);
            cameraGoal = null;
          } else {
            const k = 1 - Math.exp(-7 * dt);
            camera.position.lerp(cameraGoal.pos, k);
            controls.target.lerp(cameraGoal.target, k);
            if (camera.position.distanceTo(cameraGoal.pos) < 0.02) {
              camera.position.copy(cameraGoal.pos);
              controls.target.copy(cameraGoal.target);
              cameraGoal = null;
            } else {
              needsFollowup = true;
            }
          }
        }

        if (cur.autoRotate && !isSoftwareGl) {
          subjectHolder.rotation.y += dt * 0.38;
          needsFollowup = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowup) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const onControlsChange = () => {
      requestRender();
    };
    const onControlsStart = () => {
      cameraGoal = null;
    };
    controls.addEventListener('change', onControlsChange);
    controls.addEventListener('start', onControlsStart);

    triggerRebuildRef.current = () => {
      rebuildSubject();
      requestRender();
    };
    triggerRenderRef.current = () => {
      requestRender();
    };
    triggerCameraRef.current = (preset) => {
      if (preset === 'top') {
        cameraGoal = {
          pos: new THREE.Vector3(0.2, 4.1, 1.45),
          target: new THREE.Vector3(0, 0.9, 0),
        };
      } else if (preset === 'detail') {
        cameraGoal = {
          pos: new THREE.Vector3(1.85, 1.55, 2.05),
          target: new THREE.Vector3(0, 1.0, 0),
        };
      } else {
        cameraGoal = {
          pos: new THREE.Vector3(2.9, 2.25, 3.3),
          target: new THREE.Vector3(0, 1.05, 0),
        };
      }
      _targetPos.copy(cameraGoal.pos);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (destroyed || !container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      destroyed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      bottleHandle?.dispose();
      productHandle?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  useEffect(() => {
    triggerRebuildRef.current?.();
  }, [mode, productType, bottleColor, pattern, featureActive, darkGallery]);

  useEffect(() => {
    triggerRenderRef.current?.();
  }, [exploded, selectedBottlePart, autoRotate]);

  useEffect(() => {
    if (cameraPreset) {
      triggerCameraRef.current?.(cameraPreset);
    }
  }, [cameraPreset]);

  return (
    <div className="relative w-full h-full overflow-hidden" data-testid={testId}>
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EAF0ED] text-[#111B18] p-6 text-center">
          <div className="max-w-sm space-y-2">
            <p className="font-display font-semibold text-base">
              Tampilan 3D sedang dipulihkan
            </p>
            <p className="text-sm text-[#475852]">
              Konteks WebGL sedang dimuat ulang secara otomatis.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

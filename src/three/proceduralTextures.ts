import * as THREE from 'three';

function applyTextureDefaults(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b98b5b';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const shade = 150 + Math.round(Math.sin(y * 0.14) * 18 + Math.cos(y * 0.37) * 10);
    ctx.fillStyle = `rgba(${shade}, ${Math.round(shade * 0.72)}, ${Math.round(shade * 0.44)}, 0.28)`;
    ctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 40; i++) {
    const y = (i * 19) % 256;
    ctx.strokeStyle = 'rgba(92, 58, 28, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(80, y + ((i % 3) - 1) * 6, 170, y - ((i % 2) * 5), 256, y);
    ctx.stroke();
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, true, 1, 1);
}

export function createJuteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c49f6c';
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(94, 68, 36, 0.28)' : 'rgba(225, 195, 148, 0.25)';
    ctx.fillRect(0, y, 128, 2);
  }
  for (let x = 0; x < 128; x += 6) {
    ctx.fillStyle = 'rgba(110, 82, 46, 0.18)';
    ctx.fillRect(x, 0, 2, 128);
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, true, 4, 2);
}

export function createBottleRibBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 256);

  for (let y = 24; y < 224; y += 16) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 12);
    grad.addColorStop(0, '#555555');
    grad.addColorStop(0.5, '#d8d8d8');
    grad.addColorStop(1, '#555555');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 128, 12);
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, false, 1, 1);
}

export function createBottleLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f0f7f8';
  ctx.fillRect(0, 0, 512, 192);

  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 512, 30);
  ctx.fillRect(0, 162, 512, 30);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AIR MINERAL', 256, 90);

  ctx.fillStyle = '#0f766e';
  ctx.font = '600 19px monospace';
  ctx.fillText('PET #1 · 600 ML', 256, 128);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, true, 1, 1);
}

export function createSoilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4a3525';
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 450; i++) {
    const x = (i * 73) % 128;
    const y = (i * 47) % 128;
    const r = (i % 3) + 1;
    ctx.fillStyle = i % 5 === 0 ? '#785a3c' : i % 3 === 0 ? '#322217' : '#5e442f';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, true, 2, 2);
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(12, 24, 20, 0.45)');
  grad.addColorStop(0.55, 'rgba(12, 24, 20, 0.2)');
  grad.addColorStop(1, 'rgba(12, 24, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

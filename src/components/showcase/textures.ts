import * as THREE from "three";

/* Every texture here is generated in code. No image files are downloaded. */

function hash(x: number, y: number, seed: number) {
  const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function valueNoise(x: number, y: number, period: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const at = (i: number, j: number) => hash(i % period, j % period, seed);
  const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Tileable fractal noise, used as plastic grain (bump + roughness). */
export function grainTexture(size = 256) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let n = 0, amp = 0.5, freq = 8;
      for (let o = 0; o < 4; o++) {
        n += amp * valueNoise((x / size) * freq, (y / size) * freq, freq, o);
        amp *= 0.5;
        freq *= 2;
      }
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.min(255, 110 + n * 150);
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

function canvas2d(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { canvas, ctx };
}

function colorTexture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Speckled stone for the display plinth. */
export function terrazzoTexture() {
  const { canvas, ctx } = canvas2d(512, 512);
  ctx.fillStyle = "#dfe5ee";
  ctx.fillRect(0, 0, 512, 512);
  const chips = ["#ffffff", "#aab7cc", "#17449a", "#ed1728", "#f7d947"];
  for (let i = 0; i < 1100; i++) {
    ctx.fillStyle = chips[i % 23 === 0 ? 3 : i % 29 === 0 ? 4 : i % 11 === 0 ? 2 : i % 2];
    ctx.beginPath();
    ctx.ellipse(hash(i, 1, 2) * 512, hash(i, 2, 3) * 512, 1.5 + hash(i, 3, 4) * 4,
      1 + hash(i, 4, 5) * 2.5, hash(i, 5, 6) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return colorTexture(canvas);
}

/** Wrap-around label. The front panel sits at the horizontal centre. */
export function labelTexture() {
  const { canvas, ctx } = canvas2d(2048, 340);
  ctx.fillStyle = "#f7f6f1";
  ctx.fillRect(0, 0, 2048, 340);

  // Restrained red and blue colour blocking; no fabricated product claims or
  // regulatory copy are printed on this illustrative 3D sleeve.
  ctx.fillStyle = "#17449a";
  ctx.fillRect(0, 0, 2048, 34);
  ctx.fillStyle = "#ed1728";
  ctx.fillRect(0, 34, 2048, 18);
  ctx.fillStyle = "#17449a";
  ctx.fillRect(0, 276, 2048, 64);

  ctx.textAlign = "center";
  ctx.fillStyle = "#17449a";
  ctx.font = "italic 900 142px Arial, sans-serif";
  ctx.fillText("Nada", 1024, 190);
  ctx.fillStyle = "#ed1728";
  ctx.font = "800 27px Arial, sans-serif";
  ctx.fillText("MULTIPURPOSE CLEANING SOAP", 1024, 226);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 26px Arial, sans-serif";
  ctx.fillText("CLEAN MORE. SPEND LESS.", 1024, 319);

  ctx.fillStyle = "#ed1728";
  ctx.beginPath();
  ctx.arc(1268, 92, 43, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 29px Arial, sans-serif";
  ctx.fillText("400g", 1268, 102);

  return colorTexture(canvas);
}

type Occluder = { radius: number; bottom: number; top: number };

/**
 * Lighting bake: ambient occlusion plus a soft key-light shadow, ray traced once
 * against the product's cylinders and stored in a texture.
 */
export function bakeLighting(extent: number, planeY: number, occluders: Occluder[], size = 192) {
  const { canvas, ctx } = canvas2d(size, size);
  const image = ctx.createImageData(size, size);
  const rays: number[][] = [];
  for (let i = 0; i < 32; i++) {
    const r = Math.sqrt((i + 0.5) / 32), a = i * 2.39996;
    rays.push([r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a)]);
  }
  for (let i = 0; i < 12; i++) {
    const r = Math.sqrt((i + 0.5) / 12) * 0.22, a = i * 2.39996;
    const d = [-0.45 + r * Math.cos(a), 0.85, 0.3 + r * Math.sin(a)];
    const l = Math.hypot(d[0], d[1], d[2]);
    rays.push([d[0] / l, d[1] / l, d[2] / l]);
  }
  const blocked = (x: number, z: number, d: number[]) => {
    for (const c of occluders) {
      // sample the ray where it crosses a few heights of the cylinder
      for (let k = 0; k <= 4; k++) {
        const y = c.bottom + ((c.top - c.bottom) * k) / 4;
        const t = (y - planeY) / d[1];
        if (t < 0) continue;
        if (Math.hypot(x + d[0] * t, z + d[2] * t) < c.radius) return true;
      }
    }
    return false;
  };
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = ((px + 0.5) / size - 0.5) * extent;
      const z = ((py + 0.5) / size - 0.5) * extent;
      let ao = 0, key = 0;
      for (let i = 0; i < 32; i++) if (!blocked(x, z, rays[i])) ao++;
      for (let i = 32; i < 44; i++) if (!blocked(x, z, rays[i])) key++;
      const light = 0.12 + 0.48 * (ao / 32) + 0.4 * (key / 12);
      const i = (py * size + px) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = light * 255;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

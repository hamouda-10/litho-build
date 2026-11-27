export type ShapeType = 'pavilion' | 'dome' | 'column';

function loadImage(url: string, timeoutMs = 12000): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Image load timed out: ${url}`));
      }
    }, timeoutMs);

    img.onload = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(img);
      }
    };

    img.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        reject(new Error(`Image failed to load: ${url}`));
      }
    };

    img.src = url;
  });
}

function separableBoxBlur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const span = radius * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const cx = Math.min(w - 1, Math.max(0, k));
      sum += src[row + cx];
    }
    tmp[row] = sum / span;
    for (let x = 1; x < w; x++) {
      const addX = Math.min(w - 1, x + radius);
      const subX = Math.max(0, x - radius - 1);
      sum += src[row + addX] - src[row + subX];
      tmp[row + x] = sum / span;
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const cy = Math.min(h - 1, Math.max(0, k));
      sum += tmp[cy * w + x];
    }
    dst[x] = sum / span;
    for (let y = 1; y < h; y++) {
      const addY = Math.min(h - 1, y + radius);
      const subY = Math.max(0, y - radius - 1);
      sum += tmp[addY * w + x] - tmp[subY * w + x];
      dst[y * w + x] = sum / span;
    }
  }

  return dst;
}

/**
 * Exact Section 6a image-to-particle position sampler.
 * Falls back to a mathematically sculpted architectural point cloud if CORS/network fails.
 */
export async function imagePositions(
  shape: ShapeType,
  url: string,
  count: number,
): Promise<Float32Array> {
  try {
    const img = await loadImage(url);
    const W = img.naturalWidth || img.width;
    const H = img.naturalHeight || img.height;
    if (W < 16 || H < 16) {
      return proceduralFallback(shape, count);
    }

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return proceduralFallback(shape, count);
    }

    ctx.drawImage(img, 0, 0, W, H);
    const data = ctx.getImageData(0, 0, W, H).data;

    const totalPixels = W * H;
    const lum = new Float32Array(totalPixels);
    const isObj = new Uint8Array(totalPixels);

    let minX = W;
    let maxX = 0;
    let minY = H;
    let maxY = 0;
    let objCount = 0;

    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        const idx = row + x;
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        lum[idx] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        if (r - b > 20 && r > 80) {
          isObj[idx] = 1;
          objCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (objCount < 200 || maxX <= minX || maxY <= minY) {
      return proceduralFallback(shape, count);
    }

    const R = Math.max(2, Math.round(W / 400));
    const bl = separableBoxBlur(lum, W, H, R);

    const validIndices = new Int32Array(objCount);
    const cdf = new Float64Array(objCount);
    let validCount = 0;
    let accum = 0;

    for (let y = R; y < H - R; y++) {
      const row = y * W;
      for (let x = R; x < W - R; x++) {
        const idx = row + x;
        if (!isObj[idx]) continue;

        const edge =
          Math.abs(bl[idx - R] - bl[idx + R]) +
          Math.abs(bl[idx - R * W] - bl[idx + R * W]);
        const rim =
          !isObj[idx - 1] ||
          !isObj[idx + 1] ||
          !isObj[idx - W] ||
          !isObj[idx + W]
            ? 1
            : 0;
        const l = lum[idx];
        const w = 0.06 + l * l * l * 0.5 + Math.min(edge * 30, 4) + rim * 3.5;

        accum += w;
        validIndices[validCount] = idx;
        cdf[validCount] = accum;
        validCount++;
      }
    }

    if (validCount < 50 || accum <= 0) {
      return proceduralFallback(shape, count);
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const boxW = Math.max(1, maxX - minX);
    const boxH = Math.max(1, maxY - minY);

    let scale = 13 / boxW;
    if (shape === 'dome') scale = 12 / boxW;
    else if (shape === 'column') scale = 10.5 / boxH;

    const out = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const target = Math.random() * accum;
      let lo = 0;
      let hi = validCount - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (cdf[mid] < target) lo = mid + 1;
        else hi = mid;
      }

      const pixIdx = validIndices[lo];
      const py = Math.floor(pixIdx / W) + Math.random();
      const px = (pixIdx % W) + Math.random();

      const i3 = i * 3;
      out[i3] = (px - cx) * scale;
      out[i3 + 1] = -(py - cy) * scale;
      out[i3 + 2] = (lum[pixIdx] - 0.55) * 0.5 + (Math.random() - 0.5) * 0.18;
    }

    return out;
  } catch {
    return proceduralFallback(shape, count);
  }
}

/**
 * Shuffles only the first shape's position array so points pair organically across morphs.
 */
export function shufflePositions(positions: Float32Array, count: number): void {
  for (let n = count - 1; n >= 1; n--) {
    const i = Math.floor(Math.random() * n);
    const n3 = n * 3;
    const i3 = i * 3;
    const tx = positions[n3];
    const ty = positions[n3 + 1];
    const tz = positions[n3 + 2];
    positions[n3] = positions[i3];
    positions[n3 + 1] = positions[i3 + 1];
    positions[n3 + 2] = positions[i3 + 2];
    positions[i3] = tx;
    positions[i3 + 1] = ty;
    positions[i3 + 2] = tz;
  }
}

/**
 * High-precision procedural architectural fallbacks (only invoked if external image fails).
 */
function proceduralFallback(shape: ShapeType, count: number): Float32Array {
  const out = new Float32Array(count * 3);

  if (shape === 'pavilion') {
    // 3/4 view modernist pavilion: overhanging roof slab, 2x4 slender columns, two-step plinth
    const cosY = Math.cos(0.48);
    const sinY = Math.sin(0.48);
    const cosX = Math.cos(0.24);
    const sinX = Math.sin(0.24);

    const project = (x: number, y: number, z: number, outIdx: number) => {
      const rx = x * cosY + z * sinY;
      const rz = -x * sinY + z * cosY;
      const ry = y * cosX - rz * sinX;
      const fz = y * sinX + rz * cosX;
      out[outIdx] = rx;
      out[outIdx + 1] = ry;
      out[outIdx + 2] = fz * 0.25;
    };

    for (let i = 0; i < count; i++) {
      const r = Math.random();
      let x = 0;
      let y = 0;
      let z = 0;

      if (r < 0.36) {
        // Thin overhanging roof slab (11 x 0.34 x 5.2)
        const edgeBias = Math.random() < 0.55;
        if (edgeBias) {
          const side = Math.floor(Math.random() * 4);
          if (side === 0) {
            x = (Math.random() - 0.5) * 11;
            z = 2.6;
          } else if (side === 1) {
            x = (Math.random() - 0.5) * 11;
            z = -2.6;
          } else if (side === 2) {
            x = -5.5;
            z = (Math.random() - 0.5) * 5.2;
          } else {
            x = 5.5;
            z = (Math.random() - 0.5) * 5.2;
          }
          y = 1.85 + (Math.random() - 0.5) * 0.34;
        } else {
          x = (Math.random() - 0.5) * 11;
          z = (Math.random() - 0.5) * 5.2;
          y = 1.85 + (Math.random() < 0.5 ? 0.17 : -0.17);
        }
      } else if (r < 0.66) {
        // 2x4 slim square columns
        const colX = [-4.1, -1.36, 1.36, 4.1][Math.floor(Math.random() * 4)];
        const colZ = Math.random() < 0.5 ? -1.6 : 1.6;
        const face = Math.floor(Math.random() * 4);
        const s = 0.22;
        if (face < 2) {
          x = colX + (Math.random() - 0.5) * s;
          z = colZ + (face === 0 ? s * 0.5 : -s * 0.5);
        } else {
          x = colX + (face === 2 ? s * 0.5 : -s * 0.5);
          z = colZ + (Math.random() - 0.5) * s;
        }
        y = -1.2 + Math.random() * 2.95;
      } else {
        // Two-step plinth
        const step = Math.random() < 0.5 ? 0 : 1;
        const pw = step === 0 ? 10.6 : 11.6;
        const pd = step === 0 ? 5.0 : 5.8;
        const py = step === 0 ? -1.35 : -1.75;
        if (Math.random() < 0.6) {
          const side = Math.floor(Math.random() * 4);
          if (side === 0) {
            x = (Math.random() - 0.5) * pw;
            z = pd * 0.5;
          } else if (side === 1) {
            x = (Math.random() - 0.5) * pw;
            z = -pd * 0.5;
          } else if (side === 2) {
            x = -pw * 0.5;
            z = (Math.random() - 0.5) * pd;
          } else {
            x = pw * 0.5;
            z = (Math.random() - 0.5) * pd;
          }
          y = py + (Math.random() - 0.5) * 0.34;
        } else {
          x = (Math.random() - 0.5) * pw;
          z = (Math.random() - 0.5) * pd;
          y = py + 0.17;
        }
      }

      project(x, y, z, i * 3);
    }
    return out;
  }

  if (shape === 'dome') {
    // 20 curved ribs between oculus ring and base ring
    const ribs = 20;
    const R = 5.6;
    for (let i = 0; i < count; i++) {
      const pick = Math.random();
      let x = 0;
      let y = 0;
      let z = 0;

      if (pick < 0.72) {
        const rib = Math.floor(Math.random() * ribs);
        const angle = (rib / ribs) * Math.PI * 2 + (Math.random() - 0.5) * 0.035;
        const phi = 0.24 + Math.random() * (Math.PI * 0.5 - 0.24);
        const rad = R + (Math.random() - 0.5) * 0.22;
        x = Math.sin(phi) * Math.cos(angle) * rad;
        y = Math.cos(phi) * R * 0.9 - 1.6;
        z = Math.sin(phi) * Math.sin(angle) * rad * 0.35;
      } else if (pick < 0.84) {
        // Oculus ring
        const angle = Math.random() * Math.PI * 2;
        const rad = R * Math.sin(0.24) + (Math.random() - 0.5) * 0.22;
        x = Math.cos(angle) * rad;
        y = Math.cos(0.24) * R * 0.9 - 1.6 + (Math.random() - 0.5) * 0.18;
        z = Math.sin(angle) * rad * 0.35;
      } else {
        // Base ring
        const angle = Math.random() * Math.PI * 2;
        const rad = R + (Math.random() - 0.5) * 0.3;
        x = Math.cos(angle) * rad;
        y = -1.6 + (Math.random() - 0.5) * 0.36;
        z = Math.sin(angle) * rad * 0.35;
      }

      const i3 = i * 3;
      out[i3] = x;
      out[i3 + 1] = y;
      out[i3 + 2] = z;
    }
    return out;
  }

  // Upright Ionic column (volutes, capital, fluted shaft, two-torus base, square plinth)
  for (let i = 0; i < count; i++) {
    const pick = Math.random();
    let x = 0;
    let y = 0;
    let z = 0;

    if (pick < 0.62) {
      // Fluted shaft
      const yNorm = Math.random();
      y = -3.7 + yNorm * 7.2;
      const taper = 1.0 - yNorm * 0.12;
      const angle = Math.random() * Math.PI * 2;
      const flute = 1.0 - 0.08 * Math.pow(Math.sin(angle * 12), 2);
      const r = 1.05 * taper * flute;
      x = Math.cos(angle) * r;
      z = Math.sin(angle) * r * 0.35;
    } else if (pick < 0.84) {
      // Ionic volutes & capital
      if (Math.random() < 0.65) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const t = Math.random() * Math.PI * 4.5;
        const sr = 0.08 + (t / (Math.PI * 4.5)) * 0.62;
        x = side * (1.28 + Math.cos(t) * sr);
        y = 3.85 + Math.sin(t) * sr;
        z = (Math.random() - 0.5) * 0.35;
      } else {
        x = (Math.random() - 0.5) * 3.4;
        y = 4.45 + (Math.random() - 0.5) * 0.45;
        z = (Math.random() - 0.5) * 0.4;
      }
    } else {
      // Two-torus base & square plinth
      if (Math.random() < 0.55) {
        const torus = Math.random() < 0.5 ? -3.95 : -4.45;
        const angle = Math.random() * Math.PI * 2;
        const r = (torus > -4.2 ? 1.35 : 1.55) + (Math.random() - 0.5) * 0.14;
        x = Math.cos(angle) * r;
        y = torus + (Math.random() - 0.5) * 0.24;
        z = Math.sin(angle) * r * 0.35;
      } else {
        x = (Math.random() - 0.5) * 3.6;
        y = -4.95 + (Math.random() - 0.5) * 0.5;
        z = (Math.random() - 0.5) * 0.45;
      }
    }

    const i3 = i * 3;
    out[i3] = x;
    out[i3 + 1] = y;
    out[i3 + 2] = z;
  }

  return out;
}

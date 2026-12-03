import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const RAW_DIR = path.resolve('public/assets/raw');
const OUT_BASE = path.resolve('public/assets');

/**
 * High-precision studio white + gray-shadow remover with:
 * 1. Border flood-fill that removes both pure white and neutral light-gray studio shadows
 * 2. Interior hole removal (for bright white gaps between stems/leaves)
 * 3. Morphological alpha erosion + smooth feathering + RGB color decontamination (zero white/gray halos)
 */
async function removeStudioBackground(inputPath, outputPath, options = {}) {
  const {
    maxSize = 1400,
    minLum = 185,       // lower catches gray studio shadows
    maxSat = 26,        // neutral white/gray has very low saturation
    holeMinLum = 228,   // enclosed white gaps between stems
    erodePasses = 1,    // shave off 1px fringe
    bottomShadowSweep = false,
    cropTopFraction = 0,
    trim = true,
  } = options;

  let basePipeline = sharp(inputPath);
  if (cropTopFraction > 0) {
    const meta = await basePipeline.metadata();
    const topPx = Math.round((meta.height || 0) * cropTopFraction);
    basePipeline = sharp(inputPath).extract({
      left: 0,
      top: topPx,
      width: meta.width || 1000,
      height: (meta.height || 1000) - topPx,
    });
  }

  const { data, info } = await basePipeline
    .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const bg = new Uint8Array(total); // 1 = background

  const isBgCandidate = (idx, lumThresh, satThresh) => {
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const lum = (r + g + b) / 3;
    return lum >= lumThresh && sat <= satThresh;
  };

  // 1. BFS Flood fill from all 4 image borders
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    const idx = y * width + x;
    if (bg[idx]) return;
    const inBottomZone = bottomShadowSweep && y >= Math.floor(height * 0.78);
    const lT = inBottomZone ? Math.min(minLum, 185) : minLum;
    const sT = inBottomZone ? 9 : maxSat;
    if (isBgCandidate(idx, lT, sT)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryPush(x, 0);
    tryPush(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryPush(0, y);
    tryPush(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) tryPush(x - 1, y);
    if (x < width - 1) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y < height - 1) tryPush(x, y + 1);
  }

  // 2. Also remove bright neutral enclosed holes (gaps between stems & leaves)
  if (holeMinLum > 0) {
    for (let i = 0; i < total; i++) {
      if (!bg[i] && isBgCandidate(i, holeMinLum, 14)) {
        bg[i] = 1;
      }
    }
  }

  // 3. Erode fringe pixels that are light/low-sat and touch bg
  for (let pass = 0; pass < erodePasses; pass++) {
    const toErase = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        if (bg[idx]) continue;
        if (bg[idx - 1] || bg[idx + 1] || bg[idx - width] || bg[idx + width]) {
          const o = idx * channels;
          const r = data[o], g = data[o + 1], b = data[o + 2];
          const lum = (r + g + b) / 3;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > minLum - 35 || sat < 32) {
            toErase.push(idx);
          }
        }
      }
    }
    for (const idx of toErase) bg[idx] = 1;
  }

  // 4. Write alpha + 1px anti-aliased soft edge + color decontamination
  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * channels + 3] = 0;
  }

  // Soften 1px boundary & pull RGB from interior foreground neighbor to kill white halos
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bg[idx]) continue;
      const bgNeighbors =
        bg[idx - 1] + bg[idx + 1] + bg[idx - width] + bg[idx + width];
      if (bgNeighbors > 0) {
        const o = idx * channels;
        // Find an interior non-edge foreground neighbor to borrow clean color
        const dirs = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        for (const d of dirs) {
          const ni = idx + d;
          if (ni >= 0 && ni < total && !bg[ni]) {
            const no = ni * channels;
            const nlum = (data[no] + data[no + 1] + data[no + 2]) / 3;
            if (nlum < 210) {
              sr += data[no];
              sg += data[no + 1];
              sb += data[no + 2];
              cnt++;
            }
          }
        }
        if (cnt > 0) {
          data[o] = Math.round(sr / cnt);
          data[o + 1] = Math.round(sg / cnt);
          data[o + 2] = Math.round(sb / cnt);
        }
        data[o + 3] = bgNeighbors >= 3 ? 90 : bgNeighbors === 2 ? 165 : 225;
      }
    }
  }

  let pipeline = sharp(data, { raw: { width, height, channels } });
  if (trim) {
    pipeline = pipeline.trim({ threshold: 10 });
  }
  await pipeline.webp({ quality: 90, alphaQuality: 96 }).toFile(outputPath);
  console.log(`Clean transparent WebP: ${path.relative(process.cwd(), outputPath)}`);
}

/**
 * Split a flat-lay petal sheet into 8 individual isolated transparent WebPs
 * with aggressive gray-shadow removal + 2px halo erosion + color decontamination.
 */
async function extractPetalsFromSheet(inputPath, outFolder, prefix, isWhitePetal = false) {
  fs.mkdirSync(outFolder, { recursive: true });

  const { data, info } = await sharp(inputPath)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const bg = new Uint8Array(total);

  // Colored petals: remove all white & gray shadows aggressively!
  // White lily petals: tighter threshold so ivory petals stay intact while pure white bg goes away.
  const lumThresh = isWhitePetal ? 236 : 182;
  const satThresh = isWhitePetal ? 14 : 30;

  const isBg = (idx) => {
    const o = idx * channels;
    const r = data[o], g = data[o + 1], b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const lum = (r + g + b) / 3;
    return lum >= lumThresh && sat <= satThresh;
  };

  // Flood fill from all borders + every grid margin
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const pushIfBg = (idx) => {
    if (bg[idx]) return;
    if (isBg(idx)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x);
    pushIfBg((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(y * width);
    pushIfBg(y * width + (width - 1));
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) pushIfBg(idx - 1);
    if (x < width - 1) pushIfBg(idx + 1);
    if (y > 0) pushIfBg(idx - width);
    if (y < height - 1) pushIfBg(idx + width);
  }

  // Erode 2px around every petal to eliminate any pale shadow halo completely
  const erodeCount = isWhitePetal ? 1 : 2;
  for (let pass = 0; pass < erodeCount; pass++) {
    const erase = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        if (bg[idx]) continue;
        if (bg[idx - 1] || bg[idx + 1] || bg[idx - width] || bg[idx + width]) {
          erase.push(idx);
        }
      }
    }
    for (const idx of erase) bg[idx] = 1;
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * channels + 3] = 0;
  }

  // Soft 1px AA edge + color decontamination on petals
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bg[idx]) continue;
      const bgN = bg[idx - 1] + bg[idx + 1] + bg[idx - width] + bg[idx + width];
      if (bgN > 0) {
        const o = idx * channels;
        const dirs = [-1, 1, -width, width];
        for (const d of dirs) {
          const ni = idx + d;
          if (!bg[ni]) {
            const no = ni * channels;
            data[o] = data[no];
            data[o + 1] = data[no + 1];
            data[o + 2] = data[no + 2];
            break;
          }
        }
        data[o + 3] = bgN >= 3 ? 85 : bgN === 2 ? 160 : 220;
      }
    }
  }

  // Connected components on foreground (!bg)
  const visited = new Uint8Array(total);
  const components = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = y * width + x;
      if (bg[start] || visited[start]) continue;

      let qh = 0, qt = 0;
      queue[qt++] = start;
      visited[start] = 1;
      let minX = x, maxX = x, minY = y, maxY = y, area = 0;

      while (qh < qt) {
        const idx = queue[qh++];
        const cx = idx % width;
        const cy = (idx - cx) / width;
        area++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        const ns = [
          cx > 0 ? idx - 1 : -1,
          cx < width - 1 ? idx + 1 : -1,
          cy > 0 ? idx - width : -1,
          cy < height - 1 ? idx + width : -1,
        ];
        for (const n of ns) {
          if (n >= 0 && !bg[n] && !visited[n]) {
            visited[n] = 1;
            queue[qt++] = n;
          }
        }
      }

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      if (area >= 700 && bw >= 24 && bh >= 24) {
        components.push({ minX, minY, maxX, maxY, area });
      }
    }
  }

  components.sort((a, b) => b.area - a.area);
  const selected = components.slice(0, 8);
  const cleanBuffer = await sharp(data, { raw: { width, height, channels } }).png().toBuffer();

  for (let i = 0; i < selected.length; i++) {
    const c = selected[i];
    const pad = 4;
    const left = Math.max(0, c.minX - pad);
    const top = Math.max(0, c.minY - pad);
    const w = Math.min(width - left, c.maxX - c.minX + 1 + pad * 2);
    const h = Math.min(height - top, c.maxY - c.minY + 1 + pad * 2);

    const outPath = path.join(outFolder, `${prefix}-${i + 1}.webp`);
    await sharp(cleanBuffer)
      .extract({ left, top, width: w, height: h })
      .resize(260, 260, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 96 })
      .toFile(outPath);
  }
  console.log(`Clean isolated ${selected.length} petals for ${prefix}`);
}

async function optimizePhoto(inputPath, outputPath, maxWidth = 1920) {
  await sharp(inputPath)
    .resize(maxWidth, maxWidth, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(outputPath);
  console.log(`Optimized photo WebP: ${path.relative(process.cwd(), outputPath)}`);
}

async function run() {
  const files = fs.readdirSync(RAW_DIR);
  const findRaw = (stem) => files.find((f) => f.toLowerCase().startsWith(stem.toLowerCase()) && /\.(png|jpe?g|webp)$/i.test(f));

  const worlds = ['roses', 'peonies', 'sunflowers', 'lavender', 'lilies', 'tulips'];
  const flowerNames = ['rose', 'peony', 'sunflower', 'lavender', 'lily', 'tulip'];

  // 1. Bouquets
  for (const w of worlds) {
    const raw = findRaw(`bouquet-${w}`);
    if (raw) {
      const isWhite = w === 'lilies';
      const isPale = w === 'peonies' || w === 'lavender';
      await removeStudioBackground(
        path.join(RAW_DIR, raw),
        path.join(OUT_BASE, 'bouquets', `${w}.webp`),
        {
          maxSize: 1350,
          minLum: isWhite ? 236 : isPale ? 228 : 175,
          maxSat: isWhite ? 10 : isPale ? 10 : 28,
          holeMinLum: isWhite || isPale ? 0 : 226,
          erodePasses: isWhite || isPale ? 1 : 2,
          bottomShadowSweep: isWhite || isPale,
          cropTopFraction: w === 'roses' ? 0.272 : 0,
        }
      );
    }
  }

  // 2. Single flowers with stems
  for (let i = 0; i < worlds.length; i++) {
    const w = worlds[i];
    const fn = flowerNames[i];
    const raw = findRaw(`flower-${fn}`) || findRaw(`flower-${w}`);
    if (raw) {
      const isWhite = w === 'lilies';
      const isPale = w === 'peonies' || w === 'lavender';
      await removeStudioBackground(
        path.join(RAW_DIR, raw),
        path.join(OUT_BASE, 'flowers', `${w}.webp`),
        {
          maxSize: 1000,
          minLum: isWhite ? 236 : isPale ? 226 : 178,
          maxSat: isWhite ? 10 : isPale ? 10 : 28,
          holeMinLum: isWhite || isPale ? 0 : 226,
          erodePasses: isWhite || isPale ? 1 : 2,
          bottomShadowSweep: true,
        }
      );
    }
  }

  // 3. Petal sheets -> individual isolated petals
  for (const w of worlds) {
    const raw = findRaw(`petals-${w}`);
    if (raw) {
      await extractPetalsFromSheet(
        path.join(RAW_DIR, raw),
        path.join(OUT_BASE, 'petals', w),
        w,
        w === 'lilies'
      );
    }
  }

  // 4. Story photos
  for (const s of ['garden', 'dew', 'studio', 'wrapping']) {
    const raw = findRaw(`story-${s}`);
    if (raw) {
      await optimizePhoto(
        path.join(RAW_DIR, raw),
        path.join(OUT_BASE, 'story', `${s}.webp`),
        1920
      );
    }
  }

  // 5. Wrapped bouquets
  for (const wr of ['ivory-gold', 'blush-burgundy', 'green-cream']) {
    const raw = findRaw(`wrap-${wr}`);
    if (raw) {
      const isLightPaper = wr === 'ivory-gold';
      await removeStudioBackground(
        path.join(RAW_DIR, raw),
        path.join(OUT_BASE, 'wrapping', `${wr}.webp`),
        {
          maxSize: 1200,
          minLum: isLightPaper ? 236 : 205,
          maxSat: isLightPaper ? 10 : 18,
          holeMinLum: 0,
          erodePasses: 1,
        }
      );
    }
  }

  console.log('All studio backgrounds and shadow halos cleaned!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

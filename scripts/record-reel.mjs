import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH =
  'C:\\Users\\user\\AppData\\Local\\ms-playwright\\chromium-1246\\chrome-win64\\chrome.exe';
const OUT_DIR = path.resolve('reel-output');
const URL = 'http://localhost:3000';

fs.mkdirSync(OUT_DIR, { recursive: true });

async function smoothScrollTo(page, targetY, durationMs = 1800) {
  await page.evaluate(
    ({ targetY, durationMs }) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const delta = targetY - startY;
        const start = performance.now();
        const easeInOutCubic = (t) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        function step(now) {
          const p = Math.min(1, (now - start) / durationMs);
          window.scrollTo(0, startY + delta * easeInOutCubic(p));
          if (p < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      }),
    { targetY, durationMs }
  );
}

async function injectDirectorOverlay(page) {
  await page.evaluate(() => {
    if (document.getElementById('bloom-director-overlay')) return;

    const style = document.createElement('style');
    style.textContent = `
      nextjs-portal, #__next-build-indicator, [data-nextjs-toast], [data-nextjs-dialog-overlay] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
      #bloom-director-overlay {
        position: fixed; inset: 0; pointer-events: none; z-index: 9999;
      }
      #bloom-hook-card {
        position: absolute; top: 10%; left: 50%; transform: translateX(-50%) translateY(16px);
        width: 86%; max-width: 460px; text-align: center;
        padding: 16px 22px; border-radius: 22px;
        background: rgba(20, 7, 12, 0.58);
        backdrop-filter: blur(14px);
        border: 1px solid rgba(197, 164, 109, 0.35);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
        opacity: 0; transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22,1,0.36,1);
      }
      #bloom-hook-card.visible {
        opacity: 1; transform: translateX(-50%) translateY(0px);
      }
      #bloom-chapter-pill {
        position: absolute; top: 14px; left: 50%; transform: translateX(-50%) translateY(-10px);
        padding: 7px 16px; border-radius: 999px;
        background: rgba(15, 5, 9, 0.65);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(197, 164, 109, 0.42);
        color: #C5A46D; font-size: 10px; letter-spacing: 0.34em; text-transform: uppercase;
        font-family: var(--font-manrope), sans-serif;
        opacity: 0; transition: opacity 0.45s ease, transform 0.45s ease;
        white-space: nowrap;
      }
      #bloom-chapter-pill.visible {
        opacity: 1; transform: translateX(-50%) translateY(0);
      }
      #bloom-gold-cursor {
        position: fixed; left: -40px; top: -40px; width: 22px; height: 22px;
        margin-left: -11px; margin-top: -11px; border-radius: 999px;
        border: 2px solid #C5A46D;
        background: rgba(236, 168, 186, 0.25);
        box-shadow: 0 0 18px rgba(197, 164, 109, 0.75);
        opacity: 0; transition: left 0.42s cubic-bezier(0.22,1,0.36,1), top 0.42s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease, transform 0.16s ease;
        pointer-events: none; z-index: 10000;
      }
      #bloom-gold-cursor.tap {
        transform: scale(0.62);
        background: rgba(197, 164, 109, 0.65);
      }
      #bloom-gold-ripple {
        position: fixed; left: -40px; top: -40px; width: 22px; height: 22px;
        margin-left: -11px; margin-top: -11px; border-radius: 999px;
        border: 1.5px solid #ECA8BA;
        opacity: 0; pointer-events: none; z-index: 9999;
      }
      @keyframes bloomTapRipple {
        0% { transform: scale(0.8); opacity: 0.9; }
        100% { transform: scale(3.4); opacity: 0; }
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'bloom-director-overlay';
    wrap.innerHTML = `
      <div id="bloom-hook-card">
        <div style="font-size:10px;letter-spacing:0.36em;text-transform:uppercase;color:#C5A46D;margin-bottom:6px;">
          BLOOM · THE ART OF FLOWERS
        </div>
        <div style="font-family:var(--font-cormorant),Georgia,serif;font-size:28px;line-height:1.12;color:#FFF8F1;font-weight:400;">
          POV: You built a website<br/>
          <span style="font-style:italic;color:#ECA8BA;">that literally blooms.</span>
        </div>
      </div>
      <div id="bloom-chapter-pill">01 · SIX FLORAL UNIVERSES</div>
      <div id="bloom-gold-cursor"></div>
      <div id="bloom-gold-ripple"></div>
    `;
    document.body.appendChild(wrap);
  });
}

async function setHookVisible(page, visible) {
  await page.evaluate((v) => {
    const el = document.getElementById('bloom-hook-card');
    if (el) el.classList.toggle('visible', v);
  }, visible);
}

async function setChapter(page, label) {
  await page.evaluate((text) => {
    const el = document.getElementById('bloom-chapter-pill');
    if (!el) return;
    if (!text) {
      el.classList.remove('visible');
    } else {
      el.textContent = text;
      el.classList.add('visible');
    }
  }, label);
}

async function cinematicTap(page, locator, cues, cueName, startTs) {
  const box = await locator.boundingBox();
  if (!box) return false;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  await page.evaluate(({ cx, cy }) => {
    const cur = document.getElementById('bloom-gold-cursor');
    if (cur) {
      cur.style.opacity = '1';
      cur.style.left = `${cx}px`;
      cur.style.top = `${cy}px`;
    }
  }, { cx, cy });

  await page.waitForTimeout(430);

  await page.evaluate(({ cx, cy }) => {
    const cur = document.getElementById('bloom-gold-cursor');
    const rip = document.getElementById('bloom-gold-ripple');
    if (cur) cur.classList.add('tap');
    if (rip) {
      rip.style.left = `${cx}px`;
      rip.style.top = `${cy}px`;
      rip.style.animation = 'none';
      void rip.offsetWidth;
      rip.style.animation = 'bloomTapRipple 0.65s ease-out forwards';
    }
  }, { cx, cy });

  cues.push({ type: cueName, time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await locator.click({ force: true });
  await page.waitForTimeout(160);

  await page.evaluate(() => {
    const cur = document.getElementById('bloom-gold-cursor');
    if (cur) cur.classList.remove('tap');
  });
  return true;
}

async function hideCursor(page) {
  await page.evaluate(() => {
    const cur = document.getElementById('bloom-gold-cursor');
    if (cur) cur.style.opacity = '0';
  });
}

async function main() {
  console.log('Launching Chromium for 9:16 (1080x1920) BLOOM Director Cut...');
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      '--disable-gpu-vsync',
      '--autoplay-policy=no-user-gesture-required',
      '--font-render-hinting=none',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 720, height: 1280 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 720, height: 1280 },
    },
  });

  const page = await context.newPage();
  const cues = [];
  const startTs = Date.now();

  await page.goto(URL, { waitUntil: 'networkidle' });
  await injectDirectorOverlay(page);

  // ACT I — Hook + Blooming Rosebud Preloader
  await page.waitForTimeout(350);
  await setHookVisible(page, true);
  cues.push({ type: 'intro_bloom', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });

  // Wait for preloader curtain lift + savor Eternal Roses hero
  await page.waitForTimeout(3300);
  await setHookVisible(page, false);
  await page.waitForTimeout(350);

  // ACT II — Petal Storm Montage across all 6 Floral Universes
  await setChapter(page, '01 · SIX FLORAL UNIVERSES');
  const nextBtn = page.locator('button[aria-label="Next floral universe"]');

  for (let i = 0; i < 5; i++) {
    await cinematicTap(page, nextBtn, cues, 'petal_storm', startTs);
    // Wait for the 1.45s petal storm transition + brief beat to admire each world
    await page.waitForTimeout(1650);
  }
  await hideCursor(page);

  // ACT III — Scroll-Controlled Macro Rosebud Blooming Video
  await setChapter(page, '02 · SCROLL TO BLOOM');
  const storyTop = await page.evaluate(() => {
    const el = document.getElementById('story');
    return el ? el.getBoundingClientRect().top + window.scrollY : 960;
  });

  cues.push({ type: 'act_whoosh', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await smoothScrollTo(page, storyTop, 1100);
  await page.waitForTimeout(250);

  // Scrub the pinned rosebud bloom smoothly from 0% -> 100%
  cues.push({ type: 'rose_unfold', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  const bloomScrollDistance = Math.round(960 * 2.25);
  await smoothScrollTo(page, storyTop + bloomScrollDistance, 3800);
  await page.waitForTimeout(450);

  // ACT IV — Horizontal Collection ("Six flowers. Infinite feelings.")
  await setChapter(page, '03 · EDITORIAL GALLERY');
  const collectionTop = await page.evaluate(() => {
    const el = document.getElementById('collection');
    return el ? el.getBoundingClientRect().top + window.scrollY + 260 : 5000;
  });
  cues.push({ type: 'act_whoosh', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await smoothScrollTo(page, collectionTop, 1200);
  await page.waitForTimeout(200);
  // Glide through horizontal editorial panels
  await smoothScrollTo(page, collectionTop + 2100, 3200);
  await page.waitForTimeout(250);

  // ACT V — Interactive Bouquet Builder & Cinematic Gift Wrapping
  await setChapter(page, '04 · BESPOKE ATELIER');
  const atelierY = await page.evaluate(() => {
    const el = document.getElementById('atelier');
    return el ? el.getBoundingClientRect().top + window.scrollY + 130 : 9000;
  });
  cues.push({ type: 'act_whoosh', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await smoothScrollTo(page, atelierY, 1200);
  await page.waitForTimeout(300);

  // Click 3 distinct flowers on the left/top tray to assemble a lush bouquet
  const roseBtn = page.locator('#atelier button', { hasText: 'Eternal Roses' }).first();
  const peonyBtn = page.locator('#atelier button', { hasText: 'Peony Dreams' }).first();
  const sunBtn = page.locator('#atelier button', { hasText: 'Golden Sunshine' }).first();

  await cinematicTap(page, roseBtn, cues, 'stem_add', startTs);
  await page.waitForTimeout(380);
  await cinematicTap(page, peonyBtn, cues, 'stem_add', startTs);
  await page.waitForTimeout(380);
  await cinematicTap(page, sunBtn, cues, 'stem_add', startTs);
  await page.waitForTimeout(550);

  // Scroll down slightly to frame center vessel + wrap styles + Wrap My Bouquet button
  await smoothScrollTo(page, atelierY + 280, 700);
  await page.waitForTimeout(250);

  // Select Blush & Burgundy wrap style, then click Wrap My Bouquet
  const blushWrapBtn = page.locator('#atelier button', { hasText: 'Blush & Burgundy' }).first();
  await cinematicTap(page, blushWrapBtn, cues, 'stem_add', startTs);
  await page.waitForTimeout(250);

  const wrapBtn = page.locator('#atelier button', { hasText: 'Wrap My Bouquet' }).first();
  await cinematicTap(page, wrapBtn, cues, 'wrap_reveal', startTs);
  await hideCursor(page);
  // Wait for full wrap animation + "Wrapped with love." gift tag reveal
  await page.waitForTimeout(2400);

  // ACT VI — Petal Waterfall, Grand Finale & Giant bloom. Footer
  await setChapter(page, '05 · LET LIFE BLOOM');
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

  // Stop briefly on Petal Waterfall ("Let life bloom.")
  const waterfallY = await page.evaluate(() => {
    const h2s = Array.from(document.querySelectorAll('h2'));
    const target = h2s.find((h) => h.textContent?.toLowerCase().includes('let life'));
    return target ? target.getBoundingClientRect().top + window.scrollY - 360 : document.documentElement.scrollHeight - 2200;
  });
  cues.push({ type: 'act_whoosh', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await smoothScrollTo(page, waterfallY, 1500);
  await page.waitForTimeout(700);

  // Sweep down through Grand Finale to the giant bloom. footer
  await setChapter(page, '');
  cues.push({ type: 'finale_swell', time: Number(((Date.now() - startTs) / 1000).toFixed(3)) });
  await smoothScrollTo(page, maxScroll, 2800);
  await page.waitForTimeout(1800);

  const totalSec = Number(((Date.now() - startTs) / 1000).toFixed(3));
  cues.push({ type: 'end', time: totalSec });

  const videoPath = await page.video().path();
  await context.close();
  await browser.close();

  const meta = { rawVideoPath: videoPath, durationSec: totalSec, cues };
  fs.writeFileSync(path.join(OUT_DIR, 'reel-cues.json'), JSON.stringify(meta, null, 2));
  console.log('RECORD_COMPLETE:', JSON.stringify(meta));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4321;
const DIST_DIR = path.resolve(__dirname, '..', 'out');
const BASE_URL = `http://localhost:${PORT}/Portfolio_Website`;
const OUT_DIR = path.resolve(__dirname, '..', 'docs', 'screenshots', 'sections');
const ARTIFACT_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\7a44de69-8ee1-4b57-bfb5-477dca41310f';

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
  '.pdf': 'application/pdf',
};

function createStaticServer() {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURIComponent(req.url.split('?')[0]);
    if (reqPath.startsWith('/Portfolio_Website')) {
      reqPath = reqPath.slice('/Portfolio_Website'.length);
    }
    if (reqPath === '' || reqPath === '/') {
      reqPath = '/index.html';
    }
    let filePath = path.join(DIST_DIR, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
      filePath = `${filePath}.html`;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    }
  });

  return new Promise((resolve) => {
    server.listen(PORT, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

async function run() {
  console.log('🚀 Starting built-in static server & layout verification...');
  const server = await createStaticServer();

  try {
    const browser = await chromium.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const viewports = [
      { name: 'desktop', width: 1440, height: 900, suffix: '1440x900' },
      { name: 'tablet', width: 768, height: 1024, suffix: '768px' },
      { name: 'mobile', width: 360, height: 800, suffix: '360px' }
    ];

    // Check each viewport
    for (const vp of viewports) {
      const page = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 2
      });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);

      const metrics = await page.evaluate((vpWidth) => {
        const headline = document.querySelector('h1[aria-label]');
        const sub = document.querySelector('section:has(h1) p');
        const buttonsContainer = document.querySelector('section:has(h1) div:has(> a[href="#work"])');
        const seeWorkBtn = document.querySelector('section:has(h1) a[href="#work"]');
        const emailBtn = document.querySelector('section:has(h1) a[href^="mailto:"]');

        const headlineRect = headline ? headline.getBoundingClientRect() : null;
        const subRect = sub ? sub.getBoundingClientRect() : null;
        const btnRect = buttonsContainer ? buttonsContainer.getBoundingClientRect() : null;
        const seeWorkRect = seeWorkBtn ? seeWorkBtn.getBoundingClientRect() : null;
        const emailRect = emailBtn ? emailBtn.getBoundingClientRect() : null;

        // Estimate headline lines from height and line-height
        const computedStyle = headline ? window.getComputedStyle(headline) : null;
        const fontSize = parseFloat(computedStyle?.fontSize || '16');
        const lineHeight = parseFloat(computedStyle?.lineHeight || `${fontSize * 1.04}`);
        const lines = headlineRect ? Math.round(headlineRect.height / lineHeight) : 0;

        return {
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          headlineLines: lines,
          headlineHeight: headlineRect?.height,
          headlineBottom: headlineRect?.bottom,
          subBottom: subRect?.bottom,
          buttonsBottom: Math.max(seeWorkRect?.bottom || 0, emailRect?.bottom || 0),
          allVisibleUnder900: Math.max(seeWorkRect?.bottom || 0, emailRect?.bottom || 0) <= 900
        };
      }, vp.width);

      console.log(`\n--- Viewport ${vp.suffix} (${vp.width}x${vp.height}) ---`);
      console.log(`  Overflow: ${metrics.hasOverflow ? 'FAIL' : 'PASS'} (clientWidth=${metrics.clientWidth}, scrollWidth=${metrics.scrollWidth})`);
      console.log(`  Headline Lines: ${metrics.headlineLines} (height=${metrics.headlineHeight}px)`);
      if (vp.name === 'desktop') {
        console.log(`  Buttons bottom Y: ${metrics.buttonsBottom}px (Visible in 900px viewport: ${metrics.allVisibleUnder900})`);
      }

      // First viewport screenshot
      const firstViewportPath = path.join(OUT_DIR, `first-viewport-${vp.suffix}.png`);
      await page.screenshot({ path: firstViewportPath, fullPage: false });
      fs.copyFileSync(firstViewportPath, path.join(ARTIFACT_DIR, `first-viewport-${vp.suffix}.png`));

      // Hero section screenshot
      const heroEl = await page.$('section:has(h1)');
      if (heroEl) {
        const heroPath = path.join(OUT_DIR, `hero-after-${vp.suffix}.png`);
        await heroEl.screenshot({ path: heroPath });
        fs.copyFileSync(heroPath, path.join(ARTIFACT_DIR, `hero-after-${vp.suffix}.png`));
      }

      // Demo section screenshot
      const demoEl = await page.$('section[aria-label="Break a Tier Simulation"]');
      if (demoEl) {
        const demoPath = path.join(OUT_DIR, `demo-after-${vp.suffix}.png`);
        await demoEl.screenshot({ path: demoPath });
        fs.copyFileSync(demoPath, path.join(ARTIFACT_DIR, `demo-after-${vp.suffix}.png`));
      }

      // Timeline section screenshot
      const timelineEl = await page.$('section#about');
      if (timelineEl) {
        const timelinePath = path.join(OUT_DIR, `timeline-after-${vp.suffix}.png`);
        await timelineEl.screenshot({ path: timelinePath });
        fs.copyFileSync(timelinePath, path.join(ARTIFACT_DIR, `timeline-after-${vp.suffix}.png`));
      }

      await page.close();
    }

    await browser.close();
    console.log('\n🎉 Verification and screenshots completed successfully!');
  } finally {
    server.close();
  }
}

run().catch(err => {
  console.error('❌ Error during verification:', err);
  process.exit(1);
});

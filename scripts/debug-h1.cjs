const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:4321/Portfolio_Website/');
  await page.waitForFunction(() => document.querySelector('h1').innerText.includes('businesses.'));
  const data = await page.evaluate(() => {
    const h1 = document.querySelector('h1[aria-label]');
    const r = h1.getBoundingClientRect();
    const s = window.getComputedStyle(h1);
    return {
      h1Width: r.width,
      h1Height: r.height,
      computedMaxWidth: s.maxWidth,
      computedWidth: s.width,
      fontSize: s.fontSize,
      text: h1.innerText,
      innerHTML: h1.innerHTML
    };
  });
  console.log(JSON.stringify(data, null, 2));
  await browser.close();
})();

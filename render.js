const { chromium } = require('playwright');
const fs = require('fs');

const W = 1080, H = 1920;   // landscape: 1920 x 1080
const DURASI = 10000;       // 10 detik per file

(async () => {
  const files = fs.readdirSync('.')
    .filter(f => f.toLowerCase().endsWith('.svg'))
    .sort();
  console.log('File ditemukan:', files);

  const browser = await chromium.launch();
  for (const f of files) {
    const nama = f.replace(/\.svg$/i, '');
    const svg = fs.readFileSync(f, 'utf8');
    const ctx = await browser.newContext({
      viewport: { width: W, height: H },
      recordVideo: { dir: 'out/' + nama, size: { width: W, height: H } }
    });
    const page = await ctx.newPage();
    await page.setContent(
      `<body style="margin:0;background:#000">
       <style>svg{width:100vw;height:100vh}</style>${svg}</body>`
    );
    await page.waitForTimeout(DURASI);
    await ctx.close();
  }
  await browser.close();
})();

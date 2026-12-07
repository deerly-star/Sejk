const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const W = 1080, H = 1920;   // landscape: 1920 x 1080
const DURASI = 10000;       // 10 detik per file

function cariSvg(dir) {
  let hasil = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'out' || e.name === 'hasil') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) hasil = hasil.concat(cariSvg(p));
    else if (e.name.toLowerCase().endsWith('.svg')) hasil.push(p);
  }
  return hasil.sort();
}

(async () => {
  const files = cariSvg('.');
  console.log('File ditemukan:', files);
  if (files.length === 0) {
    console.error('Tidak ada file SVG ditemukan!');
    process.exit(1);
  }

  const browser = await chromium.launch();
  for (const f of files) {
    const nama = path.basename(f).replace(/\.svg$/i, '').replace(/[^a-zA-Z0-9]+/g, '-');
    const svg = fs.readFileSync(f, 'utf8').replace(/<\?xml[^>]*\?>/, '');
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

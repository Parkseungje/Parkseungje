// 소개 화면의 첫 그림을 다시 만든다. 지금까지 한 일을 항로로 그린다.
// 실행: puppeteer-core 를 설치한 폴더에서 node render.mjs <저장할 폴더>
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const out = path.resolve(process.argv[2]);
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = `'Segoe UI Variable Display', 'Segoe UI', sans-serif`;
const THEMES = {
  light: { sea: '#dcebef', ink: '#12303f', muted: '#436272', route: '#1f6f8b', now: '#d6492a' },
  dark: { sea: '#12303f', ink: '#eef7f9', muted: '#a9c5cf', route: '#6cb6cc', now: '#ff7d5c' },
};
const STOPS = [
  ['2021', 'P2P lending'],
  ['2023', 'Online community'],
  ['Now', 'Freight forwarding'],
];
const SIZES = {
  wide: {
    w: 1000, h: 400, name: [56, 112, 84], role: [60, 160, 27], year: 25, label: 21,
    route: 'M 0 288 C 40 288 50 260 84 260 C 230 260 260 318 430 288 C 570 264 600 200 740 200 C 850 200 900 164 1000 124',
    stops: [[84, 260], [430, 288], [740, 200]], text: (x, y) => [x - 8, y + 42, x - 8, y + 70],
  },
  narrow: {
    w: 480, h: 540, name: [32, 84, 68], role: [34, 128, 25], year: 25, label: 23,
    route: 'M 0 196 C 40 196 60 206 60 240 C 60 290 120 300 120 346 C 120 396 72 410 72 452 C 72 500 110 520 150 540',
    stops: [[60, 240], [120, 346], [72, 452]], text: (x, y) => [x + 32, y - 4, x + 32, y + 25],
  },
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const [theme, c] of Object.entries(THEMES)) {
  for (const [size, s] of Object.entries(SIZES)) {
    const stops = STOPS.map(([year, label], i) => {
      const [x, y] = s.stops[i];
      const [yx, yy, lx, ly] = s.text(x, y);
      const last = i === STOPS.length - 1;
      return `<circle cx="${x}" cy="${y}" r="${last ? 13 : 9}" fill="${last ? c.now : c.sea}" stroke="${last ? c.now : c.route}" stroke-width="5"/>
        <text x="${yx}" y="${yy}" font-size="${s.year}" font-weight="700" fill="${last ? c.now : c.ink}">${year}</text>
        <text x="${lx}" y="${ly}" font-size="${s.label}" fill="${c.muted}">${label}</text>`;
    }).join('');
    const page = await browser.newPage();
    await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 2 });
    await page.setContent(`<style>body { margin: 0; } svg { display: block; border-radius: 20px; font-family: ${FONT}; }</style>
      <svg width="${s.w}" height="${s.h}"><rect width="100%" height="100%" fill="${c.sea}"/>
        <text x="${s.name[0]}" y="${s.name[1]}" font-size="${s.name[2]}" font-weight="700" letter-spacing="-${s.name[2] * 0.035}" fill="${c.ink}">Seungje Park</text>
        <text x="${s.role[0]}" y="${s.role[1]}" font-size="${s.role[2]}" fill="${c.muted}">Full-stack developer in South Korea</text>
        <path d="${s.route}" fill="none" stroke="${c.route}" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round"/>${stops}</svg>`);
    const over = await page.evaluate(() => [...document.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.right > innerWidth - 16 || r.bottom > innerHeight - 8; }).map((t) => t.textContent));
    if (over.length) console.log('넘침:', size, over);
    await page.screenshot({ path: path.join(out, `hero-${size}-${theme}.png`), omitBackground: true });
    await page.close();
  }
}
await browser.close();

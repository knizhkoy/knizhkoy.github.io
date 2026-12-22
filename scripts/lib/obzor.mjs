// Посмотреть листы и карточки, ничего не записывая на сайт: node scripts/make-<страница>.mjs obzor <png> <имена через запятую | =часть имени или раздел | scena | shagi>
import { chromium } from '@playwright/test';
import { CSS } from './listy.mjs';

/** spisok: [раздел, имя, листы(), карточка(), подпись, описание]; ekstra: { scena: () => svg 540 × 360, shagi: () => [svg 100 × 100, …] } */
export async function obzor(png, chto = '', spisok, ekstra = {}) {
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const mal = (s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="651"').replace(/width="297mm" height="210mm"/, 'width="651" height="460"');
  const out = chto.split(',').flatMap((k) => {
    if (k === 'scena') return [`<svg width="1200" height="800" viewBox="0 0 540 360">${ekstra.scena()}</svg>`];
    if (k === 'shagi') return ekstra.shagi().map((s) => kv(s, 420));
    if (k.startsWith('=')) return spisok.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3](), 260));
    return spisok.filter((x) => x[1] === k).flatMap((x) => x[2]().map(mal));
  });
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${out.join('')}`);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: png, fullPage: true });
  await b.close();
}

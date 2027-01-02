// Сайт глазами посетителя, в настоящем браузере: страницы открываются без ошибок и не вылезают
// за экран телефона, трудные файлы собираются, а скачанный файл для печати — правильный.
// Запуск: npm run e2e. Перед каждой выкладкой на GitHub — обязательно (см. .github/workflows/pages.yml).
import { test, expect } from '@playwright/test';
import { PDFDocument, rgb } from 'pdf-lib';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const MM = 72 / 25.4;
const A4 = [210, 297];
const A5 = [148, 210];
const L4 = [297, 210];
const dir = mkdtempSync(join(tmpdir(), 'knizhkoy-e2e-'));
const many = (count, size) => Array.from({ length: count }, () => size);

/** PDF: на каждой странице рамка и крупный номер; blank — страницы совсем без содержимого. */
async function makePdf(name, sizes, { blank = [], form = false } = {}) {
  const doc = await PDFDocument.create();
  sizes.forEach(([w, h], i) => {
    const p = doc.addPage([w * MM, h * MM]);
    if (blank.includes(i + 1)) return;
    p.drawRectangle({ x: 10, y: 10, width: w * MM - 20, height: h * MM - 20, borderColor: rgb(0, 0, 0), borderWidth: 2 });
    p.drawText(String(i + 1), { x: 30, y: h * MM - 70, size: 40 });
  });
  if (form) {
    const field = doc.getForm().createTextField('fio');
    field.setText('TEST');
    field.addToPage(doc.getPage(0), { x: 40, y: 40, width: 200, height: 30 });
  }
  const file = join(dir, name);
  writeFileSync(file, await doc.save());
  return file;
}

/** PNG одного цвета (фото для книжки-малышки). */
function makePng(name, w, h, [r, g, b]) {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const x of buf) c = table[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++) row.set([r, g, b], 1 + x * 3);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = 2;
  const file = join(dir, name);
  writeFileSync(
    file,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', head),
      chunk('IDAT', deflateSync(Buffer.concat(Array.from({ length: h }, () => row)))),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
  return file;
}

/** Ошибки JavaScript и консоли на странице (Метрика в проверках не грузится). */
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/mc\.yandex/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

test.beforeEach(async ({ page }) => {
  // Статистика отключена, как по ссылке на странице «Конфиденциальность»: проверки не попадают в Метрику.
  await page.addInitScript(() => localStorage.setItem('knizhkoy-cookie', 'no'));
  await page.route(/mc\.yandex\.ru/, (route) => route.abort());
});

/** Нажать кнопку скачивания и открыть скачанный PDF. */
async function download(page, action = 'main') {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(`[data-action="${action}"]`)]);
  return PDFDocument.load(readFileSync(await file.path()));
}

const sideMm = (doc, i = 0) => doc.getPage(i).getSize();

// Страниц много: восемь частей, иначе одной проверке не хватает времени
for (const chast of [0, 1, 2, 3, 4, 5, 6, 7]) test(`все страницы из карты сайта открываются без ошибок и не шире экрана телефона, часть ${chast + 1}`, async ({ page }) => {
  const sitemap = readFileSync('site/sitemap.xml', 'utf8');
  const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]).filter((p, i) => i % 8 === chast);
  expect(paths.length).toBeGreaterThan(10);
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of paths) {
    await page.goto('about:blank'); // Safari обрывает догрузку страницы, с которой уходят: её ошибка не должна достаться следующей
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res.status(), path).toBe(200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path}: страница шире экрана телефона`).toBeLessThanOrEqual(1);
    expect(errors, path).toEqual([]);
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
  }
});

test.describe('главная: «Выбрать PDF или фото»', () => {
  test('PDF на 24 страницы — выбор, брошюра выделена; после выбора файл уже загружен', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await page.setInputFiles('#home-file', await makePdf('home-24.pdf', many(24, A5)));
    await expect(page.locator('#home-choice')).toContainText('24 стр.');
    const first = page.locator('#home-choice-actions button').first();
    await expect(first).toContainText('Брошюру');
    await expect(first).toHaveClass(/primary/);
    await first.click();
    await page.waitForURL(/\/broshyura\/$/);
    await expect(page.locator('#file-info')).toContainText('24 стр.');
    expect(errors).toEqual([]);
  });

  test('короткий PDF — спрашивает, книжка-малышка или брошюра', async ({ page }) => {
    await page.goto('/');
    await page.setInputFiles('#home-file', await makePdf('home-6.pdf', many(6, A5)));
    await expect(page.locator('#home-choice')).toBeVisible();
    await expect(page.locator('#home-choice-actions button')).toHaveCount(2);
    await page.locator('#home-choice-actions button', { hasText: 'Книжку-малышку' }).click();
    await page.waitForURL(/\/knizhka-iz-lista\/$/);
    await expect(page.locator('#file-info')).toContainText('6 стр.');
  });

  test('толстый PDF — выделена книга из тетрадей, брошюра — запасным вариантом', async ({ page }) => {
    await page.goto('/');
    await page.setInputFiles('#home-file', await makePdf('home-90.pdf', many(90, A5)));
    const first = page.locator('#home-choice-actions button').first();
    await expect(first).toContainText('Книгу из тетрадей');
    await expect(page.locator('#home-choice-actions button', { hasText: 'брошюру' })).toBeVisible();
  });

  test('фото — сайт показывает, что получится, и ведёт в книжку из листа по кнопке', async ({ page }) => {
    await page.goto('/');
    const photos = [1, 2, 3].map((i) => makePng(`home-foto-${i}.png`, 300, 400, [50 * i, 100, 150]));
    await page.setInputFiles('#home-file', photos);
    await expect(page.locator('#home-choice')).toContainText('Выбрано фото: 3');
    await page.locator('#home-choice-actions button', { hasText: 'Сделать книжку-малышку' }).click();
    await page.waitForURL(/\/knizhka-iz-lista\/$/);
    await expect(page.locator('#file-info')).toContainText('3 из 8');
  });

  test('две вкладки с главной не путают файлы: у каждой передачи свой номер', async ({ page, context }) => {
    const bytesA = [...readFileSync(await makePdf('tab-a-24.pdf', many(24, A5)))];
    const bytesB = [...readFileSync(await makePdf('tab-b-120.pdf', many(120, A5)))];
    const second = await context.newPage();
    const put = (p, bytes, name) =>
      p.evaluate(async ([b, n]) => {
        const { putFiles } = await import('/js/handoff.js');
        return putFiles([new File([new Uint8Array(b)], n, { type: 'application/pdf' })]);
      }, [bytes, name]);
    await page.goto('/');
    await second.goto('/');
    const idA = await put(page, bytesA, 'a.pdf');
    const idB = await put(second, bytesB, 'b.pdf');
    await second.goto(`/kniga-iz-tetradey/#file=${idB}`); // вторая вкладка успела первой
    await page.goto(`/broshyura/#file=${idA}`);
    await expect(page.locator('#file-info')).toContainText('24 стр.');
    await expect(second.locator('#file-info')).toContainText('120 стр.');
    await page.goto('/knizhka-iz-lista/'); // без номера — ничего не подхватывается
    await page.waitForTimeout(1000);
    await expect(page.locator('#file-info')).toBeHidden();
  });

  test('забытый файл (закрыли вкладку на полпути) удаляет любая страница сайта', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      const { putFiles } = await import('/js/handoff.js');
      await putFiles([new File(['x'], 'zabytyy.pdf', { type: 'application/pdf' })]); // создаёт хранилище
      await new Promise((ok, fail) => {
        const req = indexedDB.open('knizhkoy', 2);
        req.onsuccess = () => {
          const tx = req.result.transaction('handoff', 'readwrite');
          tx.objectStore('handoff').put({ at: Date.now() - 10 * 60 * 1000, items: [] }, 'staryy');
          tx.oncomplete = () => (req.result.close(), ok());
          tx.onerror = () => fail(tx.error);
        };
      });
    });
    await page.goto('/stati/');
    await page.waitForTimeout(1500);
    const left = await page.evaluate(
      () =>
        new Promise((ok) => {
          const req = indexedDB.open('knizhkoy', 2);
          req.onsuccess = () => {
            const r = req.result.transaction('handoff').objectStore('handoff').getAllKeys();
            r.onsuccess = () => (req.result.close(), ok(r.result));
          };
        }),
    );
    expect(left, 'старый файл удалён, свежий ещё ждёт свой раздел (2 минуты)').not.toContain('staryy');
  });

});

test.describe('на телефоне всё нужное — на экране, без прокрутки', () => {
  test.beforeEach(({ page }) => page.setViewportSize({ width: 390, height: 664 })); // айфон с панелями браузера

  test('кнопка выбора файла — на первом экране, и её ничто не закрывает', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('knizhkoy-cookie')); // как у нового посетителя
    await page.setViewportSize({ width: 375, height: 600 });
    for (const [path, drop] of [['/', '#home-drop'], ['/knizhka-iz-lista/', '#drop'], ['/broshyura/', '#drop'], ['/kniga-iz-tetradey/', '#drop']]) {
      await page.goto(path);
      await expect(page.locator('.cookie'), path).toBeVisible();
      const button = page.locator(`${drop} strong, ${drop} .pick button`).first();
      await expect(button, path).toBeInViewport({ ratio: 1 });
      const free = await button.evaluate((b) => {
        const r = b.getBoundingClientRect();
        return [r.top + 2, r.bottom - 2].every((y) => b.closest('label').contains(document.elementFromPoint(r.x + r.width / 2, y)));
      });
      expect(free, `${path}: на кнопке лежит что-то чужое`).toBe(true);
    }
  });

  test('книжка из листа: «Готовый шаблон» — на первом экране, дальше одно нажатие до файла', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 600 });
    await page.goto('/knizhka-iz-lista/');
    await expect(page.locator('.start .alt strong')).toBeInViewport({ ratio: 1 });
    await page.click('.start .alt');
    await expect(page.locator('#tpl-theme')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('[data-action="template"]')).toBeInViewport({ ratio: 1 });
    expect((await download(page, 'template')).getPageCount()).toBe(1);
  });

  test('главная: сразу ясно, что делает сайт, и виден «Готовый шаблон» — он ведёт в каталог', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 600 });
    await page.goto('/');
    await expect(page.locator('.hero-lead')).toBeInViewport({ ratio: 1 });
    const tpl = page.locator('.hero-tpl .btn');
    await expect(tpl).toBeInViewport({ ratio: 1 });
    await tpl.click();
    await page.waitForURL(/\/shablony\/$/);
    await page.locator('.picks a[href="knizhki-malyshki/"]').click();
    const pics = page.locator('.tpl img');
    await expect(pics).toHaveCount(17);
    await pics.last().scrollIntoViewIfNeeded();
    await expect.poll(() => pics.last().evaluate((i) => i.naturalWidth)).toBe(640);
  });

  for (const [path, words] of [['/broshyura/', '8 страниц, 2 листа'], ['/kniga-iz-tetradey/', '3 тетради (3×8), 6 листов']]) {
    test(`${path}: пример — тот же, что в анимации`, async ({ page }) => {
      await page.goto(path);
      await page.click('[data-action="sample"]');
      await expect(page.locator('#summary')).toContainText(words);
    });
  }

  test('«Поделиться PDF»: отдаёт меню телефона готовый файл; где браузер не умеет — кнопки нет', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('net-share.pdf', many(8, A5)));
    await expect(page.locator('#result')).toBeVisible();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
      Object.defineProperty(navigator, 'canShare', { value: () => true });
      Object.defineProperty(navigator, 'share', {
        value: async ({ files }) => {
          window.tries = (window.tries || 0) + 1;
          if (window.tries === 1) throw new DOMException('долго собирали', 'NotAllowedError');
          window.shared = [files[0].name, files[0].type, files[0].size];
        },
      });
    });
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('share-12.pdf', many(12, A5)));
    const share = page.locator('[data-action="share"]');
    await expect(share).toBeInViewport({ ratio: 1 });
    await share.click();
    await expect(page.locator('#status')).toContainText('ещё раз');
    await share.click();
    await expect.poll(() => page.evaluate(() => window.shared)).toEqual(['share-12_для_печати.pdf', 'application/pdf', expect.any(Number)]);
  });

  test('памятка копицентру: печать по умолчанию чёрно-белая, цвет — по выбору', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('cvet-8.pdf', many(8, A5)));
    await page.click('details:has(#memo) > summary');
    await expect(page.locator('#memo')).toHaveValue(/чёрно-белым/);
    await page.selectOption('#color', 'color');
    await expect(page.locator('#memo')).toHaveValue(/в цвете/);
  });
  test('меню видно целиком', async ({ page }) => {
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 664 });
      await page.goto('/broshyura/');
      const links = page.locator('.nav a');
      await expect(links).toHaveCount(6);
      for (const link of await links.all()) await expect(link, `${width}: ${await link.textContent()}`).toBeInViewport({ ratio: 1 });
    }
  });

  const photos = () => Array.from({ length: 8 }, (_, i) => makePng(`tel-${i}.png`, 300, 400, [30 * i, 120, 200]));
  for (const [path, files] of [
    ['/knizhka-iz-lista/', async () => photos()],
    ['/broshyura/', () => makePdf('tel-12.pdf', many(12, A4))],
    ['/kniga-iz-tetradey/', () => makePdf('tel-130.pdf', many(130, A5))],
  ]) {
    test(`${path} — выбрал файл и сразу видишь книжку и «Скачать»`, async ({ page }) => {
      await page.goto(path);
      await page.setInputFiles('#file', await files());
      await expect(page.locator('#result h2')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('#preview .lp-stage')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('[data-action="main"]')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('#settings')).not.toHaveAttribute('open');
    });
  }

  test('плохой файл — ошибка видна сразу, рядом с кнопкой выбора', async ({ page }) => {
    await page.goto('/broshyura/');
    const broken = join(dir, 'tel-broken.pdf');
    writeFileSync(broken, '%PDF-1.4 оборван');
    await page.setInputFiles('#file', broken);
    await expect(page.locator('#error')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#drop + #error')).toBeVisible();
  });

  test('не собрался файл для скачивания — ошибка под нажатой кнопкой', async ({ page }) => {
    await page.route('**/PTSans-*.ttf', (route) => route.abort());
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('tel-8.pdf', many(8, A5)));
    await page.click('[data-action="test"]');
    await expect(page.locator('#error')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.actions:has([data-action="test"]) + #error')).toBeVisible();
  });

  test('фото по одному: первое — сразу книжка; «Добавить фото» не уводит от списка', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    const [one, two] = photos();
    await page.setInputFiles('#file', one);
    await expect(page.locator('#result h2')).toBeInViewport({ ratio: 1 });
    await page.locator('#add-photo').scrollIntoViewIfNeeded();
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#add-photo')]);
    await chooser.setFiles(two);
    await expect(page.locator('#file-info')).toContainText('2 из 8');
    await page.waitForTimeout(800);
    await expect(page.locator('#images')).toBeInViewport();
    await expect(page.locator('#result h2')).not.toBeInViewport();
  });

  test('про пустые страницы спрашиваем, только когда они есть', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('rovno-12.pdf', many(12, A5)));
    await page.click('#settings > summary');
    await expect(page.locator('#paper')).toBeVisible();
    await expect(page.locator('#blanks')).toBeHidden();
    await page.setInputFiles('#file', await makePdf('nerovno-11.pdf', many(11, A5)));
    await expect(page.locator('#blanks')).toBeVisible();
  });
});

test.describe('брошюра', () => {
  test('А5 на 24 страницы → 12 сторон А4 альбомно', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('a5-24.pdf', many(24, A5)));
    await expect(page.locator('#file-info')).toContainText('24 стр.');
    await expect(page.locator('#summary')).toContainText('6 листов');
    const out = await download(page);
    expect(out.getPageCount()).toBe(12);
    const { width, height } = sideMm(out);
    expect(Math.round(width / MM)).toBe(297);
    expect(Math.round(height / MM)).toBe(210);
    await expect(page.locator('#error')).toBeHidden();
    // после удачного скачивания — «Пригодится ещё? Сохраните сайт»
    await expect(page.locator('#save-site')).toBeVisible();
    await expect(page.locator('#save-site')).toContainText('Скопировать ссылку');
    expect(errors).toEqual([]);
  });

  test('дневник практики А4: пустые страницы, две альбомные таблицы, заполненное поле', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/broshyura/');
    const sizes = many(27, A4);
    sizes[6] = L4;
    sizes[7] = L4;
    await page.setInputFiles('#file', await makePdf('dnevnik-27.pdf', sizes, { blank: [3, 15, 22], form: true }));
    await expect(page.locator('#file-info')).toContainText('27 стр.');
    await expect(page.locator('#warnings')).toContainText('повёрнуты набок');
    const out = await download(page);
    expect(out.getPageCount()).toBe(14); // 27 → 28 стр. → 7 листов → 14 сторон
    await expect(page.locator('#error')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('битый PDF и не PDF — понятная ошибка по-русски', async ({ page }) => {
    await page.goto('/broshyura/');
    const good = readFileSync(await makePdf('good.pdf', many(8, A5)));
    const broken = join(dir, 'broken.pdf');
    writeFileSync(broken, good.subarray(0, Math.floor(good.length / 3)));
    await page.setInputFiles('#file', broken);
    await expect(page.locator('#error')).toContainText('повреждён');
    const txt = join(dir, 'zametka.txt');
    writeFileSync(txt, 'просто текст');
    await page.setInputFiles('#file', txt);
    await expect(page.locator('#error')).toBeVisible();
    await expect(page.locator('#error')).toContainText(/[а-яё]/i);
  });

  test('новый файл — «Открыть файл» не отдаёт прошлую брошюру', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('first-24.pdf', many(24, A5)));
    await download(page);
    await expect(page.locator('#open-last')).toBeVisible();
    await page.setInputFiles('#file', await makePdf('second-27.pdf', many(27, A5)));
    await expect(page.locator('#file-info')).toContainText('27 стр.');
    await expect(page.locator('#open-last')).toBeHidden();
  });

  test('в Метрику не уходит имя файла из текста ошибки', async ({ page }) => {
    // как у посетителя со включённой статистикой; вместо Метрики — запись вызовов
    await page.addInitScript(() => {
      localStorage.setItem('knizhkoy-cookie', 'ok');
      window.ym = (...args) => (window.ymCalls = window.ymCalls || []).push(JSON.stringify(args));
    });
    await page.goto('/knizhka-iz-lista/');
    const heic = join(dir, 'фото_Маши_Ивановой.heic');
    writeFileSync(heic, 'не картинка');
    await page.setInputFiles('#file', heic);
    await expect(page.locator('#error')).toBeVisible();
    const calls = await page.evaluate(() => window.ymCalls || []);
    const errorGoal = calls.find((c) => c.includes('"error"'));
    expect(errorGoal, 'цель «ошибка» отправлена').toBeTruthy();
    expect(errorGoal).not.toContain('Маши');
  });

  test('пробный лист для двусторонней печати — 2 стороны', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('a5-8.pdf', many(8, A5)));
    await expect(page.locator('#summary')).toBeVisible();
    const out = await download(page, 'test');
    expect(out.getPageCount()).toBe(2);
  });
});

test.describe('книжка из листа', () => {
  test('8 фото с телефона (есть горизонтальные) → один лист', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/knizhka-iz-lista/');
    const photos = Array.from({ length: 8 }, (_, i) =>
      makePng(`foto-${i + 1}.png`, i % 3 === 0 ? 400 : 300, i % 3 === 0 ? 300 : 400, [40 * i, 120, 200 - 20 * i]),
    );
    await page.setInputFiles('#file', photos);
    await expect(page.locator('#file-info')).toContainText('8 из 8');
    const out = await download(page);
    expect(out.getPageCount()).toBe(1);
    await expect(page.locator('#error')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('PDF на 9 страниц — подсказка взять «Брошюру»', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    await page.setInputFiles('#file', await makePdf('a4-9.pdf', many(9, A4)));
    await expect(page.locator('#error')).toContainText('Брошюр');
  });

  test('шаблон со своим именем собирается на месте', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    await page.fill('#tpl-author', 'Маша, 3 «Б»');
    expect((await download(page, 'template')).getPageCount()).toBe(1);
    await expect(page.locator('#error')).toBeHidden();
  });

  test('сборка PDF грузится заранее — пока человек выбирает файл', async ({ page }) => {
    await page.goto('/broshyura/');
    await Promise.all([page.waitForRequest('**/pdf-lib.esm.min.js'), page.waitForEvent('filechooser'), page.locator('#file').click()]);
  });

  test('пустой шаблон для рисования скачивается', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/knizhka-iz-lista/');
    const out = await download(page, 'template');
    expect(out.getPageCount()).toBe(1);
    expect(errors).toEqual([]);
  });
});

test.describe('находки проверки ChatGPT', () => {
  test('убрали фото и выбрали его же снова — оно добавляется', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    const photo = makePng('odno-foto.png', 300, 400, [10, 120, 200]);
    await page.setInputFiles('#file', photo);
    await expect(page.locator('#file-info')).toContainText('1 из 8');
    await page.click('#images .del');
    await expect(page.locator('#file-info')).toBeHidden();
    await page.setInputFiles('#file', photo);
    await expect(page.locator('#file-info')).toContainText('1 из 8');
  });

  test('запоздавший пример не заменяет свой файл', async ({ page }) => {
    await page.route('**/primer/*.pdf', async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.goto('/broshyura/');
    await page.click('[data-action="sample"]');
    await page.setInputFiles('#file', await makePdf('svoy-16.pdf', many(16, A5)));
    await expect(page.locator('#file-info')).toContainText('svoy-16.pdf');
    await page.waitForTimeout(2500); // пример догрузился
    await expect(page.locator('#file-info')).toContainText('svoy-16.pdf');
  });

  test('выбрали несколько PDF — сайт говорит, какой взят', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/'); // здесь можно выбрать сразу несколько файлов
    await page.setInputFiles('#file', [await makePdf('pervyy.pdf', many(6, A5)), await makePdf('vtoroy.pdf', many(4, A5))]);
    await expect(page.locator('#file-info')).toContainText('взят этот PDF');
    await expect(page.locator('#file-info')).toContainText('pervyy.pdf');
  });

  test('неоткрывшееся фото (HEIC) не занимает место: из HEIC и 8 фото добавляются все 8', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    const heic = join(dir, 'snimok.heic');
    writeFileSync(heic, 'не картинка');
    const photos = Array.from({ length: 8 }, (_, i) => makePng(`f${i}.png`, 200, 260, [20 * i, 90, 160]));
    await page.setInputFiles('#file', [heic, ...photos]);
    await expect(page.locator('#file-info')).toContainText('8 из 8');
  });

  test('длинное имя файла не раздвигает страницу на телефоне', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/broshyura/');
    const name = 'Дневник_производственной_практики_студентки_группы_ТМ-21_по_специальности_технология_машиностроения_2026.pdf';
    await page.setInputFiles('#file', await makePdf(name, many(8, A5)));
    await expect(page.locator('#file-info')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('«Сохраните сайт» — у главной кнопки, даже если сначала скачали лицевые', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('licevye-24.pdf', many(24, A5)));
    await page.locator('details:has([data-action="fronts"]) > summary').click();
    await download(page, 'fronts');
    await download(page, 'main');
    const box = page.locator('#save-site');
    await expect(box).toBeVisible();
    const afterMain = await page.evaluate(() => {
      const main = document.querySelector('[data-action="main"]');
      const place = main.closest('.actions') || main.parentElement;
      return place.nextElementSibling && place.nextElementSibling.id;
    });
    expect(afterMain).toBe('save-site');
  });

  test('статистику отключили в другой вкладке — «Понятно» её не включает, плашка закрывается сама', async ({ page, context }) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('fresh')) {
        localStorage.removeItem('knizhkoy-cookie');
        sessionStorage.setItem('fresh', '1');
      }
    });
    await page.goto('/');
    await expect(page.locator('.cookie')).toBeVisible();
    const other = await context.newPage();
    await other.goto('/konfidencialnost/');
    await other.click('[data-cookie-toggle]'); // отключить статистику на этом устройстве
    await expect(page.locator('.cookie')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('knizhkoy-cookie'))).toBe('no');
  });

  test('хранилище браузера запрещено — раздел честно просит выбрать файл ещё раз', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'indexedDB', { value: undefined });
    });
    await page.goto('/');
    await page.setInputFiles('#home-file', await makePdf('bez-hranilishcha.pdf', many(24, A5)));
    await page.locator('#home-choice-actions button').first().click();
    await page.waitForURL(/\/broshyura\/$/);
    await expect(page.locator('#status')).toContainText('Выберите файл ещё раз');
  });

  test('сверка схемы: своя таблица сайта при тетрадях по 12 стр. — «Схема верная»', async ({ page }) => {
    const { planSignatures, formatSheetTable } = await import('../site/js/engine/layouts.js');
    await page.goto('/kniga-iz-tetradey/');
    await page.setInputFiles('#file', await makePdf('kniga-120.pdf', many(120, A5)));
    await expect(page.locator('#summary')).toContainText('тетрад');
    await page.click('#settings > summary');
    await page.selectOption('#sig-max', '12');
    await expect(page.locator('#summary')).toContainText('10 тетрадей (10×12)');
    // схему дописывают — прошлая раскладка на месте, но скачать её нельзя; дописали — снова можно
    await page.fill('#sig-sizes', '10×');
    await expect(page.locator('#plan-error')).toBeVisible();
    await expect(page.locator('#result-body')).toHaveAttribute('inert', '');
    await page.fill('#sig-sizes', '10×12');
    await expect(page.locator('#plan-error')).toBeHidden();
    await expect(page.locator('#result-body')).not.toHaveAttribute('inert');
    await page.fill('#check-text', formatSheetTable(planSignatures(120, { maxPages: 12 })));
    await page.click('[data-action="check"]');
    await expect(page.locator('#check-result')).toContainText('Схема верная');
    // новый файл — в поле сверки его число страниц
    await page.setInputFiles('#file', await makePdf('kniga-24.pdf', many(24, A5)));
    await expect(page.locator('#check-pages')).toHaveValue('24');
  });

  test('калькулятор: 1,5 экземпляра — в поле становится 2', async ({ page }) => {
    await page.goto('/broshyura/');
    await page.setInputFiles('#file', await makePdf('kalk-8.pdf', many(8, A5)));
    await page.click('details:has(#copies) > summary');
    await page.fill('#copies', '1.5');
    await page.locator('#copies').blur();
    await expect(page.locator('#copies')).toHaveValue('2');
  });
});

test.describe('«Как это работает» и предпросмотр по своему файлу', () => {
  test('главная: показ сборки по шагам, вкладки меняют пример', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const how = page.locator('#how-fold');
    await expect(how.locator('.fold-page')).toHaveCount(4); // 2 листа, у каждого две половинки
    await expect(how.locator('.on .anim-title')).toHaveText('Напечатайте первую сторону');
    await how.locator('[data-fold-go="next"]').click();
    await expect(how.locator('.on .anim-title')).toContainText('Переверните');
    await page.click('[data-story="minibook"]');
    await expect(how.locator('.fold-page')).toHaveCount(8);
    await page.click('[data-story="book"]');
    await expect(how.locator('.fold-page')).toHaveCount(12);
    await expect(how.locator('.on .anim-count')).toHaveText('Шаг 1 из 9');
    expect(errors).toEqual([]);
  });

  test('брошюра: пример виден до файла; со своим PDF — листы с миниатюрами и готовая книжка', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/broshyura/');
    await expect(page.locator('.how-inline #fold .fold-stage')).toBeVisible();
    const sizes = many(12, A4);
    sizes[7] = L4;
    await page.setInputFiles('#file', await makePdf('prevyu-12.pdf', sizes));
    await expect(page.locator('.how-inline')).toBeHidden();
    await expect(page.locator('#sborka #fold .fold-stage')).toBeVisible(); // показ переехал к «Как собрать»
    const preview = page.locator('#preview');
    // Сначала — готовая книжка, закрытая: обложка (страница 1).
    await expect(preview.locator('figcaption')).toHaveText('Обложка');
    await expect(preview.locator('.lp-pos')).toHaveText('1 из 7');
    await expect(preview.locator('.lp-badge')).toHaveText(['1']);
    await expect(preview.locator('image.on'), 'pdf.js нарисовал обложку').toHaveCount(1, { timeout: 30_000 });
    // Листаем кнопкой, нажатием на правую страницу и стрелкой на клавиатуре.
    await preview.locator('[data-go="1"]').click();
    await expect(preview.locator('.fb-leaf'), 'переворот закончился').toHaveCount(0);
    await expect(preview.locator('figcaption')).toHaveText('Разворот');
    await expect(preview.locator('.lp-badge')).toHaveText(['2', '3']);
    await expect(preview.locator('image.on')).toHaveCount(2, { timeout: 30_000 });
    await preview.locator('.fb-right').click();
    await expect(preview.locator('.lp-pos')).toHaveText('3 из 7');
    await expect(preview.locator('.fb-leaf')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(preview.locator('.lp-pos')).toHaveText('2 из 7');
    // Листы для печати: лицо первого листа — 12 и 1.
    await preview.locator('[data-view="sheets"]').click();
    await expect(preview.locator('.lp-pos')).toHaveText('Лист 1 из 3');
    await expect(preview.locator('figcaption').first()).toHaveText('Лист 1 — лицо');
    await expect(preview.locator('.lp-fig').first().locator('.lp-badge')).toHaveText(['12', '1']);
    await expect(preview.locator('image.on'), 'pdf.js нарисовал 4 страницы листа').toHaveCount(4, { timeout: 30_000 });
    expect(errors).toEqual([]);
  });

  test('книжка-малышка из фото: миниатюры — сами фото, верхний ряд вверх ногами', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    const photos = Array.from({ length: 5 }, (_, i) => makePng(`lp-${i}.png`, 300, 400, [50 * i, 120, 200]));
    await page.setInputFiles('#file', photos);
    await expect(page.locator('#preview .lp-badge'), 'сначала — обложка готовой книжки').toHaveText(['1']);
    await page.locator('#preview [data-view="sheets"]').click();
    await expect(page.locator('#preview image.on')).toHaveCount(5);
    await expect(page.locator('#preview image[transform^="rotate(180"]'), 'страницы 2, 3, 4 — в верхнем ряду').toHaveCount(3);
  });
});

test.describe('книга из тетрадей', () => {
  test('120 страниц А5 → тетради на листах А4', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/kniga-iz-tetradey/');
    await page.setInputFiles('#file', await makePdf('kniga-120.pdf', many(120, A5)));
    await expect(page.locator('#summary')).toContainText('тетрад');
    const out = await download(page);
    expect(out.getPageCount()).toBe(60); // 30 листов × 2 стороны
    expect(errors).toEqual([]);
  });
});

test.describe('плакат из листов А4', () => {
  const PATH = '/kartinka-na-neskolko-listov-a4/';

  test('одно фото с главной → плакат; «Скачать» — на первом экране телефона', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/');
    await page.setInputFiles('#home-file', makePng('plakat.png', 1200, 1600, [40, 120, 200]));
    await page.locator('#home-choice-actions button', { hasText: 'Плакат' }).click();
    await page.waitForURL(/\/kartinka-na-neskolko-listov-a4\/$/);
    await expect(page.locator('#summary')).toContainText('4 листа А4');
    await expect(page.locator('#preview image.on')).toHaveCount(1);
    await expect(page.locator('[data-action="main"]')).toBeInViewport({ ratio: 1 });
    expect((await download(page)).getPageCount()).toBe(4);
    await page.selectOption('#poster-size', '12');
    await expect(page.locator('#summary')).toContainText('12 листов А4');
    await expect(page.locator('#total')).toHaveText('180 ₽');
    expect((await download(page)).getPageCount()).toBe(12);
    expect(errors).toEqual([]);
  });

  test('маленькая картинка — предупреждение; несколько — взята первая; битая — понятная ошибка', async ({ page }) => {
    await page.goto(PATH);
    await page.setInputFiles('#file', makePng('malenkaya.png', 200, 200, [200, 120, 20]));
    await expect(page.locator('#warnings')).toContainText('маловата');
    const bad = join(dir, 'foto.heic');
    writeFileSync(bad, 'не картинка');
    await page.setInputFiles('#file', bad);
    await expect(page.locator('#error')).toContainText('HEIC');
    await expect(page.locator('#result')).toBeHidden();
  });

  // Листы «склеиваются» виртуально: на каждом берём кусок от линии отреза до стыка (и 3 мм запаса)
  // и сравниваем цвет с исходной картинкой в тех же точках.
  for (const sheets of [2, 4, 12]) {
    test(`листов ${sheets}: склеенные совпадают с картинкой`, async ({ page }) => {
      await page.goto(PATH);
      await page.click('[data-action="sample"]');
      await expect(page.locator('#result')).toBeVisible();
      await page.selectOption('#poster-size', String(sheets));
      const [file] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="main"]')]);
      const bytes = [...readFileSync(await file.path())];
      const result = await page.evaluate(
        async ([data, n]) => {
          const lib = await import('/vendor/pdfjs/pdf.min.mjs');
          lib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
          const { posterPlans } = await import('/js/engine/layouts.js');
          const plan = posterPlans(300, 400).find((p) => p.sheetCount === n); // точный размер примера
          const PX = 2; // точек на мм
          const draw = async (doc, i, scale) => {
            const p = await doc.getPage(i);
            const viewport = p.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            await p.render({ canvas, viewport }).promise;
            return canvas.getContext('2d');
          };
          const src = await lib.getDocument({ url: '/primer/primer-plakat.pdf' }).promise;
          const whole = await draw(src, 1, (plan.w * PX) / 300);
          const doc = await lib.getDocument({ data: new Uint8Array(data) }).promise;
          const [cw, ch] = plan.cell;
          let checked = 0;
          let wrong = 0;
          for (let i = 0; i < n; i++) {
            const c = i % plan.cols;
            const r = Math.floor(i / plan.cols);
            const sheet = await draw(doc, i + 1, (PX * 25.4) / 72);
            for (let x = 1; x < cw + (c < plan.cols - 1 ? 2.5 : 0); x += 2.3) {
              for (let y = 1; y < ch + (r < plan.rows - 1 ? 2.5 : 0); y += 2.3) {
                const X = c * cw + x - plan.x;
                const Y = r * ch + y - plan.y;
                if (X < 1 || Y < 1 || X > plan.w - 1 || Y > plan.h - 1) continue;
                const a = sheet.getImageData(Math.round((10 + x) * PX), Math.round((10 + y) * PX), 1, 1).data;
                const b = whole.getImageData(Math.round(X * PX) - 1, Math.round(Y * PX) - 1, 3, 3).data; // ±0,5 мм
                checked++;
                let same = false;
                for (let k = 0; k < b.length; k += 4) same ||= Math.abs(a[0] - b[k]) + Math.abs(a[1] - b[k + 1]) + Math.abs(a[2] - b[k + 2]) <= 60;
                if (!same) wrong++;
              }
            }
          }
          return { pages: doc.numPages, checked, wrong };
        },
        [bytes, sheets],
      );
      expect(result.pages).toBe(sheets);
      expect(result.checked).toBeGreaterThan(5000);
      expect(result.wrong / result.checked).toBeLessThan(0.001);
    });
  }
});

test.describe('фото в PDF', () => {
  test('фото и PDF в один файл: порядок, убрать, А4 или по размеру фото', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/foto-v-pdf/');
    await page.setInputFiles('#file', [
      makePng('stoit.png', 600, 900, [200, 40, 40]),
      makePng('lezhit.png', 900, 600, [40, 200, 40]),
      await makePdf('tri.pdf', many(3, A5)),
    ]);
    await expect(page.locator('#summary')).toContainText('5 страниц в одном PDF');
    await expect(page.locator('#images li')).toHaveCount(3);
    await expect(page.locator('#images li').nth(2)).toContainText('PDF, 3 стр.');
    await expect(page.locator('#images li img').nth(2)).toHaveJSProperty('complete', true);
    await expect(page.locator('[data-action="main"]')).toBeInViewport();
    let doc = await download(page);
    expect(doc.getPages().map((p) => Math.round(p.getSize().width / MM))).toEqual([210, 297, 148, 148, 148]);
    await page.locator('#images li').nth(2).locator('[data-dir="-1"]').click(); // PDF — вторым
    await page.locator('#images li').nth(0).locator('.del').click(); // первое фото — убрать
    await expect(page.locator('#summary')).toContainText('4 страницы');
    await page.selectOption('#page-size', 'photo');
    doc = await download(page);
    expect(doc.getPages().map((p) => Math.round(p.getSize().width / MM))).toEqual([148, 148, 148, 152]); // 900 точек на 150 на дюйм
    expect(errors).toEqual([]);
  });

  test('с главной: больше 8 фото — первым предложен один PDF', async ({ page }) => {
    await page.goto('/');
    await page.setInputFiles('#home-file', Array.from({ length: 10 }, (_, i) => makePng(`mnogo-${i}.png`, 200, 300, [20 * i, 90, 160])));
    const first = page.locator('#home-choice-actions button').first();
    await expect(first).toContainText('Один PDF');
    await first.click();
    await page.waitForURL(/\/foto-v-pdf\/$/);
    await expect(page.locator('#summary')).toContainText('10 страниц');
  });

  test('битый PDF в списке — ошибка с именем файла, остальные на месте', async ({ page }) => {
    await page.goto('/foto-v-pdf/');
    const bad = join(dir, 'slomannyy.pdf');
    writeFileSync(bad, '%PDF-1.4 сломано');
    await page.setInputFiles('#file', [makePng('ok.png', 300, 300, [1, 2, 3]), bad]);
    await expect(page.locator('#error')).toContainText('«slomannyy.pdf»');
    await expect(page.locator('#summary')).toContainText('1 страница');
  });
});

test.describe('календарь 2027', () => {
  test('виден сразу без фото; на год — 1 лист, по месяцам — 12; с фото и после «убрать»', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/kalendar-2027/');
    await expect(page.locator('#preview img.on')).toBeVisible();
    let doc = await download(page);
    expect(doc.getPageCount()).toBe(1);
    const bare = (await doc.save()).length;
    await page.selectOption('#cal-kind', 'months');
    await expect(page.locator('.lp-pos')).toHaveText('Лист 1 из 12');
    await page.click('.lp-go[data-go="1"]');
    await expect(page.locator('.lp-pos')).toHaveText('Лист 2 из 12');
    await expect(page.locator('#preview img.on')).toBeVisible();
    expect((await download(page)).getPageCount()).toBe(12);
    await page.selectOption('#cal-kind', 'year');
    await page.setInputFiles('#file', [makePng('kal-1.png', 800, 500, [200, 60, 60]), makePng('kal-2.png', 500, 800, [60, 60, 200])]);
    await expect(page.locator('#file-info')).toContainText('Фото: 2 из 12');
    await expect(page.locator('[data-action="main"]')).toBeInViewport();
    doc = await download(page);
    expect((await doc.save()).length).toBeGreaterThan(bare + 2000); // фото внутри
    await page.locator('#images .del').first().click();
    await page.locator('#images .del').first().click();
    await expect(page.locator('#result')).toBeVisible();
    await expect(page.locator('#images')).toBeHidden();
    expect((await download(page)).getPageCount()).toBe(1);
    expect(errors).toEqual([]);
  });

  test('PDF в календарь не берётся — понятная ошибка', async ({ page }) => {
    await page.goto('/kalendar-2027/');
    await page.setInputFiles('#file', await makePdf('ne-foto.pdf', many(2, A4)));
    await expect(page.locator('#error')).toContainText('нужны фото');
  });
});

test.describe('телефон: PDF и фото выбираются отдельными кнопками', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 664 } });

  for (const [path, first] of [['/', 'Выбрать PDF'], ['/knizhka-iz-lista/', null], ['/kartinka-na-neskolko-listov-a4/', 'Выбрать фото'], ['/foto-v-pdf/', 'Выбрать фото']]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const buttons = page.locator('.pick button');
      await expect(buttons).toHaveCount(2);
      if (first) await expect(buttons.first()).toHaveText(first);
      await page.evaluate(() => {
        window.asked = [];
        HTMLInputElement.prototype.click = function () { window.asked.push(this.accept); };
      });
      for (const label of ['Выбрать PDF', 'Выбрать фото']) {
        const b = buttons.filter({ hasText: label });
        await expect(b).toBeInViewport({ ratio: 1 });
        expect(await b.evaluate((x) => x.scrollWidth <= x.clientWidth), `${label}: текст помещается`).toBe(true);
        await b.tap();
      }
      expect(await page.evaluate(() => window.asked)).toEqual(['application/pdf,.pdf', 'image/*']);
      expect(await page.evaluate(() => document.querySelector('input[type=file]').accept)).toContain('image');
    });
  }

  test('заголовок «Конфиденциальность» — в одну строку', async ({ page }) => {
    await page.goto('/konfidencialnost/');
    const lines = await page.locator('h1').evaluate((h) => { const r = document.createRange(); r.selectNodeContents(h); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size; });
    expect(lines).toBe(1);
  });
});

test('фото из галереи Android (имя — номер): файл называется понятно', async ({ page }) => {
  await page.goto('/foto-v-pdf/');
  await page.setInputFiles('#file', makePng('1000000999.png', 300, 400, [90, 140, 60]));
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="main"]')]);
  expect(file.suggestedFilename()).toBe('фото.pdf');
});

test.describe('айфон: PDF сохраняется через меню телефона, страница остаётся на месте', () => {
  test.use({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
    hasTouch: true, isMobile: true, viewport: { width: 393, height: 660 },
  });
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      window.shared = [];
      Object.defineProperty(navigator, 'canShare', { value: () => true });
      Object.defineProperty(navigator, 'share', {
        value: async ({ files }) => {
          window.shared.push(files[0].name);
          if (window.refuse) throw new DOMException('нужно нажатие', 'NotAllowedError');
        },
      });
    }));
  const shared = (page) => page.evaluate(() => window.shared);

  test('книжка: «Скачать» открывает меню; не открылось — рядом кнопка', async ({ page }) => {
    const errors = watchErrors(page);
    let downloads = 0;
    page.on('download', () => downloads++);
    await page.goto('/knizhka-iz-lista/');
    await page.setInputFiles('#file', makePng('ios.png', 600, 900, [120, 40, 160]));
    await page.evaluate(() => (window.refuse = true));
    await page.click('[data-action="main"]');
    await expect(page.locator('#ios-file')).toContainText('Сохранить в Файлах');
    await expect(page.locator('#ios-file button')).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => (window.refuse = false));
    await page.click('#ios-file button');
    expect(await shared(page)).toEqual(['книжка из картинок_для_печати.pdf', 'книжка из картинок_для_печати.pdf']);
    await page.setInputFiles('#file', makePng('ios2.png', 600, 900, [10, 40, 160]));
    await expect(page.locator('#ios-file'), 'книжка изменилась — старый файл не предлагаем').toHaveCount(0);
    expect(downloads).toBe(0);
    expect(errors).toEqual([]);
  });

  test('шаблон и календарь — тоже через меню; в каталоге — и по кнопке, и по картинке', async ({ page }) => {
    await page.goto('/knizhka-iz-lista/');
    await page.click('[data-action="template"]');
    await expect.poll(() => shared(page)).toEqual(['knizhka-malyshka-beregite-rasteniya.pdf']);
    await page.goto('/kalendar-2027/');
    await expect(page.locator('#preview img.on')).toBeVisible();
    await page.click('[data-action="main"]');
    await expect.poll(() => shared(page)).toEqual(['календарь_2027.pdf']);
    await page.goto('/shablony/knizhki-malyshki/');
    for (const part of ['a.btn', 'a:has(img)']) {
      await page.locator('.tpl').first().locator(part).click();
      await expect(page.locator('.tpl').first().locator('#ios-file button')).toBeInViewport({ ratio: 1 });
    }
    // Кнопка осталась от первого нажатия, второй файл ещё готовится — ждём
    await expect.poll(() => shared(page)).toEqual(Array(2).fill('knizhka-malyshka-novyy-god-v-moey-seme.pdf'));
    await expect(page).toHaveURL(/\/shablony\/knizhki-malyshki\/$/);
    await page.goto('/shablony/');
    // Карточка из поиска появилась после загрузки страницы — меню открывается и от неё
    await page.fill('#katalog-q', 'маска лиса');
    await page.locator('#katalog-out a').first().click();
    await expect.poll(async () => (await shared(page)).at(-1)).toBe('maska-lisa.pdf');
    await page.goto('/shablony/raskraski/dinozavry/');
    await page.locator('.pics a').first().click();
    await expect.poll(() => shared(page)).toEqual(['raskraska-tirannozavr.pdf']);
    await expect(page.locator('#ios-file button')).toBeVisible();
  });
});
test('живой показ сборки: все шаги, назад, с начала; на всех страницах', async ({ page }) => {
  const errors = watchErrors(page);
  for (const path of ['/knizhka-iz-lista/', '/shablony/knizhki-malyshki/', '/stati/kak-sdelat-knizhku-malyshku/']) {
    await page.goto(path);
    await expect(page.locator('.fold .fold-page')).toHaveCount(8);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/kak-sobrat/');
  for (const [key, last] of [['minibook', 6], ['booklet', 6], ['book', 9]]) {
    const fold = page.locator(`.fold[data-fold="${key}"]`);
    const next = fold.locator('[data-fold-go="next"]');
    for (let n = 2; n <= last; n++) {
      await next.click();
      await expect(fold).toHaveAttribute('data-step', String(n));
    }
    await expect(next).toHaveText('Сначала');
    await fold.locator('[data-fold-go="prev"]').click();
    await expect(fold).toHaveAttribute('data-step', String(last - 1));
  }
  // «Показать всё» можно остановить
  const all = page.locator('.fold[data-fold="booklet"] [data-fold-go="all"]');
  await expect(all).toHaveText('Показать дальше');
  await all.click();
  await expect(all).toHaveText('Пауза');
  await all.click();
  await expect(all).toHaveText('Показать дальше');
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(errors).toEqual([]);
});

test('прописи: лист с именем ребёнка собирается и скачивается', async ({ page }) => {
  await page.goto('shablony/propisi/');
  await page.fill('#name', 'hello');
  await expect(page.locator('#name-note')).toContainText('русскими буквами');
  await page.fill('#name', 'Анна-Мария');
  await expect(page.locator('#name-view svg')).toHaveAttribute('aria-label', 'Пропись: АННА-МАРИЯ');
  const wait = page.waitForEvent('download');
  await page.click('#name-form button');
  const doc = await PDFDocument.load(readFileSync(await (await wait).path()));
  expect(doc.getPageCount()).toBe(1);
  const { width, height } = doc.getPage(0).getSize();
  expect([Math.round(width / MM), Math.round(height / MM)]).toEqual(A4);
});

test('прописи по одной: на телефоне листы видны сразу, ссылки на цифру и тетрадку верные', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, first] of [['shablony/propisi/', '.tpl'], ['shablony/propisi-cifry/', '.pics li'], ['shablony/propisi-bukvy/', '.pics li']]) {
    await page.goto(path);
    expect((await page.locator(first).first().boundingBox()).y, path).toBeLessThan(660);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(390);
  }
  await page.goto('shablony/propisi-cifry/');
  await expect(page.locator('.pics').first().locator('li')).toHaveCount(11);
  for (const link of ['propis-cifra-5.pdf', 'propisi-vse-cifry-tetradkoy.pdf']) await expect(page.locator(`a[href="../../pdf/propisi-cifry/${link}"]`).last(), link).toBeVisible(); // сами листы – во втором репозитории
});

test('отправить страницу: на компьютере ссылка и соцсети, на телефоне меню; полоска — один раз', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async (d) => void (window.sent = d) });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void (window.sent = t) } });
  });
  await page.goto('shablony/propisi-cifry/');
  const nice = 'https://книжкой.рф/shablony/propisi-cifry/';
  const sent = () => page.evaluate(() => JSON.stringify(window.sent));
  const cta = page.locator('.cta');
  if (isMobile) {
    await expect(cta.locator('.soc')).toHaveCount(0);
    await cta.getByRole('button', { name: 'Отправить страницу' }).click();
    expect(await sent()).toMatch(/книжкой\.рф|xn--f1adebcpk/);
  } else {
    await cta.getByRole('button', { name: 'Скопировать ссылку' }).click();
    await expect(cta.getByRole('button', { name: 'Ссылка скопирована' })).toBeVisible();
    expect(JSON.parse(await sent())).toBe(nice);
    const links = await cta.locator('.soc a').evaluateAll((all) => all.map((a) => new URL(a.href)).map((u) => [u.host, u.searchParams.get('url')]));
    const url = nice.replace('книжкой.рф', 'xn--f1adebcpk.xn--p1ai');
    expect(links).toEqual([['vk.com', url], ['connect.ok.ru', url], ['t.me', nice]]);
  }
  const bar = page.locator('.otpravit');
  await expect(bar).toHaveCount(0);
  await page.locator('.pics a').first().click();
  await expect(bar).toBeInViewport({ ratio: 1 });
  await bar.getByRole('button', { name: 'Закрыть' }).click();
  await expect(bar).toHaveCount(0);
  await page.reload();
  await page.locator('.pics a').first().click();
  await page.waitForTimeout(1900);
  await expect(bar, 'второй раз не просим').toHaveCount(0);
});

test('поиск с главной: раздел первым, запрос остаётся в адресе и после «назад»', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', '1 класс');
  await page.click('form.katalog button');
  await expect(page).toHaveURL(/\/shablony\/\?q=/);
  const first = page.locator('#katalog-out a').first();
  await expect(first).toContainText('Примеры для 1 класса');
  await expect(first).toContainText('раздел');
  await first.click();
  await expect(page).toHaveURL(/primery-1-klass/);
  await page.goBack();
  await expect(page.locator('#katalog-q')).toHaveValue('1 класс');
  await expect(page.locator('#katalog-out a').first()).toBeVisible();
  // Старая ссылка на книжку-малышку ведёт на новую страницу
  await page.goto('/shablony/#ptitsy');
  await expect(page).toHaveURL(/knizhki-malyshki\/#ptitsy$/);
});

test('примеры для 1 класса: варианты и ответы, выбор меняет лист', async ({ page }) => {
  await page.goto('shablony/primery-1-klass/');
  await expect(page.locator('#sums-view svg')).toHaveAttribute('aria-label', 'Лист с примерами, 36 штук');
  await page.check('#sums input[value="sub"]');
  await expect(page.locator('#sums-view')).not.toContainText('+');
  await page.check('#sums input[name="count"][value="20"]');
  await expect(page.locator('#sums-view svg')).toHaveAttribute('aria-label', 'Лист с примерами, 20 штук');
  await page.check('#sums input[name="variants"][value="4"]');
  await expect(page.locator('#sums-view')).toContainText('Вариант 1');
  const wait = page.waitForEvent('download');
  await page.click('#sums button[type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(8);
});

test('лабиринт: каждый раз новый, в файле лабиринты и ответы', async ({ page }) => {
  await page.goto('shablony/labirinty/');
  const view = page.locator('#maze-view');
  await expect(view.locator('svg')).toHaveAttribute('aria-label', /кролику найти морковку/);
  const first = await view.innerHTML();
  await page.click('#maze-new');
  expect(await view.innerHTML()).not.toBe(first);
  await page.selectOption('#maze select[name="pair"]', '4');
  await expect(view.locator('svg')).toHaveAttribute('aria-label', /космонавту/);
  await page.check('#maze input[value="trudnye"]');
  await page.check('#maze input[name="count"][value="3"]');
  const wait = page.waitForEvent('download');
  await page.click('#maze button[type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(6);
});

test('своя снежинка: каждый раз новая, в файле выбранное число листов', async ({ page }) => {
  await page.goto('shablony/snezhinki-iz-bumagi/');
  const view = page.locator('#snow-view');
  await expect(view.locator('svg')).toHaveAttribute('aria-label', 'Снежинка: красивая');
  const first = await view.innerHTML();
  await page.click('#snow-new');
  expect(await view.innerHTML()).not.toBe(first);
  await page.check('#snow input[value="azhurnaya"]');
  await expect(view.locator('svg')).toHaveAttribute('aria-label', 'Снежинка: ажурная');
  await page.check('#snow input[value="elka"]');
  await page.check('#snow input[name="count"][value="5"]');
  const wait = page.waitForEvent('download');
  await page.click('#snow button[type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(5);
});

test('таблица умножения: тренажёр даёт лист с примерами и ответы', async ({ page }) => {
  await page.goto('shablony/tablica-umnozheniya/');
  await expect(page.locator('#drill-view svg')).toHaveAttribute('aria-label', 'Лист с примерами, 48 штук');
  const first = await page.locator('#drill-view').innerHTML();
  await page.click('#drill-new');
  expect(await page.locator('#drill-view').innerHTML()).not.toBe(first);
  await page.check('#drill input[value="div"]');
  await expect(page.locator('#drill-view')).toContainText(' : ');
  const wait = page.waitForEvent('download');
  await page.click('#drill button[type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(2);
  for (const box of await page.locator('#drill input[type="checkbox"]').all()) await box.uncheck();
  await expect(page.locator('#drill-note')).toContainText('хотя бы одно число');
});

test('библиотека: поиск и кнопки тем находят листы, файл скачивается', async ({ page }) => {
  await page.goto('shablony/');
  await page.click('[data-q="грамота"]');
  await expect(page.locator('#katalog-note')).toContainText('Нашлось');
  await expect(page.locator('#katalog-out a b').first()).toContainText('грамот'); // первым — раздел
  await page.fill('#katalog-q', 'маска лиса');
  await expect(page.locator('#katalog-out a b').first()).toHaveText('Маска: лиса');
  const wait = page.waitForEvent('download');
  await page.locator('#katalog-out a').first().click();
  expect((await wait).suggestedFilename()).toBe('maska-lisa.pdf');
  await page.fill('#katalog-q', 'абракадабра');
  await expect(page.locator('#katalog-note')).toContainText('Ничего не нашлось');
});

test('семейные традиции: группы, случайная, свой список и карточки, проект со строчкой «А у нас дома»', async ({ page }) => {
  await page.goto('shablony/semeynye-tradicii/', { waitUntil: 'networkidle' });
  const forma = page.locator('#tradicii');
  const [note, galki] = [page.locator('#tradicii-note'), forma.locator('input:visible')];
  const skachat = async (gde, name) => { const wait = page.waitForEvent('download'); await gde.getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  const listov = async (b) => (await PDFDocument.load(b)).getPageCount();
  await forma.getByRole('button', { name: 'Все', exact: true }).click();
  await expect(galki).toHaveCount(100);
  await expect(forma.locator('[data-nado]:enabled')).toHaveCount(0);
  await forma.getByRole('button', { name: 'На кухне' }).click();
  await expect(galki).toHaveCount(8);
  await forma.getByRole('button', { name: 'Вытянуть случайную' }).click();
  await forma.getByRole('button', { name: 'Отметить её' }).click();
  await expect(note).toHaveText('Отмечено: 1');
  for (const g of await galki.all()) await g.check();
  await forma.getByRole('button', { name: 'На улице' }).click();
  for (const g of (await galki.all()).slice(0, 5)) await g.check();
  await expect(note).toHaveText('Отмечено: 13');
  let [imya, b] = await skachat(forma, 'Скачать список');
  expect([imya, await listov(b)]).toEqual(['Традиции нашей семьи.pdf', 2]);
  [imya, b] = await skachat(forma, 'Карточками');
  expect([imya, await listov(b)]).toEqual(['Карточки семейных традиций.pdf', 2]);
  await forma.getByRole('button', { name: 'Сбросить' }).click();
  await expect(note).toContainText('Отметьте');
  // проект
  const proekt = page.locator('#proekt');
  await proekt.locator('[name="vid"][value="rybalka"]').uncheck();
  await proekt.locator('[name="vid"][value="rybalka"]').check();
  await page.locator('#proekt-pravka').getByLabel('А у нас дома').fill('ездим на пруд за деревней');
  await expect(page.locator('#proekt-view')).toContainText('ездим на пруд');
  [imya, b] = await skachat(proekt, 'Скачать Word');
  expect(b.toString('utf8')).toContain('ездим на пруд за деревней');
});

test('проект «Профессии»: готовый рассказ, лист о маме, своя профессия, PDF и Word', async ({ page }) => {
  await page.goto('shablony/proekt-professii/', { waitUntil: 'networkidle' });
  const [forma, list, panel] = ['#proekt', '#proekt-view', '#proekt-pravka'].map((s) => page.locator(s));
  const skachat = async (name) => { const wait = page.waitForEvent('download'); await forma.getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  await expect(list).toContainText('Профессии');
  await forma.locator('[name="imya"]').fill('Аня Ромашкина');
  await forma.locator('[name="vid"][value="kosmonavt"]').check();
  await expect(list).toContainText('Юрий Гагарин');
  await expect(list.locator('image')).toHaveAttribute('href', 'kart/kosmonavt.webp');
  await forma.locator('[name="vid"][value="mama"]').uncheck();
  await forma.locator('[name="vid"][value="mama"]').check();
  await panel.locator('[data-pole="blok:1"]').fill('врач в детской поликлинике');
  await panel.locator('[data-pole="kart"]').selectOption('vrach');
  await expect(list).toContainText('врач в детской');
  await expect(list.locator('image')).toHaveAttribute('href', 'kart/vrach.webp');
  await page.getByRole('button', { name: 'Добавить свою профессию' }).click();
  await panel.locator('[data-pole="zag"]').fill('Машинист');
  await expect(list).toContainText('Машинист');
  const listov = Number((await page.locator('#proekt-schyot').textContent()).split(' из ')[1]);
  let [imya, b] = await skachat(/^Скачать PDF/);
  expect(imya).toBe('Проект Профессии, Аня Ромашкина.pdf');
  expect((await PDFDocument.load(b)).getPageCount()).toBe(listov);
  [imya, b] = await skachat('Скачать Word');
  const word = b.toString('utf8');
  for (const t of ['врач в детской поликлинике', 'Машинист', 'Юрий Гагарин']) expect(word).toContain(t);
});

test('проект «Тайна имени»: имя заполняет листы, короткое подсказывает полное, незнакомое не мешает, рассказ остаётся, PDF и Word', async ({ page }) => {
  await page.goto('shablony/proekt-tayna-imeni/#ivan', { waitUntil: 'networkidle' });
  const [forma, list, panel, note] = ['#proekt', '#proekt-view', '#proekt-pravka', '#moyo-note'].map((s) => page.locator(s));
  const imya = forma.locator('[name="moyo"]');
  const skachat = async (name) => { const wait = page.waitForEvent('download'); await forma.getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  const otkryt = async (vid) => { await forma.locator(`[value="${vid}"]`).uncheck(); await forma.locator(`[value="${vid}"]`).check(); };
  // рассказ об имени открыт по ссылке, кнопка в нём переносит имя в форму
  await page.locator('#ivan').getByRole('button').click();
  await expect(imya).toHaveValue('Иван');
  await expect(list).toContainText('Иван');
  await imya.fill('саша');
  await note.getByRole('button', { name: 'Александра' }).click();
  await expect(note).toContainText('Имя нашлось');
  await otkryt('russkiy');
  await expect(list).toContainText('Без Александры скучно.');
  await otkryt('pochemu');
  await panel.locator('[data-pole="blok:0"]').fill('имя выбрали мама и папа');
  // имени нет в списке: считаем, что можем, а рассказ ребёнка не трогаем
  await imya.fill('Варфоломей');
  await expect(note).toContainText('в списке нет');
  await expect(forma.getByLabel('Кого так зовут')).toBeVisible();
  await otkryt('pochemu');
  await expect(list).toContainText('имя выбрали мама и папа');
  await otkryt('russkiy');
  await expect(list).toContainText('Без Варфоломея скучно.');
  await imya.fill('Анна');
  await forma.locator('[name="imya"]').fill('Ромашкина Аня');
  const listov = Number((await page.locator('#proekt-schyot').textContent()).split(' из ')[1]);
  let [fayl, b] = await skachat(/^Скачать PDF/);
  expect(fayl).toBe('Проект Тайна имени Анна, Ромашкина Аня.pdf');
  expect((await PDFDocument.load(b)).getPageCount()).toBe(listov);
  [fayl, b] = await skachat('Скачать Word');
  const word = b.toString('utf8');
  for (const t of ['имя выбрали мама и папа', 'Анна Павлова', 'милость, благодать']) expect(word).toContain(t);
});

test('герб семьи: поле выбирают прямо на щите, фамилия и знак попадают на лист, PDF из двух листов, обновление ничего не стирает', async ({ page }) => {
  await page.goto('shablony/gerb-semi/', { waitUntil: 'networkidle' });
  const [forma, list] = ['#gerb', '#gerb-view'].map((s) => page.locator(s));
  const rasskaz = forma.getByLabel('Рассказ о гербе для второго листа');
  await expect(list).toContainText('Герб нашей семьи');
  await forma.getByLabel('Надпись сверху').fill('Герб семьи Ромашкиных');
  await expect(list).toContainText('Герб семьи Ромашкиных');
  await list.locator('path[data-pole="2"]').first().click({ force: true });
  await expect(forma.locator('[name="pole"]:checked')).toHaveValue('2');
  await forma.getByLabel('Знаки на щит').selectOption('zveri');
  await forma.locator('[name="z"][value="lev"]').check();
  await expect(rasskaz).toHaveValue(/Лев — /);
  await rasskaz.fill(`${await rasskaz.inputValue()}\nЩит придумал папа.`);
  await forma.locator('[name="delenie"][value="rassechyon"]').check(); // полей стало меньше, меняем последнее из оставшихся
  await expect(forma.locator('[name="pole"]')).toHaveCount(2);
  await expect(rasskaz).toHaveValue(/Щит придумал папа\.$/);
  const wait = page.waitForEvent('download');
  await forma.getByRole('button', { name: 'Скачать PDF' }).click();
  const f = await wait;
  expect(f.suggestedFilename()).toBe('Герб семьи Ромашкиных.pdf');
  expect((await PDFDocument.load(readFileSync(await f.path()))).getPageCount()).toBe(2);

  await page.reload();
  await expect(list).toContainText('Герб семьи Ромашкиных');
  await expect(rasskaz).toHaveValue(/Щит придумал папа\.$/);
  await forma.getByRole('button', { name: 'Составить рассказ заново' }).click();
  await expect(rasskaz).not.toHaveValue(/папа/);
  await page.locator('.pics [data-gotovyy="smelaya"]').click(); // «Поправить» под готовым гербом
  await expect(forma.locator('[name="shchit"][value="var"]')).toBeChecked();
  await expect(list).toContainText('Герб семьи Ромашкиных');
});

test('герб класса: номер, девиз из списка на странице и герб наугад', async ({ page }) => {
  await page.goto('shablony/gerb-klassa/', { waitUntil: 'networkidle' });
  const [forma, list] = ['#gerb', '#gerb-view'].map((s) => page.locator(s));
  await forma.locator('[data-gotovyy="klass-5"]').click();
  await expect(list).toContainText('Герб 5 класса');
  await forma.locator('[name="bukva"]').fill('5Б');
  await expect(list).toContainText('5Б');
  await page.locator('.devizy').getByRole('button', { name: 'Светим всем' }).click();
  await expect(forma.getByLabel('Девиз на ленте')).toHaveValue('Светим всем');
  await expect(list).toContainText('Светимвсем'); // буквы на ленте стоят по одной
  await forma.getByLabel('Надпись сверху').fill('Герб 5 «Б»');
  const bylo = await list.innerHTML();
  await forma.getByRole('button', { name: 'Придумать за меня' }).click();
  await expect.poll(() => list.innerHTML()).not.toBe(bylo);
  await expect(list).toContainText('Герб 5 «Б»');
});

test('собери свою семью: людей добавляют и подписывают, PDF скачивается, обновление страницы ничего не стирает', async ({ page }) => {
  await page.goto('shablony/risunok-moya-semya/', { waitUntil: 'networkidle' });
  const [forma, list] = ['#semya', '#semya-view'].map((s) => page.locator(s));
  const lyudi = forma.locator('[name="kto"]');
  await expect(list).toContainText('Папа');
  await forma.getByRole('button', { name: 'Мама и я' }).click();
  await expect(lyudi).toHaveCount(2);
  await expect(list).not.toContainText('Папа');
  await forma.getByRole('button', { name: 'кот', exact: true }).click();
  await forma.getByLabel('Подпись').fill('Барсик');
  await expect(list).toContainText('Барсик');
  await expect(forma.locator('[name="volosy"]')).toHaveCount(0); // у кота причёски не выбирают
  await lyudi.first().check();
  const risunok = await list.innerHTML();
  await forma.locator('[name="volosy"][value="kosy"]').check();
  await expect.poll(() => list.innerHTML()).not.toBe(risunok);
  await forma.locator('[name="cvet"]').selectOption('chb');
  const wait = page.waitForEvent('download');
  await forma.getByRole('button', { name: 'Скачать PDF' }).click();
  const f = await wait;
  expect(f.suggestedFilename()).toBe('Моя семья, раскраска.pdf');
  expect((await PDFDocument.load(readFileSync(await f.path()))).getPageCount()).toBe(1);

  await page.reload();
  await expect(list).toContainText('Барсик');
  await expect(forma.locator('[name="volosy"][value="kosy"]')).toBeChecked();
  await forma.getByRole('button', { name: 'Убрать' }).click();
  await expect(lyudi).toHaveCount(2);
  await expect(list).not.toContainText('Мама');
});

test('школьный проект: листы видны сразу, своя страница с фото, PDF и Word скачиваются', async ({ page }) => {
  await page.goto('shablony/proekt-krasnaya-kniga/', { waitUntil: 'networkidle' });
  const [forma, list, schyot] = ['#proekt', '#proekt-view', '#proekt-schyot'].map((s) => page.locator(s));
  const skachat = async (name) => { const wait = page.waitForEvent('download'); await forma.getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  await expect(list).toContainText('Красная книга');
  await expect(schyot).toHaveText('1 из 13');
  await forma.locator('[name="imya"]').fill('Маша Петрова');
  await expect(list).toContainText('Маша Петрова');
  await page.getByRole('button', { name: 'Следующий лист' }).click();
  await expect(list).toContainText('Содержание');
  await forma.locator('[value="leopard"]').check(); // показался лист, который только что отметили
  await expect(list).toContainText('Дальневосточный леопард');
  await expect(schyot).toHaveText('6 из 14');
  await forma.locator('[name="cvet"]').selectOption('chb');
  await expect(list.locator('image')).toHaveAttribute('href', 'kart/leopard-raskraska.webp');
  await forma.locator('[name="tekst"]').selectOption('stroki');
  await expect(list).not.toContainText('Золотистый');
  await forma.locator('[name="cvet"]').selectOption('cvet');
  await forma.locator('[name="tekst"]').selectOption('gotovo');
  await expect(list).toContainText('колечках');

  await forma.getByRole('button', { name: 'Добавить своё животное или растение' }).click();
  await expect(list).toContainText('Место для рисунка или фото');
  const svoya = page.locator('#proekt-pravka');
  await svoya.locator('[data-pole="zag"]').fill('Белоголовый сип');
  await svoya.locator('[data-pole="blok:0"]').fill('В горах Кавказа.');
  await svoya.locator('[type="file"]').setInputFiles(makePng('sip.png', 300, 200, [90, 140, 60]));
  await expect(list.locator('image')).toHaveAttribute('href', /^data:image\/jpeg/);
  await expect(list).toContainText('Белоголовый сип');
  await expect(schyot).toHaveText('10 из 15');

  let [imya, b] = await skachat(/^Скачать PDF, 15 листов/);
  expect(imya).toBe('Проект Красная книга, Маша Петрова.pdf');
  expect((await PDFDocument.load(b)).getPageCount()).toBe(15);
  [imya, b] = await skachat('Скачать Word');
  expect(imya).toBe('Проект Красная книга, Маша Петрова.docx');
  const word = b.toString('utf8'); // внутри файла текст без сжатия
  for (const t of ['Маша Петрова', 'Дальневосточный леопард', 'Белоголовый сип', 'В горах Кавказа.', 'media/risunok20.jpeg']) expect(word).toContain(t);
  await page.reload(); // набранное не пропало
  await expect(schyot).toHaveText(/из 15$/);
  await expect(forma.locator('[name="imya"]')).toHaveValue('Маша Петрова');
  await forma.locator('[value="leopard"]').uncheck();
  await forma.locator('[value="leopard"]').check();
  await svoya.locator('[data-pole="blok:0"]').fill('Живёт в Приморье.');
  await expect(list).toContainText('Живёт в Приморье.');
  await svoya.getByRole('button', { name: 'Вернуть как было' }).click();
  await expect(list).not.toContainText('Живёт в Приморье.');
  await page.getByRole('button', { name: 'Добавить своё животное или растение' }).click();
  await expect(schyot).toHaveText(/из 16$/);
  await svoya.getByRole('button', { name: 'Убрать эту страницу' }).click();
  await expect(schyot).toHaveText(/из 15$/);
});

test('проект «Моя семья»: имена попадают на лист и на древо, картинка меняется, PDF и Word скачиваются', async ({ page }) => {
  await page.goto('shablony/proekt-moya-semya/', { waitUntil: 'networkidle' });
  const [forma, list, panel] = ['#proekt', '#proekt-view', '#proekt-pravka'].map((s) => page.locator(s));
  const skachat = async (name) => { const wait = page.waitForEvent('download'); await forma.getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  await expect(list).toContainText('Моя семья');
  await forma.locator('[name="imya"]').fill('Аня Ромашкина');
  await forma.locator('[name="vid"][value="bab-m"]').check(); // сразу показался её лист
  await panel.locator('[data-pole="blok:0"]').fill('Нина Васильевна');
  await expect(list).toContainText('Нина Васильевна');
  await panel.locator('[data-pole="kart"]').selectOption('foto-serdca');
  await expect(list.locator('image')).toHaveAttribute('href', 'kart/foto-serdca.webp');
  await forma.locator('[name="cvet"]').selectOption('chb');
  await expect(list.locator('image')).toHaveAttribute('href', 'kart/foto-serdca-raskraska.webp');

  await forma.locator('[name="list"][value="drevo"]').uncheck();
  await forma.locator('[name="list"][value="drevo"]').check();
  for (const t of ['Васильевна', 'Аня Ромашкина']) await expect(list).toContainText(t); // длинное имя на табличке в две строки
  const listov = Number((await page.locator('#proekt-schyot').textContent()).split(' из ')[1]);
  let [imya, b] = await skachat(/^Скачать PDF/);
  expect(imya).toBe('Проект Моя семья, Аня Ромашкина.pdf');
  expect((await PDFDocument.load(b)).getPageCount()).toBe(listov);
  [imya, b] = await skachat('Скачать Word');
  expect(imya).toBe('Проект Моя семья, Аня Ромашкина.docx');
  const word = b.toString('utf8'); // внутри файла текст без сжатия
  for (const t of ['Нина Васильевна', 'Аня Ромашкина', 'Семейное древо']) expect(word).toContain(t);
});

test('рамка по ГОСТу: штамп меняется сразу, Word и PDF скачиваются; простая рамка для Word', async ({ page }) => {
  await page.goto('shablony/ramka-po-gostu/', { waitUntil: 'networkidle' });
  const pole = (n) => page.locator(`#gost [name="${n}"]`);
  const skachat = async (forma, name) => { const wait = page.waitForEvent('download'); await page.locator(forma).getByRole('button', { name }).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  await expect(page.locator('#gost-shtamp svg')).toHaveCount(2); // первый лист и следующие
  await pole('nazvanie').fill('Мост через реку');
  await pole('shifr').fill('ДП.08.02.01 ПЗ');
  await expect(page.locator('#gost-shtamp')).toContainText('Мост через реку');
  await expect(page.locator('#gost-view')).toContainText('ДП.08.02.01 ПЗ');
  let [imya, b] = await skachat('#gost', 'Скачать Word');
  expect(imya).toBe('Рамка Мост через реку.docx');
  expect(b.toString('utf8')).toContain('ДП.08.02.01 ПЗ'); // внутри файла текст без сжатия
  [imya, b] = await skachat('#gost', 'Скачать PDF');
  expect(imya).toBe('Рамка Мост через реку.pdf');
  expect((await PDFDocument.load(b)).getPageCount()).toBe(2);

  await pole('vid').selectOption('chertezh');
  await expect(pole('massa')).toBeVisible();
  await expect(pole('nazvanie')).toHaveValue('Мост через реку'); // своё не пропало
  await expect(pole('list')).toHaveValue('1'); // а образец сменился
  await pole('format').selectOption('a3');
  expect((await PDFDocument.load((await skachat('#gost', 'Скачать PDF'))[1])).getPage(0).getWidth()).toBeCloseTo(1190.55, 0);
  await pole('vid').selectOption('pusto');
  await expect(pole('nazvanie')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Очистить штамп' })).toBeHidden();
  await expect(page.locator('#gost-shtamp svg')).toHaveCount(0);
  await pole('vid').selectOption('zapiska'); // А3 у записки не бывает
  await expect(pole('format')).toHaveValue('a4');
  await page.getByRole('button', { name: 'Очистить штамп' }).click();
  await expect(pole('nazvanie')).toHaveValue('');
  await expect(page.locator('#gost-shtamp')).toContainText('Разраб.');

  await page.goto('shablony/ramka-v-word/', { waitUntil: 'networkidle' });
  await page.selectOption('#granicy [name="stranicy"]', 'notFirstPage');
  await page.selectOption('#granicy [name="cvet"]', 'siniy');
  await expect(page.locator('#granicy-view svg')).toHaveAttribute('aria-label', 'Рамка: двойная, синий, на всех, кроме первой');
  [imya, b] = await skachat('#granicy', 'Скачать Word');
  expect(imya).toBe('Рамка двойная.docx');
  expect(b.toString('utf8')).toContain('<w:pgBorders w:display="notFirstPage" w:offsetFrom="page"><w:top w:val="double" w:sz="12" w:space="23" w:color="1F3FA8"/>');
});

test('развёртки: чертёж по своим размерам, складывание, PDF, игра про куб', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('shablony/razvertka-kuba/', { waitUntil: 'networkidle' });
  const pole = (n) => page.locator(`#razvertka [name="${n}"]`);
  const skachat = async () => { const wait = page.waitForEvent('download'); await page.getByRole('button', { name: 'Скачать PDF' }).click(); const f = await wait; return [f.suggestedFilename(), await PDFDocument.load(readFileSync(await f.path()))]; };
  await expect(page.locator('input[name="razmer"]')).toHaveCount(0); // «2 на листе» испортит размер куба
  await pole('a').fill('4,5');
  await expect(page.locator('#razv-fakty')).toContainText('Площадь поверхности 121,5 см²');
  let [imya, pdf] = await skachat();
  expect(imya).toBe('Развёртка. Куб, ребро 4,5 см.pdf');
  expect(pdf.getPageCount()).toBe(1);
  await pole('a').fill('20');
  expect((await skachat())[1].getPageCount()).toBe(9);
  await page.getByRole('button', { name: 'Уменьшить до одного листа' }).click();
  await expect(pole('a')).toHaveValue('6,4');
  await page.locator('[data-variant="9"]').click();
  await expect(pole('variant')).toHaveValue('9');
  await expect(page.locator('#razv-listy svg')).toHaveCount(2); // лесенка с таким ребром на один лист не встаёт
  await page.locator('[data-variant="5"]').click();
  await expect(page.locator('#razv-listy svg')).toHaveCount(1);

  for (let i = 0; i < 10; i++) {
    await page.locator('#kub-otvety button').nth(i % 2).click();
    await expect(page.locator('#kub-slovo')).toHaveText(/^(Верно!|Ошибка\.) (Куб сложился|Красные грани)/);
    if (i < 9) await page.getByRole('button', { name: 'Дальше' }).click();
  }
  await expect(page.locator('#kub-schyot')).toHaveText(/^Готово: верно \d+ из 10$/);
  await page.getByRole('button', { name: 'Сыграть ещё раз' }).click();
  await expect(page.locator('#kub-schyot')).toHaveText('Фигура 1 из 10, верно 0');

  await page.goto('shablony/razvertki-figur/?f=konus&d=6&h=4', { waitUntil: 'networkidle' });
  await expect(page.locator('#razv-fakty')).toContainText('Угол сектора 216°');
  await page.locator('#razvertka label', { hasText: 'Икосаэдр' }).click();
  [imya, pdf] = await skachat();
  expect(imya).toBe('Развёртка. Икосаэдр, ребро 4 см.pdf');

  // Калькулятор конуса передаёт размеры в чертёж, дно включается галочкой
  await page.goto('shablony/konus-iz-bumagi/', { waitUntil: 'networkidle' });
  await page.locator('[name="izvestno"]').selectOption('sektor');
  await expect(page.locator('#konus-itog')).toHaveText('Ширина 10,5 см, высота 20,3 см, длина по боку 21 см, угол сектора 90°.');
  await page.getByRole('button', { name: 'Начертить этот конус' }).click();
  await expect(pole('d')).toHaveValue('10,5');
  await expect(page.locator('#razv-fakty')).toContainText('Площадь боковой поверхности 346,3 см²');
  await pole('dno').check();
  await expect(page.locator('#razv-fakty')).toContainText('Площадь поверхности 432,9 см²');
  [imya] = await skachat();
  expect(imya).toBe('Развёртка. Конус, диаметр 10,5 см, высота 20,33 см.pdf');
});

test('пирамида: частый размер заполняет чертёж, PDF скачивается', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('shablony/piramida-iz-bumagi/', { waitUntil: 'networkidle' });
  await expect(page.locator('input[name="razmer"]')).toHaveCount(0); // «2 на листе» испортит размер пирамиды
  await expect(page.locator('#razv-fakty')).toContainText('Апофема 6,5 см');
  await page.getByRole('link', { name: 'пирамида Хеопса 9,2 и 5,9' }).click();
  await expect(page.locator('#razvertka [name="a"]')).toHaveValue('9,2');
  await expect(page.locator('#razv-fakty')).toContainText('Апофема 7,48 см');
  const wait = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Скачать PDF' }).click();
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(1);
});

test('цилиндр: стаканчик с одним донышком по ссылке, список донышек, PDF', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('shablony/cilindr-iz-bumagi/', { waitUntil: 'networkidle' });
  await expect(page.locator('input[name="razmer"]')).toHaveCount(0);
  await expect(page.locator('#razv-fakty')).toContainText('Площадь поверхности');
  await page.getByRole('link', { name: 'стаканчик 7 × 10' }).click();
  await expect(page.locator('#razvertka [name="d"]')).toHaveValue('7');
  await expect(page.locator('#razvertka [name="dno"]')).toHaveValue('niz');
  await expect(page.locator('#razv-fakty')).toContainText('Площадь дна и боковой поверхности');
  const wait = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Скачать PDF' }).click();
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(1);
  await page.locator('#razvertka [name="dno"]').selectOption('net');
  await expect(page.locator('#razv-fakty')).not.toContainText('Площадь дна');
});

test('коробка по своим размерам: чертёж, узор с надписью, PDF, уменьшить до А4', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('shablony/razvertka-korobki/', { waitUntil: 'networkidle' });
  const pole = (n) => page.locator(`#korobka [name="${n}"]`);
  const fakty = page.locator('#razv-fakty');
  const listy = page.locator('#razv-listy svg');
  await expect(page.locator('input[name="razmer"]')).toHaveCount(0); // «2 на листе» испортит размер коробки
  await expect(fakty).toContainText('Коробка: кусок 16 × 14 см');
  await pole('a').fill('9,5');
  await expect(fakty).toContainText('Коробка: кусок 17,5 × 14 см');
  await pole('nadpis').fill('Самой лучшей Соне');
  await pole('uzor').selectOption('serdechki');
  await expect(pole('razmery')).toBeDisabled(); // поверх узора цифры не читаются
  await expect(listy.first()).toContainText('Соне');
  const wait = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Скачать PDF' }).click();
  const f = await wait;
  expect(f.suggestedFilename()).toBe('Коробка с крышкой 9,5 × 6 × 4 см.pdf');
  expect((await PDFDocument.load(readFileSync(await f.path()))).getPageCount()).toBe(1);

  await page.locator('[data-korobka^="f=samosbor&a=26"]').click();
  await expect(pole('a')).toHaveValue('26');
  await expect(page.locator('#razv-itog')).toContainText('Нужно листов А4');
  await page.getByRole('button', { name: 'Уменьшить до А4' }).click();
  await expect(listy).toHaveCount(1);

  await page.goto('shablony/razvertka-korobki/?f=pachka&a=5&b=3&h=12', { waitUntil: 'networkidle' });
  await expect(fakty).toContainText('Внутри 5 × 3 × 12 см');
});

test('титульный лист: своё видно сразу, Word и PDF скачиваются', async ({ page }) => {
  await page.goto('shablony/titulnyy-list-referata/');
  const list = page.locator('#titul-view');
  await expect(list).toContainText('«Крещение Руси»');
  await page.fill('#titul [name="tema"]', 'Озеро Байкал');
  await page.fill('#titul [name="predmet"]', 'География');
  await expect(list).toContainText('по географии');
  await page.selectOption('#titul [name="gde"]', 'kolledzh'); // нетронутые образцы меняются, вписанное остаётся
  await expect(list).toContainText('Выполнил: студент группы ИС-21');
  await expect(list).toContainText('«Озеро Байкал»');
  for (const [knopka, nachalo, konec] of [['Скачать Word', 'PK', 'docx'], ['Скачать PDF', '%PDF', 'pdf']]) {
    const wait = page.waitForEvent('download');
    await page.locator('#titul').getByRole('button', { name: knopka }).click();
    const fayl = await wait;
    expect(fayl.suggestedFilename()).toBe(`Титульный лист Озеро Байкал.${konec}`);
    expect(readFileSync(await fayl.path()).subarray(0, nachalo.length).toString()).toBe(nachalo);
  }
});

test('рамки: свой текст виден сразу, файлы скачиваются, карточки переключаются', async ({ page }) => {
  await page.route('**/pdf/ramki-a4/*.pdf', async (route) => { // листы рамок лежат во втором репозитории – здесь вместо них пустой лист
    const d = await PDFDocument.create();
    d.addPage(route.request().url().includes('gorizontalnaya') ? [841.89, 595.28] : [595.28, 841.89]).drawRectangle({ x: 1, y: 1, width: 1, height: 1 }); // совсем пустой лист pdf-lib вставлять отказывается
    await route.fulfill({ contentType: 'application/pdf', body: Buffer.from(await d.save()) });
  });
  await page.goto('shablony/novogodnie-ramki/');
  const list = page.locator('#ramki-view svg');
  await expect(list).toContainText('С Новым годом!');
  await page.selectOption('#ramki [name="ramka"]', 'den-rozhdeniya'); // готовое поздравление меняется вместе с рамкой
  await expect(list).toContainText('С днём рождения!');
  await page.fill('#ramki [name="zag"]', 'Ёлка в 10:00');
  await page.getByRole('button', { name: 'Другая рамка' }).click(); // а своё остаётся
  await expect(list).toContainText('Ёлка в 10:00');
  for (const [knopka, nachalo, konec] of [['Скачать Word', 'PK', 'docx'], ['Скачать PDF', '%PDF', 'pdf'], ['Картинкой', '\x89PNG', 'png']]) {
    const wait = page.waitForEvent('download');
    await page.locator('#ramki').getByRole('button', { name: knopka }).click();
    const fayl = await wait;
    expect(fayl.suggestedFilename()).toBe(`Ёлка в 10 00.${konec}`);
    expect(readFileSync(await fayl.path()).subarray(0, nachalo.length).toString('latin1')).toBe(nachalo);
  }
  const karta = page.locator('li[data-ramka="koza"]').first();
  await page.getByLabel('горизонтальные').check();
  await page.getByLabel('чёрно-белые').check();
  await expect(karta.locator('a').first()).toHaveAttribute('href', '../../pdf/ramki-a4/ramka-koza-gorizontalnaya-cherno-belaya.pdf');
  await karta.getByRole('button', { name: 'Вписать текст' }).click();
  await expect(page.locator('#ramki [name="ramka"]')).toHaveValue('koza');
  await expect(list).toHaveAttribute('viewBox', '0 0 297 210');
  const word = page.waitForEvent('download'); // пустая рамка для Word — прямо с карточки
  await karta.getByRole('button', { name: 'Word' }).click();
  expect((await word).suggestedFilename()).toBe('Рамка, Козочки, 2027.docx');
});

test('фото в рамку: снимок видно, картинка и PDF скачиваются, фото никуда не уходит', async ({ page }) => {
  await page.route('**/pdf/ramki-a4/*.pdf', async (route) => { // листы рамок лежат во втором репозитории – здесь вместо них пустой лист
    const d = await PDFDocument.create();
    d.addPage(route.request().url().includes('gorizontalnaya') ? [841.89, 595.28] : [595.28, 841.89]).drawRectangle({ x: 1, y: 1, width: 1, height: 1 }); // совсем пустой лист pdf-lib вставлять отказывается
    await route.fulfill({ contentType: 'application/pdf', body: Buffer.from(await d.save()) });
  });
  await page.goto('shablony/foto-v-ramku/', { waitUntil: 'networkidle' });
  /** Синий снимок с красной серединой. */
  const snimok = async (w, h) => ({ name: 'IMG_1.png', mimeType: 'image/png', buffer: Buffer.from(await page.evaluate(([W, H]) => {
    const g = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
    g.fillStyle = '#1040e0';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#e01010';
    g.fillRect(W * 0.3, H * 0.3, W * 0.4, H * 0.4);
    return g.canvas.toDataURL('image/png').split(',')[1];
  }, [w, h]), 'base64') });
  const knopka = (name) => page.locator('#foto-ramka').getByRole('button', { name });
  const skachat = async (name) => { const wait = page.waitForEvent('download'); await knopka(name).click(); const f = await wait; return [f.suggestedFilename(), readFileSync(await f.path())]; };
  /** Цвета картинки в долях ширины и высоты: снимок — это синий и красный. */
  const cveta = (jpg, tochki) => page.evaluate(async ([b64, t]) => {
    const b = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob());
    const g = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }).getContext('2d');
    g.drawImage(b, 0, 0);
    return [b.width, b.height, ...t.map(([x, y]) => { const [r, , s] = g.getImageData(Math.round(b.width * x), Math.round(b.height * y), 1, 1).data; return r > 150 && s < 90 ? 'красный' : s > 150 && r < 90 ? 'синий' : 'другой'; })];
  }, [jpg.toString('base64'), tochki]);
  await knopka('Сохранить картинку').click();
  await expect(page.locator('#foto-ramka-note')).toHaveText('Сначала выберите фото.');

  const otpravleno = [];
  page.on('request', (r) => { if (r.method() !== 'GET') otpravleno.push(r.url()); });
  await page.setInputFiles('#foto-ramka [name="file"]', await snimok(600, 800));
  const holst = page.locator('#foto-ramka-view canvas');
  await expect(holst).toHaveAttribute('aria-label', 'Ваше фото в рамке «Дед Мороз и Снегурочка»');
  await page.fill('#foto-ramka [name="nadpis"]', 'С Новым годом!');
  let [imya, b] = await skachat('Сохранить картинку');
  expect(imya).toBe('Фото в рамке.jpg');
  expect(await cveta(b, [[0.5, 0.45], [0.2, 0.2]])).toEqual([1654, 2339, 'красный', 'синий']);
  [imya, b] = await skachat('PDF для печати');
  expect(imya).toBe('Фото в рамке.pdf');
  expect((await PDFDocument.load(b)).getPage(0).getWidth()).toBeCloseTo(595.28, 0);
  // в самом PDF снимок виден сквозь рамку
  expect(await page.evaluate(async (b64) => {
    const { getDocument, GlobalWorkerOptions } = await import('/vendor/pdfjs/pdf.min.mjs');
    GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    const str = await (await getDocument({ data: Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) }).promise).getPage(1);
    const viewport = str.getViewport({ scale: 0.5 });
    const canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height });
    await str.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
    const [r, , s] = canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height * 0.45, 1, 1).data;
    return r > 150 && s < 90;
  }, b.toString('base64'))).toBe(true);

  await page.getByRole('button', { name: 'Целиком' }).click();
  await page.selectOption('#foto-ramka [name="skolko"]', '4');
  expect((await PDFDocument.load((await skachat('PDF для печати'))[1])).getPageCount()).toBe(1);
  await page.setInputFiles('#foto-ramka [name="file"]', await snimok(800, 600)); // лежачий снимок сам кладёт лист набок
  await expect(page.locator('#foto-ramka-view')).toHaveClass(/lezha/);
  await page.locator('li[data-ramka="den-rozhdeniya"] [data-vstavit]').first().click();
  await expect(holst).toHaveAttribute('aria-label', 'Ваше фото в рамке «День рождения»');
  await expect(page.locator('#foto-ramka [name="ramka"][value="den-rozhdeniya"]')).toBeChecked();
  expect(await cveta((await skachat('Сохранить картинку'))[1], [[0.5, 0.45]])).toEqual([2339, 1654, 'красный']);
  await page.setInputFiles('#foto-ramka [name="file"]', { name: 'bitaya.png', mimeType: 'image/png', buffer: Buffer.from('не картинка') });
  await expect(page.locator('#foto-ramka-note')).toContainText('Не получилось открыть');
  expect(otpravleno).toEqual([]);
});

test('раскраски: выбранные листы скачиваются одним альбомом', async ({ page }) => {
  await page.goto('shablony/raskraski/mashiny/');
  await expect(page.locator('#albom')).toBeHidden();
  for (const n of ['raketa', 'traktor']) await page.check(`.pics input[value="${n}"]`);
  await expect(page.locator('#albom b')).toHaveText('2 листа');
  const wait = page.waitForEvent('download');
  await page.click('#albom .primary');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(2);
  await page.locator('#albom button').nth(1).click();
  await expect(page.locator('#albom')).toBeHidden();
});

test('«скачать все одним файлом» складывается на месте, ответы в конце', async ({ page }) => {
  await page.goto('shablony/matematicheskie-raskraski/');
  const knopka = page.locator('button[data-imya="uchastki-10-vse"]');
  const wait = page.waitForEvent('download');
  await knopka.click();
  const d = await wait;
  expect(d.suggestedFilename()).toBe('uchastki-10-vse.pdf');
  expect((await PDFDocument.load(readFileSync(await d.path()))).getPageCount()).toBe(16); // восемь заданий и восемь ответов
  await expect(knopka).toHaveText('Скачать все 8 одним файлом');
  await page.route('**/uchastki-10-cvetok.pdf', (r) => r.abort());
  await knopka.click();
  await expect(page.locator('.ne-sobralos')).toHaveText('Не получилось. Проверьте интернет и попробуйте ещё раз.');
});

test('размер рисунка: 4 на листе, большой; «все» и альбом тоже', async ({ page }) => {
  await page.goto('shablony/raskraski/mashiny/');
  const get = async (what) => {
    const wait = page.waitForEvent('download');
    await what.click();
    const d = await wait;
    return [d.suggestedFilename(), (await PDFDocument.load(readFileSync(await d.path()))).getPageCount()];
  };
  const card = page.locator('.pics a[href$="raskraska-pozharnaya-mashina.pdf"]').first();
  const vse = page.locator('main > p button[data-imya="raskraski-mashiny"]');
  expect((await get(card))[0]).toBe('raskraska-pozharnaya-mashina.pdf');
  await page.getByLabel('4 на листе').check();
  expect(await get(card)).toEqual(['raskraska-pozharnaya-mashina-4-na-liste.pdf', 1]);
  expect(await get(vse)).toEqual(['raskraski-mashiny-4-na-liste.pdf', 5]); // 19 рисунков раздела «Техника»
  for (const n of ['raketa', 'traktor']) await page.check(`.pics input[value="${n}"]`);
  expect((await get(page.locator('#albom .primary')))[1]).toBe(1);
  await page.getByLabel('большой, из 4 листов').check();
  expect(await get(card)).toEqual(['raskraska-pozharnaya-mashina-bolshaya.pdf', 4]);
  await expect(vse).toBeHidden(); // 19 рисунков по 4 листа — это 76 листов
  await page.goto('shablony/naydi-lishnee/');
  await page.getByLabel('4 на листе').check();
  expect((await get(page.locator('.pics a').first()))[1]).toBe(2); // задания отдельно, ответы отдельно
  await page.goto('shablony/bumazhnaya-kukla/');
  await expect(page.getByLabel('большой, из 4 листов')).toHaveCount(0);
  await page.getByLabel('4 на листе').check();
  expect((await get(page.locator('.pics a').first()))[1]).toBe(1); // весь набор на одном листе
  expect(await get(page.locator('.pics a[href*=bolshaya]').first())).toEqual(['kukla-devochka-bolshaya.pdf', 8]); // большая остаётся большой
  await page.goto('shablony/list-v-kletku/'); // клетка должна остаться 5 мм
  await expect(page.locator('.lupa').first()).toBeVisible();
  await expect(page.locator('.razmer')).toHaveCount(0);
});

test('лупа: лист видно крупно до скачивания, листы переключаются', async ({ page }) => {
  await page.goto('shablony/naydi-lishnee/');
  await page.locator('.lupa').first().click();
  const box = page.locator('dialog.prosmotr');
  await expect(box.locator('small')).toHaveText('Лист 1 из 2');
  await expect(box.locator('img')).toHaveAttribute('src', /^blob:/);
  await expect(box.locator('a')).toHaveAttribute('href', /lishnee-1\.pdf$/);
  await box.locator('[data-step="1"]').click();
  await expect(box.locator('small')).toHaveText('Лист 2 из 2');
  await expect(box.locator('[data-step="1"]')).toBeDisabled();
  await box.locator('[data-close]').click();
  await expect(box).toBeHidden();
});

test('рисунок по клеточкам из фото: образец и лист по номерам', async ({ page }) => {
  await page.goto('shablony/foto-po-kletochkam/');
  await expect(page.locator('#foto-more')).toBeHidden();
  // Картинка-образец: левая половина красная, правая синяя, 300 × 200
  const png = await page.evaluate(() => {
    const c = Object.assign(document.createElement('canvas'), { width: 300, height: 200 });
    const g = c.getContext('2d');
    g.fillStyle = '#d3262b';
    g.fillRect(0, 0, 150, 200);
    g.fillStyle = '#2b62b5';
    g.fillRect(150, 0, 150, 200);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.setInputFiles('#foto [name="file"]', { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.locator('#foto-legend li')).toHaveCount(2);
  await expect(page.locator('#foto-legend')).toContainText('красный');
  await expect(page.locator('#foto-view canvas')).toHaveAttribute('aria-label', /30 на 20/);
  await page.setInputFiles('#foto [name="file"]', { name: 'bitaya.png', mimeType: 'image/png', buffer: Buffer.from('не картинка') });
  await expect(page.locator('#foto-note')).toContainText('Не получилось открыть');
  await expect(page.locator('#foto-more')).toBeHidden();
  await page.setInputFiles('#foto [name="file"]', { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.locator('#foto-more')).toBeVisible();
  await page.check('[name="level"][value="prosto"]');
  await page.check('[name="square"]');
  await expect(page.locator('#foto-view canvas')).toHaveAttribute('aria-label', /20 на 20/);
  const wait = page.waitForEvent('download');
  await page.click('#foto [type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(2);
});

test('раскраска из фото: контуры, больше линий, ластик, лист А4', async ({ page }) => {
  await page.goto('shablony/raskraska-iz-foto/', { waitUntil: 'networkidle' });
  await page.context().setOffline(true); // «выключите интернет и убедитесь» — так и написано на странице
  // Рыжий круг на зелёном поле той же яркости: по одной яркости контура бы не было
  const png = await page.evaluate(() => {
    const c = Object.assign(document.createElement('canvas'), { width: 300, height: 400 });
    const g = c.getContext('2d');
    g.fillStyle = '#4f9a3c';
    g.fillRect(0, 0, 300, 400);
    g.fillStyle = '#d2691e';
    g.arc(150, 200, 90, 0, 7);
    g.fill();
    return c.toDataURL('image/png').split(',')[1];
  });
  const photo = { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  // Негодный файл сразу за хорошим: первый рисунок досчитается, но сообщение останется
  await page.setInputFiles('#foto [name="file"]', photo);
  await expect(page.locator('#foto-more')).toBeVisible();
  await page.setInputFiles('#foto [name="file"]', { name: 'bitaya.png', mimeType: 'image/png', buffer: Buffer.from('не картинка') });
  await expect(page.locator('#foto-note')).toContainText('Не получилось открыть');
  await page.workers()[0].evaluate(() => 1); // поток занят и ответит, только когда досчитает
  await page.waitForTimeout(200);
  await expect(page.locator('#foto-note')).toContainText('Не получилось открыть');
  await page.setInputFiles('#foto [name="file"]', photo);
  const ready = () => expect(page.locator('#foto [type="submit"]')).toBeEnabled({ timeout: 30000 });
  await ready();
  /** Доля чёрного: всего и в верхней половине. */
  const ink = () => page.evaluate(() => {
    const c = document.querySelector('#foto-view canvas');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let [all, top] = [0, 0];
    for (let i = 0; i < d.length; i += 4) if (d[i] < 128) { all++; if (i < d.length / 2) top++; }
    return [all, top];
  });
  const [all, top] = await ink();
  expect(all, 'круг обведён').toBeGreaterThan(3000);
  expect(all, 'а не залит').toBeLessThan(40000);
  await expect(page.locator('#foto-note'), 'без интернета нейросети нет, рисунок простой').toContainText('попроще');
  await page.check('[name="tool"][value="rub"]');
  const box = await page.locator('#foto-view canvas').boundingBox();
  await page.locator('#foto-view canvas').scrollIntoViewIfNeeded();
  const now = await page.locator('#foto-view canvas').boundingBox();
  await page.mouse.move(now.x + box.width * 0.35, now.y + box.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(now.x + box.width * 0.65, now.y + box.height * 0.27, { steps: 8 });
  await page.mouse.up();
  expect((await ink())[1], 'ластик стёр часть линии').toBeLessThan(top);
  await page.click('[name="undo"]');
  expect(await ink()).toEqual([all, top]);
  // Обвели верхнюю половину — нижняя исчезла, а палец снова листает страницу
  await page.check('[name="tool"][value="keep"]');
  await page.locator('#foto-view canvas').scrollIntoViewIfNeeded(); // после выбора страница прокрутилась
  const at = await page.locator('#foto-view canvas').boundingBox();
  await page.mouse.move(at.x + at.width * 0.02, at.y + at.height * 0.18); // выше может лежать шапка сайта
  await page.mouse.down();
  for (const [x, y] of [[0.98, 0.18], [0.98, 0.5], [0.02, 0.5]]) await page.mouse.move(at.x + at.width * x, at.y + at.height * y, { steps: 6 });
  await page.mouse.up();
  const [half, kept] = await ink();
  expect(half - kept, 'внизу пусто').toBeLessThan(60);
  expect(kept).toBeGreaterThan(top * 0.9);
  await expect(page.locator('[name="tool"][value=""]')).toBeChecked();
  await page.click('[name="undo"]');
  await page.context().setOffline(false);
  const wait = page.waitForEvent('download');
  await page.click('#foto [type="submit"]');
  const doc = await PDFDocument.load(readFileSync(await (await wait).path()));
  const { width, height } = doc.getPage(0).getSize();
  expect([doc.getPageCount(), Math.round(width / MM), Math.round(height / MM)]).toEqual([1, 210, 297]);
});

test('раскраска из фото: рисует нейросеть, второй раз не скачивается', async ({ page, browserName }) => {
  const asked = [];
  page.context().on('request', (r) => { if (r.url().includes('/vendor/onnx/')) asked.push(r.url().split('/').pop()); });
  await page.goto('shablony/raskraska-iz-foto/', { waitUntil: 'networkidle' });
  expect(asked, 'пока фото не выбрали, ничего лишнего').toEqual([]);
  // Лицо: овал, глаза, рот
  const png = await page.evaluate(() => {
    const c = Object.assign(document.createElement('canvas'), { width: 600, height: 800 });
    const g = c.getContext('2d');
    const spot = (color, ...e) => { g.fillStyle = color; g.beginPath(); g.ellipse(...e, 0, 0, 7); g.fill(); };
    g.fillStyle = '#9fc3dd';
    g.fillRect(0, 0, 600, 800);
    spot('#f0c8a4', 300, 400, 190, 250);
    for (const x of [225, 375]) { spot('#fff', x, 340, 34, 20); spot('#2b1a10', x, 340, 14, 16); }
    spot('#b03a3a', 300, 520, 70, 20);
    return c.toDataURL('image/png').split(',')[1];
  });
  const photo = { name: 'litso.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  await page.setInputFiles('#foto [name="file"]', photo);
  await expect(page.locator('#foto-note')).toContainText(/черновик|Нейросеть рисует/, { timeout: 30000 });
  await expect(page.locator('#foto-note')).toHaveText('', { timeout: 60000 });
  expect(asked.sort()).toEqual(['kontury.onnx', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm', 'ort.wasm.min.mjs']);
  // Глаза есть, на щеке и на фоне пусто
  const dark = (x, y, r) => page.evaluate(([x, y, r]) => {
    const c = document.querySelector('#foto-view canvas');
    const k = c.width / 600;
    const d = c.getContext('2d').getImageData((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) n += d[i] < 128;
    return n / (d.length / 4);
  }, [x, y, r]);
  for (const x of [225, 375]) expect(await dark(x, 340, 40), 'глаз').toBeGreaterThan(0.05);
  expect(await dark(300, 520, 80), 'рот').toBeGreaterThan(0.03);
  for (const [x, y] of [[200, 460], [40, 60], [560, 740]]) expect(await dark(x, y, 25), 'пусто').toBeLessThan(0.02);
  await page.setInputFiles('#foto [name="file"]', { ...photo, name: 'esche.png' });
  // Пока нейросеть считает, черновик уже на экране и его можно скачать: на телефоне ждать до полуминуты
  await page.waitForFunction(() => document.querySelector('#foto-note').textContent.includes('Нейросеть рисует') && !document.querySelector('#foto [type="submit"]').disabled);
  expect(await dark(300, 520, 80), 'рот есть уже в черновике').toBeGreaterThan(0.03);
  await expect(page.locator('#foto-note')).toHaveText('', { timeout: 60000 });
  expect(asked.length, 'второй раз не скачивали').toBe(4);
});

test('список имён: грамоты и прописи сразу на всю группу', async ({ page }) => {
  await page.goto('shablony/gramoty/');
  await page.click('.spisok summary');
  await page.fill('[name="list"]', '1. Иванова Маша\n2. Петров Иван\n3. Сидорова Аня');
  await expect(page.locator('#gramota button')).toHaveText('Скачать 3 листа');
  await expect(page.locator('#gramota-view')).toContainText('Иванова Маша');
  let wait = page.waitForEvent('download');
  await page.click('#gramota button');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(3);
  await page.fill('[name="list"]', '');
  await expect(page.locator('#gramota button')).toHaveText('Скачать PDF');
  await page.goto('shablony/propisi/');
  await page.click('.spisok summary');
  await page.fill('[name="list"]', 'Маша, Ваня');
  await expect(page.locator('#name-view svg')).toHaveAttribute('aria-label', 'Пропись: МАША');
  await expect(page.locator('#name-form button')).toHaveText('Скачать 2 листа');
  wait = page.waitForEvent('download');
  await page.click('#name-form button');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(2);
});

test('письмо от Деда Мороза: имя, свой текст, вся группа и раскраска', async ({ page }) => {
  await page.goto('shablony/pismo-ot-deda-moroza/');
  const list = page.locator('#pismo-view');
  const tekst = page.locator('[name="tekst"]');
  await page.fill('[name="imya"]', 'Тимофей');
  await page.fill('[name="pohvala"]', 'умеешь плавать');
  await expect(list).toContainText('Здравствуй, Тимофей!');
  await expect(tekst).toHaveValue(/я знаю, что ты умеешь плавать\. Молодец!/);
  await page.selectOption('[name="komu"]', 'shkolnik');
  await expect(tekst).toHaveValue(/чудеса делают не посохом/);
  await expect(list, 'имя остаётся').toContainText('Тимофей');
  await page.selectOption('[name="fon"]', 'svitok');
  await page.selectOption('[name="cvet"]', 'chb');
  await expect(list.locator('image')).toHaveAttribute('href', 'fon-svitok-raskraska.webp');
  await tekst.fill('Мой собственный текст.');
  await expect(list).toContainText('Мой собственный текст.');
  await page.fill('[name="podarok"]', 'лыжи');
  await expect(tekst, 'свой текст не переписываем').toHaveValue('Мой собственный текст.');
  await page.click('[data-nazad]');
  await expect(tekst).toHaveValue(/Подарок под ёлкой: лыжи\./);
  let wait = page.waitForEvent('download');
  await page.click('#pismo [type="submit"]');
  let file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Письмо от Деда Мороза — Тимофей.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(1);
  await page.click('.spisok summary');
  await page.fill('[name="list"]', 'Маша\nПетя\nСоня');
  await expect(page.locator('#pismo [type="submit"]')).toHaveText('Скачать 3 листа');
  wait = page.waitForEvent('download');
  await page.click('#pismo [type="submit"]');
  file = await wait;
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(3);
  await page.goto('shablony/pismo-dedu-morozu/');
  await page.fill('[name="imya"]', 'Ваня');
  await expect(list).toContainText('Меня зовут Ваня');
});

test('письмо солдату: текст, рисунок и заголовок меняются вместе, пример с кнопкой, PDF', async ({ page }) => {
  await page.goto('shablony/pismo-soldatu/');
  const list = page.locator('#pismo-view');
  const pole = (n) => page.locator(`[name="${n}"]`);
  await expect(list).toContainText('Письмо солдату');
  await pole('imya').fill('Тимофей');
  await expect(list).toContainText('Пишет тебе Тимофей');
  await page.locator('button[data-tekst="pape"]').click(); // пример внизу страницы
  await expect(pole('komu')).toHaveValue('pape');
  await expect(pole('obr')).toHaveValue('Здравствуй, папа!');
  await expect(list).toContainText('Письмо папе');
  await expect(list, 'имя остаётся').toContainText('Тимофей');
  await pole('komu').selectOption('ng');
  await expect(list.locator('image')).toHaveAttribute('href', 'fon-zima.webp');
  await pole('fon').selectOption('nebo');
  await pole('zag').selectOption('Привет из дома!');
  await pole('komu').selectOption('k2');
  await expect(list.locator('image'), 'рисунок выбран руками').toHaveAttribute('href', 'fon-nebo.webp');
  await expect(list).toContainText('Привет из дома!');
  await pole('cvet').selectOption('chb');
  const wait = page.waitForEvent('download');
  await page.click('#pismo [type="submit"]');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Письмо солдату — Тимофей.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(1);
  await pole('komu').selectOption('pusto');
  await pole('zag').selectOption('');
  await expect(list.locator('text')).toHaveCount(0);
});

test('ребусы на экране: ошибка, подсказки, верный ответ, счёт, раздел по ссылке', async ({ page }) => {
  const rebusy = JSON.parse(readFileSync('site/shablony/rebusy/rebusy.json', 'utf8'));
  await page.goto('shablony/rebusy/');
  const note = page.locator('#igra-note');
  const otvet = page.locator('#igra [name="otvet"]');
  await expect(page.locator('#igra-view svg')).toBeVisible();
  await page.click('#igra [type="submit"]');
  await expect(note).toContainText('Впишите слово');
  await otvet.fill('абракадабра');
  await otvet.press('Enter');
  await expect(note).toContainText('Пока не то');
  await page.click('[data-podskazka]');
  await expect(note).toContainText(/На картинк/);
  await page.click('[data-podskazka]');
  const [, a, z] = (await note.textContent()).match(/Первая буква «(.)», последняя «(.)»/);
  const dlina = Number((await otvet.getAttribute('placeholder')).match(/\d+/)[0]);
  // слово узнаём перебором: первая и последняя буквы и длина известны
  for (const [slovo] of rebusy['2-klass'].filter(([s]) => s.length === dlina && s[0].toUpperCase() === a && s.at(-1).toUpperCase() === z)) {
    await otvet.fill(slovo.toUpperCase());
    await otvet.press('Enter');
    if ((await note.textContent()).startsWith('Верно!')) break;
  }
  await expect(note).toContainText('Верно!');
  await expect(page.locator('#igra-schet')).toHaveText('Отгадано: 1');
  await expect(page.locator('[data-pokazat]')).toBeDisabled();
  await page.click('[data-dalshe]');
  await expect(note).toHaveText('');
  await page.click('[data-pokazat]');
  await expect(note).toContainText('Ответ.');
  await page.locator('[data-igra="matematika"]').click();
  await expect(page.locator('#igra [name="kto"]')).toHaveValue('matematika');
  await expect(page.locator('#igra-view svg')).toBeVisible();
});

test('генератор ребусов: слова, другой вариант, уровень, примеры, PDF с ответами и PNG', async ({ page }) => {
  await page.goto('shablony/generator-rebusov/');
  const spisok = page.locator('#generator-view li');
  const pole = (n) => page.locator(`#generator [name="${n}"]`);
  await expect(spisok).toHaveCount(3);
  await pole('slova').fill('Ракушка, домик; снегурочка\nъъъ, ракушка');
  await expect(spisok).toHaveCount(3);
  await expect(spisok.first()).toContainText('Ракушка');
  await expect(page.locator('#generator-note')).toContainText('«ъъъ»');
  const bylo = await spisok.first().locator('p').first().textContent();
  await spisok.first().locator('[data-drugoy]').click();
  await expect(spisok.first().locator('p').first()).not.toHaveText(bylo);
  let wait = page.waitForEvent('download');
  await spisok.nth(1).locator('[data-png]').click();
  expect((await wait).suggestedFilename().replace(/_/g, ' ')).toBe('Ребус 2.png');
  await page.click('[data-primer^="понедельник"]');
  await expect(spisok).toHaveCount(6);
  await expect(pole('nazvanie')).toHaveValue('Ребусы: дни недели');
  await pole('slova').fill('понедельник, вторник, среда, четверг, пятница, суббота, неделя');
  await expect(spisok).toHaveCount(7);
  await pole('uroven').selectOption('3');
  await expect(spisok).toHaveCount(7);
  wait = page.waitForEvent('download');
  await page.click('#generator [type="submit"]');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Ребусы дни недели.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount(), 'два листа с ребусами и ответы').toBe(3);
  await pole('slova').fill('');
  await expect(page.locator('#generator [type="submit"]')).toBeDisabled();
});

test('кроссворд на экране: ошибка, буква, верное слово, нажатие на клетку, все ответы, тема в картинках', async ({ page }) => {
  await page.goto('shablony/krossvordy/');
  const [note, otvet, schet, vopros] = [page.locator('#igra-note'), page.locator('#igra [name="otvet"]'), page.locator('#igra-schet'), page.locator('#igra-vopros')];
  await expect(vopros).toContainText('2 по горизонтали, 5 букв. Бессмертный злодей');
  await otvet.press('Enter');
  await expect(note).toContainText('Впишите слово');
  await otvet.fill('маг');
  await otvet.press('Enter');
  await expect(note).toContainText('Здесь 5 букв, а в вашем слове 3 буквы');
  await otvet.fill('велес');
  await otvet.press('Enter');
  await expect(note).toContainText('Пока не то');
  await page.click('[data-bukva]');
  await expect(note).toContainText('Открыли букву «К»');
  await otvet.fill('кощей');
  await otvet.press('Enter');
  await expect(note).toHaveText('Верно: КОЩЕЙ.');
  await expect(schet).toHaveText('Отгадано: 1 из 16');
  await expect(vopros).not.toContainText('Бессмертный');
  await page.locator('#igra-view [data-k]').last().click();
  await expect(page.locator('#igra-spisok [aria-current]')).toHaveCount(1);
  await page.click('[data-slovom]');
  await expect(schet).toHaveText('Отгадано: 2 из 16');
  await page.click('[data-otvety]');
  await expect(schet).toHaveText('Отгадано: 16 из 16');
  await expect(page.locator('#igra [type="submit"]')).toBeDisabled();
  await page.click('[data-setka]');
  await expect(schet).toHaveText('Отгадано: 0 из 16');
  // Safari на сервере иногда теряет нажатие: пока страница едет к кнопке, подгружаются картинки
  await expect(async () => {
    await page.locator('[data-igra="kartinki-odezhda"]').click();
    await expect(page.locator('#igra [name="kto"]')).toHaveValue('kartinki-odezhda', { timeout: 1500 });
  }).toPass();
  await expect(page.locator('#igra-spisok .kartinkami svg')).toHaveCount(12);
});

test('составитель кроссвордов: свои слова, готовая тема, ключевое слово, PDF с ответами, картинка, вопросы', async ({ page }) => {
  await page.goto('shablony/sostavit-krossvord/');
  const pole = (n) => page.locator(`#sostavitel [name="${n}"]`);
  const [listov, note] = [page.locator('#sostavitel-view li'), page.locator('#sostavitel-note')];
  await expect(listov).toHaveCount(2);
  await expect(note).toContainText('В сетке 10 слов');
  await pole('tema').selectOption('drevniy-egipet');
  await expect(pole('nazvanie')).toHaveValue('Кроссворд «Древний Египет»');
  await expect(note).toContainText('В сетке 15 слов');
  await pole('skolko').selectOption('10');
  await expect(note).toContainText('В сетке 10 слов');
  await pole('klyuch').fill('нил');
  await expect(note).toContainText('Остались в запасе');
  await pole('klyuch').fill('');
  await pole('skolko').selectOption('');
  await pole('slova').fill('самовар - Кипятит воду\nСамара - Город на Волге\nшкола\nъъъ');
  await expect(note).toContainText('Не встали: «ЪЪЪ»');
  await expect(note).toContainText('«ШКОЛА»');
  await pole('nazvanie').fill('Мой <кроссворд>');
  await expect(listov.first()).toContainText('Мой <кроссворд>');
  const bylo = await listov.first().innerHTML();
  await page.click('[data-deystvie="variant"]');
  await expect.poll(() => listov.first().innerHTML()).not.toBe(bylo);
  let wait = page.waitForEvent('download');
  await page.click('[data-deystvie="setka"]');
  expect((await wait).suggestedFilename().replace(/_/g, ' ')).toBe('Мой кроссворд.png');
  wait = page.waitForEvent('download');
  await page.click('#sostavitel [type="submit"]');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Мой кроссворд.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount(), 'лист и ответы').toBe(2);
  await page.click('[data-deystvie="tekst"]');
  await expect(note).toContainText(/Вопросы скопированы|не дал скопировать/);
  await pole('slova').fill('');
  await expect(page.locator('#sostavitel [type="submit"]')).toBeDisabled();
  await expect(note).toContainText('Впишите слова');
});

test('Солнечная система: планеты идут, останавливаются, карточка, вес и возраст, день рождения на модели', async ({ page }) => {
  await page.goto('shablony/solnechnaya-sistema/');
  const [hod, data, karta] = [page.locator('[data-hod]'), page.locator('#nebo-data'), page.locator('#nebo-kartochka')];
  await expect(page.locator('#nebo-pole [data-telo]')).toHaveCount(8);
  await expect(hod).toHaveText('Стоп');
  await page.locator('#nebo-krugi').scrollIntoViewIfNeeded(); // пока модели не видно, она стоит
  const gde = () => page.locator('[data-telo="merkuriy"]').getAttribute('transform');
  const bylo = await gde();
  await expect.poll(gde, 'Меркурий идёт').not.toBe(bylo);
  await hod.click();
  await expect(hod).toHaveText('Пуск');
  const stoit = await gde();
  await page.waitForTimeout(300);
  expect(await gde()).toBe(stoit);
  await expect(karta).toContainText('Земля: наша планета');
  await page.locator('#nebo-pole').click(); // середина поля: Солнце
  await expect(karta).toContainText('Солнце: звезда');
  await page.click('[data-planeta="saturn"]');
  await expect(karta).toContainText('больше 280');
  await expect(karta.locator('a[download]')).toHaveCount(2);
  await expect(page.locator('#raschet-view tbody tr')).toHaveCount(9);
  await page.fill('#raschet [name="ves"]', '60');
  await expect(page.locator('#raschet-view tr', { hasText: 'Луна' })).toContainText('10,2 кг');
  await page.fill('#raschet [name="data"]', '2010-05-09');
  await page.click('[data-rozhdenie]');
  await expect(data).toHaveText('9 мая 2010');
  await page.fill('#raschet [name="data"]', '');
  await expect(page.locator('[data-rozhdenie]')).toBeDisabled();
  await expect(page.locator('#raschet-view th')).toHaveCount(2);
  await page.click('[data-segodnya]');
  await expect(data).toContainText(String(new Date().getFullYear()));
});

test('Русский алфавит: азбука, слова по порядку, шифр в обе стороны, игра', async ({ page }) => {
  await page.goto('shablony/alfavit/');
  const karta = page.locator('#azbuka-kartochka');
  await expect(karta.locator('svg')).toHaveCount(3);
  await page.click('[data-nazad]'); // перед А стоит Я
  await expect(karta).toContainText('33-я по счёту, гласная');
  await page.locator('.azbuka-bukvy button', { hasText: /^Ъ$/ }).click();
  await expect(karta).toContainText('Своего звука нет');
  await expect(karta).toContainText('К подъезду подъехал кран');
  await page.selectOption('#kopiya [name="vid"]', 'nomera');
  await expect(page.locator('#kopiya-view')).toHaveValue(/^1\. А\n2\. Б[\s\S]*33\. Я$/);
  await page.fill('#slova-form [name="slova"]', 'ель, Ёлка, енот, арбуз, арбуз');
  await expect(page.locator('#slova-view')).toHaveValue('арбуз\nарбуз\nЁлка\nель\nенот');
  await page.check('#slova-form [name="povtory"]');
  await page.check('#slova-form [name="nomera"]');
  await expect(page.locator('#slova-view')).toHaveValue('1. арбуз\n2. Ёлка\n3. ель\n4. енот');
  await page.fill('#shifr-form [name="tekst"]', 'мой кот');
  await expect(page.locator('#shifr-form [name="chisla"]')).toHaveValue('14-16-11 / 12-16-20');
  await page.fill('#shifr-form [name="chisla"]', '19-16-3-1');
  await expect(page.locator('#shifr-form [name="tekst"]')).toHaveValue('сова');
  const knopki = page.locator('#igra-alf-pole button');
  await expect(knopki).toHaveCount(10);
  const PORYADOK = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
  const ryad = (await knopki.allTextContents()).sort((a, b) => PORYADOK.indexOf(a) - PORYADOK.indexOf(b));
  await page.click(`#igra-alf-pole [data-b="${ryad[1]}"]`); // не по порядку: ошибка
  for (const b of ryad) await page.click(`#igra-alf-pole [data-b="${b}"]`);
  await expect(page.locator('#igra-alf-schet')).toContainText('ошибок 1');
  await page.click('[data-igra="sosed"]');
  await expect(knopki).toHaveCount(4);
  await expect(page.locator('#igra-alf-schet')).toContainText('Вопрос 1 из 10');
});

test('Английский алфавит: азбука, слово по буквам, запись с транскрипцией, игра с названиями', async ({ page }) => {
  await page.goto('shablony/angliyskiy-alfavit/');
  const karta = page.locator('#azbuka-kartochka');
  await expect(karta.locator('svg')).toHaveCount(3);
  await page.locator('.azbuka-bukvy button', { hasText: /^X$/ }).click();
  await expect(karta).toContainText('[eks], «экс»');
  await expect(karta).toContainText('A fox has six boxes.');
  await page.fill('#spell-form [name="slovo"]', 'José 5');
  await expect(page.locator('#spell-view span')).toHaveCount(4);
  await expect(page.locator('#spell-view')).toContainText('джей');
  await page.fill('#spell-form [name="slovo"]', 'кот');
  await expect(page.locator('#spell-view')).toContainText('Впишите слово английскими буквами');
  await page.selectOption('#kopiya [name="vid"]', 'nazvaniya');
  await expect(page.locator('#kopiya-view')).toHaveValue(/^A a — \/eɪ\/ — эй[\s\S]*Z z — \/zed\/ — зэд$/);
  await page.click('[data-igra="nazvaniya"]');
  await expect(page.locator('#igra-alf-pole')).toContainText('Какая буква называется');
  await expect(page.locator('#igra-alf-pole button')).toHaveCount(4);
  await page.locator('#igra-alf-pole button').first().click();
  await expect(page.locator('#igra-alf-schet')).toContainText('Вопрос 2 из 10');
});

test('Найди отличия: нажатие по картинке, промах, подсказка, все ответы, другая картинка', async ({ page }) => {
  await page.goto('shablony/naydi-otlichiya/');
  const schet = page.locator('#otl-schet');
  await expect(schet).toHaveText('Найдено 0 из 5');
  const karta = page.locator('.otl-kart');
  await karta.first().scrollIntoViewIfNeeded();
  const nazhat = async (n, x, y) => { const r = await karta.nth(n).boundingBox(); await karta.nth(n).click({ position: { x: (r.width * x) / 800, y: (r.height * y) / 600 } }); };
  await nazhat(0, 700, 470); // цветок на первой картинке
  await expect(schet).toHaveText('Найдено 1 из 5');
  await nazhat(1, 400, 390); // шарф на второй
  await expect(schet).toHaveText('Найдено 2 из 5');
  await nazhat(0, 400, 60); // пустое небо
  await expect(schet).toHaveText('Найдено 2 из 5');
  await expect(page.locator('#otl-spisok li')).toHaveCount(2);
  await page.click('[data-podskazka]');
  await expect(page.locator('.otl-kart ellipse.namek')).toHaveCount(2);
  await nazhat(0, 630, 280);
  await nazhat(0, 183, 320);
  await nazhat(0, 110, 210);
  await expect(schet).toContainText('Все 5 отличий на месте');
  await page.click('[data-dalshe]');
  await expect(schet).toHaveText('Найдено 0 из 5');
  await page.click('[data-vse]');
  await expect(page.locator('#otl-spisok li')).toHaveCount(5);
  await page.locator('[data-igrat="kosmos"]').click();
  await expect(schet).toHaveText('Найдено 0 из 8');
  await expect(karta.first().locator('img')).toHaveAttribute('src', 'kosmos.webp');
});

test('Таблицы Шульте: таймер, ошибка, серия из пяти с подсчётом, свои листы в PDF', async ({ page }) => {
  await page.goto('shablony/tablicy-shulte/');
  const schet = page.locator('#sh-schet');
  const proyti = async () => { await page.click('[data-start]'); const n = await page.locator('#sh-pole [data-i]').count(); for (let i = 0; i < n; i++) await page.click(`#sh-pole [data-i="${i}"]`); };
  await page.selectOption('#sh-vid', 'chisla-3');
  await page.click('[data-start]');
  await expect(schet).toHaveText('Ищите: 1');
  await page.click('#sh-pole [data-i="8"]'); // девятка вместо единицы
  await expect(schet).toHaveText('Ищите: 1');
  for (let i = 0; i < 9; i++) await page.click(`#sh-pole [data-i="${i}"]`);
  await expect(schet).toContainText('ошибок: 1');
  await page.selectOption('#sh-seriya', '5');
  for (let k = 0; k < 5; k++) await proyti();
  await expect(page.locator('#sh-itog')).toContainText('Среднее время (ЭР)');
  await expect(page.locator('[data-start]')).toHaveText('Ещё одна серия');
  await page.selectOption('#sh-vid', 'gorbov-7');
  await page.click('[data-start]');
  await page.click('#sh-pole [data-i="0"]');
  await expect(schet).toHaveText('Ищите: 24 красную');
  await page.selectOption('#shulte-form [name="vid"]', 'rus-5');
  await page.fill('#shulte-form [name="listov"]', '3');
  await expect(page.locator('#shulte-note')).toContainText('Таблиц: 12');
  const wait = page.waitForEvent('download');
  await page.click('#shulte-form [type="submit"]');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Таблица Шульте с буквами.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(3);
});

test('Словарные слова: вставить буквы, ошибка остаётся в трудных, написать по памяти, свои слова в PDF', async ({ page }) => {
  const { SLOVA, mesta } = await import('../site/js/engine/slovar.js');
  await page.goto('shablony/slovarnye-slova/?klass=1');
  await expect(page.locator('#sl-klass')).toHaveValue('1');
  await page.selectOption('#sl-skolko', '5');
  const [schet, pole] = [page.locator('#sl-schet'), page.locator('#sl-pole')];
  for (let n = 1; n <= 5; n++) {
    await expect(schet).toHaveText(`Слово ${n} из 5`);
    // Слово узнаём по виду с пропусками: у похожих слов набор кнопок и буквы вокруг разные
    const vid = async () => (await pole.locator('.slovo').innerHTML()).replace(/<span[^>]*>\?<\/span>/g, '?').replace(/<[^>]+>/g, '');
    const maska = await vid();
    const q = SLOVA.filter((s) => s.k === 1).find((s) => { let t = ''; for (let i = 0; i < s.s.length; i++) { const m = mesta(s).find((x) => i >= x.i && i < x.i + x.n); if (!m) t += s.s[i]; else if (i === m.i) t += '?'; } return t === maska; });
    for (const [i, m] of mesta(q).entries()) {
      if (n === 1 && !i) { await pole.locator('[data-b]').filter({ hasNotText: new RegExp(`^${m.verno}$`) }).first().click(); await expect(page.locator('#sl-otvet')).toContainText('Не эта.'); }
      await pole.locator(`[data-b="${m.verno}"]`).click();
    }
    await pole.locator('[data-dalshe]').click();
  }
  await expect(schet).toHaveText('Готово: верно 4 из 5');
  await expect(page.locator('#sl-itog')).toContainText('«4»');
  await expect(page.locator('#sl-klass option[value="moi"]')).toHaveText('Мои трудные слова (1)');
  await page.selectOption('#sl-klass', 'moi');
  await page.selectOption('#sl-kak', 'zapomnit');
  await expect(schet).toHaveText('Слово 1 из 1');
  const slovo = (await pole.locator('.slovo').innerText()).trim();
  await pole.locator('input').fill(slovo, { timeout: 9000 });
  await pole.locator('[type="submit"]').click();
  await expect(page.locator('#sl-otvet')).toContainText('Верно!');
  await page.selectOption('#slovar-form [name="klass"]', 'svoi');
  await page.selectOption('#slovar-form [name="vid"]', 'kartochki');
  await page.fill('#slovar-form [name="svoi"]', 'корова\nк(о)мпьютер');
  await expect(page.locator('#slovar-note')).toContainText('2 слова');
  const wait = page.waitForEvent('download');
  await page.click('#slovar-form [type="submit"]');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Словарные слова. Карточки.pdf');
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(2);
});

test('Диктанты: голос диктует по шагам, проверка находит ошибки, свой текст', async ({ page }) => {
  // Настоящего русского голоса на проверочном сервере нет: поддельный записывает, что ему дали прочитать
  await page.addInitScript(() => {
    window.skazano = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'ru-RU' }], cancel() { clearTimeout(this.t); }, speak(f) { window.skazano.push(f.text); this.t = setTimeout(() => f.onend?.(), 10); }, addEventListener() {} } });
  });
  await page.goto('shablony/diktanty-2-klass/');
  await expect(page.locator('#dk-klass')).toHaveValue('2');
  const schet = page.locator('#dk-schet');
  await expect(schet).toContainText('Чудеса в лесу');
  await page.click('#dk-diktovat');
  await expect(schet).toContainText('Предложение 1 из 5');
  for (let i = 0; i < 40 && await page.locator('#dk-dalshe').isVisible(); i++) await page.locator('#dk-dalshe').click();
  await expect(schet).toContainText('Диктант записан');
  expect(await page.evaluate(() => window.skazano[0])).toBe('Ваня и Катя шли в чащу.');
  await page.fill('#dk-pole', 'Ваня и Катя шли в чящу. У реки шумели камыши. На пеньке прыгала птичка. У ёлки дети нашли шишки. Чудесный был день!');
  await page.click('#dk-proverit');
  const itog = page.locator('#dk-itog');
  await expect(itog).toContainText('1 ошибка в словах, 0 в знаках препинания.');
  await expect(itog).toContainText('«4»');
  await expect(itog.locator('del')).toHaveText('чящу');
  await page.click('a[data-diktant="2-3-2"]');
  await expect(schet).toContainText('Подарок');
  await page.selectOption('#dk-klass', 'svoi');
  await page.fill('#dk-svoi textarea', 'Пошёл дождь.');
  await page.fill('#dk-pole', 'Пошёл дождь.');
  await page.click('#dk-proverit');
  await expect(itog).toContainText('Без ошибок!');
});

test('Техника чтения: минута, ошибки, последнее слово и список замеров', async ({ page }) => {
  await page.clock.install();
  await page.goto('shablony/tehnika-chteniya-2-klass/');
  await expect(page.locator('#ch-tekst')).toHaveValue('2-1');
  await expect(page.locator('#ch-pole')).toBeHidden();
  await page.click('#ch-nachat');
  await page.clock.runFor(5000);
  await page.click('.sl[data-i="6"]');
  await page.clock.runFor(56000);
  const schet = page.locator('#ch-schet');
  await expect(schet).toContainText('Минута!');
  await page.click('.sl[data-i="38"]');
  const itog = page.locator('#ch-itog');
  await expect(itog).toContainText('39 слов в минуту, 1 ошибка');
  await page.click('.sl[data-i="40"]'); // нажали не туда: можно поправить
  await expect(itog).toContainText('41 слово в минуту');
  await expect(page.locator('#ch-spisok li')).toHaveCount(1);
  await page.click('#ch-nachat');
  await page.clock.runFor(30000);
  await page.click('#ch-gotovo');
  await expect(itog).toContainText(/(99|100) слов в минуту, без ошибок/);
  await expect(page.locator('#ch-spisok li')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('#ch-spisok li')).toHaveCount(2);
});

test('Разбор слова: поиск, шаги с подсказкой, своё слово и лист с ответами', async ({ page }) => {
  await page.goto('shablony/razbor-slova-po-sostavu/?klass=2');
  await expect(page.locator('#ss-klass')).toHaveValue('2');
  await expect(page.locator('#ss-schet')).toHaveText('Слово 1 из 5');
  const [karta, otvet, itog] = ['#ss-karta', '#ss-otvet', '#ss-itog'].map((s) => page.locator(s));
  const bukva = (i) => page.click(`#ss-bukvy [data-i="${i}"]`);
  await page.fill('#ss-slovo', 'подберезовик');
  await page.click('#ss-poisk button');
  await expect(karta).toContainText('Приставка под-, корень берёз, суффикс -ов, суффикс -ик, окончание нулевое');
  await page.click('[data-samomu]');
  await page.click('[data-k="net"]');
  await expect(otvet).toContainText('Не совсем');
  await page.click('[data-k="nol"]');
  await bukva(3);
  await bukva(7);
  await page.click('[data-k="suff"]'); // суффиксов два, а не один
  await expect(otvet).toContainText('Не совсем');
  await bukva(10);
  await page.click('[data-k="suff"]');
  await expect(itog).toContainText('суффикс -ов, суффикс -ик');
  await page.fill('#ss-slovo', 'Переподготовка');
  await page.click('#ss-poisk button');
  await expect(karta).toContainText('в словарике пока нет');
  await page.click('[data-samomu]');
  for (const i of [13, 7, 11, 4]) await bukva(i);
  await expect(otvet).toContainText('Вот ваша схема');
  await expect(itog).toContainText('Приставка пере-, приставка под-, корень готов, суффикс -к, окончание -а');
  await expect(page.locator('#w-podorozhnik')).toBeHidden();
  await page.evaluate(() => { location.hash = 'w-podorozhnik'; });
  await expect(page.locator('#w-podorozhnik')).toBeVisible();
  await page.selectOption('#sostav-form [name="klass"]', 'svoi');
  await page.fill('#sostav-form [name="svoi"]', 'лесник, абракадабра');
  await expect(page.locator('#sostav-note')).toContainText('Ответа нет для слов: абракадабра');
  const wait = page.waitForEvent('download');
  await page.click('#sostav-form [type="submit"]');
  expect((await wait).suggestedFilename()).toBe('Разбор слова по составу.pdf');
});

test('Фонетический разбор: слово из словарика, своё слово с ударением, тренажёр и лист', async ({ page }) => {
  await page.goto('shablony/foneticheskiy-razbor/');
  await expect(page.locator('#fn-schet')).toHaveText('Слово 1 из 5');
  const karta = page.locator('#fn-karta');
  await page.fill('#fn-slovo', 'Солнце');
  await page.click('#fn-poisk button');
  await expect(karta).toContainText('солн-це, 2 слога');
  await expect(karta).toContainText('6 б., 5 зв.');
  await expect(karta.locator('tr')).toHaveCount(6);
  await page.check('#fn-polno');
  await expect(karta).toContainText('согласный, глухой парный, твёрдый парный');
  await page.fill('#fn-slovo', 'барсучок');
  await page.click('#fn-poisk button');
  await expect(karta).toContainText('Где ударение');
  await page.click('#fn-karta [data-u="6"]');
  await expect(karta).toContainText('бар-су-чок, 3 слога');
  await page.fill('#fn-slovo', 'вьЮга');
  await page.click('#fn-poisk button');
  await page.click('[data-samomu]');
  await expect(page.locator('#fn-schet')).toHaveText('Разбираем слово');
  await page.click('#fn-pole [data-u="4"]');
  await expect(page.locator('#fn-otvet')).toContainText('Не совсем');
  await page.click('#fn-pole [data-u="2"]');
  await page.click('#fn-varianty [data-v="[в’]"]');
  await page.click('#fn-varianty [data-v="[й’у]"]');
  await page.click('#fn-varianty [data-v="5"]');
  await expect(page.locator('#fn-otvet')).toHaveText('Верно, хоть и не с первого раза.');
  await expect(page.locator('#fn-itog')).toContainText('5 б., 5 зв.');
  await page.selectOption('#fonetika-form [name="nabor"]', 'svoi');
  await page.fill('#fonetika-form [name="svoi"]', 'солнце, барсучок');
  await expect(page.locator('#fonetika-note')).toContainText('Поставьте ударение большой буквой');
  const wait = page.waitForEvent('download');
  await page.click('#fonetika-form [type="submit"]');
  expect((await wait).suggestedFilename()).toBe('Фонетический разбор.pdf');
});

/** Проходит слово тренажёра: пробует ответы по очереди, пока вопрос не сменится. */
async function proytiSlovo(page) {
  for (let shag = 0; shag < 8 && !(await page.locator('#fn-itog').isVisible()); shag++) {
    const vopros = await page.locator('#fn-vopros').textContent(); const pole = await page.locator('#fn-pole').innerHTML();
    const n = await page.locator('#fn-varianty button').count();
    for (let i = 0; i < n; i++) {
      await page.locator('#fn-varianty button').nth(i).click();
      if (await page.locator('#fn-itog').isVisible() || (await page.locator('#fn-vopros').textContent()) !== vopros || (await page.locator('#fn-pole').innerHTML()) !== pole) break;
    }
  }
  await expect(page.locator('#fn-itog')).toBeVisible();
}
test('Проверочное слово: поиск, тренажёр и свои листы', async ({ page }) => {
  await page.goto('shablony/proverochnoe-slovo/');
  await expect(page.locator('#fn-schet')).toHaveText('Слово 1 из 5');
  const karta = page.locator('#pv-karta');
  const ishchi = async (t) => { await page.fill('#pv-slovo', t); await page.click('#pv-poisk button'); };
  await ishchi('Вода');
  await expect(karta).toContainText('безударная гласная');
  await expect(karta).toContainText('во\u0301ды');
  await ishchi('в_да');
  await expect(karta).toContainText('вода');
  await ishchi('сонце');
  await expect(karta).toContainText('непроизносимая согласная');
  await ishchi('барсучок');
  await expect(karta).toContainText('Где ударение');
  for (let k = 0; k < 5; k++) { await expect(page.locator('#fn-schet')).toContainText(String(k + 1)); await proytiSlovo(page); if (k < 4) await page.click('[data-k="dalshe"]'); }
  await page.selectOption('#proverka-form [name="nabor"]', 'svoi');
  await page.fill('#proverka-form [name="svoi"]', 'вода, дуб, солнце');
  const wait = page.waitForEvent('download');
  await page.click('#proverka-form [type="submit"]');
  expect((await wait).suggestedFilename()).toBe('Проверочные слова.pdf');
});
test('Орфограммы: правило для слова и тренажёр', async ({ page }) => {
  await page.goto('shablony/orfogrammy/');
  await expect(page.locator('#fn-schet')).toHaveText('Слово 1 из 5');
  await page.fill('#pv-slovo', 'подъезд');
  await page.click('#pv-poisk button');
  await expect(page.locator('#pv-karta')).toContainText('разделительный твёрдый знак');
  await proytiSlovo(page);
  await page.click('[data-k="dalshe"]');
  await expect(page.locator('#fn-schet')).toHaveText('Слово 2 из 5');
});

test('Читательский дневник: книга в бланк, своя книга, весь дневник одним файлом', async ({ page }) => {
  await page.goto('shablony/chitatelskiy-dnevnik/');
  const list = page.locator('#dn-list');
  await expect(list).toContainText('Кот в сапогах');
  await page.selectOption('#dn-form [name="kniga"]', 'kashtanka');
  await expect(list).toContainText('Чехов');
  await page.click('[data-dobavit]');
  await expect(list).toContainText('Каштанка'); // щелчок в форме не возвращает книгу по умолчанию
  await page.selectOption('#dn-form [name="kniga"]', '');
  await page.fill('#dn-form [name="nazvanie"]', 'Как мы ездили в Самару');
  await expect(list).toContainText('Как мы ездили в Самару');
  await page.click('[data-dobavit]');
  await expect(page.locator('#dn-schet')).toContainText('В дневнике 2 страницы');
  await page.fill('#dn-moy [name="imya"]', 'Лев Ромашкин');
  await expect(page.locator('#dn-oblozhka')).toContainText('Лев Ромашкин');
  let wait = page.waitForEvent('download');
  await page.click('[data-ves]');
  expect((await wait).suggestedFilename()).toBe('Читательский дневник.pdf');
  wait = page.waitForEvent('download');
  await page.click('#dn-form [type="submit"]');
  expect((await wait).suggestedFilename()).toBe('Страница читательского дневника.pdf');
  await page.goto('shablony/chitatelskiy-dnevnik-3-klass/#k-pryzhok');
  await expect(page.locator('#k-pryzhok')).toHaveAttribute('open', '');
  await expect(page.locator('#dn-schet')).toContainText('В дневнике 2 страницы');
  await page.click('#k-pryzhok a[data-kniga]');
  await expect(page.locator('#dn-form [name="kniga"]')).toHaveValue('pryzhok');
  await expect(page.locator('#dn-list')).toContainText('Прыжок');
  await page.click('#dn-steret');
  await page.click('#dn-steret');
  await expect(page.locator('#dn-schet')).toContainText('Пока пусто');
});

test('Части речи и разборы: поиск слова, тренажёр, помощник, своё предложение, листы', async ({ page }) => {
  await page.goto('shablony/chasti-rechi/');
  const karta = page.locator('#cr-karta');
  await expect(async () => { await page.fill('#cr-slovo', 'печь'); await page.click('#cr-poisk button'); await expect(karta).toContainText('имя существительное', { timeout: 1000 }); }).toPass();
  await expect(karta).toContainText('глагол');
  await page.fill('#cr-slovo', 'Быстро!'); await page.click('#cr-poisk button');
  await expect(karta).toContainText('наречие');
  const skachat = async (knopka) => { const wait = page.waitForEvent('download'); await page.click(knopka); return (await wait).suggestedFilename(); };
  await page.selectOption('#chasti-form [name="vid"]', 'stolbiki');
  expect(await skachat('#chasti-form [type="submit"]')).toBe('Распредели слова.pdf');

  await page.goto('shablony/morfologicheskiy-razbor/');
  const itog = page.locator('#mr-itog');
  await expect(async () => { await page.locator('[data-razbor]').first().click(); await expect(itog).toContainText('Н. ф. –', { timeout: 1000 }); }).toPass();
  await page.selectOption('#mr-form [name="ch"]', 's');
  await page.fill('#mr-form [name="slovo"]', 'птицами,'); await page.fill('#mr-form [name="nf"]', 'птица');
  for (const [x, y] of [['sob', 'н'], ['od', 'о'], ['rod', 'ж'], ['chis', 'м'], ['pad', 'Т'], ['chl', 'д']]) await page.locator(`[name="v-${x}"][value="${y}"]`).check({ force: true });
  await expect(itog).toContainText('птицами (кем?) – сущ.');
  await expect(itog).toContainText('1-е скл.; мн. ч., Т. п.');
  expect(await skachat('#chasti-form [type="submit"]')).toBe('Морфологический разбор.pdf');

  await page.goto('shablony/razbor-predlozheniya/');
  // черта под словом видна: стиль слова не перебивает её
  expect(await page.locator('#obrazcy ~ ul .chl-p, #obrazcy ~ ul [class*="chl-p"]').first().evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('gradient');
  // тренажёр: верный ответ засчитывается, задание проходится до конца
  const vopros = () => page.evaluate(() => document.querySelector('#tr-vopros').innerHTML + document.querySelector('#tr-pole').innerHTML);
  await expect(page.locator('#tr-pole button').first()).toBeVisible();
  for (let i = 0; i < 40 && await page.isHidden('#tr-itog'); i++) {
    const bylo = await vopros(); const sel = await page.locator('#tr-varianty button').count() ? '#tr-varianty button' : '#tr-pole button';
    const n = await page.locator(sel).count();
    for (let j = 0; j < n; j++) { await page.locator(sel).nth(j).click(); if (await page.isVisible('#tr-itog') || await vopros() !== bylo) break; }
  }
  await expect(page.locator('#tr-itog')).toBeVisible();
  await page.fill('#rp-form [name="predlozhenie"]', 'Кот <b>спит</b>.');
  await expect(page.locator('#rp-pole')).toContainText('<b>спит</b>');
  expect(await skachat('#chasti-form [type="submit"]')).toBe('Разбор предложения.pdf');
});

test('Синонимы, антонимы, омонимы: поиск слова, тренажёр, листы', async ({ page }) => {
  const karta = page.locator('#lx-karta');
  const nayti = async (slovo) => { await page.fill('#lx-slovo', slovo); await page.click('#lx-poisk button'); };
  await page.goto('shablony/sinonimy/');
  await expect(async () => { await nayti('Большой'); await expect(karta).toContainText('огромный', { timeout: 1000 }); }).toPass();
  await expect(karta).toContainText('маленький');
  await karta.locator('[data-lx="маленький"]').first().click();
  await expect(page.locator('#lx-slovo')).toHaveValue('маленький');
  await nayti('красивые'); await expect(karta).toContainText('красивый');

  for (const [str, imya] of [['sinonimy', 'Синонимы'], ['antonimy', 'Антонимы'], ['omonimy', 'Омонимы']]) {
    await page.goto(`shablony/${str}/`);
    // тренажёр: перебираем варианты, верный засчитывается, задание проходится до конца
    await expect(page.locator('#tr-varianty button').first()).toBeVisible();
    const vopros = () => page.evaluate(() => document.querySelector('#tr-vopros').innerHTML + document.querySelector('#tr-pole').innerHTML);
    for (let i = 0; i < 6 && await page.isHidden('#tr-itog'); i++) {
      const bylo = await vopros(); const n = await page.locator('#tr-varianty button').count();
      for (let j = 0; j < n; j++) { await page.locator('#tr-varianty button').nth(j).click(); if (await page.isVisible('#tr-itog') || await vopros() !== bylo) break; }
    }
    await expect(page.locator('#tr-itog')).toBeVisible();
    await expect(page.locator('#leksika-listy svg').first()).toBeVisible();
    const wait = page.waitForEvent('download'); await page.click('#leksika-form [type="submit"]');
    expect((await wait).suggestedFilename()).toBe(`${imya}.pdf`);
  }
});

test('Природные зоны: тренажёр проходится до конца в каждом виде заданий', async ({ page }) => {
  const itog = page.locator('#tr-itog');
  const otvetit = async () => { // перебираем варианты, пока не появится разбор
    await expect(page.locator('#tr-varianty button').first()).toBeVisible();
    for (let j = 0; j < 4 && await itog.isHidden(); j++) await page.locator('#tr-varianty button').nth(j).click();
    await expect(itog).toBeVisible();
  };
  await page.goto('shablony/prirodnye-zony/');
  await expect(async () => { await page.selectOption('#tr-zona', 'gory'); await page.selectOption('#tr-skolko', '5'); await expect(page.locator('#tr-schet')).toHaveText('Задание 1 из 5', { timeout: 1000 }); }).toPass();
  await otvetit(); await expect(itog).toContainText('горы');
  await page.selectOption('#tr-nabor', 'opis'); // на горы описаний нет: остаются животные
  await expect(page.locator('#tr-nabor')).toHaveValue('kto');
  await page.goto('shablony/tundra/');
  for (const vid of ['voprosy', 'zdes', 'opis']) {
    await expect(async () => { await page.selectOption('#tr-skolko', '5'); await page.selectOption('#tr-nabor', vid); await expect(page.locator('#tr-schet')).toHaveText('Задание 1 из 5', { timeout: 1000 }); }).toPass();
    for (let i = 0; i < 5; i++) { await otvetit(); await page.click('#tr-knopki [data-k="dalshe"]'); }
    await expect(page.locator('#tr-schet')).toContainText('Готово');
  }
});

test('Цепи питания: своя цепь собирается и скачивается, тренажёр проходится в каждом виде заданий', async ({ page }) => {
  await page.goto('shablony/cepi-pitaniya/');
  await expect(async () => { await page.selectOption('#cp-mesto', { label: 'Арктика' }); await expect(page.locator('#cp-vybor button').first()).toBeVisible({ timeout: 1000 }); }).toPass();
  for (let i = 0; i < 6 && await page.locator('#cp-vybor button').count(); i++) await page.locator('#cp-vybor button').first().click();
  await expect(page.locator('#cp-vopros')).toContainText('Цепь готова');
  expect(await page.locator('#cp-pole li').count()).toBeGreaterThan(2);
  const wait = page.waitForEvent('download');
  await page.click('#cp-skachat');
  const file = await wait;
  expect(file.suggestedFilename()).toBe('Цепь питания Арктики.pdf');
  const pdf = await PDFDocument.load(readFileSync(await file.path()));
  expect(pdf.getPageCount()).toBe(2);
  // Готовая цепь из примеров открывается в конструкторе
  await page.locator('#lug + ul [data-cep]').first().click();
  await expect(page.locator('#cp-mesto')).toHaveValue('1');
  await expect(page.locator('#cp-pole li')).toHaveCount(3);

  const [itog, schet] = [page.locator('#tr-itog'), page.locator('#tr-schet')];
  for (const vid of ['propusk', 'oshibka', 'pitanie', 'sobrat']) {
    await expect(async () => { await page.selectOption('#tr-skolko', '5'); await page.selectOption('#tr-nabor', vid); await expect(schet).toHaveText('Задание 1 из 5', { timeout: 1000 }); }).toPass();
    for (let i = 0; i < 5; i++) {
      for (let n = 0; n < 20 && await itog.isHidden(); n++) { // пробуем варианты, пока вопрос не сменится
        const bylo = await page.locator('#tr-pole').innerHTML();
        const v = page.locator('#tr-varianty button');
        for (let j = 0; j < await v.count(); j++) { await v.nth(j).click(); if (await itog.isVisible() || await page.locator('#tr-pole').innerHTML() !== bylo) break; }
      }
      await expect(itog).toBeVisible();
      await page.click('#tr-knopki [data-k="dalshe"]');
    }
    await expect(schet).toContainText('Готово');
  }
});

for (const [papka, slovo, imya, vidy] of [['frazeologizmy', 'вода', 'Фразеологизмы', ['kartinka', 'slovo', 'zamena', 'znach']], ['zagadki', 'сова', 'Загадки', ['']], ['poslovicy', 'друг', 'Пословицы', ['smysl', 'sluchay', 'kartinka', 'konec']], ['skorogovorki', 'рак', 'Скороговорки', []], ['fizminutki', 'снег', 'Физминутки', []], ['palchikovaya-gimnastika', 'капуста', 'Пальчиковая гимнастика', []], ['artikulyacionnaya-gimnastika', 'лошадка', 'Артикуляционная гимнастика', []], ['viktoriny', 'планета', 'Викторина', ['14', '4']], ['konsultacii-dlya-roditeley', 'сон', 'Консультации для родителей', []]]) test(`Сборник «${imya}»: отбор по слову, свой лист, тренажёр до конца`, async ({ page }) => {
  await page.goto(`shablony/${papka}/`);
  const [note, spisok] = [page.locator('#sb-note'), page.locator('[data-n]')];
  await expect(note).toContainText('Всего');
  const vsego = await spisok.count();
  await page.fill('#sb-forma [name=q]', slovo);
  await expect(note).toContainText('Подошло');
  const vidno = await page.locator('[data-n]:not([hidden])').count();
  expect(vidno).toBeGreaterThan(0); expect(vidno).toBeLessThan(vsego / 2);
  await page.click('#sb-sluchay');
  await expect(page.locator('#sb-karta')).toContainText(new RegExp(slovo.slice(0, 3), 'i'));
  const wait = page.waitForEvent('download');
  await page.click('#sb-pdf');
  const file = await wait;
  expect(file.suggestedFilename()).toBe(`${imya}.pdf`);
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBeGreaterThan(0);
  await page.fill('#sb-forma [name=q]', '');
  await expect(note).toContainText(/Всего|сохранён/);
  await page.selectOption('#sb-forma [name=t]', '1');
  await expect(note).toContainText('Подошло');

  const [itog, schet] = [page.locator('#tr-itog'), page.locator('#tr-schet')];
  for (const vid of vidy) {
    await expect(async () => { await page.selectOption('#tr-skolko', '5'); if (vid) await page.selectOption('#tr-nabor', vid); await expect(schet).toHaveText('Задание 1 из 5', { timeout: 1000 }); }).toPass();
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4 && await itog.isHidden(); j++) await page.locator('#tr-varianty button').nth(j).click();
      await expect(itog).toBeVisible();
      await page.click('#tr-knopki [data-k="dalshe"]');
    }
    await expect(schet).toContainText('Готово');
  }
  if (/konsult/.test(papka)) { // отбор по группе, раскрытые советы в карточке, лист А4 на месте
    await page.fill('#sb-forma [name=q]', ''); await page.selectOption('#sb-forma [name=k]', '1'); await expect(page.locator('#sb-note')).toContainText('Подошло');
    await page.click('#sb-sluchay'); await expect(page.locator('#sb-karta details')).toHaveAttribute('open', ''); await expect(page.locator('#sb-karta ol li')).toHaveCount(5);
    expect((await page.request.get(`/shablony/${papka}/${await page.locator('#sb-karta a[download]').getAttribute('href')}`)).status()).toBe(200);
  }
  if (/artikul/.test(papka)) { // комплекс на экране: упражнение за упражнением
    await expect(async () => { await page.selectOption('#fm-temp', '0'); await expect(page.locator('#fm-ekran b').first()).not.toBeEmpty({ timeout: 1000 }); }).toPass();
    await page.locator('[data-ekran]').nth(1).click(); await expect(page.locator('#fm-ekran')).toContainText('Для детей 3–4 лет');
    for (let i = 1; i <= 4; i++) { await page.click('#fm-start'); await expect(page.locator('#fm-schet')).toHaveText(`Упражнение ${i} из 4`); }
    await page.click('#fm-start'); await expect(page.locator('#fm-ekran')).toContainText('Молодцы');
  }
  if (/fizmin|palch/.test(papka)) { // показ на экране: по нажатию, строка за строкой
    await expect(async () => { await page.selectOption('#fm-temp', '0'); await expect(page.locator('#fm-ekran b')).not.toBeEmpty({ timeout: 1000 }); }).toPass();
    for (let i = 1; i <= 4; i++) { await page.click('#fm-start'); await expect(page.locator('#fm-schet')).toHaveText(`Строка ${i} из 4`); }
    await page.click('#fm-start'); await expect(page.locator('#fm-ekran')).toContainText('Молодцы');
    const n = await page.locator('[data-ekran]:visible').first().getAttribute('data-ekran');
    await page.locator('[data-ekran]:visible').first().click();
    await expect(page.locator('#fm-ekran b')).toHaveText(await page.locator(`[data-n="${n}"] b.imya`).textContent());
  }
  if (papka === 'skorogovorki') {
    await page.click('#sk-start'); await expect(page.locator('#sk-start')).toHaveText('Стоп');
    await page.click('#sk-start'); await expect(page.locator('#sk-itog')).toContainText(' с.');
  }
});

for (const [papka, vidy, imya] of [['drobi', ['sokratit', 'sravnit', 'raznye', 'vse'], 'Сложение и вычитание, знаменатели разные'], ['uravneniya', ['2', '3', '5', '8'], 'Уравнения, 7 класс']]) test(`Математика «${papka}»: решение по шагам, тренажёр до конца, свои листы`, async ({ page }) => {
  await page.goto(`shablony/${papka}/`);
  const itog = page.locator('#mt-itog');
  await expect(itog).toContainText('Ответ:'); // пример на странице решён сразу
  const reshit = async (t) => { await page.fill('#mt-vvod', t); await page.press('#mt-vvod', 'Enter'); };
  if (papka === 'drobi') {
    await page.fill('[name="c1"]', '1'); await page.fill('[name="z1"]', '2'); await page.fill('[name="c2"]', '1'); await page.fill('[name="z2"]', '3'); await page.selectOption('[name="dey"]', '+');
    await page.click('#mt-polya button, #mt-form [type="submit"] >> nth=0');
    await expect(itog.locator('.mt-itog')).toContainText('5/6'); await expect(itog.locator('.mt-poloski')).toBeVisible();
    await page.selectOption('[name="dey"]', '?'); await page.click('#mt-form [type="submit"] >> nth=0'); await expect(itog.locator('.mt-itog')).toContainText('>');
    await reshit('(1/2 + 1/3) · 6'); await expect(itog.locator('.mt-itog')).toContainText('5');
    await reshit('1/0'); await expect(itog).not.toContainText('Ответ:'); await expect(page.locator('#mt-kopiya')).toBeHidden();
  } else {
    await reshit('45 - х = 27'); await expect(itog.locator('.mt-itog')).toContainText('x = 18'); await expect(itog).toContainText('Проверка');
    await reshit('x^2 - 5x + 6 = 0'); await expect(itog.locator('.mt-itog')).toContainText('3');
    await reshit('x + 5'); await expect(itog).not.toContainText('Ответ:');
    await page.locator('[data-primer]').first().click(); await expect(itog).toContainText('Ответ:');
  }
  const [tr, schet, varianty] = [page.locator('#tr-itog'), page.locator('#tr-schet'), page.locator('#tr-varianty button')];
  for (const vid of vidy) {
    await expect(async () => { await page.selectOption('#tr-skolko', '5'); await page.selectOption('#tr-nabor', vid); await expect(schet).toHaveText('Задание 1 из 5', { timeout: 1000 }); }).toPass();
    for (let i = 0; i < 5; i++) {
      for (let n = 0; n < 4 && await tr.isHidden(); n++) { // у простых уравнений три вопроса подряд
        const bylo = await page.locator('#tr-vopros').textContent();
        for (let j = 0; j < await varianty.count(); j++) { await varianty.nth(j).click(); if (await tr.isVisible() || await page.locator('#tr-vopros').textContent() !== bylo) break; }
      }
      await expect(tr).toBeVisible(); await page.click('#tr-knopki [data-k="dalshe"]');
    }
    await expect(schet).toContainText('Готово');
  }
  await page.selectOption('#mt-listy-form [name="nabor"]', papka === 'drobi' ? 'raznye' : '7'); await page.selectOption('#mt-listy-form [name="skolko"]', '2');
  await expect(page.locator('#mt-note')).toContainText('Листов вместе с ответами: 4');
  const wait = page.waitForEvent('download'); await page.click('#mt-listy-form [type="submit"]'); const file = await wait;
  expect(file.suggestedFilename()).toBe(`${imya}.pdf`);
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(4);
});

const skachat = async (page, knopka) => { const wait = page.waitForEvent('download'); await knopka.click(); const file = await wait; return [file.suggestedFilename(), (await PDFDocument.load(readFileSync(await file.path()))).getPageCount()]; };

test('Судоку: игра подсказками до конца, своё поле, листы', async ({ page }) => {
  await page.goto('shablony/sudoku/');
  await expect(page.locator('#su-grid [data-i]')).toHaveCount(81);
  await expect(async () => { await page.selectOption('#su-size', '4'); await expect(page.locator('#su-grid [data-i]')).toHaveCount(16, { timeout: 1000 }); }).toPass();
  const status = page.locator('#su-status');
  for (let i = 0; i < 16 && !(await status.textContent()).includes('решено'); i++) await page.click('#su-hint');
  await expect(status).toHaveText('Отлично! Судоку решено.');
  await page.click('#su-new'); await page.click('#su-notes'); await page.locator('#su-grid .chosen').click(); await page.click('#su-keypad [data-number="2"]');
  await expect(page.locator('#su-grid .sudoku-marks')).toHaveText('2');
  await page.reload(); await expect(page.locator('#su-grid .sudoku-marks')).toHaveText('2'); // партия сохранилась
  await page.click('#su-own'); await page.click('#su-solve'); await expect(status).toContainText('несколько решений');
  await page.selectOption('#su-print-size', '6'); await expect(page.locator('#su-print-status')).toContainText('Листов с заданиями: 2');
  expect(await skachat(page, page.locator('#su-form [type="submit"]'))).toEqual(['Судоку 6 × 6.pdf', 3]);
});

test('Филворд: слово находится нажатиями, свои слова, листы', async ({ page }) => {
  await page.goto('shablony/filvordy/');
  await expect(page.locator('#fv-grid [data-x]')).toHaveCount(36);
  await page.click('#fv-hint'); await expect(page.locator('#filvord')).toContainText('Первая буква слова');
  await expect(async () => { await page.selectOption('#fv-print-theme', { index: 3 }); await page.click('#fv-print-view'); await expect(page.locator('#fv-preview svg').first()).toBeVisible({ timeout: 2000 }); }).toPass();
  const [imya, listov] = await skachat(page, page.locator('#fv-print-download')); expect(imya).toMatch(/\.pdf$/); expect(listov).toBeGreaterThan(1);
});

test('Японский кроссворд: подсказка, ответ, свой рисунок, листы', async ({ page }) => {
  await page.goto('shablony/yaponskie-krossvordy/');
  const kletki = page.locator('#jp-grid [data-x]'); await expect(kletki).toHaveCount(100);
  await expect(async () => { await page.selectOption('#jp-size', '5'); await expect(kletki).toHaveCount(25, { timeout: 1000 }); }).toPass();
  await page.click('#jp-hint'); await expect(page.locator('#jp-grid .black, #jp-grid .cross').first()).toBeVisible();
  await page.click('#jp-answer'); await expect(page.locator('#yaponskiy')).toContainText('Ответ показан');
  await page.locator('#jp-own-grid [data-x="2"][data-y="2"]').click(); await page.click('#jp-own-analyze'); await expect(page.locator('#jp-own-status')).toContainText('реш');
  await page.selectOption('#jp-print-size', '5'); await expect(page.locator('#jp-preview svg').first()).toBeVisible();
  const [imya, listov] = await skachat(page, page.locator('#jp-form [type="submit"]')); expect(imya).toBe('Японские кроссворды.pdf'); expect(listov).toBeGreaterThan(1);
});

test('Римские цифры: перевод в обе стороны, век, дата, тренажёр', async ({ page }) => {
  await page.goto('shablony/rimskie-cifry/');
  const [pole, otvet] = [page.locator('#rim-input'), page.locator('#rim-conv-result')];
  await expect(async () => { await pole.fill('24'); await expect(otvet).toContainText('XXIV', { timeout: 1000 }); }).toPass();
  await pole.fill('xiv'); await expect(otvet).toContainText('14');
  await pole.fill('XIY'); await expect(otvet).not.toContainText('14');
  await page.fill('#rim-year', '1900'); await expect(page.locator('#rim-year-result')).toContainText('XIX');
  await page.fill('#rim-year', '2027'); await expect(page.locator('#rim-year-result')).toContainText('XXI');
  await page.click('#rimskie #tr-start'); const kartochki = page.locator('#rimskie #tr-options .btn'); await kartochki.first().click(); await expect(page.locator('#rimskie #tr-feedback')).not.toBeEmpty();
});

test('Число прописью: число, сумма, склонение с предметом, тренажёр', async ({ page }) => {
  await page.goto('shablony/chislo-propisyu/');
  const [pole, otvet] = [page.locator('#ch-number'), page.locator('#ch-output')];
  await expect(async () => { await pole.fill('325'); await expect(otvet).toContainText(/триста двадцать пять/i, { timeout: 1000 }); }).toPass();
  await page.selectOption('#ch-number-mode', 'money'); await pole.fill('125,40'); await expect(otvet).toContainText(/сто двадцать пять рублей 40 копеек|сто двадцать пять рублей сорок копеек/i);
  await page.fill('#ch-decline-number', '235'); await expect(page.locator('#ch-decline-table')).toContainText(/двухсот тридцати пяти/i); await expect(page.locator('#ch-decline-table')).toContainText(/двумястами тридцатью пятью/i);
  await page.click('#chislitelnye #tr-start'); await page.locator('#chislitelnye #tr-options .btn').first().click(); await expect(page.locator('#chislitelnye #tr-feedback')).not.toBeEmpty();
});

test('Производственный календарь: регион, шестидневка, расчёт дней и отпуска, свой лист', async ({ page }) => {
  await page.goto('shablony/proizvodstvennyy-kalendar-2027/');
  const itog = page.locator('#pk-itog');
  await expect(itog).toContainText('247 рабочих дней'); await expect(itog).toContainText('1972 ч');
  await expect(page.locator('#pk-god table')).toHaveCount(12); await expect(page.locator('#pk-god table').nth(1)).toContainText('20*');
  await page.selectOption('#pk-nedelya', '6'); await expect(itog).toContainText('299 рабочих дней');
  await page.selectOption('#pk-nedelya', '5'); await page.selectOption('#pk-region', 'bashkortostan');
  await expect(itog).toContainText('244 рабочих дня'); await expect(page.locator('#pk-reg')).toContainText('11 октября');
  await page.selectOption('#pk-region', 'tatarstan'); await expect(itog).toContainText('предварительно');
  await page.selectOption('#pk-region', 'rf'); await expect(page.locator('#pk-reg')).toBeEmpty();
  await expect(page.locator('#pk-mezhdu output')).toContainText('Рабочих: 15 дней');
  await expect(page.locator('#pk-otpusk output')).toContainText('16 мая');
  await page.fill('#pk-cherez [name=n]', '1'); await expect(page.locator('#pk-cherez output')).toContainText('12 января');
  await page.selectOption('#pk-pechat [name=vid]', 'mesyac'); await expect(page.locator('#pk-me')).toBeVisible();
  const [f, n] = await skachat(page, page.locator('#pk-pechat button')); expect(f).toBe('Производственный календарь 2027.pdf'); expect(n).toBe(1);
});

test('Восточный календарь: год рождения, январские даты и тренажёр', async ({ page }) => {
  await page.goto('shablony/vostochnyy-kalendar/');
  const otvet = page.locator('#vk-otvet');
  await expect(otvet).toContainText('1990 – год Белой Металлической Лошади');
  await page.fill('#vk-god', '1991'); await expect(otvet).toContainText('Козы');
  await page.selectOption('#vk-mes', '1'); await expect(otvet).toContainText('Лошади'); await expect(otvet).toContainText('начался позже');
  await page.selectOption('#vk-mes', '2'); await page.selectOption('#vk-den', '15'); await expect(otvet.locator('.vk-znak')).toContainText('Козы');
  await page.selectOption('#vk-den', '14'); await expect(otvet.locator('.vk-znak')).toContainText('Лошади');
  await page.fill('#vk-god', '18'); await expect(otvet).toContainText('Введите год');
  await expect(page.locator('.vk-goda li')).toHaveCount(12); await expect(page.locator('.vk-goda mark')).toHaveText('2027');
  await expect(page.locator('#tr-varianty button')).toHaveCount(3);
  await page.locator('#tr-knopki button').click(); await expect(page.locator('#tr-itog')).toContainText('–');
});

test('Таблица Менделеева: карточка, поиск, молярная масса и тренажёр', async ({ page }) => {
  await page.goto('shablony/tablica-mendeleeva/');
  await expect(page.locator('#mt-massa')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('.mt-el')).toHaveCount(118); await expect(page.locator('#mt-karta')).toContainText('Железо');
  await page.locator('.mt-el[data-n="79"]').click(); await expect(page.locator('#mt-karta')).toContainText('аурум');
  await page.fill('#mt-poisk', 'ртуть'); await expect(page.locator('#mt-skolko')).toHaveText('Ртуть'); await expect(page.locator('#mt-karta')).toContainText('Hydrargyrum');
  await page.fill('#mt-formula', 'H2SO4'); await expect(page.locator('#mt-otvet')).toContainText('98 г/моль');
  await page.fill('#mt-formula', 'Н2О'); await expect(page.locator('#mt-otvet')).toContainText('русские буквы');
  await expect(page.locator('#tr-varianty button')).toHaveCount(4);
  await page.locator('#tr-knopki button').click(); await expect(page.locator('#tr-itog')).toContainText('читают');
});

for (const [papka, blok, vvod, gde, otvet] of [
  ['stolbik/', '#stolbik', [['#st-n0','408'],['#st-n1','4']], '#st-result', 'Ответ: 102'],
  ['procenty/', '#pr-interaktiv', [['#pr-fields input >> nth=0','20'],['#pr-fields input >> nth=1','50']], '#pr-result', 'Ответ: 10'],
  ['desyatichnye-drobi/', '#desyatichnye', [['#de-a','7,5'],['#de-b','0,25']], '#de-result', 'Ответ: 7,75'],
  ['perimetr-i-ploshchad/', '#perimetr', [['#pp-fields input >> nth=0','8'],['#pp-fields input >> nth=1','3']], '#pp-result', 'Площадь: 24 см²'],
  ['edinicy-izmereniya/', '#edinicy', [['#ed-com-value','2 ч 15 мин = ? мин']], '#ed-com-result', 'Ответ: 135 мин'],
  ['nod-i-nok/', '#nod-nok', [['#nn-form input >> nth=0','12'],['#nn-form input >> nth=1','18']], '#nn-result', 'НОД(12; 18) = 6; НОК(12; 18) = 36'],
  ['priznaki-delimosti/', '#delimost', [['#del-chislo','1128']], '#del-result', '1128 делится на 2, 3, 4, 6, 8'],
  ['tablica-kvadratov/', '#kvadraty', [['#kv-a','25']], '#kv-result', 'Ответ: 625'],
  ['formuly-sokrashchennogo-umnozheniya/', '#fsu', [['#fsu-calc input >> nth=0','(x+3)^2']], '#fsu-result', 'x² + 6x + 9'],
  ['zadachi-na-dvizhenie/', '#dvizhenie', [], '#dv-result', 'Ответ: 30 км'],
  ['sklonenie-sushchestvitelnyh/', '#sklonenie', [['#sk-word','лошадь']], '#sk-result', '3-е склонение'],
  ['spryazhenie-glagolov/', '#spryazhenie', [['#spr-word','хотеть']], '#spr-result', 'разноспрягаемый'],
  ['nepravilnye-glagoly/', '#glagoly', [['#glag-query','went']], '#glag-results', 'gone'],
  ['tablica-rastvorimosti/', '#rastvorimost', [], '#rast-result', 'карбонат кальция'],
]) test(`${papka} считает и показывает тренажёр`, async ({ page }) => {
  await page.goto(`shablony/${papka}`);
  await expect(page.locator(blok)).toHaveAttribute('data-gotovo', '1');
  for (const [pole, chto] of vvod) await page.fill(pole, chto);
  await expect(page.locator(gde)).toContainText(otvet);
  await expect(page.locator('#tr-schet')).toContainText('Задание 1 из');
});

test('Столбик, склонение, глаголы, движение: свои листы скачиваются', async ({ page }) => {
  for (const [papka, blok, knopka, imya] of [['stolbik/', '#stolbik', '#st-print-form [type="submit"]', 'Вычисления столбиком.pdf'], ['sklonenie-sushchestvitelnyh/', '#sklonenie', '#sk-print-form [type="submit"]', 'Упражнения на склонение.pdf'], ['nepravilnye-glagoly/', '#glagoly', '#glag-pdf', 'Неправильные глаголы.pdf']]) {
    await page.goto(`shablony/${papka}`); await expect(page.locator(blok)).toHaveAttribute('data-gotovo', '1');
    await page.locator(blok).evaluate((e) => e.querySelectorAll('details').forEach((x) => { x.open = true; }));
    await expect(page.locator(`${blok} svg[viewBox="0 0 210 297"]`).first()).toBeVisible();
    const [f, listov] = await skachat(page, page.locator(knopka)); expect(f).toBe(imya); expect(listov).toBeGreaterThan(1);
  }
});

test('Страны и столицы: поиск в обе стороны и тренажёр', async ({ page }) => {
  await page.goto('shablony/strany-i-stolicy/');
  await expect(page.locator('#strany')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#str-result')).toContainText('Канберра');
  await page.fill('#str-q', 'париж'); await expect(page.locator('#str-result')).toContainText('Франция');
  await page.fill('#str-q', 'Испания'); await expect(page.locator('#str-result')).toContainText('Мадрид');
  await expect(page.locator('#tr-varianty button')).toHaveCount(4);
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('Английские слова: поиск, число словами и тренажёр', async ({ page }) => {
  await page.goto('shablony/angliyskie-slova/');
  await expect(page.locator('#angl')).toHaveAttribute('data-gotovo', '1');
  await page.fill('#angl-q', 'кошка'); await expect(page.locator('#angl-results')).toContainText('cat');
  await page.fill('#angl-q', 'carrot'); await expect(page.locator('#angl-results')).toContainText('морковь');
  await page.goto('shablony/chisla-na-angliyskom/');
  await expect(page.locator('#angl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#angl-num-answer')).toContainText('one hundred and twenty-five');
  await page.fill('#angl-number', '2027'); await expect(page.locator('#angl-num-answer')).toContainText('two thousand and twenty-seven');
  await expect(page.locator('#tr-varianty button')).toHaveCount(4);
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('Английская грамматика: предложение по правилам и тренажёр', async ({ page }) => {
  await page.goto('shablony/present-simple/');
  const G = page.locator('#gram'); await expect(G).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#gram-sub', 'she'); await page.fill('#gram-verb', 'study'); await page.fill('#gram-tail', 'English');
  await expect(page.locator('#gram-answer')).toContainText('She studies English.');
  await page.selectOption('#gram-type', 'question'); await expect(page.locator('#gram-answer')).toContainText('Does she study English?');
  await page.goto('shablony/mnozhestvennoe-chislo-v-angliyskom/'); await expect(G).toHaveAttribute('data-gotovo', '1');
  await page.fill('#gram-word', 'mouse'); await expect(page.locator('#gram-answer')).toContainText('mice');
  await page.goto('shablony/artikli-v-angliyskom/'); await expect(G).toHaveAttribute('data-gotovo', '1');
  await page.fill('#gram-word', 'umbrella'); await expect(page.locator('#gram-answer')).toContainText('an umbrella');
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('Окружающий мир: справка, схема и тренажёр', async ({ page }) => {
  const O = page.locator('#okr'); const otvet = page.locator('#okr-answer');
  await page.goto('shablony/vremena-goda/'); await expect(O).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#okr-month', '4'); await expect(otvet).toContainText('Апрель – весна');
  await page.selectOption('#okr-half', 'south'); await expect(otvet).toContainText('Апрель – осень');
  await page.goto('shablony/krugovorot-vody/'); await expect(O).toHaveAttribute('data-gotovo', '1');
  await page.locator('#okr-next').click(); await expect(otvet).toContainText('1. Испарение');
  await page.goto('shablony/poleznye-iskopaemye/'); await expect(O).toHaveAttribute('data-gotovo', '1');
  await page.fill('#okr-query', 'нефть'); await expect(otvet).toContainText('Нефть');
  await page.goto('shablony/professii-dlya-detey/'); await expect(O).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#okr-mode', 'img'); await expect(page.locator('#tr-pole img')).toBeVisible();
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('Опыты, грибы, динозавры: подбор карточки и тренажёр', async ({ page }) => {
  const M = page.locator('#mir'); const otvet = page.locator('#mir-answer');
  await page.goto('shablony/dinozavry-dlya-detey/'); await expect(M).toHaveAttribute('data-gotovo', '1');
  await page.fill('#mir-q', 'трицератопс'); await expect(otvet.locator('h3').first()).toHaveText('Трицератопс');
  await page.fill('#mir-q', ''); await page.locator('#mir-tiles button').nth(4).click(); await expect(otvet).toContainText('Велоцираптор');
  await page.goto('shablony/griby-siedobnye-i-yadovitye/'); await expect(M).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#mir-pair', '0'); await expect(otvet.locator('article')).toHaveCount(2);
  await page.goto('shablony/stroenie-cheloveka/'); await expect(M).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#mir-item', { label: 'Сердце' }); await expect(otvet).toContainText('кровь');
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('характеристика на ребёнка: фразы попадают в текст, Word и PDF скачиваются', async ({ page }) => {
  await page.goto('shablony/harakteristika-na-rebenka/'); await expect(page.locator('#harakter')).toHaveAttribute('data-gotovo', '1');
  await page.selectOption('#hk-gruppa', { index: 2 }); await page.fill('#hk-imya', 'Оля');
  await page.locator('#hk-sections summary').first().click(); await page.locator('#hk-sections input').first().check();
  await expect(page.locator('#hk-text')).toHaveValue(/Имя ребёнка: Оля\.[\s\S]*Посещает занятия регулярно/);
  expect((await skachat(page, page.locator('#hk-pdf')))[1]).toBe(1);
  const [word] = await Promise.all([page.waitForEvent('download'), page.click('#hk-word')]); expect(word.suggestedFilename()).toBe('Характеристика.docx');
});

test('калькулятор оценок: средний балл, вес, сколько пятёрок нужно, тест и аттестат', async ({ page }) => {
  await page.goto('shablony/kalkulyator-ocenok/'); await expect(page.locator('#ocenki')).toHaveAttribute('data-gotovo', '1');
  const ball = page.locator('#oc-ball'); await expect(ball).toHaveText('4,2');
  await expect(page.locator('#oc-dalshe')).toContainText('Нужно подряд: 3 пятёрки');
  await page.locator('#oc-knopki [data-chto=zanovo]').click(); await expect(page.locator('#oc-otvet')).toContainText('средний балл появится здесь');
  await page.selectOption('#oc-ves', '2'); await page.locator('#oc-knopki [data-o="5"]').click();
  await page.selectOption('#oc-ves', '1'); await page.locator('#oc-knopki [data-o="3"]').click();
  await expect(page.locator('#oc-vvod')).toHaveValue('5(2) 3'); await expect(ball).toHaveText('4,33');
  await page.locator('#oc-otvet [data-ubrat="1"]').click(); await expect(ball).toHaveText('5');
  await page.fill('#ot-n', '10'); await page.fill('#ot-k', '9'); await expect(page.locator('#ot-otvet')).toContainText('90 %');
  await page.selectOption('#ot-shkala', 'svoya'); await page.fill('#ot-p5', '60'); await expect(page.locator('#ot-otvet')).toContainText('Проценты должны убывать');
  await page.selectOption('#og-vid', 'devyat'); await page.locator('#og-polya select').nth(0).selectOption('4'); await page.locator('#og-polya select').nth(1).selectOption('5');
  await expect(page.locator('#og-otvet')).toContainText('4,5'); await expect(page.locator('#og-otvet .oc-5')).toHaveCount(1);
  await page.fill('#oa-5', '10'); await page.fill('#oa-4', '0'); await page.fill('#oa-3', '0'); await expect(page.locator('#oa-otvet b')).toHaveText('5');
});

test('школьные калькуляторы: среднее, системы счисления, дискриминант', async ({ page }) => {
  await page.goto('shablony/srednee-arifmeticheskoe/'); await expect(page.locator('#srednee')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sr-srednee')).toHaveText('7'); await page.fill('#sr-vvod', '2,5 3,1 4'); await expect(page.locator('#sr-srednee')).toHaveText('3,2');
  await page.fill('#sr-cel', '4'); await expect(page.locator('#sr-dobavit')).toContainText('6,4');
  await page.locator('#srednee [data-k=razbor]').click(); await expect(page.locator('#srednee .sk-razbor')).toBeVisible();
  await page.goto('shablony/sistemy-schisleniya/'); await expect(page.locator('#sistemy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ss-itog')).toContainText('11'); await page.fill('#ss-chislo', '101110'); await page.selectOption('#ss-v', '8'); await expect(page.locator('#ss-itog')).toContainText('56');
  await page.fill('#ss-chislo', '102'); await expect(page.locator('#sch-otvet')).toContainText('2'); await expect(page.locator('#ss-itog')).toHaveCount(0);
  await page.selectOption('#sd-osn', '16'); await page.fill('#sd-a', 'FF'); await page.fill('#sd-b', '1'); await expect(page.locator('#sd-itog')).toContainText('100');
  await page.goto('shablony/diskriminant/'); await expect(page.locator('#diskriminant')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dk-d')).toHaveText('1'); await page.locator('#dk-primery .btn').nth(3).click(); await expect(page.locator('#dk-otvet')).toContainText('√3');
  await page.locator('#dk-primery .btn').nth(2).click(); await expect(page.locator('#dk-otvet')).toContainText('корней нет');
});

test('школьные калькуляторы: теорема Пифагора и таблица истинности', async ({ page }) => {
  await page.goto('shablony/teorema-pifagora/'); await expect(page.locator('#pifagor')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pf-itog')).toContainText('5'); await page.selectOption('#pf-chto', 'a'); await page.fill('#pf-1', '13'); await page.fill('#pf-2', '5'); await expect(page.locator('#pf-itog')).toContainText('12');
  await page.fill('#pp-3', '14'); await expect(page.locator('#pp-itog')).toContainText('тупоугольный');
  await page.goto('shablony/tablica-istinnosti/'); await expect(page.locator('#istinnost')).toHaveAttribute('data-gotovo', '1');
  await page.fill('#ti-vvod', 'не A или B'); await expect(page.locator('#ti-zapis')).toContainText('¬A ∨ B'); await expect(page.locator('#ti-otvet tbody tr')).toHaveCount(4);
  await expect(page.locator('#tr-itog')).toHaveText('равносильны'); await page.fill('#tr-2', 'A'); await expect(page.locator('#tr-itog')).toContainText('не');
  await page.locator('#tz-pole .sk-kletka').first().click(); await expect(page.locator('#tz-pole .sk-kletka').first()).toHaveText('0');
});

test('школьные калькуляторы: площади и окружность', async ({ page }) => {
  await page.goto('shablony/ploshchad-treugolnika/'); await expect(page.locator('#ploshchad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pl-otvet')).toContainText('20'); await page.selectOption('#pl-chto', 'abc');
  await page.locator('#pl-polya input').nth(0).fill('13'); await page.locator('#pl-polya input').nth(1).fill('14'); await page.locator('#pl-polya input').nth(2).fill('15'); await expect(page.locator('#pl-otvet')).toContainText('84');
  await page.goto('shablony/ploshchad-trapecii/'); await expect(page.locator('#ploshchad')).toHaveAttribute('data-gotovo', '1'); await expect(page.locator('#pl-otvet')).toContainText('32');
  await page.goto('shablony/dlina-okruzhnosti/'); await expect(page.locator('#krug')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-C')).toContainText('31,4'); await page.selectOption('#kr-chto', 'C'); await page.fill('#kr-1', '62,8'); await expect(page.locator('#kr-r')).toContainText('10');
  await page.fill('#ks-2', '90'); await expect(page.locator('#ks-l')).toContainText('9,42');
});

test('школьные калькуляторы: простые и случайные числа', async ({ page }) => {
  await page.goto('shablony/prostye-chisla/'); await expect(page.locator('#prostye')).toHaveAttribute('data-gotovo', '1');
  await page.fill('#pr-1', '97'); await expect(page.locator('#pr-itog')).toContainText('простое'); await page.fill('#pr-1', '360'); await expect(page.locator('#pr-itog')).toContainText('составное'); await expect(page.locator('#pr-mnozh')).toContainText('2 · 2 · 2 · 3 · 3 · 5');
  await page.locator('#re-dalshe').click(); await expect(page.locator('#re-setka .x')).toHaveCount(49);
  await page.goto('shablony/generator-sluchaynyh-chisel/'); await expect(page.locator('#sluchay')).toHaveAttribute('data-gotovo', '1');
  await page.fill('#sl-ot', '7'); await page.fill('#sl-do', '9'); await page.fill('#sl-skolko', '3'); await page.check('#sl-poryadok'); await page.click('#sl-knopka'); await expect(page.locator('#sl-itog')).toHaveText(/7\s*8\s*9/);
  await page.fill('#sp-imena', 'Коля\nЛена'); await page.fill('#sp-n', '2'); await page.click('#sp-knopka'); await expect(page.locator('#sp-otvet')).toContainText('Коля'); await expect(page.locator('#sp-otvet')).toContainText('Лена');
  await page.click('#mn-knopka'); await expect(page.locator('#mn-itog')).toContainText(/рёл|ешка/);
});

test('школьная страница: дорожные знаки с пояснениями', async ({ page }) => {
  await page.goto('shablony/dorozhnye-znaki/'); await expect(page.locator('#znaki')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#z-search').first().fill('5.19');
  await expect(page.locator('#z-count').first()).toContainText('Знаков');
  await page.locator('#z-mode').first().selectOption('group');
  await page.locator('[data-zn]').first().click();
  await expect(page.locator('#z-detail').first()).toContainText('Не путайте');
});

test('открытка картинкой: рисунок, свои слова, картинка и лист А4', async ({ page }) => {
  await page.goto('shablony/otkrytka-s-dnem-rozhdeniya/');
  const blok = page.locator('#podpis-otkrytki');
  await expect(blok).toHaveAttribute('data-gotovo', '1');
  const vid = () => page.evaluate(() => document.querySelector('#podpis-otkrytki canvas').toDataURL('image/jpeg', 0.4).length);
  const bylo = await vid();
  const vtoroy = page.locator('[data-kart]').nth(1);
  await vtoroy.click();
  await expect(vtoroy).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(vid).not.toBe(bylo);
  await page.locator('#ok-nadpis').selectOption({ label: 'Своя надпись' });
  await page.locator('#ok-svoya').fill('Лена, с праздником!');
  await page.locator('#ok-drugoe').click();
  await expect(page.locator('#ok-tekst')).not.toHaveValue('');
  await page.locator('#ok-ot').fill('Коля');
  const [kartinka] = await Promise.all([page.waitForEvent('download'), page.locator('#ok-skachat').click()]);
  expect(kartinka.suggestedFilename()).toBe('otkrytka-s-dnem-rozhdeniya.jpg');
  const [list] = await Promise.all([page.waitForEvent('download'), page.locator('#ok-pechat').click()]);
  expect(list.suggestedFilename()).toBe('otkrytka-s-dnem-rozhdeniya.pdf');
});

test('школьная страница: впр по математике, 4 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-matematike-4-klass/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#vpr-check').first().click();
  await expect(page.locator('#vpr-result').first()).toContainText('Ответ и пояснение');
  await page.locator('#vpr-finish').first().click();
  await expect(page.locator('#vpr-live').first()).toContainText('Тренировочная отметка');
});

test('школьная страница: впр по русскому языку, 4 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-russkomu-yazyku-4-klass/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#vpr-check').first().click();
  await expect(page.locator('#vpr-result').first()).toContainText('Ответ и пояснение');
  await page.locator('#vpr-finish').first().click();
  await expect(page.locator('#vpr-live').first()).toContainText('Тренировочная отметка');
});

test('школьная страница: впр по окружающему миру, 4 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-okruzhayushchemu-miru-4-klass/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#vpr-check').first().click();
  await expect(page.locator('#vpr-result').first()).toContainText('Ответ и пояснение');
  await page.locator('#vpr-finish').first().click();
  await expect(page.locator('#vpr-live').first()).toContainText('Тренировочная отметка');
});

test('школьная страница: впр по английскому языку, 4 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-angliyskomu-yazyku-4-klass/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#vpr-check').first().click();
  await expect(page.locator('#vpr-result').first()).toContainText('Ответ и пояснение');
  await page.locator('#vpr-finish').first().click();
  await expect(page.locator('#vpr-live').first()).toContainText('Тренировочная отметка');
});

test('школьная страница: тесты по математике, 1–4 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-matematike/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#testy-grade').first().selectOption('3');
  await expect(page.locator('#testy-topic').first()).toContainText('Все темы');
  await page.locator('#tr-varianty button').first().click();
});

test('школьная страница: тесты по русскому языку, 1–4 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-russkomu-yazyku/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#testy-grade').first().selectOption('3');
  await expect(page.locator('#testy-topic').first()).toContainText('Все темы');
  await page.locator('#tr-varianty button').first().click();
});

test('школьная страница: тесты по окружающему миру, 1–4 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-okruzhayushchemu-miru/'); await expect(page.locator('#vpr')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#testy-grade').first().selectOption('3');
  await expect(page.locator('#testy-topic').first()).toContainText('Все темы');
  await page.locator('#tr-varianty button').first().click();
});

test('школьная страница: изложения, 2–4 класс', async ({ page }) => {
  await page.goto('shablony/izlozheniya/'); await expect(page.locator('#teksty')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#tx-class').first().selectOption('3');
  await page.locator('#tx-tiles button').first().click();
  await expect(page.locator('#tx-answer').first()).toContainText('лан');
});

test('школьная страница: контрольное списывание, 1–4 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnoe-spisyvanie/'); await expect(page.locator('#teksty')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#tx-class').first().selectOption('2');
  await page.locator('#tx-tiles button').first().click();
  await page.locator('#tx-season').first().selectOption('зима');
});

test('школьная страница: сочинения, 2–4 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya/'); await expect(page.locator('#teksty')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#tx-theme').first().selectOption('2');
  await expect(page.locator('#tx-answer').first()).toContainText('лан');
});

test('школьная страница: однокоренные слова', async ({ page }) => {
  await page.goto('shablony/odnokorennye-slova/'); await expect(page.locator('#odnokor')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#od-otvet').first()).toContainText('Корень -вод-');
  await page.locator('#od-slovo').first().fill('снежинками');
  await expect(page.locator('#od-otvet').first()).toContainText('Возможно, это форма слова «снежинка»');
  await page.locator('#od-pr-2').first().click();
  await expect(page.locator('#od-otvet').first()).toContainText('Корень -лес-');
  await page.locator('#tr-nabor').first().selectOption('lishnee');
  await expect(page.locator('#tr-pole').first()).toContainText('Найди лишнее слово');
});

const TEMY_MIR = ['organy-chuvstv', 'organizm-cheloveka-3-klass', 'nashe-pitanie', 'opora-tela-i-dvizhenie', 'ogon-voda-i-gaz', 'shkola-kulinarov', 'kto-nas-zashchishchaet', 'mir-drevnosti-4-klass', 'srednie-veka-4-klass', 'esli-hochesh-byt-zdorov-2-klass', 'beregis-avtomobilya-2-klass', 'dorozhnye-znaki-3-klass', 'domashnie-opasnosti-2-klass', 'rezhim-dnya-dlya-detey', 'pozhar-2-klass', 'poleznye-iskopaemye-3-klass', 'chtoby-put-byl-schastlivym-3-klass', 'opasnye-mesta-3-klass', 'ekologicheskaya-bezopasnost-3-klass', 'priroda-i-nasha-bezopasnost-3-klass', 'na-vode-i-v-lesu-2-klass', 'drevnyaya-rus-4-klass', 'opasnye-neznakomcy-2-klass', 'rastenievodstvo-3-klass', 'zhivotnovodstvo-3-klass', 'kakaya-byvaet-promyshlennost-3-klass', 'chto-takoe-dengi-3-klass', 'semeynyy-byudzhet-3-klass', 'novoe-vremya-4-klass', 'dyhanie-i-krovoobrashchenie-3-klass', 'umey-preduprezhdat-bolezni-3-klass', 'zdorovyy-obraz-zhizni-3-klass', 'strana-gorodov-4-klass', 'dikie-i-domashnie-zhivotnye', 'gruppy-zhivotnyh', 'nasekomye', 'dikorastushchie-i-kulturnye-rasteniya', 'pervocvety', 'dvenadcat-mesyacev', 'den-kosmonavtiki', 'kulikovskaya-bitva-4-klass', 'dlya-chego-nuzhna-ekonomika-3-klass', 'noveyshee-vremya-4-klass', 'petr-velikiy-4-klass', 'lomonosov-4-klass', 'formy-zemnoy-poverhnosti-2-klass', 'vodnye-bogatstva-2-klass', 'orientirovanie-na-mestnosti-2-klass', 'moskovskiy-kreml-2-klass', 'gorod-na-neve-2-klass', 'zhizn-drevnih-slavyan-4-klass', 'otechestvennaya-voyna-1812-goda-4-klass', 'ekaterina-velikaya-4-klass', 'rossiya-na-karte-2-klass', 'nashi-blizhayshie-sosedi-3-klass', 'emocii-dlya-detey', 'goroda-rossii', 'strany-mira-proekt', 'velikaya-otechestvennaya-voyna-4-klass', 'puteshestvie-po-materikam-2-klass', 'goroda-geroi', 'ekonomika-rodnogo-kraya', 'materiki-i-okeany', 'komnatnye-rasteniya', 'simvoly-rossii', 'zolotoe-kolco-rossii', 'svoystva-vody', 'morskie-obitateli', 'derevya-kustarniki-travy', 'transport-dlya-detey', 'pochemu-raduga-raznocvetnaya-1-klass', 'narody-rossii', 'vidy-sporta', 'muzykalnye-instrumenty', 'porody-sobak-dlya-detey', 'ovoshchi-i-frukty-dlya-detey', 'velikie-polkovodcy-rossii', 'cvety-nazvaniya-dlya-detey', 'prirodnye-yavleniya-dlya-detey', 'zhivotnye-afriki-dlya-detey', 'zapovedniki-rossii-4-klass', 'dostoprimechatelnosti-rossii', 'dni-voinskoy-slavy-rossii', 'pticy-nazvaniya-dlya-detey', 'ryby-nazvaniya-dlya-detey', 'padezhi-russkogo-yazyka', 'stepeni-sravneniya-prilagatelnyh', 'lesnye-zhivotnye-dlya-detey', 'sredstva-vyrazitelnosti', 'deeprichastie', 'stroenie-kletki', 'vvodnye-slova', 'odnorodnye-chleny-predlozheniya', 'tipy-himicheskih-reakciy', 'fotosintez', 'slozhnopodchinennoe-predlozhenie', 'pristavki-pre-i-pri', 'stili-rechi', 'prichastie', 'imya-sushchestvitelnoe', 'glagol', 'predlogi', 'imya-chislitelnoe', 'slozhnosochinennoe-predlozhenie', 'klimaticheskie-poyasa', 'pryamaya-rech', 'nervnaya-sistema', 'vidy-predlozheniy', 'tipy-teksta', 'vidy-skazuemyh', 'krovenosnaya-sistema', 'pishchevaritelnaya-sistema', 'skelet-cheloveka', 'stroenie-cvetka', 'stroenie-lista', 'myshcy-cheloveka', 'bessoyuznoe-slozhnoe-predlozhenie', 'endokrinnaya-sistema', 'gornye-porody', 'stroenie-serdca', 'tkani-rasteniy', 'stroenie-semeni', 'stroenie-atmosfery', 'stroenie-glaza', 'gidrosfera', 'stroenie-steblya', 'dyhatelnaya-sistema', 'stroenie-kornya', 'vydelitelnaya-sistema', 'biosfera', 'litosfera', 'stroenie-uha', 'bakterii', 'zemnovodnye', 'golosemennye', 'chlenistonogie', 'presmykayushchiesya', 'stroenie-griba', 'mollyuski', 'mlekopitayushchie', 'pokrytosemennye', 'vodorosli', 'chervi', 'paporotniki', 'mhi', 'kishechnopolostnye', 'socvetiya', 'lishayniki', 'prosteyshie', 'rakoobraznye', 'paukoobraznye', 'vegetativnoe-razmnozhenie', 'iglokozhie', 'doklad-o-zhivotnom'];
for (const tema of TEMY_MIR) test(`справочник ${tema}: карточка и тренажёр`, async ({ page }) => {
  await page.goto(`shablony/${tema}/`); await expect(page.locator('#mir')).toHaveAttribute('data-gotovo', '1');
  const punkt = page.locator('#mir-item option').nth(2); const imya = (await punkt.textContent()).trim();
  await page.locator('#mir-item').selectOption({ index: 2 }); await expect(page.locator('#mir-answer h3').first()).toHaveText(imya);
  await page.locator('#tr-varianty button').first().click(); await expect(page.locator('#tr-otvet')).not.toBeEmpty();
});

test('школьная страница: наречие и его разряды', async ({ page }) => {
  await page.goto('shablony/narechie/'); await expect(page.locator('#narechie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#na-otvet').first()).toContainText('справа – слитно');
  await page.locator('#na-slovo').first().fill('по новому');
  await expect(page.locator('#na-otvet').first()).toContainText('по-новому – через дефис');
  await page.locator('#na-slovo').first().fill('на ходу');
  await expect(page.locator('#na-otvet').first()).toContainText('на ходу – раздельно');
  await page.locator('#na-slovo').first().fill('настежь');
  await expect(page.locator('#na-otvet').first()).toContainText('После конечной шипящей');
});

test('школьная страница: созвездия и карта звёздного неба', async ({ page }) => {
  await page.goto('shablony/sozvezdiya/'); await expect(page.locator('#sozvezdiya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sz-info').first()).toContainText('Алиот');
  await page.locator('#sz-name').first().selectOption('Ori');
  await expect(page.locator('#sz-status').first()).toContainText('Ригель – 26,8° над горизонтом');
  await page.locator('#sz-m7').first().click();
  await page.locator('#sz-hour').first().selectOption('0');
  await expect(page.locator('#sz-status').first()).toContainText('Ригель – на 38,8° ниже горизонта');
});

test('школьная страница: паронимы русского языка', async ({ page }) => {
  await page.goto('shablony/paronimy/'); await expect(page.locator('#paronimy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pa-answer').first()).toContainText('Пора одеть брата к прогулке.');
  await page.locator('#pa-poisk').first().fill('абонемент');
  await expect(page.locator('#pa-result').first()).toContainText('В кассе продаётся абонемент на пять концертов.');
  await page.locator('#pa-task').first().selectOption('1');
  await expect(page.locator('#pa-gap').first()).toContainText('на малыша');
  await page.locator('#pa-option1').first().click();
  await expect(page.locator('#pa-answer').first()).toContainText('надеть на малыша');
});

test('школьная страница: причастный оборот', async ({ page }) => {
  await page.goto('shablony/prichastnyy-oborot/'); await expect(page.locator('#prichoborot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#po-otvet').first()).toContainText('спавший на крыльце');
  await page.locator('#po-text').first().fill('Девочка, читающая книгу, улыбнулась.');
  await expect(page.locator('#po-otvet').first()).toContainText('Возможный оборот – читающая книгу');
  await page.locator('#po-vybor').first().selectOption('2');
  await expect(page.locator('#po-otvet').first()).toContainText('Запятые не нужны');
  await page.locator('#po-next').first().click();
  await expect(page.locator('#po-otvet').first()).toContainText('ведущие к ручью');
});

test('школьная страница: времена глагола в русском языке', async ({ page }) => {
  await page.goto('shablony/vremena-glagola/'); await expect(page.locator('#vremgl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vg-answer').first()).toContainText('буду читать');
  await page.locator('#vg-word').first().fill('идти');
  await expect(page.locator('#vg-answer').first()).toContainText('шёл');
  await page.locator('#vg-word').first().fill('прочитать');
  await expect(page.locator('#vg-answer').first()).toContainText('нет: глагол совершенного вида');
  await page.locator('#vg-word').first().fill('будут писать');
  await expect(page.locator('#vg-answer').first()).toContainText('будущее время');
});

test('школьная страница: порядок действий', async ({ page }) => {
  await page.goto('shablony/poryadok-deystviy/'); await expect(page.locator('#poryadok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pd-itog').first()).toContainText('Ответ: 48');
  await page.locator('#pd-vvod').first().fill('60 : 2 · (1 + 2)');
  await expect(page.locator('#pd-itog').first()).toContainText('Ответ: 90');
  await page.locator('#pd-vvod').first().fill('17 : 5');
  await page.locator('#pd-rest').first().click();
  await expect(page.locator('#pd-itog').first()).toContainText('3 (ост. 2)');
});

test('школьная страница: логарифмы', async ({ page }) => {
  await page.goto('shablony/logarifmy/'); await expect(page.locator('#logarifmy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lo-out').first()).toContainText('8 = 3');
  await page.locator('#lo-a').first().fill('8');
  await page.locator('#lo-b').first().fill('32');
  await expect(page.locator('#lo-out').first()).toContainText('5/3');
  await page.locator('#lo-mode').first().selectOption('base');
  await page.locator('#lo-b').first().fill('27');
  await expect(page.locator('#lo-out').first()).toContainText('x = 3');
});

test('школьная страница: производная функции', async ({ page }) => {
  await page.goto('shablony/proizvodnaya/'); await expect(page.locator('#proizvodnaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pz-point').first()).toContainText('f′(1) = 0');
  await page.locator('#pz-f').first().fill('sin(2x)');
  await expect(page.locator('#pz-out').first()).toContainText('2 · cos(2x)');
  await page.locator('#pz-f').first().fill('x^2');
  await page.locator('#pz-a').first().fill('2');
  await expect(page.locator('#pz-point').first()).toContainText('4x − 4');
  await expect(page.locator('#pz-roots').first()).toContainText('x = 0, f(x) = 0');
});

test('школьная страница: квадратный корень', async ({ page }) => {
  await page.goto('shablony/kvadratnyy-koren/'); await expect(page.locator('#koren')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ko-otvet').first()).toContainText('6√2');
  await page.locator('#ko-a').first().fill('125');
  await page.locator('#ko-n').first().fill('3');
  await expect(page.locator('#ko-otvet').first()).toContainText('5³ = 125');
  await page.locator('#ko-op').first().selectOption('sub');
  await expect(page.locator('#ko-summa').first()).toContainText('2 − 2 = 0');
  await page.locator('#ko-z').first().fill('1849');
  await expect(page.locator('#ko-shagi').first()).toContainText('В ответе 43');
});

test('школьная страница: деепричастный оборот', async ({ page }) => {
  await page.goto('shablony/deeprichastnyy-oborot/'); await expect(page.locator('#deeproborot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#de-result').first()).toContainText('Открыв окно, Лена услышала пение дрозда.');
  await page.locator('#de-pos').first().selectOption('1');
  await expect(page.locator('#de-result').first()).toContainText('Капитан, развернув карту, показал нам бухту.');
  await page.locator('#de-query').first().fill('скворечник');
  await expect(page.locator('#de-result').first()).toContainText('Коля, мастеря скворечник, научился пилить.');
  await page.locator('#de-clear').first().click();
  await expect(page.locator('#de-result').first()).toContainText('Лена открыла');
});

test('школьная страница: словосочетание и виды связи', async ({ page }) => {
  await page.goto('shablony/slovosochetanie/'); await expect(page.locator('#slovosoch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#so-otvet').first()).toContainText('Согласование');
  await page.locator('#so-slova').first().fill('мечтать о море');
  await expect(page.locator('#so-otvet').first()).toContainText('Управление');
  await page.locator('#so-spisok').first().selectOption('его книга');
  await expect(page.locator('#so-otvet').first()).toContainText('Примыкание');
  await expect(page.locator('#so-otvet').first()).toContainText('чья?');
});

test('школьная страница: имя прилагательное', async ({ page }) => {
  await page.goto('shablony/imya-prilagatelnoe/'); await expect(page.locator('#prilag')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pi-raz').first()).toContainText('синий – качественное');
  await page.locator('#pi-slovo').first().fill('деревянный');
  await expect(page.locator('#pi-raz').first()).toContainText('деревянный – относительное');
  await page.locator('#pi-spisok').first().selectOption('лисий');
  await expect(page.locator('#pi-raz').first()).toContainText('лисий – притяжательное');
  await page.locator('#pi-vid').first().selectOption('da');
  await expect(page.locator('#pi-vin').first()).toContainText('лисьих');
});

test('школьная страница: н и нн в разных частях речи', async ({ page }) => {
  await page.goto('shablony/n-i-nn/'); await expect(page.locator('#nnn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nn-otvet').first()).toContainText('жаренная в масле картошка – НН');
  await page.locator('#nn-slovo').first().fill('жареная картошка');
  await expect(page.locator('#nn-otvet').first()).toContainText('жареная картошка – Н');
  await page.locator('#nn-slovo').first().fill('стекля_ый');
  await expect(page.locator('#nn-otvet').first()).toContainText('стеклянный – НН');
  await page.locator('#nn-slovo').first().fill('книга прочитана');
  await expect(page.locator('#nn-otvet').first()).toContainText('Краткое страдательное причастие');
});

test('школьная страница: односоставные предложения', async ({ page }) => {
  await page.goto('shablony/odnosostavnye-predlozheniya/'); await expect(page.locator('#odnosostav')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#od-result').first()).toContainText('Безличное');
  await page.locator('#od-text').first().fill('В дверь стучат.');
  await expect(page.locator('#od-result').first()).toContainText('Неопределённо-личное');
  await page.locator('#od-text').first().fill('Тёплый вечер.');
  await page.locator('#od-noun').first().click();
  await page.locator('#od-n').first().click();
  await expect(page.locator('#od-result').first()).toContainText('Назывное');
});

test('школьная страница: местоимения и их разряды', async ({ page }) => {
  await page.goto('shablony/mestoimeniya/'); await expect(page.locator('#mestoim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#me-otvet').first()).toContainText('дательный или предложный падеж');
  await page.locator('#me-slovo').first().fill('у него');
  await expect(page.locator('#me-otvet').first()).toContainText('родительный падеж');
  await page.locator('#me-slovo').first().fill('благодаря ему');
  await expect(page.locator('#me-otvet').first()).toContainText('дательный падеж');
  await page.locator('#me-slovo').first().fill('ни о чём');
  await expect(page.locator('#me-otvet').first()).toContainText('отрицательное местоимение');
});

test('школьная страница: таблица синусов и косинусов', async ({ page }) => {
  await page.goto('shablony/tablica-sinusov/'); await expect(page.locator('#trig')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tr-out').first()).toContainText('sin = 1/2');
  await page.locator('#tr-ugol').first().fill('-60');
  await expect(page.locator('#tr-out').first()).toContainText('IV четверть');
  await page.locator('#tr-primery button[data-t="5π/6"]').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('150°');
  await page.locator('#trig [data-u="90"]').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('(0; 1)');
  await page.locator('#tr-uroven').first().selectOption('2');
  await expect(page.locator('#tr-quiz').first()).toContainText('Найдите');
});

test('английский: модальные, условные, степени сравнения', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/modalnye-glagoly-v-angliyskom/'); await expect(O).toContainText('I can swim here.');
  await page.selectOption('#gram-modal', 'have to'); await page.selectOption('#gram-sub', 'she'); await page.selectOption('#gram-type', 'question'); await expect(O).toContainText('Does she have to swim here?');
  await page.goto('shablony/uslovnye-predlozheniya-v-angliyskom/'); await expect(O).toContainText('If it rains, we will stay at home.');
  await page.selectOption('#gram-tip', '3'); await page.selectOption('#gram-poryadok', 'glav'); await expect(O).toContainText('We would have stayed at home if it had rained.');
  await page.goto('shablony/there-is-there-are/'); await expect(O).toContainText('There is a book on the table.'); await page.locator('#gram-noun').fill('child'); await page.locator('#gram-skolko').selectOption('two'); await page.locator('#gram-type').selectOption('question'); await expect(O).toContainText('Are there two children on the table?');
  await page.goto('shablony/predlogi-v-angliyskom/'); await expect(O).toContainText('on Monday'); await page.locator('#gram-word').fill('June'); await expect(O).toContainText('in June'); await page.locator('#gram-sluchay').selectOption('3'); await expect(O).toContainText('The cat is under the chair.');
  await page.goto('shablony/stepeni-sravneniya-v-angliyskom/'); await expect(O).toContainText('big – bigger – the biggest');
  await page.fill('#gram-word', 'good'); await expect(O).toContainText('the best'); await page.fill('#gram-word', 'better'); await expect(O).toContainText('начальную форму: good');
});

test('английский: some, much, порядковые, complex object, going to, used to', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/some-any/'); await expect(O).toContainText('There are some apples.'); await page.fill('#gram-word', 'milk'); await page.selectOption('#gram-type', 'negative'); await expect(O).toContainText('There is no milk.'); await page.selectOption('#gram-gruppa', 'where'); await expect(O).toContainText('They went nowhere.');
  await page.goto('shablony/much-many/'); await expect(O).toContainText('How many apples does Kate have?'); await page.fill('#gram-word', 'water'); await expect(O).toContainText("Kate doesn't have much water."); await expect(O).toContainText('a little water');
  await page.goto('shablony/poryadkovye-chislitelnye-v-angliyskom/'); await expect(O).toContainText('twenty-first'); await page.fill('#gram-chislo', '12'); await page.selectOption('#gram-mesyac', 'April'); await expect(O).toContainText('on the twelfth of April');
  await page.goto('shablony/complex-object/'); await expect(O).toContainText('Kate wants him to read a book.'); await page.selectOption('#gram-glagol', 'see'); await page.selectOption('#gram-kak', 'process'); await expect(O).toContainText('Kate sees him reading a book.');
  await page.goto('shablony/to-be-going-to/'); await expect(O).toContainText('Kate is going to play tennis.'); await page.selectOption('#gram-situaciya', 'seychas'); await expect(O).toContainText('Kate will play tennis.');
  await page.goto('shablony/used-to/'); await expect(O).toContainText('Kate used to play tennis.'); await page.selectOption('#gram-smysl', 'privyk'); await expect(O).toContainText('Kate is used to playing tennis.');
});

test('английский: have got, инфинитив, наречия, imperative, причастие', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/have-got/'); await expect(O).toContainText('Kate has got a cat.'); await page.selectOption('#gram-type', 'question'); await expect(O).toContainText('Has Kate got a cat?'); await page.fill('#gram-predmet', 'breakfast'); await expect(O).toContainText('Does Kate have breakfast?');
  await page.goto('shablony/infinitiv-v-angliyskom/'); await expect(O).toContainText('Kate wants to read a book.'); await page.selectOption('#gram-glagol', 'must'); await page.selectOption('#gram-tense', 'past-simple'); await expect(O).toContainText('Kate had to read a book.');
  await page.goto('shablony/narechiya-v-angliyskom/'); await expect(O).toContainText('quick → quickly'); await page.fill('#gram-slovo', 'good'); await expect(O).toContainText('Kate runs well.'); await page.selectOption('#gram-vid', 'chasto'); await expect(O).toContainText('Kate often runs.');
  await page.goto('shablony/povelitelnoe-naklonenie-v-angliyskom/'); await expect(O).toContainText('Open the window.'); await page.selectOption('#gram-komu', 'us'); await page.selectOption('#gram-type', 'negative'); await expect(O).toContainText("Let's not open the window.");
  await page.goto('shablony/prichastie-v-angliyskom/'); await expect(O).toContainText('the girl reading a book'); await page.fill('#gram-verb', 'write'); await expect(O).toContainText('a book written by the girl');
});

test('английский: пять видов вопросов и порядок слов', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/voprosy-v-angliyskom/'); await expect(O).toContainText('Does Kate play tennis?'); await expect(O).toContainText("Kate plays tennis, doesn't she?"); await page.selectOption('#gram-tense', 'past-simple'); await expect(O).toContainText('Who played tennis?'); await expect(O).toContainText('Where did Kate play tennis?');
  await page.goto('shablony/poryadok-slov-v-angliyskom/'); await expect(O).toContainText('Kate often plays tennis in the park on Sundays.'); await expect(O.locator('.gram-chasti span')).toHaveCount(6); await page.selectOption('#gram-type', 'question'); await expect(O).toContainText('Does Kate often play tennis in the park on Sundays?');
});

test('английский: время по часам и фразовые глаголы', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/vremya-na-angliyskom/'); await expect(O).toContainText("It's a quarter to five."); await expect(O).toContainText('Без четверти пять'); await expect(O.locator('svg')).toHaveCount(1); await page.fill('#gram-chasy', '7:30'); await expect(O).toContainText("It's half past seven."); await page.fill('#gram-chasy', '7:99'); await expect(O).toContainText('В сутках 24 часа');
  await page.goto('shablony/frazovye-glagoly/'); await expect(O).toContainText('turn off – выключать'); await page.fill('#gram-slovo', 'искать'); await expect(O).toContainText('look for'); await expect(page.locator('#s-go')).toHaveCount(1);
});

test('английский: герундий, пассив, притяжательный падеж, косвенная речь', async ({ page }) => {
  const O = page.locator('#gram-answer');
  await page.goto('shablony/gerundiy/'); await expect(O).toContainText('Kate enjoys swimming in the lake.'); await page.selectOption('#gram-posle', 'stop'); await expect(O).toContainText('Kate stopped to swim in the lake.');
  await page.goto('shablony/passivnyy-zalog-v-angliyskom/'); await expect(O).toContainText('The letter was written.'); await page.selectOption('#gram-kem', 'Alice'); await page.selectOption('#gram-tense', 'present-continuous'); await expect(O).toContainText('The letter is being written by Alice.'); await expect(O).toContainText('Alice is writing the letter.');
  await page.goto('shablony/prityazhatelnyy-padezh-v-angliyskom/'); await expect(O).toContainText("the boy's book"); await page.fill('#gram-word', 'child'); await page.selectOption('#gram-skolko', 'many'); await expect(O).toContainText("the children's book");
  await page.goto('shablony/kosvennaya-rech-v-angliyskom/'); await expect(O).toContainText('Kate told Ben that she was reading a book then.'); await page.selectOption('#gram-type', 'command'); await expect(O).toContainText('Kate told Ben to read a book then.');
});

test('школьная страница: формулы по физике 7–9 класс', async ({ page }) => {
  await page.goto('shablony/formuly-po-fizike/'); await expect(page.locator('#fizika')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#fz-formula').first().selectOption('plotnost');
  await page.locator('#fz-chto').first().selectOption('m');
  await expect(page.locator('#fz-out').first()).toContainText('m = 540 кг');
  await page.locator('[data-f="om"]').first().click();
  await expect(page.locator('#fz-out').first()).toContainText('I = U / R');
});

test('школьная страница: молярная масса', async ({ page }) => {
  await page.goto('shablony/molyarnaya-massa/'); await expect(page.locator('#massa-stranica')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mm-out').first()).toContainText('серная кислота');
  await page.locator('#mm-f').first().fill('мел');
  await expect(page.locator('#mm-out').first()).toContainText('M(CaCO₃) = 100');
  await page.locator('#mm-primery button[data-t="глюкоза"]').first().click();
  await expect(page.locator('#mm-out').first()).toContainText('M(C₆H₁₂O₆) = 180');
  await page.locator('#mm-chto').first().selectOption('V');
  await page.locator('#mm-x').first().fill('11,2');
  await expect(page.locator('#mm-out2').first()).toContainText('n = V / Vm');
  await page.locator('#mm-f').first().fill('Xx');
  await expect(page.locator('#mm-out').first()).toContainText('Неизвестный химический символ');
  await page.locator('#mm-uroven').first().selectOption('5');
  await expect(page.locator('#mm-quiz').first()).toContainText('массовую долю');
});

test('школьная страница: валентность элементов', async ({ page }) => {
  await page.goto('shablony/valentnost/'); await expect(page.locator('#valentnost')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#va-out').first()).toContainText('Al – III, O – II');
  await page.locator('#va-f').first().fill('so3');
  await expect(page.locator('#va-out').first()).toContainText('S – VI, O – II');
  await page.locator('#va-primery button[data-t="H2O2"]').first().click();
  await expect(page.locator('#va-out').first()).toContainText('Это пероксид');
  await page.locator('#va-a').first().selectOption('Fe:3');
  await page.locator('#va-b').first().selectOption('SO4:2');
  await expect(page.locator('#va-out2').first()).toContainText('Fe₂(SO₄)₃');
  await page.locator('#valentnost [data-z="Cu:1"]').first().click();
  await expect(page.locator('#va-out2').first()).toContainText('Cu₂SO₄');
  await page.locator('#va-uroven').first().selectOption('3');
  await expect(page.locator('#va-quiz').first()).toContainText('Составьте формулу');
});

test('школьная страница: признаки равенства треугольников', async ({ page }) => {
  await page.goto('shablony/priznaki-ravenstva-treugolnikov/'); await expect(page.locator('#treugolniki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rt-out').first()).toContainText('Это первый признак');
  await page.locator('#rt-galki input[value="A"]').first().click();
  await expect(page.locator('#rt-out').first()).toContainText('Пока данных мало');
  await page.locator('#rt-galki input[value="BC"]').first().click();
  await expect(page.locator('#rt-out').first()).toContainText('Это третий признак');
  await page.locator('#rt-vid').first().selectOption('poverot');
  await expect(page.locator('#rt-out').first()).toContainText('AC = A₁C₁');
  await page.locator('#rt-uroven').first().selectOption('2');
  await expect(page.locator('#rt-quiz').first()).toContainText('По какому признаку равны △ABC и △A₁B₁C₁?');
});

test('школьная страница: арифметическая прогрессия', async ({ page }) => {
  await page.goto('shablony/arifmeticheskaya-progressiya/'); await expect(page.locator('#progressiya')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#pr-a1').first().fill('5');
  await page.locator('#pr-d').first().fill('2');
  await page.locator('#pr-n').first().fill('10');
  await expect(page.locator('#pr-out').first()).toContainText('140');
  await page.locator('#pr-ryad').first().fill('2; 5; 8; 11');
  await expect(page.locator('#pr-ryad-out').first()).toContainText('14; 17; 20');
  await page.locator('#pr-uroven').first().selectOption('2');
  await expect(page.locator('#pr-quiz').first()).toContainText('Ваш ответ');
});

test('школьная страница: геометрическая прогрессия', async ({ page }) => {
  await page.goto('shablony/geometricheskaya-progressiya/'); await expect(page.locator('#progressiya')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#pr-b1').first().fill('3');
  await page.locator('#pr-q').first().fill('3');
  await page.locator('#pr-n').first().fill('8');
  await expect(page.locator('#pr-out').first()).toContainText('9840');
  await page.locator('#pr-ryad').first().fill('81; 27; 9');
  await expect(page.locator('#pr-ryad-out').first()).toContainText('3; 1');
  await page.locator('#pr-uroven').first().selectOption('2');
  await expect(page.locator('#pr-quiz').first()).toContainText('Ваш ответ');
});

test('школьная страница: таблица степеней', async ({ page }) => {
  await page.goto('shablony/tablica-stepeney/'); await expect(page.locator('#stepeni')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#st-a').first().fill('-2');
  await page.locator('#st-n').first().fill('5');
  await expect(page.locator('#st-out').first()).toContainText('−32');
  await page.locator('#st-n').first().fill('-3');
  await expect(page.locator('#st-out').first()).toContainText('−0,125');
  await page.locator('#st-uroven').first().selectOption('3');
  await expect(page.locator('#st-quiz').first()).toContainText('Какой показатель?');
});

test('школьная страница: свойства степеней', async ({ page }) => {
  await page.goto('shablony/svoystva-stepeney/'); await expect(page.locator('#stepeni')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#st-v').first().fill('x^9 : x^4 * x');
  await expect(page.locator('#st-out').first()).toContainText('9 − 4 + 1 = 6');
  await page.locator('#st-v').first().fill('а + б');
  await expect(page.locator('#st-out').first()).toContainText('Со сложением и вычитанием');
  await page.locator('#st-uroven').first().selectOption('5');
  await expect(page.locator('#st-quiz').first()).toContainText(/\?|Вычислите/);
});

test('школьная страница: система уравнений', async ({ page }) => {
  await page.goto('shablony/sistema-uravneniy/'); await expect(page.locator('#sistema')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#si-1').first().fill('x+y=5');
  await page.locator('#si-2').first().fill('xy=6');
  await expect(page.locator('#si-out').first()).toContainText('(2; 3)');
  await page.locator('#si-2').first().fill('2x+2y=11');
  await expect(page.locator('#si-out').first()).toContainText('Решений нет');
  await page.locator('#si-uroven').first().selectOption('5');
  await expect(page.locator('#si-quiz').first()).toContainText('больший x');
});

test('школьная страница: неравенства', async ({ page }) => {
  await page.goto('shablony/neravenstva/'); await expect(page.locator('#neravenstvo')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#ne-1').first().fill('x^2-5x+6>=0');
  await expect(page.locator('#ne-out').first()).toContainText('(−∞; 2] ∪ [3; +∞)');
  await page.locator('#ne-1').first().fill('2x-1>3');
  await page.locator('#ne-2').first().fill('x+4<=10');
  await expect(page.locator('#ne-out').first()).toContainText('(2; 6]');
  await page.locator('#ne-uroven').first().selectOption('5');
  await expect(page.locator('#ne-quiz').first()).toContainText('систему неравенств');
});

test('школьная страница: график функции', async ({ page }) => {
  await page.goto('shablony/grafik-funkcii/'); await expect(page.locator('#grafik')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gf-out').first()).toContainText('(2; −1)');
  await page.locator('#gf-1').first().fill('y = x^2 - 2');
  await page.locator('#gf-esche summary').first().click();
  await page.locator('#gf-2').first().fill('y = x');
  await expect(page.locator('#gf-out').first()).toContainText('(−1; −1), (2; 2)');
  await page.locator('#gf-primery button').first().click();
  await expect(page.locator('#gf-out').first()).toContainText('y = 2x − 3');
  await page.locator('#gf-pdf').click(); await expect(page.locator('#gf-stat')).toContainText('Лист готов', { timeout: 30000 }); await page.locator('#gf-uroven').first().selectOption('2');
  await expect(page.locator('#gf-quiz').first()).toContainText('формул');
});

test('школьная страница: степень окисления', async ({ page }) => {
  await page.goto('shablony/stepen-okisleniya/'); await expect(page.locator('#okislenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#so-out').first()).toContainText('Mn +7');
  await page.locator('#so-f').first().fill('NH4NO3');
  await expect(page.locator('#so-out').first()).toContainText('N −3, H +1, N +5, O −2');
  await page.locator('#so-f').first().fill('SO4^2-');
  await expect(page.locator('#so-out').first()).toContainText('S +6, O −2');
  await page.locator('#so-tab [data-z="Mn"]').first().click();
  await expect(page.locator('#so-el').first()).toContainText('марганец');
  await page.locator('#so-uroven').first().selectOption('5');
  await expect(page.locator('#so-quiz').first()).toContainText('степень окисления у элемента');
});

test('школьная страница: параллелограмм', async ({ page }) => {
  await page.goto('shablony/parallelogramm/'); await expect(page.locator('#parallelogramm')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pa-out').first()).toContainText('12 · 10 · sin 30° = 60');
  await page.locator('#pa-A').first().fill('90');
  await expect(page.locator('#pa-out').first()).toContainText('прямоугольник');
  await page.locator('#pa-A').first().fill('');
  await expect(page.locator('#pa-out').first()).toContainText('Добавьте ещё одну величину');
  await page.locator('#pa-vid').first().selectOption('raz');
  await expect(page.locator('#pa-ugly').first()).toContainText('36° и 144°');
  await page.locator('#pa-uroven').first().selectOption('5');
  await expect(page.locator('#pa-quiz').first()).toContainText('Решите и впишите ответ');
});

test('школьная страница: подобие треугольников', async ({ page }) => {
  await page.goto('shablony/podobie-treugolnikov/'); await expect(page.locator('#podobie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#po-out').first()).toContainText('8 : (2/3) = 12');
  await page.locator('#po-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#po-out').first()).toContainText('57');
  await page.locator('#po-vid').first().selectOption('uu');
  await expect(page.locator('#po-da').first()).toContainText('первый признак');
  await expect(page.locator('#po-vys').first()).toContainText('h = 12');
  await page.locator('#po-t3').first().fill('10');
  await expect(page.locator('#po-ten').first()).toContainText('7,5 м');
  await page.locator('#po-uroven').first().selectOption('4');
  await expect(page.locator('#po-quiz').first()).toContainText('Найдите');
});

test('школьная страница: векторы', async ({ page }) => {
  await page.goto('shablony/vektory/'); await expect(page.locator('#vektory')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ve-ab').first()).toContainText('длина 5');
  await page.locator('#ve-ab-pr button:nth-of-type(3)').first().click();
  await expect(page.locator('#ve-ab').first()).toContainText('√49 = 7');
  await expect(page.locator('#ve-out').first()).toContainText('45°');
  await page.locator('#ve-ab2-pr button:nth-of-type(3)').first().click();
  await expect(page.locator('#ve-out').first()).toContainText('коллинеарны и направлены противоположно');
  await page.locator('#ve-ab2-pr button:nth-of-type(4)').first().click();
  await expect(page.locator('#ve-out').first()).toContainText('(6; −11; −8)');
  await page.locator('#ve-ax').first().fill('q');
  await expect(page.locator('#ve-out').first()).toContainText('Впишите числа');
  await page.locator('#ve-uroven').first().selectOption('1');
  await expect(page.locator('#ve-quiz').first()).toContainText('координаты');
});

test('школьная страница: теория вероятности', async ({ page }) => {
  await page.goto('shablony/teoriya-veroyatnosti/'); await expect(page.locator('#veroyatnost')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr-kl').first()).toContainText('3/8 = 0,375 = 37,5 %');
  await expect(page.locator('#vr-ku').first()).toContainText('1/6');
  await page.locator('#vr-kz').first().selectOption('3');
  await page.locator('#vr-ks').first().fill('18');
  await expect(page.locator('#vr-ku').first()).toContainText('1/216');
  await page.locator('#vr-mn').first().fill('4');
  await expect(page.locator('#vr-mo').first()).toContainText('ООРР');
  await expect(page.locator('#vr-sh').first()).toContainText('5/14');
  await expect(page.locator('#vr-be').first()).toContainText('0,4096');
  await page.locator('#vr-bp').first().fill('2');
  await expect(page.locator('#vr-be').first()).toContainText('от 0 до 1');
  await expect(page.locator('#vr-co').first()).toContainText('120');
  await page.locator('#vr-uroven').first().selectOption('4');
  await expect(page.locator('#vr-quiz').first()).toContainText('Монету');
});

test('школьная страница: теорема косинусов и синусов', async ({ page }) => {
  await page.goto('shablony/teorema-kosinusov/'); await expect(page.locator('#kosinusy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ko-out').first()).toContainText('81,79°');
  await page.locator('#ko-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ko-out').first()).toContainText('Второй треугольник');
  await page.locator('#ko-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ko-out').first()).toContainText('Нужна теорема косинусов');
  await expect(page.locator('#ko-vid').first()).toContainText('Тупоугольный');
  await page.locator('#ko-v3').first().fill('6');
  await expect(page.locator('#ko-vid').first()).toContainText('Остроугольный');
  await page.locator('#ko-uroven').first().selectOption('2');
  await expect(page.locator('#ko-quiz').first()).toContainText('Найдите угол B');
});

test('школьная страница: окислительно-восстановительные реакции', async ({ page }) => {
  await page.goto('shablony/ovr/'); await expect(page.locator('#ovr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ov-out').first()).toContainText('16HCl');
  await page.locator('#ov-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ov-out').first()).toContainText('Какие продукты');
  await page.locator('#ov-out button:nth-of-type(2)').first().click();
  await expect(page.locator('#ov-out').first()).toContainText('восстановление');
  await page.locator('#ov-f').first().fill('NaOH + HCl = NaCl + H2O');
  await expect(page.locator('#ov-out').first()).toContainText('Это не ОВР');
  await page.locator('#ov-uroven').first().selectOption('1');
  await expect(page.locator('#ov-quiz').first()).toContainText('Сколько электронов');
});

test('школьная страница: тригонометрические уравнения', async ({ page }) => {
  await page.goto('shablony/trigonometricheskie-uravneniya/'); await expect(page.locator('#trig-ur')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tu-out').first()).toContainText('5π/6');
  await page.locator('#tu-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('Корней нет');
  await page.locator('#tu-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('x = π/3 + πn');
  await expect(page.locator('#tu-sout').first()).toContainText('3π/2');
  await page.locator('#tu-vid').first().selectOption('vsp');
  await expect(page.locator('#tu-sout').first()).toContainText('синуса суммы');
  await page.locator('#tu-uroven').first().selectOption('4');
  await expect(page.locator('#tu-quiz').first()).toContainText('Сколько корней на отрезке');
});

test('школьная страница: электронная конфигурация атома', async ({ page }) => {
  await page.goto('shablony/elektronnaya-konfiguraciya/'); await expect(page.locator('#elektrony')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ek-out').first()).toContainText('Неспаренных электронов: 2');
  await page.locator('#ek-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ek-out').first()).toContainText('Исключение');
  await page.locator('#ek-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ek-out').first()).toContainText('отдаёт 3 электрона');
  await page.locator('#ek-f').first().fill('1s2 2s2 2p6');
  await expect(page.locator('#ek-fout').first()).toContainText('неон');
  await page.locator('#ek-v').first().selectOption('C');
  await expect(page.locator('#ek-vout').first()).toContainText('неспаренных 4');
  await page.locator('#ek-uroven').first().selectOption('6');
  await expect(page.locator('#ek-quiz').first()).toContainText('Впишите две цифры');
});

test('школьная страница: прямоугольный треугольник', async ({ page }) => {
  await page.goto('shablony/pryamougolnyy-treugolnik/'); await expect(page.locator('#pryamoug')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pt-out').first()).toContainText('36,87°');
  await page.locator('#pt-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#pt-out').first()).toContainText('вдвое меньше гипотенузы');
  await page.locator('#pt-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#pt-out').first()).toContainText('3√13');
  await page.locator('#pt-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#pt-out').first()).toContainText('Впишите две величины');
  await page.locator('#pt-a').first().fill('5');
  await page.locator('#pt-b').first().fill('5');
  await expect(page.locator('#pt-out').first()).toContainText('5√2');
  await page.locator('#pt-uroven').first().selectOption('7');
  await expect(page.locator('#pt-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: ромб', async ({ page }) => {
  await page.goto('shablony/romb/'); await expect(page.locator('#romb')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ro-out').first()).toContainText('73,74°');
  await page.locator('#ro-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ro-out').first()).toContainText('8√3');
  await page.locator('#ro-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ro-out').first()).toContainText('150°');
  await page.locator('#ro-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ro-out').first()).toContainText('Впишите две величины');
  await page.locator('#ro-d1').first().fill('5');
  await page.locator('#ro-d2').first().fill('5');
  await expect(page.locator('#ro-out').first()).toContainText('квадрат');
  await page.locator('#ro-uroven').first().selectOption('5');
  await expect(page.locator('#ro-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: равнобедренный треугольник', async ({ page }) => {
  await page.goto('shablony/ravnobedrennyy-treugolnik/'); await expect(page.locator('#ravnobed')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rb-out').first()).toContainText('67,38°');
  await page.locator('#rb-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#rb-out').first()).toContainText('= 15');
  await page.locator('#rb-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#rb-out').first()).toContainText('тупоугольный');
  await page.locator('#rb-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#rb-out').first()).toContainText('Впишите две величины');
  await page.locator('#rb-a').first().fill('6');
  await page.locator('#rb-b').first().fill('6');
  await expect(page.locator('#rb-out').first()).toContainText('равносторонний');
  await expect(page.locator('#rb-out2').first()).toContainText('Такого треугольника нет');
  await page.locator('#rb-uroven').first().selectOption('4');
  await expect(page.locator('#rb-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: оксиды', async ({ page }) => {
  await page.goto('shablony/oksidy/'); await expect(page.locator('#oksidy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oks-out').first()).toContainText('5) H₂O');
  await page.locator('#oks-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#oks-out').first()).toContainText('пероксид');
  await page.locator('#oks-spisok').first().fill('оксид серы(IV), мел, HCl');
  await expect(page.locator('#oks-out').first()).toContainText('SO₂');
  await expect(page.locator('#oks-out2').first()).toContainText('угольная кислота');
  await page.locator('#oks-primery2 button:nth-of-type(7)').first().click();
  await expect(page.locator('#oks-out2').first()).toContainText('Al₂O₃ + 6HCl = 2AlCl₃ + 3H₂O');
  await page.locator('#oks-f').first().fill('угарный газ');
  await expect(page.locator('#oks-out2').first()).toContainText('несолеобразующий');
  await page.locator('#oks-f').first().fill('NaOH');
  await expect(page.locator('#oks-out2').first()).toContainText('не оксид, а основание');
  await page.locator('#oks-uroven').first().selectOption('5');
  await expect(page.locator('#oks-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: трапеция', async ({ page }) => {
  await page.goto('shablony/trapeciya/'); await expect(page.locator('#trapeciya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tr-out').first()).toContainText('53,13°');
  await page.locator('#tr-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('= 17');
  await page.locator('#tr-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('= 13');
  await page.locator('#tr-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('216');
  await page.locator('#tr-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('четыре величины');
  await page.locator('#tr-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('что известно в задаче');
  await page.locator('#tr-m').first().fill('7');
  await page.locator('#tr-b').first().fill('4');
  await expect(page.locator('#tr-out').first()).toContainText('a = 2m − b');
  await page.locator('#tr-uroven').first().selectOption('6');
  await expect(page.locator('#tr-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: биссектриса', async ({ page }) => {
  await page.goto('shablony/bissektrisa/'); await expect(page.locator('#bissektrisa')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bs-out').first()).toContainText('AD = √(AB · AC − BD · DC)');
  await page.locator('#bs-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#bs-out').first()).toContainText('12');
  await page.locator('#bs-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#bs-out').first()).toContainText('80°');
  await page.locator('#bs-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#bs-out').first()).toContainText('38°');
  await page.locator('#bs-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#bs-out').first()).toContainText('46');
  await page.locator('#bs-tip').first().selectOption('u');
  await page.locator('#bs-u-U').first().fill('150');
  await page.locator('#bs-u-p').first().fill('');
  await expect(page.locator('#bs-out').first()).toContainText('75°');
  await page.locator('#bs-uroven').first().selectOption('6');
  await expect(page.locator('#bs-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: сила трения', async ({ page }) => {
  await page.goto('shablony/sila-treniya/'); await expect(page.locator('#trenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tr-out').first()).toContainText('15 Н');
  await page.locator('#tr-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('0,3');
  await page.locator('#tr-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('20 кг');
  await page.locator('#tr-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('−180 Дж');
  await page.locator('#tr-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('стоит на месте');
  await page.locator('#tr-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#tr-out').first()).toContainText('соскальзывает');
  await page.locator('#tr-tip').first().selectOption('g');
  await page.locator('#tr-g-m').first().fill('4');
  await page.locator('#tr-g-mu').first().fill('0,5');
  await expect(page.locator('#tr-out').first()).toContainText('20 Н');
  await page.locator('#tr-uroven').first().selectOption('8');
  await expect(page.locator('#tr-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: вписанный угол', async ({ page }) => {
  await page.goto('shablony/vpisannyy-ugol/'); await expect(page.locator('#vpisannyy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vu-out').first()).toContainText('50°');
  await page.locator('#vu-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#vu-out').first()).toContainText('70°');
  await page.locator('#vu-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#vu-out').first()).toContainText('36°');
  await page.locator('#vu-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#vu-out').first()).toContainText('30°');
  await page.locator('#vu-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#vu-out').first()).toContainText('70°');
  await page.locator('#vu-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#vu-out').first()).toContainText('65°');
  await page.locator('#vu-tip').first().selectOption('u');
  await page.locator('#vu-u-AB').first().fill('');
  await page.locator('#vu-u-R').first().fill('');
  await page.locator('#vu-u-p').first().fill('');
  await page.locator('#vu-u-c').first().fill('');
  await page.locator('#vu-u-d').first().fill('');
  await page.locator('#vu-u-v').first().fill('62,5');
  await expect(page.locator('#vu-out').first()).toContainText('125°');
});

test('школьная страница: объём фигур', async ({ page }) => {
  await page.goto('shablony/obyom-figur/'); await expect(page.locator('#obyom')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ob-out').first()).toContainText('226,19');
  await page.locator('#ob-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('72 л');
  await page.locator('#ob-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('240 см³');
  await page.locator('#ob-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('48 см³');
  await page.locator('#ob-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('12π');
  await page.locator('#ob-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('36π');
  await page.locator('#ob-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ob-out').first()).toContainText('96 см²');
  await page.locator('#ob-fig').first().selectOption('n');
  await page.locator('#ob-n-r').first().fill('5');
  await page.locator('#ob-n-l').first().fill('4');
  await page.locator('#ob-n-h').first().fill('');
  await expect(page.locator('#ob-out').first()).toContainText('длиннее радиуса');
  await page.locator('#ob-n-l').first().fill('13');
  await expect(page.locator('#ob-out').first()).toContainText('100π');
});

test('школьная страница: закон ома', async ({ page }) => {
  await page.goto('shablony/zakon-oma/'); await expect(page.locator('#om')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#om-out').first()).toContainText('3 А');
  await page.locator('#om-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('484 Ом');
  await page.locator('#om-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('10 Ом');
  await page.locator('#om-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('6 А');
  await page.locator('#om-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('4 Ом');
  await page.locator('#om-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('83,33 %');
  await page.locator('#om-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#om-out').first()).toContainText('0,85 Ом');
  await page.locator('#om-tip').first().selectOption('o');
  await page.locator('#om-o-U').first().fill('10');
  await page.locator('#om-o-I').first().fill('');
  await page.locator('#om-o-P').first().fill('');
  await page.locator('#om-o-R').first().fill('2 кОм');
  await expect(page.locator('#om-out').first()).toContainText('5 мА');
  await page.locator('#om-tip').first().selectOption('l');
  await page.locator('#om-s-R').first().fill('9 9 9');
  await expect(page.locator('#om-out').first()).toContainText('3 Ом');
});

test('школьная страница: теорема виета', async ({ page }) => {
  await page.goto('shablony/teorema-vieta/'); await expect(page.locator('#vt')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vt-out').first()).toContainText('x₂ = 5');
  await page.locator('#vt-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#vt-out').first()).toContainText('x₁ = −5');
  await page.locator('#vt-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#vt-out').first()).toContainText('Метод переброски');
  await page.locator('#vt-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#vt-out').first()).toContainText('2 + √3');
  await page.locator('#vt-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#vt-out').first()).toContainText('x² + 2x − 15 = 0');
  await page.locator('#vt-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#vt-out').first()).toContainText('x² − 8x + 15 = 0');
  await page.locator('#vt-tip').first().selectOption('k');
  await page.locator('#vt-k-a').first().fill('1');
  await page.locator('#vt-k-b').first().fill('1');
  await page.locator('#vt-k-c').first().fill('5');
  await expect(page.locator('#vt-out').first()).toContainText('действительных корней нет');
  await page.locator('#vt-k-c').first().fill('абв');
  await expect(page.locator('#vt-out').first()).toContainText('не понимаю');
});

test('школьная страница: отрицательные числа', async ({ page }) => {
  await page.goto('shablony/otricatelnye-chisla/'); await expect(page.locator('#ot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ot-out').first()).toContainText('−8 + 5 = −3');
  await page.locator('#ot-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ot-out').first()).toContainText('5 − (−3) = 8');
  await page.locator('#ot-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ot-out').first()).toContainText('произведение положительное');
  await page.locator('#ot-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ot-out').first()).toContainText('−5 + 8 + 3 − 12 = −6');
  await page.locator('#ot-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ot-out').first()).toContainText('−7 < −2 < 0 < 4 < 9');
  await page.locator('#ot-tip').first().selectOption('d');
  await page.locator('#ot-d-a').first().fill('-1/2');
  await page.locator('#ot-d-b').first().fill('0');
  await page.locator('#ot-d-op').first().selectOption(':');
  await expect(page.locator('#ot-out').first()).toContainText('На ноль делить нельзя');
  await page.locator('#ot-tip').first().selectOption('c');
  await page.locator('#ot-c-t').first().fill('2 * 3');
  await expect(page.locator('#ot-out').first()).toContainText('складывать и вычитать');
});

test('школьная страница: показательные уравнения', async ({ page }) => {
  await page.goto('shablony/pokazatelnye-uravneniya/'); await expect(page.locator('#pu')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pu-out').first()).toContainText('Ответ: x = 2');
  await page.locator('#pu-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('Ответ: x = 3/2');
  await page.locator('#pu-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('Ответ: x = 8');
  await page.locator('#pu-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('x₁ = 1, x₂ = 2');
  await page.locator('#pu-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('1,585');
  await page.locator('#pu-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('корней нет');
  await page.locator('#pu-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('x₁ = 0, x₂ = 2');
  await page.locator('#pu-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#pu-out').first()).toContainText('Выносим за скобку');
  await page.locator('#pu-tip').first().selectOption('o');
  await page.locator('#pu-o-p').first().fill('абв');
  await expect(page.locator('#pu-out').first()).toContainText('не понимаю');
  await page.locator('#pu-o-p').first().fill('x');
  await page.locator('#pu-o-a').first().fill('1');
  await expect(page.locator('#pu-out').first()).toContainText('не равным 1');
});

test('школьная страница: плотность веществ', async ({ page }) => {
  await page.goto('shablony/plotnost-veshchestv/'); await expect(page.locator('#pl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pl-out').first()).toContainText('ρ = 7800 кг/м³');
  await expect(page.locator('#pl-out').first()).toContainText('железо, сталь');
  await page.locator('#pl-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#pl-out').first()).toContainText('5,15 кг');
  await page.locator('#pl-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#pl-out').first()).toContainText('1000 см³');
  await page.locator('#pl-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#pl-out').first()).toContainText('64,5 кг');
  await page.locator('#pl-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#pl-out').first()).toContainText('полость');
  await page.locator('#pl-vesh').first().selectOption('медь');
  await expect(page.locator('#pl-out').first()).toContainText('m = ρ · V');
  await page.locator('#pl-ro').first().fill('абв');
  await expect(page.locator('#pl-out').first()).toContainText('впишите число');
  await page.locator('#pl-ro').first().fill('');
  await expect(page.locator('#pl-out').first()).toContainText('две величины');
  await page.locator('#pl-iskat').first().fill('медь');
  await expect(page.locator('#pl-skolko').first()).toContainText('Найдено: 1');
  await page.locator('#pl-iskat').first().fill('йцу');
  await expect(page.locator('#pl-skolko').first()).toContainText('нет');
});

test('школьная страница: первообразная и интеграл', async ({ page }) => {
  await page.goto('shablony/pervoobraznaya-i-integral/'); await expect(page.locator('#nt')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nt-out').first()).toContainText('+ 5x + C');
  await page.locator('#nt-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('ln|x| + 2x√x/3 + C');
  await page.locator('#nt-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('−cos(2x)/2 + C');
  await page.locator('#nt-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('C = 4');
  await page.locator('#nt-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('Ответ: 9');
  await page.locator('#nt-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('Ответ: 2');
  await page.locator('#nt-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('S = 32/3');
  await page.locator('#nt-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#nt-out').first()).toContainText('x = −1; 3');
  await page.locator('#nt-s-f').first().fill('x*e^x');
  await expect(page.locator('#nt-out').first()).toContainText('по частям');
  await page.locator('#nt-tip').first().selectOption('o');
  await page.locator('#nt-o-f').first().fill('1/x');
  await expect(page.locator('#nt-out').first()).toContainText('не везде определена');
  await page.locator('#nt-o-f').first().fill('');
  await expect(page.locator('#nt-out').first()).toContainText('Впишите функцию');
});

test('школьная страница: митоз', async ({ page }) => {
  await page.goto('shablony/mitoz/'); await expect(page.locator('#kl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kl-imya').first()).toContainText('Интерфаза: 2n4c');
  await page.locator('#kl-fazy button:nth-of-type(4)').first().click();
  await expect(page.locator('#kl-imya').first()).toContainText('Анафаза: 4n4c');
  await expect(page.locator('#kl-chto').first()).toContainText('Центромеры делятся');
  await page.locator('#kl-dalshe').first().click();
  await expect(page.locator('#kl-imya').first()).toContainText('Телофаза: 2n2c');
  await page.locator('#kl-n').first().fill('8');
  await expect(page.locator('#kl-out').first()).toContainText('Анафаза, во всей клетке4n4c1616');
  await page.locator('#kl-n').first().fill('7');
  await expect(page.locator('#kl-out').first()).toContainText('Впишите чётное число');
});

test('школьная страница: мейоз', async ({ page }) => {
  await page.goto('shablony/meyoz/'); await expect(page.locator('#kl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kl-imya').first()).toContainText('Профаза I: 2n4c');
  await page.locator('#kl-fazy button:nth-of-type(6)').first().click();
  await expect(page.locator('#kl-imya').first()).toContainText('Метафаза II: n2c');
  await page.locator('#kl-dalshe').first().click();
  await expect(page.locator('#kl-imya').first()).toContainText('Анафаза II: 2n2c');
  await page.locator('#kl-n').first().fill('78');
  await expect(page.locator('#kl-out').first()).toContainText('Телофаза II, в каждом ядреnc3939');
});

test('школьная страница: союзы', async ({ page }) => {
  await page.goto('shablony/soyuzy/'); await expect(page.locator('#sz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sz-out').first()).toContainText('подчинительный: причинный');
  await page.locator('#sz-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#sz-out').first()).toContainText('ни – нисочинительный: соединительныйповторяющийся');
  await page.locator('#sz-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#sz-out').first()).toContainText('подчинительный, целевой, простой');
  await page.locator('#sz-t').first().fill('Что бы ни случилось, звони.');
  await expect(page.locator('#sz-out').first()).toContainText('Союзов не нашлось');
  await page.locator('#sz-t').first().fill('То дождь, то снег.');
  await expect(page.locator('#sz-out').first()).toContainText('сочинительный: разделительный');
  await page.locator('#sz-tip').first().selectOption('z');
  await expect(page.locator('#tr-vopros').first()).toContainText('Нужна ли запятая');
});

test('школьная страница: законы ньютона', async ({ page }) => {
  await page.goto('shablony/zakony-nyutona/'); await expect(page.locator('#nw')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nw-out').first()).toContainText('F = 3000 Н');
  await page.locator('#nw-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#nw-out').first()).toContainText('m = 200 кг');
  await page.locator('#nw-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#nw-out').first()).toContainText('a = 0,5 м/с²');
  await page.locator('#nw-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#nw-out').first()).toContainText('40 м');
  await page.locator('#nw-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#nw-out').first()).toContainText('R = 5 Н, a = 2,5 м/с²');
  await page.locator('#nw-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#nw-out').first()).toContainText('R = 10 Н');
  await page.locator('#nw-tip').first().selectOption('f');
  await page.locator('#nw-F').first().fill('10');
  await page.locator('#nw-m').first().fill('-2');
  await expect(page.locator('#nw-out').first()).toContainText('Масса: впишите число');
});

test('школьная страница: сила архимеда', async ({ page }) => {
  await page.goto('shablony/sila-arhimeda/'); await expect(page.locator('#ar')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ar-out').first()).toContainText('= 5 Н');
  await page.locator('#ar-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ar-out').first()).toContainText('1200 см³');
  await page.locator('#ar-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ar-out').first()).toContainText('под поверхностью 90 %');
  await page.locator('#ar-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ar-out').first()).toContainText('6,8 Н');
  await page.locator('#ar-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ar-out').first()).toContainText('7800 кг/м³');
  await page.locator('#ar-tip').first().selectOption('s');
  await page.locator('#ar-ro').first().fill('');
  await page.locator('#ar-V').first().fill('100');
  await page.locator('#ar-F').first().fill('13,6');
  await expect(page.locator('#ar-out').first()).toContainText('ртуть');
  await page.locator('#ar-V').first().fill('0');
  await expect(page.locator('#ar-out').first()).toContainText('Объём: впишите число');
});

test('школьная страница: химическая связь', async ({ page }) => {
  await page.goto('shablony/himicheskaya-svyaz/'); await expect(page.locator('#hs')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#hs-out').first()).toContainText('ковалентная полярная');
  await page.locator('#hs-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#hs-out').first()).toContainText('ионная');
  await page.locator('#hs-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#hs-out').first()).toContainText('ковалентная неполярная');
  await page.locator('#hs-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#hs-out').first()).toContainText('донорно-акцепторному');
  await page.locator('#hs-f').first().fill('медь');
  await expect(page.locator('#hs-out').first()).toContainText('металлическая');
  await page.locator('#hs-f').first().fill('чудо');
  await expect(page.locator('#hs-out').first()).toContainText('Такого названия нет');
  await page.locator('#hs-a').first().selectOption('Na');
  await expect(page.locator('#hs-out2').first()).toContainText('Ионная, разность 2,23');
});

test('школьная страница: количество теплоты', async ({ page }) => {
  await page.goto('shablony/kolichestvo-teploty/'); await expect(page.locator('#tp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tp-out').first()).toContainText('Q = 672 кДж');
  await page.locator('#tp-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tp-out').first()).toContainText('m = 2 кг');
  await page.locator('#tp-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#tp-out').first()).toContainText('алюминий');
  await page.locator('#tp-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#tp-out').first()).toContainText('Q = 680 кДж');
  await page.locator('#tp-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#tp-out').first()).toContainText('Q = 3,102 МДж');
  await page.locator('#tp-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#tp-out').first()).toContainText('t = 40 °C');
  await page.locator('#tp-tip').first().selectOption('v');
  await page.locator('#tp-ta').first().fill('5');
  await expect(page.locator('#tp-out').first()).toContainText('Лёд бывает при 0 °C и ниже');
});

test('школьная страница: кинетическая и потенциальная энергия', async ({ page }) => {
  await page.goto('shablony/kineticheskaya-i-potencialnaya-energiya/'); await expect(page.locator('#en')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#en-out').first()).toContainText('750 Дж');
  await page.locator('#en-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#en-out').first()).toContainText('300 кДж');
  await page.locator('#en-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#en-out').first()).toContainText('v = 10 м/с');
  await page.locator('#en-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#en-out').first()).toContainText('10 Дж');
  await page.locator('#en-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#en-out').first()).toContainText('1 Дж');
  await page.locator('#en-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#en-out').first()).toContainText('v = 20 м/с');
  await page.locator('#en-hs').first().fill('25');
  await expect(page.locator('#en-out').first()).toContainText('Так высоко тело не поднимется');
});

test('школьная страница: сила тяжести и вес тела', async ({ page }) => {
  await page.goto('shablony/sila-tyazhesti/'); await expect(page.locator('#ty')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ty-out').first()).toContainText('30 Н');
  await page.locator('#ty-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('1,5 Н');
  await page.locator('#ty-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('m = 70 кг');
  await page.locator('#ty-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('g = 1,6 Н/кг');
  await page.locator('#ty-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('P = 690 Н');
  await page.locator('#ty-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('невесомость');
  await page.locator('#ty-a').first().fill('12');
  await expect(page.locator('#ty-out').first()).toContainText('оторвётся от опоры');
  await page.locator('#ty-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('g = 8,68 Н/кг');
  await page.locator('#ty-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ty-out').first()).toContainText('Юпитер');
});

test('школьная страница: массовая доля', async ({ page }) => {
  await page.goto('shablony/massovaya-dolya/'); await expect(page.locator('#md')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#md-out').first()).toContainText('ω = 10 %');
  await page.locator('#md-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('воды 380 г');
  await page.locator('#md-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('Вещества 22 г');
  await page.locator('#md-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('ω = 15 %');
  await page.locator('#md-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('ω = 25 %');
  await page.locator('#md-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('Добавить 100 г воды');
  await page.locator('#md-wn').first().fill('20');
  await expect(page.locator('#md-out').first()).toContainText('Добавить 12,5 г вещества');
  await page.locator('#md-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('65,31 %');
  await page.locator('#md-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#md-out').first()).toContainText('28 г');
});

test('школьная страница: импульс тела', async ({ page }) => {
  await page.goto('shablony/impuls-tela/'); await expect(page.locator('#im')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#im-out').first()).toContainText('p = 6 кг·м/с');
  await page.locator('#im-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('30 000 кг·м/с');
  await page.locator('#im-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('m = 60 кг');
  await page.locator('#im-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('−600 Н');
  await page.locator('#im-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('−4000 Н');
  await page.locator('#im-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('v = 1 м/с');
  await page.locator('#im-v2').first().fill('-3');
  await expect(page.locator('#im-out').first()).toContainText('v = −1 м/с');
  await page.locator('#im-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('Первое тело стоит');
  await page.locator('#im-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#im-out').first()).toContainText('−1 м/с');
});

test('школьная страница: механическая работа', async ({ page }) => {
  await page.goto('shablony/mehanicheskaya-rabota/'); await expect(page.locator('#mr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mr-out').first()).toContainText('A = 200 Дж');
  await page.locator('#mr-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('A = 1000 Дж');
  await page.locator('#mr-u').first().fill('90');
  await expect(page.locator('#mr-out').first()).toContainText('работы нет');
  await page.locator('#mr-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('F = 50 Н');
  await page.locator('#mr-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('N = 500 Вт');
  await page.locator('#mr-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('360 000 Дж');
  await page.locator('#mr-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('18 000 Вт');
  await page.locator('#mr-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('η = 75 %');
  await page.locator('#mr-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#mr-out').first()).toContainText('η = 90 %');
});

test('школьная страница: сложное предложение', async ({ page }) => {
  await page.goto('shablony/slozhnoe-predlozhenie/'); await expect(page.locator('#sl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sl-out').first()).toContainText('Сложносочинённое, ССП');
  await page.locator('#sl-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#sl-out').first()).toContainText('потому что');
  await page.locator('#sl-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#sl-out').first()).toContainText('похоже на союзное слово');
  await page.locator('#sl-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#sl-out').first()).toContainText('Бессоюзное, БСП');
  await page.locator('#sl-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#sl-out').first()).toContainText('Простое');
  await page.locator('#sl-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#sl-out').first()).toContainText('разными видами связи');
  await page.locator('#sl-tekst').first().fill('Если пойдёт дождь, мы вернёмся.');
  await page.locator('#sl-svyaz').first().selectOption('p');
  await expect(page.locator('#sl-out').first()).toContainText('Сложноподчинённое, СПП');
});

test('школьная страница: равноускоренное движение', async ({ page }) => {
  await page.goto('shablony/ravnouskorennoe-dvizhenie/'); await expect(page.locator('#us')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#us-out').first()).toContainText('v = 14 м/с, s = 32 м');
  await page.locator('#us-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('a = 1,5 м/с²');
  await page.locator('#us-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('s = 40 м');
  await page.locator('#us-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('v = 12 м/с');
  await page.locator('#us-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('обратно');
  await page.locator('#us-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('t = 3 с');
  await page.locator('#us-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#us-out').first()).toContainText('h = 20 м');
  await page.locator('#us-primery button:nth-of-type(1)').first().click();
  await page.locator('#us-t').first().fill('');
  await expect(page.locator('#us-out').first()).toContainText('Заполните три поля');
  await page.locator('#us-s').first().fill('16');
  await expect(page.locator('#us-out').first()).toContainText('v = 10 м/с');
});

test('школьная страница: парабола', async ({ page }) => {
  await page.goto('shablony/parabola/'); await expect(page.locator('#pb')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pb-out').first()).toContainText('(2; −1)');
  await page.locator('#pb-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#pb-out').first()).toContainText('(1; 4)');
  await page.locator('#pb-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#pb-out').first()).toContainText('касается оси x');
  await page.locator('#pb-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#pb-out').first()).toContainText('не пересекает');
  await page.locator('#pb-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#pb-out').first()).toContainText('y = x² − 4x + 3');
  await page.locator('#pb-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#pb-out').first()).toContainText('y = 2x² − 3x + 1');
  await page.locator('#pb-primery button:nth-of-type(1)').first().click();
  await page.locator('#pb-a').first().fill('0');
  await expect(page.locator('#pb-out').first()).toContainText('получается прямая');
  await page.locator('#pb-a').first().fill('1/2');
  await expect(page.locator('#pb-out').first()).toContainText('y = 0,5x² − 4x + 3');
});

test('школьная страница: сила упругости', async ({ page }) => {
  await page.goto('shablony/sila-uprugosti/'); await expect(page.locator('#up')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#up-out').first()).toContainText('F = 8 Н');
  await page.locator('#up-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('k = 200 Н/м');
  await page.locator('#up-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('x = 0,03 м = 3 см');
  await page.locator('#up-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('k = 392 Н/м');
  await page.locator('#up-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('k = 400 Н/м');
  await page.locator('#up-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('k = 75 Н/м');
  await page.locator('#up-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('E = 0,5 Дж');
  await page.locator('#up-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#up-out').first()).toContainText('A = 0,6 Дж');
  await page.locator('#up-primery button:nth-of-type(1)').first().click();
  await page.locator('#up-x').first().fill('');
  await expect(page.locator('#up-out').first()).toContainText('любые две величины');
});

test('школьная страница: средняя скорость', async ({ page }) => {
  await page.goto('shablony/srednyaya-skorost/'); await expect(page.locator('#sv')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sv-out').first()).toContainText('60 км/ч');
  await page.locator('#sv-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('90 : 1,5 = 60 км/ч');
  await page.locator('#sv-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('72 км/ч');
  await page.locator('#sv-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('остановка 0,5 ч');
  await page.locator('#sv-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('4 м/с');
  await page.locator('#sv-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('48 км/ч');
  await page.locator('#sv-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('40 км/ч');
  await page.locator('#sv-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('50 км/ч');
  await page.locator('#sv-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('40 км/ч');
  await page.locator('#sv-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#sv-out').first()).toContainText('60 км/ч');
  await page.locator('#sv-t1').first().fill('');
  await expect(page.locator('#sv-out').first()).toContainText('впишите две величины');
});

test('школьная страница: преломление света', async ({ page }) => {
  await page.goto('shablony/prelomlenie-sveta/'); await expect(page.locator('#ps')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ps-out').first()).toContainText('β ≈ 40,6°');
  await page.locator('#ps-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('β ≈ 28,1°');
  await page.locator('#ps-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('β ≈ 48,6°');
  await page.locator('#ps-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('Полное отражение');
  await page.locator('#ps-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('Ближе всего по таблице: стекло');
  await page.locator('#ps-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('α0 ≈ 48,8°');
  await page.locator('#ps-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('124 000 км/с');
  await page.locator('#ps-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('400 нм');
  await page.locator('#ps-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#ps-out').first()).toContainText('β ≈ 40,6°');
  await page.locator('#ps-a').first().fill('95');
  await expect(page.locator('#ps-out').first()).toContainText('от 0 до 90');
});

test('школьная страница: магнитное поле', async ({ page }) => {
  await page.goto('shablony/magnitnoe-pole/'); await expect(page.locator('#mp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mp-out').first()).toContainText('F = 0,4 Н');
  await page.locator('#mp-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('F = 0,2 Н');
  await page.locator('#mp-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('B = 0,3 Тл');
  await page.locator('#mp-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('Сила направлена вверх');
  await page.locator('#mp-chto').first().selectOption('elektron');
  await expect(page.locator('#mp-out').first()).toContainText('Сила направлена вниз');
  await page.locator('#mp-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('окружность');
  await page.locator('#mp-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('такое же поле у Земли');
  await page.locator('#mp-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('Ф = 0,05 Вб');
  await page.locator('#mp-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('W = 0,9 Дж');
  await page.locator('#mp-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#mp-out').first()).toContainText('F = 0,4 Н');
  await page.locator('#mp-F').first().fill('3');
  await expect(page.locator('#mp-out').first()).toContainText('пустым одно поле');
});

test('школьная страница: пропорция', async ({ page }) => {
  await page.goto('shablony/proporciya/'); await expect(page.locator('#pn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-out').first()).toContainText('x = 3');
  await page.locator('#pn-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('x = 0,4');
  await page.locator('#pn-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('Это не пропорция');
  await page.locator('#pn-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('x = 600');
  await page.locator('#pn-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('x = 5');
  await page.locator('#pn-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('15 и 25');
  await page.locator('#pn-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('9 км на местности');
  await page.locator('#pn-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('x = 180');
  await page.locator('#pn-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#pn-out').first()).toContainText('x = 3');
  await page.locator('#pn-b').first().fill('0');
  await expect(page.locator('#pn-out').first()).toContainText('кроме нуля');
  await page.locator('#pn-b').first().fill('abc');
  await expect(page.locator('#pn-out').first()).toContainText('не число');
});

test('школьная страница: медиана треугольника', async ({ page }) => {
  await page.goto('shablony/mediana-treugolnika/'); await expect(page.locator('#mdn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mdn-out').first()).toContainText('AM = 7');
  await page.locator('#mdn-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('AM = 15');
  await page.locator('#mdn-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('AM = 7');
  await page.locator('#mdn-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('Медиана к гипотенузе = 5');
  await page.locator('#mdn-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('AO = 12');
  await page.locator('#mdn-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('BC = 18');
  await page.locator('#mdn-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('S = 72');
  await page.locator('#mdn-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('x − y + 1 = 0');
  await page.locator('#mdn-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#mdn-out').first()).toContainText('AM = 7');
  await page.locator('#mdn-a').first().fill('40');
  await expect(page.locator('#mdn-out').first()).toContainText('Такого треугольника нет');
  await page.locator('#mdn-a').first().fill('abc');
  await expect(page.locator('#mdn-out').first()).toContainText('впишите число');
});

test('школьная страница: высота треугольника', async ({ page }) => {
  await page.goto('shablony/vysota-treugolnika/'); await expect(page.locator('#vst')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vst-out').first()).toContainText('AH = 12');
  await page.locator('#vst-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('Угол B тупой');
  await page.locator('#vst-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('AH = 5');
  await page.locator('#vst-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('CH = 4,8');
  await page.locator('#vst-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('CH = 6');
  await page.locator('#vst-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('Высота к основанию = 12');
  await page.locator('#vst-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('2√3');
  await page.locator('#vst-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('AH = 7');
  await page.locator('#vst-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('BE = 6');
  await page.locator('#vst-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('2x + y − 4 = 0');
  await page.locator('#vst-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#vst-out').first()).toContainText('AH = 12');
  await page.locator('#vst-a').first().fill('40');
  await expect(page.locator('#vst-out').first()).toContainText('Такого треугольника нет');
  await page.locator('#vst-a').first().fill('abc');
  await expect(page.locator('#vst-out').first()).toContainText('впишите число');
});

test('школьная страница: параллельные прямые', async ({ page }) => {
  await page.goto('shablony/parallelnye-pryamye/'); await expect(page.locator('#prl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#prl-out').first()).toContainText('Четыре угла по 40°');
  await page.locator('#prl-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('прямые параллельны');
  await page.locator('#prl-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('не параллельны');
  await page.locator('#prl-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('x = 25');
  await page.locator('#prl-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('Углы 70° и 110°');
  await page.locator('#prl-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('65° и 115°');
  await page.locator('#prl-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('72° и 108°');
  await page.locator('#prl-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('36° и 144°');
  await page.locator('#prl-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('Прямые параллельны');
  await page.locator('#prl-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('y = −3x + 7');
  await page.locator('#prl-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#prl-out').first()).toContainText('Четыре угла по 40°');
  await page.locator('#prl-i').first().selectOption('2');
  await expect(page.locator('#prl-out').first()).toContainText('Четыре угла по 140°');
  await page.locator('#prl-g').first().fill('200');
  await expect(page.locator('#prl-out').first()).toContainText('меньше 180');
  await page.locator('#prl-g').first().fill('');
  await expect(page.locator('#prl-out').first()).toContainText('Впишите величину угла');
});

test('школьная страница: алканы, алкены, алкины', async ({ page }) => {
  await page.goto('shablony/alkany/'); await expect(page.locator('#alk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#alk-out').first()).toContainText('2-метилбутан, C5H12');
  await page.locator('#alk-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('бутен-1, C4H8');
  await page.locator('#alk-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('2-метилпропан');
  await page.locator('#alk-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('бутен-1, C4H8');
  await page.locator('#alk-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C6H14: 5 веществ');
  await page.locator('#alk-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C5H10: 5 веществ');
  await page.locator('#alk-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C2H4 + Br2 → C2H4Br2');
  await page.locator('#alk-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('CH4 + Cl2 → CH3Cl + HCl');
  await page.locator('#alk-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C4H10');
  await page.locator('#alk-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C3H6');
  await page.locator('#alk-primery button:nth-of-type(11)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('C2H6');
  await page.locator('#alk-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#alk-out').first()).toContainText('2-метилбутан');
  await page.locator('#alk-t').first().fill('3-метилбутан');
  await expect(page.locator('#alk-out').first()).toContainText('2-метилбутан');
  await page.locator('#alk-t').first().fill('этилен');
  await expect(page.locator('#alk-out').first()).toContainText('этен');
  await page.locator('#alk-tip').first().selectOption('i');
  await page.locator('#alk-c').first().fill('7');
  await expect(page.locator('#alk-out').first()).toContainText('C7H16: 9 веществ');
  await page.locator('#alk-c').first().fill('40');
  await expect(page.locator('#alk-out').first()).toContainText('от 1 до 8');
});

test('школьная страница: ионные уравнения', async ({ page }) => {
  await page.goto('shablony/ionnye-uravneniya/'); await expect(page.locator('#ion')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ion-out').first()).toContainText('Ba2+ + SO₄2− → BaSO₄↓');
  await page.locator('#ion-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('CO₂↑ + H₂O');
  await page.locator('#ion-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('H+ + OH− → H₂O');
  await page.locator('#ion-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('Cu(OH)₂ + 2H+ → Cu2+ + 2H₂O');
  await page.locator('#ion-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('Fe + Cu2+ → Fe2+ + Cu');
  await page.locator('#ion-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('не идёт');
  await page.locator('#ion-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('2Al(OH)₃↓');
  await page.locator('#ion-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('5Cl₂↑');
  await page.locator('#ion-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('Всего ионов: 5');
  await page.locator('#ion-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('нерастворимая соль');
  await page.locator('#ion-primery button:nth-of-type(11)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('Ag+ + Cl− → AgCl↓');
  await page.locator('#ion-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#ion-out').first()).toContainText('BaSO₄↓ + 2NaCl');
  await page.locator('#ion-t').first().fill('FeCl3 + KOH');
  await expect(page.locator('#ion-out').first()).toContainText('Fe3+ + 3OH− → Fe(OH)₃↓');
  await page.locator('#ion-t').first().fill('Cu + HNO3');
  await expect(page.locator('#ion-out').first()).toContainText('не дают водорода');
  await page.locator('#ion-tip').first().selectOption('d');
  await page.locator('#ion-v').first().fill('Na3PO4');
  await expect(page.locator('#ion-out').first()).toContainText('Всего ионов: 4');
  await page.locator('#ion-tip').first().selectOption('o');
  await page.locator('#ion-k').first().selectOption('0');
  await expect(page.locator('#ion-out').first()).toContainText('Ba2+ + SO₄2−');
});

test('школьная страница: корни с чередованием', async ({ page }) => {
  await page.goto('shablony/korni-s-cheredovaniem/'); await expect(page.locator('#cher')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ch-out').first()).toContainText('предлагать');
  await page.locator('#ch-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('касаться');
  await page.locator('#ch-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('суффикс -а-');
  await page.locator('#ch-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('без ударения');
  await page.locator('#ch-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('погружать в жидкость');
  await page.locator('#ch-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('ровный');
  await page.locator('#ch-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('исключение');
  await page.locator('#ch-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('не чередование');
  await page.locator('#ch-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('исключение');
  await page.locator('#ch-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#ch-out').first()).toContainText('ЛАГ – ЛОЖ');
  await page.locator('#ch-t').first().fill('ростение');
  await expect(page.locator('#ch-out').first()).toContainText('Здесь нужна буква А');
  await page.locator('#ch-t').first().fill('творог');
  await expect(page.locator('#ch-out').first()).toContainText('не нашла');
  await page.locator('#ch-tip').first().selectOption('k');
  await page.locator('#ch-k').first().selectOption('gor');
  await expect(page.locator('#ch-out').first()).toContainText('выгарки');
  await page.locator('#ch-uroven').first().selectOption('n');
  await expect(page.locator('#tr-vopros').first()).toContainText('Как проверить букву');
  await page.locator('#ch-uroven').first().selectOption('i');
  await expect(page.locator('#tr-vopros').first()).toContainText('Какая буква');
});

test('школьная страница: строение атома', async ({ page }) => {
  await page.goto('shablony/stroenie-atoma/'); await expect(page.locator('#atom')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#at-out').first()).toContainText('2, 8, 1');
  await page.locator('#at-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('Углерод, C');
  await page.locator('#at-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('35 и 37');
  await page.locator('#at-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('2, 8, 14, 2');
  await page.locator('#at-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('нейтроны8');
  await page.locator('#at-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('нейтроны20');
  await page.locator('#at-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('отдал 1 электрон');
  await page.locator('#at-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('принял 2 электрона');
  await page.locator('#at-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('нейтроны146');
  await page.locator('#at-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#at-out').first()).toContainText('Натрий, Na');
  await page.locator('#at-t').first().fill('O');
  await expect(page.locator('#at-out').first()).toContainText('Кислород');
  await page.locator('#at-a').first().fill('18');
  await expect(page.locator('#at-out').first()).toContainText('18 − 8 = 10');
  await page.locator('#at-t').first().fill('зубр');
  await expect(page.locator('#at-out').first()).toContainText('Такого элемента нет');
  await page.locator('#at-uroven').first().selectOption('s');
  await expect(page.locator('#at-quiz').first()).toContainText('Решите');
});

test('школьная страница: кислоты', async ({ page }) => {
  await page.goto('shablony/kisloty/'); await expect(page.locator('#kisl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ks-out').first()).toContainText('Соляная кислота');
  await page.locator('#ks-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('сульфаты');
  await page.locator('#ks-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('4HNO₃ → 4NO₂↑');
  await page.locator('#ks-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('трёхосновная');
  await page.locator('#ks-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('сульфиды');
  await page.locator('#ks-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('распадается сама');
  await page.locator('#ks-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('силикаты');
  await page.locator('#ks-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('группы COOH');
  await page.locator('#ks-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('Zn + 2HCl → ZnCl₂');
  await page.locator('#ks-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('CuSO₄ + H₂O');
  await page.locator('#ks-primery button:nth-of-type(12)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('CO₂↑');
  await page.locator('#ks-primery button:nth-of-type(13)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('BaSO₄↓');
  await page.locator('#ks-primery button:nth-of-type(14)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('Реакция не идёт');
  await page.locator('#ks-primery button:nth-of-type(15)').first().click();
  await expect(page.locator('#ks-out').first()).toContainText('2NO↑');
  await page.locator('#ks-b').first().fill('KOH');
  await expect(page.locator('#ks-out').first()).toContainText('KNO₃');
  await page.locator('#ks-tip').first().selectOption('p');
  await expect(page.locator('#ks-out').first()).toContainText('нитраты');
  await page.locator('#ks-a').first().fill('абв');
  await expect(page.locator('#ks-out').first()).toContainText('Такой кислоты нет');
  await page.locator('#ks-uroven').first().selectOption('r');
  await expect(page.locator('#ks-quiz').first()).toContainText('да или нет');
});

test('школьная страница: координатная плоскость', async ({ page }) => {
  await page.goto('shablony/koordinatnaya-ploskost/'); await expect(page.locator('#koord')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kp-out').first()).toContainText('Точек: 15');
  await page.locator('#kp-ris').first().selectOption('kot');
  await expect(page.locator('#kp-out').first()).toContainText('Точек: 32');
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#kp-pdf')]); expect(file.suggestedFilename()).toBe('risunok-po-koordinatam.pdf');
  await page.locator('#kp-galereya button[data-ris="slon"]').click(); await expect(page.locator('#kp-out').first()).toContainText('Точек: 29');
  await page.locator('#kp-perv').first().check();
  await expect(page.locator('#kp-out').first()).toContainText('I четверть');
  await page.locator('#kp-t').first().fill('(2; 3) (−4; 5) (0; −2)');
  await expect(page.locator('#kp-out').first()).toContainText('(−4; 5) – II четверть');
  await expect(page.locator('#kp-out').first()).toContainText('на оси y');
  await page.locator('#kp-knopki button:nth-of-type(2)').first().click();
  await expect(page.locator('#kp-out').first()).toContainText('Точек: 2');
  await page.locator('#kp-t').first().fill('(2;');
  await expect(page.locator('#kp-out').first()).toContainText('Точку пишут так');
  await page.locator('#kp-knopki button:nth-of-type(3)').first().click();
  await expect(page.locator('#kp-out').first()).toContainText('Щёлкайте по клеткам');
  await page.locator('#kp-pole').first().click();
  await expect(page.locator('#kp-out').first()).toContainText('Точек: 1');
  await page.locator('#kp-uroven').first().selectOption('c');
  await expect(page.locator('#kp-quiz').first()).toContainText('номер четверти');
});

test('школьная страница: механические колебания', async ({ page }) => {
  await page.goto('shablony/mehanicheskie-kolebaniya/'); await expect(page.locator('#kb')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kb-out').first()).toContainText('T = 2 с, ν = 0,5 Гц');
  await page.locator('#kb-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('T = 0,02 с');
  await page.locator('#kb-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('T = 2,007 с');
  await page.locator('#kb-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('T = 4,967 с');
  await page.locator('#kb-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('l = 0,9929 м');
  await page.locator('#kb-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('g = 9,87 м/с²');
  await page.locator('#kb-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('T = 0,6283 с');
  await page.locator('#kb-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('k = 157,9 Н/м');
  await page.locator('#kb-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('x = 5 · cos (πt)');
  await page.locator('#kb-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#kb-out').first()).toContainText('x = 3 · sin (5πt)');
  await page.locator('#kb-A').first().fill('');
  await expect(page.locator('#kb-out').first()).toContainText('Амплитуда: впишите число');
  await page.locator('#kb-tip').first().selectOption('n');
  await page.locator('#kb-l').first().fill('');
  await expect(page.locator('#kb-out').first()).toContainText('Впишите любые две величины');
  await page.locator('#kb-uroven').first().selectOption('5');
  await expect(page.locator('#kb-quiz').first()).toContainText('По графику найдите');
});

test('школьная страница: закон кулона', async ({ page }) => {
  await page.goto('shablony/zakon-kulona/'); await expect(page.locator('#kulon')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ku-out').first()).toContainText('= 60 мкН');
  await page.locator('#ku-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('8,202·10⁻⁸ Н');
  await page.locator('#ku-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('740,7 нН');
  await page.locator('#ku-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('r = 2 м');
  await page.locator('#ku-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('= 4 мкКл');
  await page.locator('#ku-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('= 1 мкКл');
  await page.locator('#ku-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('Сила уменьшилась в 3 раза');
  await page.locator('#ku-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('x = 4 см');
  await page.locator('#ku-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('d = 5 см');
  await page.locator('#ku-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('E = 4500 Н/Кл');
  await page.locator('#ku-primery button:nth-of-type(11)').first().click();
  await expect(page.locator('#ku-out').first()).toContainText('N = 2·10¹⁰ электронов');
  await page.locator('#ku-zq').first().fill('');
  await expect(page.locator('#ku-out').first()).toContainText('Впишите или заряд');
  await page.locator('#ku-tip').first().selectOption('t');
  await page.locator('#ku-ta').first().fill('абв');
  await expect(page.locator('#ku-out').first()).toContainText('Первый заряд: впишите число');
  await page.locator('#ku-uroven').first().selectOption('5');
  await expect(page.locator('#ku-quiz').first()).toContainText('Сколько электронов забрали');
});

test('школьная страница: соединение проводников', async ({ page }) => {
  await page.goto('shablony/soedinenie-provodnikov/'); await expect(page.locator('#soed')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#so-out').first()).toContainText('R = 4 Ом, I = 3 А');
  await page.locator('#so-primery button:nth-of-type(1)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('R = 10 Ом, I = 1,2 А');
  await page.locator('#so-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('R = 4 Ом');
  await page.locator('#so-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('R = 5 Ом, I = 2,4 А');
  await page.locator('#so-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('R = 2 Ом, I = 6 А');
  await page.locator('#so-U').first().fill('');
  await expect(page.locator('#so-out').first()).toContainText('R = 2 Ом');
  await page.locator('#so-znaki button:nth-of-type(5)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('Впишите схему');
  await page.locator('#so-zap').first().fill('2 + (3 | 6');
  await expect(page.locator('#so-out').first()).toContainText('Не хватает закрывающей скобки');
  await page.locator('#so-znaki button:nth-of-type(4)').first().click();
  await expect(page.locator('#so-out').first()).toContainText('R = 4 Ом');
  await page.locator('#so-tip').first().selectOption('n');
  await expect(page.locator('#so-out').first()).toContainText('= 6 Ом');
  await page.locator('#so-uroven').first().selectOption('3');
  await expect(page.locator('#so-quiz').first()).toContainText('общее сопротивление');
});

test('школьная страница: газовые законы', async ({ page }) => {
  await page.goto('shablony/gazovye-zakony/'); await expect(page.locator('#gazy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gz-out').first()).toContainText('= 300 кПа');
  await page.locator('#gz-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#gz-out').first()).toContainText('= 5 л');
  await page.locator('#gz-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#gz-out').first()).toContainText('= 275 кПа');
  await page.locator('#gz-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#gz-out').first()).toContainText('= 400 кПа');
  await page.locator('#gz-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#gz-out').first()).toContainText('7,702 кг');
  await page.locator('#gz-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#gz-out').first()).toContainText('101,3 кПа');
  await page.locator('#gz-tip').first().selectOption('T');
  await expect(page.locator('#gz-out').first()).toContainText('= 300 кПа');
  await page.locator('#gz-V2').first().fill('');
  await expect(page.locator('#gz-out').first()).toContainText('Оставьте пустым одно поле');
  await page.locator('#gz-p2').first().fill('50');
  await expect(page.locator('#gz-out').first()).toContainText('= 12 л');
  await page.locator('#gz-uroven').first().selectOption('6');
  await expect(page.locator('#gz-quiz').first()).toContainText('Какой процесс на графике');
});

test('школьная страница: количество вещества', async ({ page }) => {
  await page.goto('shablony/kolichestvo-veshchestva/'); await expect(page.locator('#mol')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kv-out').first()).toContainText('n = 2 моль');
  await page.locator('#kv-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('m = 64 г');
  await page.locator('#kv-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('w = 5%');
  await page.locator('#kv-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('m = 8,4 г');
  await page.locator('#kv-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('c = 1,518');
  await page.locator('#kv-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('w = 5%');
  await page.locator('#kv-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#kv-out').first()).toContainText('= 8 г');
  await page.locator('#kv-tip').first().selectOption('k');
  await expect(page.locator('#kv-out').first()).toContainText('n = 2 моль');
  await page.locator('#kv-n').first().fill('3');
  await expect(page.locator('#kv-out').first()).toContainText('Впишите только одно известное');
  await page.locator('#kv-m').first().fill('');
  await expect(page.locator('#kv-out').first()).toContainText('m = 54 г');
  await page.locator('#kv-uroven').first().selectOption('8');
  await expect(page.locator('#kv-quiz').first()).toContainText('Верно или неверно');
});

test('школьная страница: линейная функция', async ({ page }) => {
  await page.goto('shablony/lineynaya-funkciya/'); await expect(page.locator('#lin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lf-out').first()).toContainText('y = 2x − 4');
  await page.locator('#lf-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('убывает');
  await page.locator('#lf-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('(−6; 0)');
  await page.locator('#lf-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('y = −3x + 8');
  await page.locator('#lf-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('y = 2x − 5');
  await page.locator('#lf-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('(2; 3)');
  await page.locator('#lf-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#lf-out').first()).toContainText('лежит на прямой');
  await page.locator('#lf-tip').first().selectOption('d');
  await page.locator('#lf-x2').first().fill('1');
  await expect(page.locator('#lf-out').first()).toContainText('Прямая вертикальная');
  await page.locator('#lf-tip').first().selectOption('f');
  await page.locator('#lf-k').first().fill('абв');
  await expect(page.locator('#lf-out').first()).toContainText('впишите число');
  await page.locator('#lf-k').first().fill('0');
  await expect(page.locator('#lf-out').first()).toContainText('параллельна оси x');
  await page.locator('#lf-uroven').first().selectOption('7');
  await expect(page.locator('#lf-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: смежные и вертикальные углы', async ({ page }) => {
  await page.goto('shablony/smezhnye-ugly/'); await expect(page.locator('#ugly')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ug-out').first()).toContainText('140°');
  await page.locator('#ug-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('по 90°');
  await page.locator('#ug-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('75° и 105°');
  await page.locator('#ug-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('30° и 150°');
  await page.locator('#ug-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('40° и 140°');
  await page.locator('#ug-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('вертикальные');
  await page.locator('#ug-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('x = 50');
  await page.locator('#ug-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ug-out').first()).toContainText('x = 30');
  await page.locator('#ug-e2').first().fill('абв');
  await expect(page.locator('#ug-out').first()).toContainText('Угол впишите числом');
  await page.locator('#ug-tip').first().selectOption('u');
  await page.locator('#ug-v').first().fill('200');
  await expect(page.locator('#ug-out').first()).toContainText('меньше 180°');
  await page.locator('#ug-v').first().fill('63');
  await expect(page.locator('#ug-out').first()).toContainText('117°');
  await page.locator('#ug-uroven').first().selectOption('9');
  await expect(page.locator('#ug-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: сила тока', async ({ page }) => {
  await page.goto('shablony/sila-toka/'); await expect(page.locator('#tok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tk-out').first()).toContainText('0,5 А');
  await page.locator('#tk-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tk-out').first()).toContainText('q = 60 Кл');
  await page.locator('#tk-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#tk-out').first()).toContainText('I = 5 А');
  await page.locator('#tk-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#tk-out').first()).toContainText('2200 Вт');
  await page.locator('#tk-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#tk-out').first()).toContainText('R = 24 Ом');
  await page.locator('#tk-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#tk-out').first()).toContainText('U = 12 В');
  await page.locator('#tk-n-U').first().fill('3');
  await expect(page.locator('#tk-out').first()).toContainText('Оставьте пустой');
  await page.locator('#tk-tip').first().selectOption('z');
  await page.locator('#tk-z-I').first().fill('5 В');
  await expect(page.locator('#tk-out').first()).toContainText('не подходит');
  await page.locator('#tk-z-I').first().fill('');
  await page.locator('#tk-z-t').first().fill('');
  await expect(page.locator('#tk-out').first()).toContainText('две величины');
  await page.locator('#tk-uroven').first().selectOption('8');
  await expect(page.locator('#tk-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: тире между подлежащим и сказуемым', async ({ page }) => {
  await page.goto('shablony/tire-mezhdu-podlezhashchim-i-skazuemym/'); await expect(page.locator('#tire')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ti-out').first()).toContainText('Тире ставится');
  await page.locator('#ti-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('числительным');
  await page.locator('#ti-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('сберечь лес');
  await page.locator('#ti-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('это труд');
  await page.locator('#ti-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('Тире не ставится');
  await page.locator('#ti-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('личное местоимение');
  await page.locator('#ti-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('прилагательным');
  await page.locator('#ti-primery button:nth-of-type(8)').first().click();
  await expect(page.locator('#ti-out').first()).toContainText('вводное слово');
  await page.locator('#ti-mezhdu').first().selectOption('b');
  await expect(page.locator('#ti-out').first()).toContainText('глагол-связка');
  await page.locator('#ti-uroven').first().selectOption('4');
  await expect(page.locator('#ti-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: углы треугольника', async ({ page }) => {
  await page.goto('shablony/ugly-treugolnika/'); await expect(page.locator('#treugly')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tu-out').first()).toContainText('∠C = 70°');
  await page.locator('#tu-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('∠B = 55°');
  await page.locator('#tu-primery button:nth-of-type(3)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('∠A = 70°');
  await page.locator('#tu-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('∠B = 50°');
  await page.locator('#tu-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('x = 20');
  await page.locator('#tu-primery button:nth-of-type(6)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('x = 40');
  await page.locator('#tu-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#tu-out').first()).toContainText('36,9°');
  await page.locator('#tu-sc').first().fill('9');
  await expect(page.locator('#tu-out').first()).toContainText('сумма двух сторон');
  await page.locator('#tu-tip').first().selectOption('d');
  await page.locator('#tu-a').first().fill('150');
  await expect(page.locator('#tu-out').first()).toContainText('Такого треугольника нет');
  await page.locator('#tu-a').first().fill('90');
  await expect(page.locator('#tu-out').first()).toContainText('прямоугольный');
  await page.locator('#tu-uroven').first().selectOption('8');
  await expect(page.locator('#tu-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: гидролиз солей', async ({ page }) => {
  await page.goto('shablony/gidroliz-soley/'); await expect(page.locator('#gidroliz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gd-out').first()).toContainText('среда щелочная');
  await page.locator('#gd-primery button:nth-of-type(2)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('среда кислая');
  await page.locator('#gd-primery button:nth-of-type(4)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('по катиону');
  await page.locator('#gd-primery button:nth-of-type(5)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('нейтральная');
  await page.locator('#gd-primery button:nth-of-type(7)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('III');
  await page.locator('#gd-primery button:nth-of-type(9)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('необратимый');
  await page.locator('#gd-primery button:nth-of-type(10)').first().click();
  await expect(page.locator('#gd-out').first()).toContainText('выпадает осадок');
  await page.locator('#gd-k1').first().selectOption('FeCl3');
  await page.locator('#gd-k2').first().selectOption('Na2S');
  await expect(page.locator('#gd-out').first()).toContainText('окислительно-восстановительную');
  await page.locator('#gd-tip').first().selectOption('s');
  await page.locator('#gd-f').first().fill('HCl');
  await expect(page.locator('#gd-out').first()).toContainText('а не соль');
  await page.locator('#gd-f').first().fill('K2SO3');
  await expect(page.locator('#gd-out').first()).toContainText('по аниону');
  await page.locator('#gd-uroven').first().selectOption('7');
  await expect(page.locator('#gd-quiz').first()).toContainText('Верно ли утверждение');
});

test('школьная страница: главные члены предложения', async ({ page }) => {
  await page.goto('shablony/glavnye-chleny-predlozheniya/'); await expect(page.locator('#glavchl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gc-links').first()).toContainText('Ёж несёт');
  await page.locator('#gc-next').first().click();
  await page.locator('#gc-word-0').first().click();
  await page.locator('#gc-p').first().click();
  await expect(page.locator('#gc-msg').first()).toContainText('рисует → (кто?) Лена');
  await page.locator('#gc-word-1').first().click();
  await page.locator('#gc-s').first().click();
  await expect(page.locator('#gc-msg').first()).toContainText('Лена → (что делает?) рисует');
});

test('школьная страница: правописание приставок', async ({ page }) => {
  await page.goto('shablony/pravopisanie-pristavok/'); await expect(page.locator('#pristavki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ps-otvet').first()).toContainText('прекрасный');
  await page.locator('#ps-slovo').first().fill('бе…шумный');
  await expect(page.locator('#ps-otvet').first()).toContainText('бесшумный');
  await page.locator('#ps-slovo').first().fill('пр…ступить');
  await expect(page.locator('#ps-otvet').first()).toContainText('нарушить закон');
  await page.locator('#ps-slovo').first().fill('под…ем');
  await expect(page.locator('#ps-otvet').first()).toContainText('подъём');
});

test('школьная страница: количество символов в тексте', async ({ page }) => {
  await page.goto('shablony/kolichestvo-simvolov/'); await expect(page.locator('#simvoly')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#si-words').first()).toContainText('8');
  await page.locator('#si-text').first().fill('Кот  спит.');
  await expect(page.locator('#si-all').first()).toContainText('10');
  await page.locator('#si-apply').first().click();
  await expect(page.locator('#si-all').first()).toContainText('9');
  await page.locator('#si-preset').first().selectOption('250w');
  await expect(page.locator('#si-left').first()).toContainText('Осталось 248.');
});

test('школьная страница: деление с остатком', async ({ page }) => {
  await page.goto('shablony/delenie-s-ostatkom/'); await expect(page.locator('#ostatok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ost-answer').first()).toContainText('17 : 5 = 3 (ост. 2)');
  await page.locator('#ost-a').first().fill('725');
  await page.locator('#ost-b').first().fill('7');
  await expect(page.locator('#ost-answer').first()).toContainText('725 : 7 = 103 (ост. 4)');
  await page.locator('#ost-a').first().fill('3');
  await expect(page.locator('#ost-answer').first()).toContainText('3 : 7 = 0 (ост. 3)');
  await page.locator('#ost-b').first().fill('0');
  await expect(page.locator('#ost-answer').first()).toContainText('На ноль делить нельзя.');
});

test('школьная страница: карточки для детей', async ({ page }) => {
  await page.goto('shablony/kartochki-dlya-detey/'); await expect(page.locator('#kartochki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#k-total').first()).toContainText('Карточек: 9 · Листов А4: 2');
  await page.locator('#k-theme').first().selectOption('obuv');
  await expect(page.locator('#k-total').first()).toContainText('Карточек: 6 · Листов А4: 1');
  await page.locator('#k-count').first().selectOption('2');
  await expect(page.locator('#k-total').first()).toContainText('Карточек: 6 · Листов А4: 3');
  await page.locator('#k-next').first().click();
  await expect(page.locator('#k-word').first()).toContainText('резиновые сапоги');
});

test('школьная страница: таймер онлайн со звуком и секундомер', async ({ page }) => {
  await page.goto('shablony/taymer-onlayn/'); await expect(page.locator('#taymer')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ta-time').first()).toContainText('05:00');
  await page.locator('#ta-min').first().fill('3');
  await page.locator('#ta-sec').first().fill('30');
  await expect(page.locator('#ta-time').first()).toContainText('03:30');
  await page.locator('#ta-add').first().click();
  await expect(page.locator('#ta-time').first()).toContainText('04:30');
  await page.locator('#ta-reset').first().click();
  await expect(page.locator('#ta-time').first()).toContainText('03:30');
});

test('школьная страница: разряды и классы чисел', async ({ page }) => {
  await page.goto('shablony/razryady-chisel/'); await expect(page.locator('#razryady')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rz-slova').first()).toContainText('четыре тысячи пятьдесят два');
  await page.locator('#rz-n').first().fill('348');
  await expect(page.locator('#rz-total-1').first()).toContainText('34');
  await page.locator('#rz-schety').first().click();
  await expect(page.locator('#rz-model').first()).toContainText('цветные косточки');
  await page.locator('#rz-palochki').first().click();
  await expect(page.locator('#rz-model').first()).toContainText('В связке 10 палочек');
});

test('школьная страница: таблица сложения до 20', async ({ page }) => {
  await page.goto('shablony/tablica-slozheniya/'); await expect(page.locator('#slozhenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ts-razbor').first()).toContainText('7 + 8 = 15');
  await page.locator('button[data-a=\'6\'][data-b=\'9\']').first().click();
  await expect(page.locator('#ts-razbor').first()).toContainText('6 + 9 = 15');
  await page.locator('button[data-rezhim=\'do10\']').first().click();
  await expect(page.locator('#ts-razbor').first()).toContainText('4 + 5 = 9');
  await page.locator('#ts-vid').first().selectOption('vychitanie');
  await page.locator('#ts-tolko-per').first().check();
  await expect(page.locator('#tr-vopros').first()).toContainText('Сколько останется?');
});

test('школьная страница: виды треугольников', async ({ page }) => {
  await page.goto('shablony/vidy-treugolnikov/'); await expect(page.locator('#vidtr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vt-u').first()).toContainText('Прямоугольный');
  await page.locator('#vt-c').first().fill('6');
  await expect(page.locator('#vt-u').first()).toContainText('Тупоугольный');
  await page.locator('#vt-mode').first().selectOption('ugly');
  await expect(page.locator('#vt-s').first()).toContainText('Равнобедренный');
});

test('школьная страница: стороны горизонта', async ({ page }) => {
  await page.goto('shablony/storony-gorizonta/'); await expect(page.locator('#gorizont')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gr-otvet').first()).toContainText('Север (С)');
  await page.locator('#gr-azimut').first().fill('90');
  await expect(page.locator('#gr-otvet').first()).toContainText('Восток (В)');
  await page.locator('#gr-lico').first().selectOption('Ю');
  await expect(page.locator('#gr-pov-otvet').first()).toContainText('Запад (З)');
  await page.locator('#gr-chas').first().fill('12');
  await expect(page.locator('#gr-sun-otvet').first()).toContainText('Солнце:');
});

test('школьная страница: прямоугольник: площадь и периметр', async ({ page }) => {
  await page.goto('shablony/pryamougolnik/'); await expect(page.locator('#pryam4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pg-out-S').first()).toContainText('48 см²');
  await page.locator('#pg-v1').first().fill('10');
  await expect(page.locator('#pg-out-P').first()).toContainText('32 см');
  await page.locator('#pg-k1').first().selectOption('P');
  await page.locator('#pg-v1').first().fill('20');
  await page.locator('#pg-k2').first().selectOption('S');
  await page.locator('#pg-v2').first().fill('24');
  await expect(page.locator('#pg-out-a').first()).toContainText('6 см');
});

test('школьная страница: разделительные мягкий и твёрдый знаки', async ({ page }) => {
  await page.goto('shablony/razdelitelnyy-myagkiy-znak/'); await expect(page.locator('#myagkiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zn-result').first()).toContainText('Разделительный мягкий знак');
  await page.locator('#zn-word').first().fill('обьявление');
  await expect(page.locator('#zn-result').first()).toContainText('объявление');
  await page.locator('#zn-word').first().fill('мышь');
  await expect(page.locator('#zn-result').first()).toContainText('Мягкий знак для формы слова');
  await page.locator('#zn-word').first().fill('пальто');
  await expect(page.locator('#zn-result').first()).toContainText('Показатель мягкости');
});

test('школьная страница: длина волны: формула и расчёт', async ({ page }) => {
  await page.goto('shablony/dlina-volny/'); await expect(page.locator('#dlvolny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dv-otvet').first()).toContainText('50 см');
  await page.locator('#dv-v').first().fill('1500');
  await page.locator('#dv-nu').first().fill('500');
  await expect(page.locator('#dv-otvet').first()).toContainText('3 м');
  await page.locator('[data-sreda=\'primer-svet\']').first().click();
  await expect(page.locator('#dv-cvet').first()).toContainText('зелёный');
});

test('школьная страница: теорема синусов', async ({ page }) => {
  await page.goto('shablony/teorema-sinusov/'); await expect(page.locator('#teorsin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sn-otvet').first()).toContainText('R = 10');
  await page.locator('#sn-tip').first().selectOption('ssa');
  await page.locator('#sn-a').first().fill('7');
  await page.locator('#sn-A').first().fill('30');
  await page.locator('#sn-b').first().fill('10');
  await expect(page.locator('#sn-otvet').first()).toContainText('Два решения');
});

test('школьная страница: давление: формулы и расчёт', async ({ page }) => {
  await page.goto('shablony/davlenie/'); await expect(page.locator('#davl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dl-otvet').first()).toContainText('400 Па');
  await page.locator('#dl-tv-f').first().fill('500');
  await expect(page.locator('#dl-otvet').first()).toContainText('1000 Па');
  await page.locator('#dl-tab-zhidkost').first().click();
  await expect(page.locator('#dl-otvet').first()).toContainText('20 000 Па');
  await page.locator('#dl-tab-press').first().click();
  await expect(page.locator('#dl-otvet').first()).toContainText('1000 Н');
});

test('школьная страница: вписанная и описанная окружность', async ({ page }) => {
  await page.goto('shablony/vpisannaya-okruzhnost/'); await expect(page.locator('#vpokr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vo-r').first()).toContainText('1 см');
  await expect(page.locator('#vo-R').first()).toContainText('2,5 см');
  await page.locator('#vo-vid').first().selectOption('kvadrat');
  await expect(page.locator('#vo-r').first()).toContainText('4 см');
  await page.locator('#vo-a').first().fill('6');
  await expect(page.locator('#vo-r').first()).toContainText('3 см');
  await page.locator('#vo-vid').first().selectOption('pryamougolnik');
  await expect(page.locator('#vo-r').first()).toContainText('не существует');
});

test('школьная страница: модуль числа', async ({ page }) => {
  await page.goto('shablony/modul-chisla/'); await expect(page.locator('#modul')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#md-itog').first()).toContainText('5');
  await page.locator('#md-v').first().fill('−1 1/2');
  await expect(page.locator('#md-itog').first()).toContainText('1,5');
  await page.locator('#md-uc').first().fill('−5');
  await expect(page.locator('#md-u-itog').first()).toContainText('корней нет');
  await page.locator('#md-nz').first().selectOption('≥');
  await page.locator('#md-nc').first().fill('4');
  await expect(page.locator('#md-n-itog').first()).toContainText('(−∞; −4] ∪ [4; +∞)');
});

test('школьная страница: математические ребусы для 2–6 класса', async ({ page }) => {
  await page.goto('shablony/matematicheskie-rebusy/'); await expect(page.locator('#matrebus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mr-otvet').first()).toContainText('ровно одно решение');
  await page.locator('#mr-vid').first().selectOption('slova');
  await page.locator('#mr-uroven').first().selectOption('2');
  await page.locator('#mr-polya input[data-k=\'Л\']').first().fill('4');
  await expect(page.locator('#mr-otvet').first()).toContainText('Верных цифр');
  await page.locator('#mr-podskazka-btn').first().click();
  await page.locator('#mr-drugoy').first().click();
  await page.locator('#mr-vid').first().selectOption('kvadrat');
});

test('школьная страница: ударения для егэ', async ({ page }) => {
  await page.goto('shablony/udareniya/'); await expect(page.locator('#udareniya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ud-otvet').first()).toContainText('звонИт');
  await page.locator('#ud-word').first().fill('каталог');
  await expect(page.locator('#ud-otvet').first()).toContainText('каталОг');
  await page.locator('#ud-word').first().fill('свекла');
  await expect(page.locator('#ud-otvet').first()).toContainText('свЁкла');
  await page.locator('#ud-word').first().fill('творог');
  await expect(page.locator('#ud-otvet').first()).toContainText('твОрог');
  await expect(page.locator('#ud-otvet').first()).toContainText('творОг');
});

test('школьная страница: четырёхугольники', async ({ page }) => {
  await page.goto('shablony/chetyrehugolnik/'); await expect(page.locator('#chetyr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ch-u-itog').first()).toContainText('100°');
  await page.locator('#ch-u-vid').first().selectOption('parallelogramm');
  await expect(page.locator('#ch-u-itog').first()).toContainText('120°');
  await page.locator('#ch-tabs button[data-tab="ploshchad"]').first().click();
  await expect(page.locator('#ch-s-itog').first()).toContainText('20');
  await page.locator('#ch-s-vid').first().selectOption('brahm');
  await expect(page.locator('#ch-s-itog').first()).toContainText('40,99');
  await page.locator('#ch-tabs button[data-tab="vid"]').first().click();
});

test('школьная страница: тонкая линза', async ({ page }) => {
  await page.goto('shablony/tonkaya-linza/'); await expect(page.locator('#linza')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ln-res').first()).toContainText('15');
  await page.locator('#ln-b').first().fill('20');
  await expect(page.locator('#ln-res').first()).toContainText('20');
  await page.locator('#ln-b').first().fill('6');
  await expect(page.locator('#ln-res').first()).toContainText('−15');
  await page.locator('#ln-a').first().fill('-10');
  await expect(page.locator('#ln-res').first()).toContainText('−3,75');
});

test('школьная страница: наклонение глагола', async ({ page }) => {
  await page.goto('shablony/nakloneniya-glagola/'); await expect(page.locator('#nakl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nk-otvet').first()).toContainText('читай, читайте');
  await page.locator('#nk-slovo').first().fill('лечь');
  await expect(page.locator('#nk-otvet').first()).toContainText('ляг, лягте');
  await page.locator('#nk-forma').first().fill('вышлете');
  await expect(page.locator('#nk-fotvet').first()).toContainText('Изъявительное');
  await page.locator('#nk-forma').first().fill('режьте');
  await expect(page.locator('#nk-fotvet').first()).toContainText('Повелительное');
});

test('школьная страница: календарь природы', async ({ page }) => {
  await page.goto('shablony/kalendar-prirody/'); await expect(page.locator('#kalprir')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kp-itog').first()).toContainText('Январь 2027: 31 день');
  await page.locator('#kp-month').first().selectOption('2');
  await expect(page.locator('#kp-itog').first()).toContainText('Февраль 2027: 28 дней');
  await page.locator('#kp-year').first().selectOption('2028');
  await expect(page.locator('#kp-itog').first()).toContainText('Февраль 2028: 29 дней');
  await page.locator('#kp-age').first().selectOption('school');
  await expect(page.locator('#kp-itog').first()).toContainText('Для 1–4 класса');
});

test('школьная страница: формулы тригонометрии', async ({ page }) => {
  await page.goto('shablony/formuly-trigonometrii/'); await expect(page.locator('#trform')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tf-priv-otvet').first()).toContainText('cos α');
  await page.locator('#tf-fn').first().selectOption('cos');
  await expect(page.locator('#tf-priv-otvet').first()).toContainText('−sin α');
  await page.locator('#tf-t-ost').first().click();
  await expect(page.locator('#tf-ost-otvet').first()).toContainText('4/5');
  await page.locator('#tf-fn2').first().selectOption('cos');
  await page.locator('#tf-val').first().fill('5/13');
  await expect(page.locator('#tf-ost-otvet').first()).toContainText('12/13');
});

test('школьная страница: округление чисел', async ({ page }) => {
  await page.goto('shablony/okruglenie-chisel/'); await expect(page.locator('#okrug')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ok-itog').first()).toContainText('400,0');
  await page.locator('#ok-chislo').first().fill('1,005');
  await page.locator('#ok-razryad').first().selectOption('-2');
  await expect(page.locator('#ok-itog').first()).toContainText('1,01');
  await page.locator('#ok-chislo').first().fill('2 840');
  await page.locator('#ok-razryad').first().selectOption('3');
  await expect(page.locator('#ok-itog').first()).toContainText('3 000');
});

test('школьная страница: состав почвы', async ({ page }) => {
  await page.goto('shablony/sostav-pochvy/'); await expect(page.locator('#pochva')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pv-sloy-otvet').first()).toContainText('Перегнойный слой');
  await page.locator('#pv-sloy-btns button[data-sloy="a0"]').first().click();
  await expect(page.locator('#pv-sloy-otvet').first()).toContainText('Подстилка');
  await page.locator('#pv-opyt-vybor').first().selectOption('nagrev');
  await expect(page.locator('#pv-opyt-otvet').first()).toContainText('только взрослый');
});

test('школьная страница: виды плодов растений', async ({ page }) => {
  await page.goto('shablony/vidy-plodov/'); await expect(page.locator('#plody')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pl-opr-itog').first()).toContainText('Костянка');
  await expect(page.locator('#pl-poisk-itog').first()).toContainText('многоорешек');
  await page.locator('#pl-poisk').first().fill('арбуз');
  await expect(page.locator('#pl-poisk-otvet').first()).toContainText('тыквина');
  await page.locator('#pl-poisk').first().fill('горох');
  await expect(page.locator('#pl-poisk-otvet').first()).toContainText('боб');
});

test('школьная страница: портфолио ученика', async ({ page }) => {
  await page.goto('shablony/portfolio-uchenika/'); await expect(page.locator('#portfolio')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#portf-itog').first()).toContainText('Портфолио ученика');
  await page.locator('#portf-ramka').first().selectOption('dino');
  await expect(page.locator('#portf-itog').first()).toContainText('Динозавры');
  await page.locator('#portf-vid').first().selectOption('doshkolnik');
  await page.locator('#portf-imya').first().fill('Коля');
  await expect(page.locator('#portf-itog').first()).toContainText('Портфолио дошкольника · Динозавры · 12 листов · Коля');
});

test('школьная страница: не с глаголами', async ({ page }) => {
  await page.goto('shablony/ne-s-glagolami/'); await expect(page.locator('#neglag')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ng-otvet').first()).toContainText('не читал');
  await page.locator('#ng-slovo').first().fill('не годовал');
  await expect(page.locator('#ng-otvet').first()).toContainText('негодовал');
  await page.locator('#ng-slovo').first().fill('недосмотрел');
  await expect(page.locator('#ng-otvet').first()).toContainText('не досмотрел');
});

test('школьная страница: вирусы: строение и отличия от клетки', async ({ page }) => {
  await page.goto('shablony/virusy/'); await expect(page.locator('#virus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr-otvet').first()).toContainText('Капсид (головка)');
  await page.locator('#vr-vid').first().selectOption('gripp');
  await expect(page.locator('#vr-otvet').first()).toContainText('Капсид');
  await page.locator('#vr-etap-dalshe').first().click();
  await expect(page.locator('#vr-etap-otvet').first()).toContainText('Введение ДНК');
  await page.locator('#vr-etap-nazad').first().click();
  await expect(page.locator('#vr-etap-otvet').first()).toContainText('Прикрепление');
});

test('школьная страница: калькулятор дней между датами', async ({ page }) => {
  await page.goto('shablony/kalkulyator-dney/'); await expect(page.locator('#dney')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dn-otvet-1').first()).toContainText('243');
  await page.locator('#dn-vklyuch').first().check();
  await expect(page.locator('#dn-otvet-1').first()).toContainText('244');
  await page.locator('#dn-tab-2').first().click();
  await expect(page.locator('#dn-otvet-2').first()).toContainText('28 февраля 2027');
  await page.locator('#dn-baza').first().fill('2028-01-31');
  await expect(page.locator('#dn-otvet-2').first()).toContainText('29 февраля 2028');
});

test('школьная страница: витамины: таблица и продукты', async ({ page }) => {
  await page.goto('shablony/vitaminy/'); await expect(page.locator('#vitam')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vt-otvet').first()).toContainText('ретинол');
  await page.locator('#vt-vit').first().selectOption('C');
  await expect(page.locator('#vt-otvet').first()).toContainText('цинга');
  await page.locator('#vt-prod').first().selectOption('p51');
  await expect(page.locator('#vt-prod-otvet').first()).toContainText('кальциферол');
  await page.locator('#tr-tema').first().selectOption('istoriya');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из');
});

test('школьная страница: строение земли', async ({ page }) => {
  await page.goto('shablony/stroenie-zemli/'); await expect(page.locator('#zemlya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zm-info').first()).toContainText('Земная кора');
  await expect(page.locator('#zm-glubina-otvet').first()).toContainText('12,3 км');
  await page.locator('#zm-glubina').first().fill('4000');
  await expect(page.locator('#zm-glubina-otvet').first()).toContainText('Внешнее ядро');
  await page.locator('#zm-glubina').first().fill('6000');
  await expect(page.locator('#zm-glubina-otvet').first()).toContainText('Внутреннее ядро');
});

test('школьная страница: обособленные определения', async ({ page }) => {
  await page.goto('shablony/obosoblennye-opredeleniya/'); await expect(page.locator('#obos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ob-otvet').first()).toContainText('Обособляем');
  await page.locator('#ob-mesto-do').first().click();
  await expect(page.locator('#ob-otvet').first()).toContainText('Не обособляем');
  await page.locator('#ob-slovo-mestoim').first().click();
  await expect(page.locator('#ob-otvet').first()).toContainText('Обособляем');
});

test('школьная страница: частица как часть речи', async ({ page }) => {
  await page.goto('shablony/chastica/'); await expect(page.locator('#chast')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#cs-otvet').first()).toContainText('бы – Формообразующая');
  await page.locator('#cs-slovo').first().fill('лишь');
  await expect(page.locator('#cs-otvet').first()).toContainText('лишь – Ограничительная');
  await page.locator('#cs-otricanie-net').first().click();
  await page.locator('#cs-usilenie-da').first().click();
  await expect(page.locator('#cs-neotvet').first()).toContainText('НИ');
});

test('школьная страница: калькулятор стажа', async ({ page }) => {
  await page.goto('shablony/kalkulyator-stazha/'); await expect(page.locator('#stazh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#st-itog').first()).toContainText('6 лет 2 месяца 4 дня');
  await page.locator('#st-s-0').first().fill('2024-01-01');
  await page.locator('#st-k-0').first().fill('2024-12-31');
  await page.locator('#st-dobavit').first().click();
  await page.locator('#st-s-2').first().fill('2024-06-01');
  await page.locator('#st-k-2').first().fill('2024-06-30');
  await expect(page.locator('#st-otvet').first()).toContainText('пересечение');
});

test('школьная страница: обращение в русском языке', async ({ page }) => {
  await page.goto('shablony/obrashchenie/'); await expect(page.locator('#obrash')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#or-otvet').first()).toContainText('Верно!');
  await page.locator('#or-sbros').first().click();
  await expect(page.locator('#or-otvet').first()).toContainText('Не хватает знака');
  await page.locator('#or-pokazat').first().click();
  await expect(page.locator('#or-otvet').first()).toContainText('Коля, закрой дверь в класс.');
  await page.locator('#or-rol-sel').first().selectOption('1');
  await page.locator('#or-rol-pokazat').first().click();
  await expect(page.locator('#or-rol-otvet').first()).toContainText('подлежащее');
});

test('школьная страница: знаки зодиака по датам', async ({ page }) => {
  await page.goto('shablony/znaki-zodiaka/'); await expect(page.locator('#zodiak')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zd-otvet').first()).toContainText('Телец');
  await page.locator('#zd-mesyac').first().selectOption('1');
  await page.locator('#zd-den').first().selectOption('10');
  await expect(page.locator('#zd-otvet').first()).toContainText('Козерог');
  await page.locator('#zd-god').first().fill('2024');
  await expect(page.locator('#zd-g-otvet').first()).toContainText('Дракон');
});

test('школьная страница: греческий алфавит', async ({ page }) => {
  await page.goto('shablony/grecheskiy-alfavit/'); await expect(page.locator('#grech')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gr-otvet').first()).toContainText('альфа');
  await page.locator('#gr-poisk').first().fill('лямбда');
  await expect(page.locator('#gr-otvet').first()).toContainText('лямбда');
  await page.locator('#gr-poisk').first().fill('');
  await page.locator('#gr-predmet').first().selectOption('физика');
  await expect(page.locator('#gr-count').first()).toContainText('Показано букв:');
});

test('школьная страница: формулы площадей фигур', async ({ page }) => {
  await page.goto('shablony/formuly-ploshchadey/'); await expect(page.locator('#formpl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#fp-itog').first()).toContainText('20 см²');
  await page.locator('#fp-figura').first().selectOption('kvadrat');
  await page.locator('#fp-p-1').first().fill('9');
  await expect(page.locator('#fp-itog').first()).toContainText('81 см²');
  await page.locator('#fp-per-val').first().fill('2');
  await expect(page.locator('#fp-per-itog').first()).toContainText('20 000 см²');
});

test('школьная страница: размеры детской одежды', async ({ page }) => {
  await page.goto('shablony/razmery-detskoy-odezhdy/'); await expect(page.locator('#razm')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rz-otvet').first()).toContainText('116');
  await page.locator('#rz-rost').first().fill('140');
  await page.locator('#rz-pol').first().selectOption('dev');
  await page.locator('#rz-grud').first().fill('72');
  await expect(page.locator('#rz-otvet').first()).toContainText('146');
  await page.locator('#rz-stopa').first().fill('180');
  await page.locator('#rz-zapas').first().selectOption('10');
  await expect(page.locator('#rz-obuv-otvet').first()).toContainText('29');
});

test('школьная страница: построение сечений', async ({ page }) => {
  await page.goto('shablony/postroenie-secheniy/'); await expect(page.locator('#sech')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sc-otvet').first()).toContainText('Прямоугольник');
  await page.locator('#sc-zad').first().selectOption('4');
  await expect(page.locator('#sc-otvet').first()).toContainText('Шестиугольник');
  await page.locator('#sc-snachala').first().click();
  await expect(page.locator('#sc-step').first()).toContainText('Исходный чертёж');
  await page.locator('#sc-dalshe').first().click();
  await expect(page.locator('#sc-step').first()).toContainText('Шаг 1');
});

test('школьная страница: -тся и -ться в глаголах', async ({ page }) => {
  await page.goto('shablony/tsya-i-tsya/'); await expect(page.locator('#tsya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ts-otvet').first()).toContainText('учится');
  await page.locator('#ts-slovo').first().fill('учиться');
  await expect(page.locator('#ts-otvet').first()).toContainText('Что делать?');
  await page.locator('#ts-slovo').first().fill('не спится');
  await expect(page.locator('#ts-otvet').first()).toContainText('Что делает?');
});

test('школьная страница: калькулятор ндс', async ({ page }) => {
  await page.goto('shablony/kalkulyator-nds/'); await expect(page.locator('#nds')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nd-result').first()).toContainText('1 220,00');
  await page.locator('#nd-sum').first().fill('1220');
  await page.locator('#nd-btn-mode-minus').first().click();
  await expect(page.locator('#nd-result').first()).toContainText('220,00');
});

test('школьная страница: азбука морзе', async ({ page }) => {
  await page.goto('shablony/azbuka-morze/'); await expect(page.locator('#morze')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mz-out').first()).toContainText('.--. .-. .. .-- . -');
  await page.locator('#mz-text').first().fill('КОТ');
  await expect(page.locator('#mz-out').first()).toContainText('-.- --- -');
  await page.locator('#mz-dir').first().selectOption('decode');
  await page.locator('#mz-text').first().fill('-.- --- -');
  await expect(page.locator('#mz-out').first()).toContainText('КОТ');
});

test('школьная страница: генератор qr-кода', async ({ page }) => {
  await page.goto('shablony/generator-qr-koda/'); await expect(page.locator('#qr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#qr-result').first()).toContainText('Готово. Версия 2');
  await page.locator('#qr-text').first().fill('12345');
  await expect(page.locator('#qr-result').first()).toContainText('Готово. Версия 1');
  await page.locator('#qr-level').first().selectOption('H');
  await expect(page.locator('#qr-result').first()).toContainText('Готово. Версия 1');
});

test('школьная страница: генератор паролей', async ({ page }) => {
  await page.goto('shablony/generator-paroley/'); await expect(page.locator('#parol')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pr-summary').first()).toContainText('16 знаков');
  await page.locator('#pr-mode').first().selectOption('phrase');
  await expect(page.locator('#pr-summary').first()).toContainText('5 слов');
  await page.locator('#pr-words').first().selectOption('8');
  await expect(page.locator('#pr-summary').first()).toContainText('8 слов');
  await page.locator('#pr-sample').first().fill('password');
  await expect(page.locator('#pr-estimate').first()).toContainText('встречается часто');
});

test('школьная страница: калькулятор матриц', async ({ page }) => {
  await page.goto('shablony/matricy/'); await expect(page.locator('#matr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mt-result').first()).toContainText('Ответ: −2');
  await page.locator('#mt-op').first().selectOption('mul');
  await expect(page.locator('#mt-result').first()).toContainText('19');
  await page.locator('#mt-op').first().selectOption('gauss');
  await page.locator('#mt-example').first().click();
  await expect(page.locator('#mt-result').first()).toContainText('Единственное решение');
});

test('школьная страница: морской бой', async ({ page }) => {
  await page.goto('shablony/morskoy-boy/'); await expect(page.locator('#morboy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mb-count').first()).toContainText('10 из 10');
  await page.locator('#mb-clear').first().click();
  await expect(page.locator('#mb-count').first()).toContainText('0 из 10');
  await page.locator('#mb-auto').first().click();
  await expect(page.locator('#mb-count').first()).toContainText('10 из 10');
  await page.locator('#mb-start').first().click();
  await expect(page.locator('#mb-status').first()).toContainText('Ваш ход');
});

test('школьная страница: транслит онлайн', async ({ page }) => {
  await page.goto('shablony/transliteraciya/'); await expect(page.locator('#translit')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tl-fio-result').first()).toContainText('IGOR');
  await page.locator('#tl-fio').first().fill('Илья');
  await expect(page.locator('#tl-fio-result').first()).toContainText('ILIA');
  await page.locator('#tl-swap').first().click();
  await expect(page.locator('#tl-message').first()).toContainText('Обратный результат');
});

test('школьная страница: генератор штрихкодов', async ({ page }) => {
  await page.goto('shablony/generator-shtrih-kodov/'); await expect(page.locator('#shtrih')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sh-result').first()).toContainText('EAN-13: 4601234567893');
  await page.locator('#sh-data').first().fill('400638133393');
  await expect(page.locator('#sh-result').first()).toContainText('EAN-13: 4006381333931');
  await page.locator('#sh-data').first().fill('4006381333930');
  await expect(page.locator('#sh-result').first()).toContainText('Должна быть 1');
});

test('школьная страница: домино для печати и игры', async ({ page }) => {
  await page.goto('shablony/domino/'); await expect(page.locator('#domino')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dm-info').first()).toContainText('28 костей');
  await page.locator('#dm-range').first().selectOption('3');
  await expect(page.locator('#dm-info').first()).toContainText('10 костей');
  await page.locator('#dm-size').first().selectOption('80');
  await expect(page.locator('#dm-info').first()).toContainText('80 × 40 мм');
  await page.locator('#dm-format').first().selectOption('clock');
  await expect(page.locator('#dm-preview').first()).toContainText('Домино: Часы');
});

test('школьная страница: калькулятор времени', async ({ page }) => {
  await page.goto('shablony/kalkulyator-vremeni/'); await expect(page.locator('#vremya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr-sl-otvet').first()).toContainText('4 ч');
  await page.locator('#vr-m-ot').first().fill('22:30');
  await page.locator('#vr-m-do').first().fill('06:15');
  await expect(page.locator('#vr-m-otvet').first()).toContainText('7 ч 45 мин');
  await page.locator('#vr-per-vvod').first().fill('2,5');
  await expect(page.locator('#vr-per-otvet').first()).toContainText('150 мин');
});

test('школьная страница: сколько лет: калькулятор возраста', async ({ page }) => {
  await page.goto('shablony/skolko-let/'); await expect(page.locator('#let')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lt-otvet').first()).toContainText('10 000 дней');
  await page.locator('#lt-dr').first().fill('1995');
  await expect(page.locator('#lt-otvet').first()).toContainText('Если день рождения уже был');
  await page.locator('#lt-dr').first().fill('29.02.2020');
  await page.locator('#lt-p29').first().selectOption('feb28');
  await expect(page.locator('#lt-otvet').first()).toContainText('28 февраля');
  await page.locator('#lt-let').first().fill('25');
  await expect(page.locator('#lt-otvet3').first()).toContainText('Год рождения');
});

test('школьная страница: сколько грамм в ложке и стакане', async ({ page }) => {
  await page.goto('shablony/skolko-gramm-v-lozhke/'); await expect(page.locator('#lozhka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lz-gramm').first()).toContainText('12,8');
  await page.locator('#lz-mera').first().selectOption('s200');
  await page.locator('#lz-prod').first().selectOption('voda');
  await expect(page.locator('#lz-gramm').first()).toContainText('200');
  await page.locator('#lz-mera').first().selectOption('ch');
  await page.locator('#lz-kol').first().fill('2');
  await page.locator('#lz-prod').first().selectOption('sahar');
  await page.locator('#lz-gorka').first().check();
  await expect(page.locator('#lz-ot-rez').first()).toContainText('10 ст. л.');
});

test('школьная страница: колесо фортуны онлайн', async ({ page }) => {
  await page.goto('shablony/koleso-fortuny/'); await expect(page.locator('#koleso')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kf-otvet').first()).toContainText('Нажмите «Крутить»');
  await page.locator('#kf-bez-dvizh').first().check();
  await page.locator('#kf-krutit').first().click();
  await expect(page.locator('#kf-otvet').first()).toContainText('Выпало:');
  await page.locator('#kf-kom-btn').first().click();
  await expect(page.locator('#kf-kom-otvet').first()).toContainText('Команда 1');
  await page.locator('#kf-test-1000').first().click();
  await expect(page.locator('#kf-test-otvet').first()).toContainText('1000 честных запусков');
});

test('школьная страница: калькулятор онлайн', async ({ page }) => {
  await page.goto('shablony/kalkulyator-onlayn/'); await expect(page.locator('#kalk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kl-result').first()).toContainText('= 6');
  await page.locator('#kl-input').first().fill('200+10%');
  await expect(page.locator('#kl-result').first()).toContainText('= 220');
  await page.locator('#kl-mode').first().selectOption('fraction');
  await page.locator('#kl-input').first().fill('1/3+1/6');
  await expect(page.locator('#kl-result').first()).toContainText('= 1/2');
  await page.locator('#kl-order').first().click();
  await expect(page.locator('#kl-steps').first()).toContainText('0,5');
});

test('школьная страница: кредитный калькулятор', async ({ page }) => {
  await page.goto('shablony/kreditnyy-kalkulyator/'); await expect(page.locator('#kredit')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-result').first()).toContainText('10 661,85');
  await page.locator('#kr-kind').first().selectOption('diff');
  await expect(page.locator('#kr-result').first()).toContainText('11 200,00');
  await page.locator('#kr-annual').first().fill('0');
  await expect(page.locator('#kr-result').first()).toContainText('10 000,00');
});

test('школьная страница: шахматы', async ({ page }) => {
  await page.goto('shablony/shahmaty/'); await expect(page.locator('#shahm')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sm-rule').first()).toContainText('Конь ходит буквой Г');
  await page.locator('#sm-piece').first().selectOption('R');
  await expect(page.locator('#sm-rule').first()).toContainText('Ладья ходит');
});

test('школьная страница: русские шашки', async ({ page }) => {
  await page.goto('shablony/shashki/'); await expect(page.locator('#shashk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ss-turn').first()).toContainText('Белые ходят');
  await page.locator('#ss-mode').first().selectOption('local');
  await page.locator('#ss-board [data-cell=\'42\']').first().click();
  await page.locator('#ss-board [data-cell=\'35\']').first().click();
  await expect(page.locator('#ss-last').first()).toContainText('c3–d4');
  await page.locator('#ss-undo').first().click();
  await expect(page.locator('#ss-last').first()).toContainText('ещё не было');
});

test('школьная страница: расчёт обоев', async ({ page }) => {
  await page.goto('shablony/raschet-oboev/'); await expect(page.locator('#oboi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ob-itog-rul').first()).toContainText('5 шт.');
  await page.locator('#ob-rulon').first().selectOption('053x10');
  await expect(page.locator('#ob-itog-rul').first()).toContainText('9 шт.');
  await page.locator('#ob-sovm').first().selectOption('pryamoy');
  await expect(page.locator('#ob-itog-rul').first()).toContainText('14 шт.');
});

test('школьная страница: правила волейбола', async ({ page }) => {
  await page.goto('shablony/pravila-voleybola/'); await expect(page.locator('#voley')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vl-info').first()).toContainText('Зона 1 (подача)');
  await page.locator('#vl-btn-perehod').first().click();
  await page.locator('#vl-perehod-sled').first().click();
  await expect(page.locator('#vl-perehod-txt').first()).toContainText('Подаёт: Б');
  await page.locator('#vl-tb-plus-a').first().click();
  await expect(page.locator('#vl-tb-a').first()).toContainText('1');
});

test('школьная страница: правила баскетбола', async ({ page }) => {
  await page.goto('shablony/pravila-basketbola/'); await expect(page.locator('#basket')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bk-zona-otvet').first()).toContainText('Трёхочковая дуга');
  await page.locator('#bk-zona-select').first().selectOption('shtraf-liniya');
  await expect(page.locator('#bk-zona-otvet').first()).toContainText('5,80 м');
  await page.locator('[data-ochki=\'a:3\']').first().click();
  await expect(page.locator('#bk-schet-a').first()).toContainText('3');
  await page.locator('#bk-otmenit').first().click();
  await expect(page.locator('#bk-schet-a').first()).toContainText('0');
});

test('школьная страница: калькулятор вкладов', async ({ page }) => {
  await page.goto('shablony/kalkulyator-vkladov/'); await expect(page.locator('#vklad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vk-itog').first()).toContainText('114');
  await page.locator('#vk-summa').first().fill('200000');
  await expect(page.locator('#vk-itog').first()).toContainText('229');
  await page.locator('#vk-ndohod').first().fill('380000');
  await page.locator('#vk-nklyuch').first().fill('21');
  await expect(page.locator('#vk-t-itog').first()).toContainText('22');
});

test('школьная страница: калькулятор отпускных', async ({ page }) => {
  await page.goto('shablony/kalkulyator-otpusknyh/'); await expect(page.locator('#otpusk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ot-result').first()).toContainText('28 668,94');
  await page.locator('#ot-days').first().fill('7');
  await expect(page.locator('#ot-result').first()).toContainText('14 334,47');
  await page.locator('#ot-days').first().fill('14');
  await expect(page.locator('#ot-result').first()).toContainText('24 941,94');
});

test('школьная страница: калькулятор больничного', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-15T10:00:00');
  await page.goto('shablony/kalkulyator-bolnichnogo/'); await expect(page.locator('#boln')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bl-result').first()).toContainText('9 744,00');
  await page.locator('#bl-end').first().fill('12.03.2026');
  await expect(page.locator('#bl-result').first()).toContainText('4 176,00');
  await page.locator('#bl-stazh').first().selectOption('high');
  await expect(page.locator('#bl-result').first()).toContainText('5 220,00');
});

test('школьная страница: калькулятор ндфл 2026–2027', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-15T10:00:00');
  await page.goto('shablony/kalkulyator-ndfl/'); await expect(page.locator('#ndfl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nl-salary-result').first()).toContainText('87 000 руб.');
  await page.locator('#nl-salary').first().fill('50000');
  await expect(page.locator('#nl-salary-result').first()).toContainText('43 500 руб.');
  await page.locator('#nl-mode').first().selectOption('net');
  await page.locator('#nl-salary').first().fill('87000');
  await expect(page.locator('#nl-salary-result').first()).toContainText('100 000 руб.');
});

test('школьная страница: длинные и короткие нарды', async ({ page }) => {
  await page.goto('shablony/nardy/'); await expect(page.locator('#nardy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nr-counts').first()).toContainText('Белых на доске и баре: 15');
  await page.locator('#nr-mode').first().selectOption('local');
  await page.locator('#nr-type').first().selectOption('short');
  await expect(page.locator('#nr-bar-info').first()).toContainText('Бар:');
  await page.locator('#nr-puzzle').first().selectOption('16');
  await expect(page.locator('#nr-pinfo').first()).toContainText('Короткие нарды');
});

test('школьная страница: калькулятор имт', async ({ page }) => {
  await page.goto('shablony/kalkulyator-imt/'); await expect(page.locator('#imt')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#im-itog').first()).toContainText('23,5');
  await page.locator('#im-rost').first().fill('180');
  await page.locator('#im-ves').first().fill('72');
  await expect(page.locator('#im-itog').first()).toContainText('22,2');
  await page.locator('#im-pol').first().selectOption('f');
  await expect(page.locator('#im-dotvet').first()).toContainText('педиатр');
});

test('школьная страница: крестики-нолики', async ({ page }) => {
  await page.goto('shablony/krestiki-noliki/'); await expect(page.locator('#krest')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kn-status').first()).toContainText('Сейчас ходят крестики');
  await page.locator('#kn-razmer').first().selectOption('15');
  await expect(page.locator('#kn-zoom-t').first()).toContainText('px');
  await page.locator('#kn-razmer').first().selectOption('3');
  await expect(page.locator('#kn-r-itog').first()).toContainText('победных ходов');
});

test('школьная страница: правила футбола', async ({ page }) => {
  await page.goto('shablony/pravila-futbola/'); await expect(page.locator('#futbol')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ft-pole-info').first()).toContainText('Штрафная площадь');
  await page.locator('#ft-pole-vid').first().selectOption('mini');
  await expect(page.locator('#ft-pole-info').first()).toContainText('Мини-футбол');
  await page.locator('#ft-ofs-da').first().click();
  await expect(page.locator('#ft-ofs-otvet').first()).toContainText('Верно');
  await page.locator('#ft-tb-ga').first().click();
  await expect(page.locator('#ft-tb-schet').first()).toContainText('1 : 0');
});

test('школьная страница: лото: карточки и ведущий онлайн', async ({ page }) => {
  await page.goto('shablony/loto/'); await expect(page.locator('#loto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lo-k-itog').first()).toContainText('Готово карточек: 24');
  await page.locator('#lo-k-kolvo').first().selectOption('12');
  await expect(page.locator('#lo-k-itog').first()).toContainText('Готово карточек: 12');
  await page.locator('#lo-v-sled').first().click();
  await expect(page.locator('#lo-v-schet').first()).toContainText('Выпало: 1 из 90');
});

test('школьная страница: пасьянс косынка', async ({ page }) => {
  await page.goto('shablony/pasyans-kosynka/'); await expect(page.locator('#kosyn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ko-found').first()).toContainText('0 из 52');
  await page.locator('#ko-stock').first().click();
  await expect(page.locator('#ko-moves').first()).toContainText('1');
  await page.locator('#ko-undo').first().click();
  await expect(page.locator('#ko-moves').first()).toContainText('0');
});

test('школьная страница: пасьянс паук', async ({ page }) => {
  await page.goto('shablony/pasyans-pauk/'); await expect(page.locator('#pauk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pu-current').first()).toContainText('Расклад №');
  await page.locator('#pu-number').first().click();
  await page.locator('#pu-seed').first().fill('2');
  await page.locator('#pu-level').first().selectOption('1');
  await page.locator('#pu-same').first().click();
  await expect(page.locator('#pu-current').first()).toContainText('Расклад № 2');
  await page.locator('#pu-hint').first().click();
  await expect(page.locator('#pu-status').first()).toContainText('из столбца 1 в столбец 10');
});

test('школьная страница: маджонг онлайн', async ({ page }) => {
  await page.goto('shablony/madzhong/'); await expect(page.locator('#madzh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ma-count').first()).toContainText('36 костей');
  await page.locator('#ma-layout').first().selectOption('compact');
  await expect(page.locator('#ma-count').first()).toContainText('72 кости');
  await page.locator('#ma-skin').first().selectOption('simple');
  await page.locator('#ma-hint').first().click();
  await expect(page.locator('#ma-message').first()).toContainText('Подсказка');
});

test('школьная страница: слова из слова', async ({ page }) => {
  await page.goto('shablony/slova-iz-slova/'); await expect(page.locator('#slova')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sl-word').first()).toContainText('ЭЛЕКТРОСТАНЦИЯ');
  await page.locator('#sl-draft').first().fill('кот');
  await page.locator('#sl-submit').first().click();
  await expect(page.locator('#sl-message').first()).toContainText('Верно');
  await expect(page.locator('#sl-score').first()).toContainText('3');
});

test('школьная страница: угадай слово из 5 букв', async ({ page }) => {
  await page.goto('shablony/ugaday-slovo/'); await expect(page.locator('#ugad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ug-nomer').first()).toContainText('Слово дня');
  await page.locator('#ug-drug-slovo').first().fill('КАРТА');
  await page.locator('#ug-drug-btn').first().click();
  await expect(page.locator('#ug-drug-otvet').first()).toContainText('Ссылка готова');
  await page.locator('#ug-pom-est').first().fill('КРТ');
  await expect(page.locator('#ug-pom-otvet').first()).toContainText('Найдено слов:');
});

test('школьная страница: тренажёр печати на клавиатуре', async ({ page }) => {
  await page.goto('shablony/trenazher-pechati/'); await expect(page.locator('#pechat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pc-u-progres').first()).toContainText('Пройдено уроков');
  await page.locator('#pc-u-lang').first().selectOption('en');
  await expect(page.locator('#pc-u-progres').first()).toContainText('английский');
  await page.locator('#pc-tab-skorost').first().click();
  await expect(page.locator('#pc-s-vremya').first()).toContainText('1:00');
  await page.locator('#pc-tab-svoy').first().click();
  await page.locator('#pc-c-area').first().fill('Коля и Лена учатся печатать.');
  await page.locator('#pc-c-start').first().click();
});

test('школьная страница: игра 2048', async ({ page }) => {
  await page.goto('shablony/igra-2048/'); await expect(page.locator('#dvatysh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dt-status').first()).toContainText('Классика 2048');
  await page.locator('#dt-podsk').first().click();
  await expect(page.locator('#dt-status').first()).toContainText('Подсказка');
  await page.locator('#dt-razmer').first().selectOption('3');
  await expect(page.locator('#dt-status').first()).toContainText('3 × 3');
});

test('школьная страница: калькулятор пеней', async ({ page }) => {
  await page.goto('shablony/raschet-peney/'); await expect(page.locator('#peni')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-itog-summa').first()).toContainText('2 703,85');
  await page.locator('#pn-vid').first().selectOption('dogovor');
  await page.locator('#pn-summa').first().fill('50000');
  await page.locator('#pn-s').first().fill('2026-05-01');
  await page.locator('#pn-po').first().fill('2026-05-20');
  await page.locator('#pn-dog-proc').first().fill('0,1');
  await expect(page.locator('#pn-itog-summa').first()).toContainText('1 000,00');
});

test('школьная страница: кроссворды онлайн', async ({ page }) => {
  await page.goto('shablony/krossvordy-onlayn/'); await expect(page.locator('#krosson')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-progress').first()).toContainText('Кроссворд № 1');
  await page.locator('#kr-pick').first().selectOption('31');
  await expect(page.locator('#kr-progress').first()).toContainText('13 × 13');
  await page.locator('#kr-check').first().click();
  await expect(page.locator('#kr-note').first()).toContainText('Неверные введённые буквы');
});

test('школьная страница: сканворды онлайн', async ({ page }) => {
  await page.goto('shablony/skanvordy/'); await expect(page.locator('#skanv')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sk9-progress').first()).toContainText('Заполнено:');
  await page.locator('#sk9-letter').first().click();
  await expect(page.locator('#sk9-result').first()).toContainText('Открыта буква');
  await page.locator('#sk9-pattern').first().fill('к?р?нь');
  await page.locator('#sk9-length').first().fill('6');
  await expect(page.locator('#sk9-find-result').first()).toContainText('Найдено: 1');
  await expect(page.locator('#sk9-find-list').first()).toContainText('КОРЕНЬ');
});

test('школьная страница: три в ряд', async ({ page }) => {
  await page.goto('shablony/tri-v-ryad/'); await expect(page.locator('#triryad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tr3-score').first()).toContainText('0');
  await page.locator('#tr3-mode').first().selectOption('levels');
  await page.locator('#tr3-new').first().click();
  await expect(page.locator('#tr3-mode-info').first()).toContainText('Уровень 1');
  await page.locator('#tr3-hint').first().click();
  await expect(page.locator('#tr3-status').first()).toContainText('Поменяйте выделенные');
});

test('школьная страница: ипотечный калькулятор', async ({ page }) => {
  await page.goto('shablony/ipotechnyy-kalkulyator/'); await expect(page.locator('#ipot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ip-main-result').first()).toContainText('852,13');
  await page.locator('#ip-price').first().fill('1000000');
  await expect(page.locator('#ip-main-result').first()).toContainText('808,69');
  await page.locator('#ip-rate').first().fill('0');
  await expect(page.locator('#ip-main-result').first()).toContainText('333,33');
});

test('школьная страница: расчёт при увольнении', async ({ page }) => {
  await page.goto('shablony/raschet-pri-uvolnenii/'); await expect(page.locator('#uvol')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#uv-itog-ruki').first()).toContainText('62 513,43');
  await page.locator('#uv-prichina').first().selectOption('sokraschenie');
  await expect(page.locator('#uv-itog-ruki').first()).toContainText('142 513,43');
  await expect(page.locator('#uv-den-itog').first()).toContainText('15.10.2026');
  await expect(page.locator('#uv-zad-itog').first()).toContainText('466,67');
});

test('школьная страница: конвертер единиц измерения', async ({ page }) => {
  await page.goto('shablony/konverter-edinic/'); await expect(page.locator('#konv')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kv-otvet').first()).toContainText('152,4');
  await page.locator('#kv-zapros').first().fill('180 фунтов в кг');
  await expect(page.locator('#kv-otvet').first()).toContainText('81,6466266');
  await page.locator('#kv-zapros').first().fill('6 соток в м2');
  await expect(page.locator('#kv-otvet').first()).toContainText('600');
});

test('школьная страница: пенсионный калькулятор 2026–2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-pensii/'); await expect(page.locator('#pens')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pe-itog').first()).toContainText('руб.');
  await page.locator('#pe-ipk').first().fill('100');
  await expect(page.locator('#pe-itog').first()).toContainText('руб.');
  await page.locator('#pe-b-zp').first().fill('100000');
  await expect(page.locator('#pe-b-itog').first()).toContainText('4,028');
  await page.locator('#pe-k-data').first().fill('10.03.1970');
  await page.locator('#pe-k-pol').first().selectOption('f');
  await expect(page.locator('#pe-k-itog').first()).toContainText('10.03.2030');
});

test('школьная страница: змейка онлайн', async ({ page }) => {
  await page.goto('shablony/zmeyka/'); await expect(page.locator('#zmey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zm-status').first()).toContainText('Идёт игра');
  await page.locator('#zm-pauza').first().click();
  await expect(page.locator('#zm-status').first()).toContainText('Пауза');
  await page.locator('#zm-zadacha').first().selectOption('0');
  await page.locator('#zm-cmd-f').first().click();
  await page.locator('#zm-prog-hint').first().click();
  await expect(page.locator('#zm-prog-sol').first()).toContainText('Самое короткое решение');
});

test('школьная страница: дурак онлайн', async ({ page }) => {
  await page.goto('shablony/igra-durak/'); await expect(page.locator('#durak')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dk-mine').first()).toContainText('6 карт');
  await expect(page.locator('#dk-status').first()).toContainText('Ваш ход');
  await page.locator('#dk-hint').first().click();
  await expect(page.locator('#dk-notice').first()).toContainText('Совет:');
});

test('школьная страница: пасьянс солитёр', async ({ page }) => {
  await page.goto('shablony/pasyans-soliter/'); await expect(page.locator('#solit')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#st7-current').first()).toContainText('расклад №');
  await page.locator('#st7-game-pyramid').first().click();
  await expect(page.locator('#st7-current').first()).toContainText('Пирамида');
  await page.locator('#st7-hint').first().click();
  await expect(page.locator('#st7-status').first()).toContainText('Отмечен один допустимый ход');
});

test('школьная страница: калькулятор дробей', async ({ page }) => {
  await page.goto('shablony/kalkulyator-drobey/'); await expect(page.locator('#kdrob')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kd8-two-out').first()).toContainText('0,8(3)');
  await page.locator('#kd8-a-num').first().fill('3');
  await expect(page.locator('#kd8-two-out').first()).toContainText('1,8(3)');
  await page.locator('#kd8-op').first().selectOption('−');
  await expect(page.locator('#kd8-two-out').first()).toContainText('1,1(6)');
});

test('школьная страница: калькулятор единого пособия', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-15T10:00:00');
  await page.goto('shablony/kalkulyator-edinogo-posobiya/'); await expect(page.locator('#epos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ep-result').first()).toContainText('27 004,50');
  await page.locator('#ep-month2').first().selectOption('2');
  await expect(page.locator('#ep-period-result').first()).toContainText('январь 2025');
  await page.locator('#epos details:has(#ep-income-0) > summary').click();
  await page.locator('#ep-income-0').first().fill('820000');
  await expect(page.locator('#ep-result').first()).toContainText('50%');
});

test('школьная страница: калькулятор калорий', async ({ page }) => {
  await page.goto('shablony/kalkulyator-kaloriy/'); await expect(page.locator('#kalor')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kl4-tdee').first()).toContainText('1 865');
  await page.locator('#kl4-pol').first().selectOption('m');
  await page.locator('#kl4-vozrast').first().fill('30');
  await page.locator('#kl4-rost').first().fill('180');
  await page.locator('#kl4-ves').first().fill('80');
  await expect(page.locator('#kl4-tdee').first()).toContainText('2 448');
  await page.locator('#kl4-vozrast').first().fill('16');
  await expect(page.locator('#kl4-otvet').first()).toContainText('18 лет');
});

test('школьная страница: калькулятор беременности', async ({ page }) => {
  await page.goto('shablony/kalkulyator-beremennosti/'); await expect(page.locator('#berem')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#br-otvet').first()).toContainText('12 недель 3 дня');
  await page.locator('#br-data').first().fill('2026-04-01');
  await page.locator('#br-cikl').first().fill('28');
  await expect(page.locator('#br-otvet').first()).toContainText('06.01.2027');
  await page.locator('#br-cikl').first().fill('35');
  await expect(page.locator('#br-otvet').first()).toContainText('13.01.2027');
  await page.locator('#br-mnogo').first().check();
  await expect(page.locator('#br-daty-tabl').first()).toContainText('Декрет (многоплодная)');
});

test('школьная страница: калькулятор госпошлины в суд', async ({ page }) => {
  await page.goto('shablony/kalkulyator-gosposhliny/'); await expect(page.locator('#gospo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gs-itog').first()).toContainText('8 500 руб.');
  await page.locator('#gs-cena').first().fill('100000');
  await expect(page.locator('#gs-itog').first()).toContainText('4 000 руб.');
  await page.locator('#gs-sud').first().selectOption('arb');
  await expect(page.locator('#gs-itog').first()).toContainText('10 000 руб.');
  await page.locator('#gs-vid').first().selectOption('prikaz');
  await expect(page.locator('#gs-itog').first()).toContainText('8 000 руб.');
});

test('школьная страница: досрочное погашение кредита', async ({ page }) => {
  await page.goto('shablony/dosrochnoe-pogashenie/'); await expect(page.locator('#dosr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dp5-otvet').first()).toContainText('Экономия на процентах');
  await page.locator('#dp5-ost').first().fill('1000000');
  await page.locator('#dp5-ezhem').first().fill('15000');
  await expect(page.locator('#dp5-otvet').first()).toContainText('руб.');
  await page.locator('#dp5-vid').first().selectOption('diff');
  await expect(page.locator('#dp5-otvet-2').first()).toContainText('Меньше срок');
});

test('школьная страница: секундомер онлайн', async ({ page }) => {
  await page.goto('shablony/sekundomer-onlayn/'); await expect(page.locator('#sekun')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sm-time').first()).toContainText('00:00:00,00');
  await page.locator('#sm-start').first().click();
  await expect(page.locator('#sm-state').first()).toContainText('Секундомер идёт');
  await page.locator('#sm-lap').first().click();
  await expect(page.locator('#sm-summary').first()).toContainText('Круги: 1');
  await page.locator('#sm-stop').first().click();
  await page.locator('#sm-reset').first().click();
  await expect(page.locator('#sm-time').first()).toContainText('00:00:00,00');
});

test('школьная страница: игры на двоих', async ({ page }) => {
  await page.goto('shablony/igry-na-dvoih/'); await expect(page.locator('#dvoih')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#d2-status').first()).toContainText('Игрок 1');
  await page.locator('#d2-edge-0').first().click();
  await expect(page.locator('#d2-status').first()).toContainText('Игрок 2');
  await page.locator('#d2-undo').first().click();
  await expect(page.locator('#d2-status').first()).toContainText('Игрок 1');
});

test('школьная страница: сапёр онлайн', async ({ page }) => {
  await page.goto('shablony/saper-onlayn/'); await expect(page.locator('#saper')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sp-state').first()).toContainText('Выберите первую клетку');
  await page.locator('#sp-mode').first().click();
  await expect(page.locator('#sp-mode').first()).toContainText('Флажок');
  await page.locator('#sp-mode').first().click();
  await expect(page.locator('#sp-mode').first()).toContainText('Открывать');
});

test('школьная страница: калькулятор расхода топлива', async ({ page }) => {
  await page.goto('shablony/kalkulyator-rashoda-topliva/'); await expect(page.locator('#topl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tp-a-result').first()).toContainText('8 л/100 км');
  await page.locator('#tp-a-litres').first().fill('40');
  await expect(page.locator('#tp-a-result').first()).toContainText('10 л/100 км');
  await page.locator('#tp-t-round').first().check();
  await expect(page.locator('#tp-t-result').first()).toContainText('5 100 руб.');
});

test('школьная страница: калькулятор баллов егэ', async ({ page }) => {
  await page.goto('shablony/kalkulyator-ballov-ege/'); await expect(page.locator('#balege')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#be-itog-1').first()).toContainText('73');
  await page.locator('#be-perv').first().fill('50');
  await expect(page.locator('#be-itog-1').first()).toContainText('100');
  await page.locator('#be-predmet').first().selectOption('matematika');
  await page.locator('#be-perv').first().fill('12');
  await expect(page.locator('#be-itog-1').first()).toContainText('70');
  await page.locator('#be-s1').first().fill('80');
  await expect(page.locator('#be-itog-3').first()).toContainText('223');
});

test('школьная страница: калькулятор взносов ип 2026–2027', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-15T10:00:00');
  await page.goto('shablony/kalkulyator-vznosov-ip/'); await expect(page.locator('#vznos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vz-itog').first()).toContainText('69 390');
  await page.locator('#vz-god').first().selectOption('2027');
  await expect(page.locator('#vz-itog').first()).toContainText('73 154');
  await page.locator('#vz-dohod').first().fill('300000');
  await expect(page.locator('#vz-itog').first()).toContainText('61 154');
});

test('школьная страница: калькулятор площади', async ({ page }) => {
  await page.goto('shablony/kalkulyator-ploshchadi/'); await expect(page.locator('#plosch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pl-fig-itog').first()).toContainText('14,4 м²');
  await page.locator('#pl-f-1').first().fill('6');
  await page.locator('#pl-f-2').first().fill('4');
  await expect(page.locator('#pl-fig-itog').first()).toContainText('24 м²');
  await page.locator('#pl-fig').first().selectOption('kvad');
  await page.locator('#pl-f-1').first().fill('5');
  await expect(page.locator('#pl-fig-itog').first()).toContainText('25 м²');
});

test('школьная страница: игры онлайн', async ({ page }) => {
  await page.goto('shablony/igry-onlayn/'); await expect(page.locator('#igonl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ig9-itog').first()).toContainText('Подходит: 32 игры');
  await page.locator('#ig9-kto').first().selectOption('2');
  await expect(page.locator('#ig9-itog').first()).toContainText('Подходит: 5 игр');
  await page.locator('#ig9-sluchay').first().click();
  await expect(page.locator('#ig9-vybor').first()).toContainText('Сыграйте в игру');
});

test('школьная страница: пазлы онлайн', async ({ page }) => {
  await page.goto('shablony/pazly-onlayn/'); await expect(page.locator('#pazl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pz-progress').first()).toContainText('0 из 12');
  await page.locator('#pz-count').first().selectOption('24');
  await expect(page.locator('#pz-progress').first()).toContainText('0 из 24');
  await page.locator('#pz-edges').first().check();
  await expect(page.locator('#pz-progress').first()).toContainText('0 из 24');
});

test('школьная страница: шарики онлайн', async ({ page }) => {
  await page.goto('shablony/igra-shariki/'); await expect(page.locator('#shar')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sh-score').first()).toContainText('Очки: 0');
  await page.locator('#sh-mode').first().selectOption('shooter');
  await expect(page.locator('#sh-status').first()).toContainText('Наведите');
  await page.locator('#sh-mode').first().selectOption('small');
  await expect(page.locator('#sh-status').first()).toContainText('Выберите');
});

test('школьная страница: пятнашки онлайн', async ({ page }) => {
  await page.goto('shablony/pyatnashki/'); await expect(page.locator('#pyat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pt-moves').first()).toContainText('0 ходов');
  await page.locator('#pt-custom-check').first().click();
  await expect(page.locator('#pt-custom-answer').first()).toContainText('Решается');
  await page.locator('#pt-custom-solve').first().click();
  await expect(page.locator('#pt-custom-player').first()).toContainText('Решение по слоям');
});

test('школьная страница: пианино онлайн', async ({ page }) => {
  await page.goto('shablony/pianino-onlayn/'); await expect(page.locator('#piano')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-chord-result').first()).toContainText('до, ми, соль');
  await page.locator('#pn-kind').first().selectOption('minor');
  await expect(page.locator('#pn-chord-result').first()).toContainText('до, ми-бемоль, соль');
  await page.locator('#pn-root').first().selectOption('7');
  await expect(page.locator('#pn-chord-result').first()).toContainText('соль, си-бемоль, ре');
  await page.locator('#pn-kind').first().selectOption('major');
  await expect(page.locator('#pn-chord-result').first()).toContainText('соль, си, ре');
});

test('школьная страница: рост и вес ребёнка по возрасту', async ({ page }) => {
  await page.goto('shablony/rost-i-ves-rebenka/'); await expect(page.locator('#rostves')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rv-result').first()).toContainText('54 из 100');
  await page.locator('#rv-height').first().fill('75,7');
  await expect(page.locator('#rv-result').first()).toContainText('49 из 100');
  await page.locator('#rv-mother').first().fill('175');
  await expect(page.locator('#rv-adult-result').first()).toContainText('183,9');
});

test('школьная страница: калькулятор осаго', async ({ page }) => {
  await page.goto('shablony/kalkulyator-osago/'); await expect(page.locator('#osago')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#os-otvet').first()).toContainText('1 790 руб.');
  await page.locator('#os-gorod').first().selectOption('volgograd');
  await expect(page.locator('#os-otvet').first()).toContainText('1 203 руб.');
  await page.locator('#os-kbm-tek').first().selectOption('3');
  await expect(page.locator('#os-kbm-otvet').first()).toContainText('Класс 4');
  await expect(page.locator('#os-vz-otvet').first()).toContainText('3 860,55 руб.');
});

test('школьная страница: транспортный налог 2026–2027', async ({ page }) => {
  await page.goto('shablony/transportnyy-nalog/'); await expect(page.locator('#transp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tn-otvet').first()).toContainText('3 720 руб.');
  await page.locator('#tn-region').first().selectOption('50');
  await page.locator('#tn-god').first().selectOption('2027');
  await page.locator('#tn-moshch').first().fill('100');
  await expect(page.locator('#tn-otvet').first()).toContainText('1 500 руб.');
  await page.locator('#tn-mes').first().selectOption('6');
  await expect(page.locator('#tn-otvet').first()).toContainText('750 руб.');
});

test('школьная страница: налог на вклады 2026–2027', async ({ page }) => {
  await page.goto('shablony/nalog-na-vklady/'); await expect(page.locator('#nalvkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nv-itog-1').first()).toContainText('10 400');
  await page.locator('#nv-god').first().selectOption('2026');
  await expect(page.locator('#nv-itog-1').first()).toContainText('16 900');
  await page.locator('#nv-nerez').first().check();
  await expect(page.locator('#nv-itog-1').first()).toContainText('19 500');
});

test('школьная страница: тесты 5 класс с ответами', async ({ page }) => {
  await page.goto('shablony/testy-5-klass/'); await expect(page.locator('#test5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#t5-pole').first()).toContainText('Вопрос 1 из');
  await page.locator('#t5-predmet').first().selectOption('matematika');
  await expect(page.locator('#t5-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#t5-nachat').first().click();
  await expect(page.locator('#t5-pole').first()).toContainText('А)');
});

test('школьная страница: генератор текста онлайн', async ({ page }) => {
  await page.goto('shablony/generator-teksta/'); await expect(page.locator('#gtext')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gt-ryba-out').first()).toContainText('Сотрудники согласовали полные данные');
  await page.locator('#gt-rezhim').first().selectOption('znaki');
  await page.locator('#gt-skolko').first().fill('120');
  await expect(page.locator('#gt-ryba-meta').first()).toContainText('120 знаков с пробелами');
  await page.locator('#gt-vid').first().selectOption('lat');
  await expect(page.locator('#gt-ryba-out').first()).toContainText(/[a-z]{4,} [a-z]{2,}/);
  await page.locator('#gt-rz-pokaz').first().click();
  await expect(page.locator('#gt-rz-otvet').first()).toContainText('Грамматическая основа');
});

test('школьная страница: калькулятор процентов', async ({ page }) => {
  await page.goto('shablony/kalkulyator-procentov/'); await expect(page.locator('#kproc')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kp5-of-out').first()).toContainText('= 30');
  await page.locator('#kp5-of-a').first().fill('25');
  await expect(page.locator('#kp5-of-out').first()).toContainText('= 50');
  await page.locator('#kp5-of-b').first().fill('800');
  await expect(page.locator('#kp5-of-out').first()).toContainText('= 200');
  await expect(page.locator('#kp5-disc-out').first()).toContainText('= 720');
  await expect(page.locator('#kp5-share-out').first()).toContainText('Сумма долей = 100 %');
});

test('школьная страница: калькулятор скф по креатинину', async ({ page }) => {
  await page.goto('shablony/kalkulyator-skf/'); await expect(page.locator('#skf')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sf-result').first()).toContainText('91,7');
  await page.locator('#sf-cr').first().fill('120');
  await expect(page.locator('#sf-result').first()).toContainText('63,5');
  await page.locator('#sf-cys').first().fill('1');
  await expect(page.locator('#sf-result').first()).toContainText('креатинину и цистатину С');
});

test('школьная страница: пасьянсы онлайн', async ({ page }) => {
  await page.goto('shablony/pasyansy-onlayn/'); await expect(page.locator('#pasy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ps8-current').first()).toContainText('Юкон');
  await page.locator('#ps8-game').first().selectOption('clock');
  await expect(page.locator('#ps8-current').first()).toContainText('Часы');
  await page.locator('#ps8-hint').first().click();
  await expect(page.locator('#ps8-status').first()).toContainText('Положите открытую карту');
});

test('школьная страница: тесты 6 класс с ответами', async ({ page }) => {
  await page.goto('shablony/testy-6-klass/'); await expect(page.locator('#test6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#t6-status').first()).toContainText('Готово к запуску: 560 вопросов');
  await page.locator('#t6-predmet').first().selectOption('matematika');
  await page.locator('#t6-kol').first().selectOption('10');
  await page.locator('#t6-start').first().click();
  await expect(page.locator('#t6-ekran').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: тесты 7 класс с ответами', async ({ page }) => {
  await page.goto('shablony/testy-7-klass/'); await expect(page.locator('#test7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#t7-schet').first()).toContainText('вопрос 1 из 10');
  await page.locator('#t7-predmet').first().selectOption('alg');
  await page.locator('#t7-start').first().click();
  await expect(page.locator('#t7-schet').first()).toContainText('Алгебра: вопрос');
  await page.locator('#t7-k-predmet').first().selectOption('ist');
  await expect(page.locator('#t7-k-status').first()).toContainText('PDF создаётся');
});

test('школьная страница: тесты 8 класс с ответами', async ({ page }) => {
  await page.goto('shablony/testy-8-klass/'); await expect(page.locator('#test8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#t8-status').first()).toContainText('533 вопроса');
  await page.locator('#t8-pred').first().selectOption('him');
  await page.locator('#t8-start').first().click();
  await expect(page.locator('#t8-ekran').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#t8-ekran [data-i="0"]').first().click();
  await expect(page.locator('#t8-ekran').first()).toContainText(/правильный ответ|верно/i);
});

test('школьная страница: тесты по истории онлайн', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii/'); await expect(page.locator('#testist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ti-schet').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#ti-tema').first().selectOption('vov');
  await expect(page.locator('#ti-schet').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#ti-dt-show').first().click();
  await expect(page.locator('#ti-dt-karta').first()).toContainText('');
});

test('школьная страница: игры для детей онлайн', async ({ page }) => {
  await page.goto('shablony/igry-dlya-detey-onlayn/'); await expect(page.locator('#detig')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dg-prompt').first()).toContainText('Найди такую же картинку.');
  await page.locator('#dg-option-0').first().click();
  await expect(page.locator('#dg-feedback').first()).toContainText('Получилось!');
  await page.locator('#dg-age').first().selectOption('6');
  await page.locator('#dg-game').first().selectOption('count');
  await expect(page.locator('#dg-prompt').first()).toContainText('Сосчитай картинки');
});

test('школьная страница: калькулятор зарплаты', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-15T10:00:00');
  await page.goto('shablony/kalkulyator-zarplaty/'); await expect(page.locator('#zarpl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zp-result').first()).toContainText('На руки = 87 000');
  await page.locator('#zp-sum').first().fill('200000');
  await expect(page.locator('#zp-result').first()).toContainText('На руки = 174 000');
  await page.locator('#zp-mode').first().selectOption('net');
  await page.locator('#zp-sum').first().fill('87000');
  await expect(page.locator('#zp-result').first()).toContainText('Оклад = 100 000');
});

test('школьная страница: рисовалка онлайн', async ({ page }) => {
  await page.goto('shablony/risovalka-onlayn/'); await expect(page.locator('#risov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ri-mode').first()).toContainText('Свободный рисунок');
  await page.locator('#ri-sym').first().selectOption('6');
  await page.locator('#ri-sym-go').first().click();
  await expect(page.locator('#ri-mode').first()).toContainText('Симметрия: 6 лучей');
  await page.locator('#ri-free').first().click();
  await expect(page.locator('#ri-mode').first()).toContainText('Свободный рисунок');
});

test('школьная страница: тесты по английскому языку', async ({ page }) => {
  await page.goto('shablony/testy-po-angliyskomu-yazyku/'); await expect(page.locator('#testan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ta-ur-meta').first()).toContainText('Вопрос 1 из 30');
  await page.locator('#ta-tr-start').first().click();
  await expect(page.locator('#ta-tr-meta').first()).toContainText('Вопрос 1 из');
  await page.locator('#ta-kr-var').first().selectOption('3');
  await expect(page.locator('#ta-kr-info').first()).toContainText('3 варианта');
  await expect(page.locator('#ta-gl-schet').first()).toContainText('Проверено: 0, верно: 0');
});

test('школьная страница: калькулятор алиментов 2026–2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-alimentov/'); await expect(page.locator('#alim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#al-zp-itogo').first()).toContainText('400');
  await page.locator('#al-dohod').first().fill('100000');
  await page.locator('#al-detey').first().selectOption('3');
  await expect(page.locator('#al-zp-itogo').first()).toContainText('500');
  await expect(page.locator('#al-tv-itogo').first()).toContainText('620');
  await page.locator('#al-tv-pm-new').first().fill('20000');
  await expect(page.locator('#al-tv-itogo').first()).toContainText('20');
});

test('школьная страница: калькулятор бетона', async ({ page }) => {
  await page.goto('shablony/kalkulyator-betona/'); await expect(page.locator('#beton')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bn-volume').first()).toContainText('К заказу = 10,08 м³');
  await page.locator('#bn-d-h').first().fill('0,25');
  await expect(page.locator('#bn-volume').first()).toContainText('К заказу = 12,6 м³');
  await page.locator('#bn-reserve').first().fill('0');
  await expect(page.locator('#bn-volume').first()).toContainText('К заказу = 12 м³');
});

test('школьная страница: тесты по биологии', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii/'); await expect(page.locator('#testbio')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tb-start').first()).toContainText('Новый тест');
  await page.locator('#tb-topic').first().selectOption('cell');
  await page.locator('#tb-count').first().selectOption('20');
  await page.locator('#tb-start').first().click();
  await expect(page.locator('#tb-progress').first()).toContainText('Вопрос 1 из 20');
});

test('школьная страница: калькулятор декретных', async ({ page }) => {
  await page.goto('shablony/kalkulyator-dekretnyh/'); await expect(page.locator('#dekret')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dk-otvet-bir').first()).toContainText('499 300,20 руб.');
  await page.locator('#dk-dni').first().selectOption('156');
  await expect(page.locator('#dk-otvet-bir').first()).toContainText('556 363,08 руб.');
  await page.locator('#dk-stazh').first().check();
  await expect(page.locator('#dk-otvet-bir').first()).toContainText('148 401,24 руб.');
  await page.locator('#dk-d1').first().fill('0');
  await expect(page.locator('#dk-otvet-bir').first()).toContainText('148 401,24 руб.');
});

test('школьная страница: тесты по географии 5–9 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii/'); await expect(page.locator('#testgeo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tg-test-otvet').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#tg-tema').first().selectOption('voda');
  await expect(page.locator('#tg-test-otvet').first()).toContainText('Вода на Земле');
  await page.locator('#tg-r-nomer').first().fill('4');
  await expect(page.locator('#tg-r-otvet').first()).toContainText('Задача 4 из 40');
});

test('школьная страница: тесты по обществознанию 6–11 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-obshchestvoznaniyu/'); await expect(page.locator('#testobsh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tq-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#tq-tema').first().selectOption('ekonomika');
  await expect(page.locator('#tq-pole').first()).toContainText('Экономика и рынок');
  await page.locator('#tq-kol').first().selectOption('20');
  await expect(page.locator('#tq-pole').first()).toContainText('Вопрос 1 из 20');
  await page.locator('#tq-start').first().click();
  await expect(page.locator('#tq-pole').first()).toContainText('Вопрос 1 из 20');
});

test('школьная страница: калькулятор плитки: пол и стены', async ({ page }) => {
  await page.goto('shablony/kalkulyator-plitki/'); await expect(page.locator('#plitka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pk-otvet1').first()).toContainText('40 плиток');
  await page.locator('#pk-zapas').first().fill('15');
  await expect(page.locator('#pk-otvet1').first()).toContainText('42 плитки');
  await page.locator('#pk-sposob').first().selectOption('diagonal');
  await expect(page.locator('#pk-otvet1').first()).toContainText('подрезка');
  await expect(page.locator('#pk-otvet2').first()).toContainText('Затирка:');
  await expect(page.locator('#pk-otvet3').first()).toContainText('От угла:');
  await expect(page.locator('#pk-otvet5').first()).toContainText('Всего:');
});

test('школьная страница: тесты по информатике: 7–11 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-informatike/'); await expect(page.locator('#testinf')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tk-schet').first()).toContainText('Вопрос 1 из 10');
  await expect(page.locator('#tk-zbox').first()).toContainText('Задача № 1');
  await page.locator('#tk-skolko').first().selectOption('20');
  await expect(page.locator('#tk-schet').first()).toContainText('Вопрос 1 из 20');
  await page.locator('#tk-zshow').first().click();
  await expect(page.locator('#tk-zbox').first()).toContainText('Ответ:');
});

test('школьная страница: тест на эрудицию', async ({ page }) => {
  await page.goto('shablony/test-na-erudiciyu/'); await expect(page.locator('#erud')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#er-ready').first()).toContainText('Готовы?');
  await page.locator('#er-start').first().click();
  await expect(page.locator('#er-game').first()).toContainText('Вопрос 1 из 20');
  await page.locator('#er-game [data-answer="0"]').first().click();
  await expect(page.locator('#er-game').first()).toContainText('Следующий вопрос');
  await page.locator('#er-next').first().click();
  await expect(page.locator('#er-game').first()).toContainText('Вопрос 2 из 20');
});

test('школьная страница: найди отличия онлайн', async ({ page }) => {
  await page.goto('shablony/naydi-otlichiya-onlayn/'); await expect(page.locator('#otlonl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ot-status').first()).toContainText('Найдено:');
  await page.locator('#ot-level').first().selectOption('7');
  await page.locator('#ot-new').first().click();
  await page.locator('#ot-hint').first().click();
  await expect(page.locator('#ot-status').first()).toContainText('Найдено: 1 из 7');
});

test('школьная страница: проект «моя школа», 1 класс', async ({ page }) => {
  await page.goto('shablony/proekt-moya-shkola/'); await expect(page.locator('#moshk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ms-page-info').first()).toContainText('Страница 1 из 8');
  await page.locator('#ms-imya').first().fill('Лена');
  await page.locator('#ms-shkola').first().fill('Школа № 7');
  await expect(page.locator('#ms-rasskaz-text').first()).toContainText('Лена');
  await page.locator('#ms-rasskaz-len').first().selectOption('5');
  await expect(page.locator('#ms-rasskaz-text').first()).toContainText('школа № 7');
});

test('школьная страница: как помочь птицам зимой, 2 класс', async ({ page }) => {
  await page.goto('shablony/kak-pomoch-pticam-zimoy/'); await expect(page.locator('#ptizim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pz-itog-stroka').first()).toContainText('Готово: 7 страниц А4');
  await page.locator('#pz-imya').first().fill('Лена');
  await expect(page.locator('#pz-itog-stroka').first()).toContainText('Лена, 2 класс');
  await page.locator('#pz-dlina').first().selectOption('5');
  await expect(page.locator('#pz-rasskaz-schet').first()).toContainText('предложений: 5');
  await page.locator('#pz-eda-tip').first().selectOption('nelzya');
  await expect(page.locator('#pz-eda-schet').first()).toContainText(': 14');
});

test('школьная страница: проект «моя малая родина»', async ({ page }) => {
  await page.goto('shablony/proekt-moya-malaya-rodina/'); await expect(page.locator('#maloro')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mr-ready').first()).toContainText('Готовый проект: 8 листов');
  await page.locator('#mr-kind').first().selectOption('selo');
  await page.locator('#mr-place').first().fill('Рассвет');
  await expect(page.locator('#mr-story').first()).toContainText('Я живу в селе Рассвет');
  await page.locator('#mr-format').first().selectOption('one');
  await expect(page.locator('#mr-ready').first()).toContainText('Готовый проект: 1 лист');
});

test('школьная страница: разнообразие природы родного края', async ({ page }) => {
  await page.goto('shablony/proekt-raznoobrazie-prirody/'); await expect(page.locator('#raznop')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rp-region-display').first()).toContainText('Московская область');
  await page.locator('#rp-region').first().selectOption('74');
  await expect(page.locator('#rp-region-display').first()).toContainText('Новосибирская область');
  await page.locator('#rp-imya').first().fill('Лена');
  await expect(page.locator('#rp-preview').first()).toContainText('Лена');
  await page.locator('#rp-count').first().selectOption('5');
  await expect(page.locator('#rp-speech-text').first()).toContainText('Новосибирская область');
});

test('школьная страница: темы проектов для 1–4 класса', async ({ page }) => {
  await page.goto('shablony/temy-proektov/'); await expect(page.locator('#temypr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tp-podbor-schet').first()).toContainText('Найдено: 80 тем.');
  await page.locator('#tp-klass').first().selectOption('1');
  await expect(page.locator('#tp-podbor-schet').first()).toContainText('Найдено: 80 тем.');
  await page.locator('#tp-bez').first().check();
  await page.locator('#tp-vved-dlina').first().selectOption('korotko');
  await page.locator('#tp-vved-pochemu').first().fill('люблю природу');
  await expect(page.locator('#tp-vved-status').first()).toContainText('');
});

test('школьная страница: рассказ о слове', async ({ page }) => {
  await page.goto('shablony/rasskaz-o-slove/'); await expect(page.locator('#rasslo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sl-ready').first()).toContainText('Слово: снег');
  await page.locator('#sl-word-choice').first().selectOption('хлеб');
  await expect(page.locator('#sl-ready').first()).toContainText('Слово: хлеб');
  await page.locator('#sl-name').first().fill('Лена');
  await expect(page.locator('#sl-ready').first()).toContainText('Слово: хлеб');
});

test('школьная страница: проект «красная книга россии»', async ({ page }) => {
  await page.goto('shablony/proekt-krasnaya-kniga-rossii/'); await expect(page.locator('#kkros')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-count').first()).toContainText('Готовый проект: 8 страниц');
  await page.locator('#kr-example2').first().click();
  await expect(page.locator('#kr-count').first()).toContainText('Готовый проект: 8 страниц');
});

test('школьная страница: калькулятор материнского капитала', async ({ page }) => {
  await page.goto('shablony/kalkulyator-materinskogo-kapitala/'); await expect(page.locator('#matkap')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mk-p-otvet').first()).toContainText('963 243,17');
  await page.locator('#mk-p-nomer').first().selectOption('1');
  await expect(page.locator('#mk-p-otvet').first()).toContainText('728 921,90');
  await page.locator('#mk-p-nomer').first().selectOption('2');
  await page.locator('#mk-p-poluchali').first().check();
  await expect(page.locator('#mk-p-otvet').first()).toContainText('234 321,27');
  await page.locator('#mk-i-rezhim').first().selectOption('srok');
  await expect(page.locator('#mk-i-otvet').first()).toContainText('Новый срок');
});

test('школьная страница: темы проектов для 5–9 класса', async ({ page }) => {
  await page.goto('shablony/temy-proektov-5-9-klass/'); await expect(page.locator('#tem59')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tk-podbor-schet').first()).toContainText('Найдено: 400 тем.');
  await page.locator('#tk-klass').first().selectOption('5');
  await expect(page.locator('#tk-podbor-schet').first()).toContainText('Найдено: 80 тем.');
  await page.locator('#tk-bez').first().check();
  await page.locator('#tk-vved-dlina').first().selectOption('korotko');
  await page.locator('#tk-vved-pochemu').first().fill('мне интересны наблюдения');
  await expect(page.locator('#tk-plan-otvet').first()).toContainText('1');
});

test('школьная страница: защита проекта: речь и таймер', async ({ page }) => {
  await page.goto('shablony/zashchita-proekta/'); await expect(page.locator('#zashpro')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zpr-rech-meta').first()).toContainText('Слов: ');
  await page.locator('#zpr-klass').first().selectOption('10-11');
  await page.locator('#zpr-minuty').first().selectOption('5');
  await expect(page.locator('#zpr-rech-meta').first()).toContainText('ориентир 5');
  await page.locator('#zpr-slaydy-min').first().selectOption('7');
  await expect(page.locator('#zpr-slaydy-itog').first()).toContainText('Слайдов: 12');
  await page.locator('#zpr-vopr-kat').first().selectOption('Цель');
  await expect(page.locator('#zpr-vopr-schet').first()).toContainText('Показано: 5 из 40');
});

test('школьная страница: как сделать книжку-малышку', async ({ page }) => {
  await page.goto('shablony/kak-sdelat-knizhku-malyshku/'); await expect(page.locator('#malysh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mk-result').first()).toContainText('8 страниц');
  await page.locator('#mk-tema').first().selectOption('rasteniya');
  await expect(page.locator('#mk-book').first()).toContainText('Берегите растения');
  await page.locator('#mk-hero').first().selectOption('lotus');
  await page.locator('#malysh summary', { hasText: 'Изменить текст' }).first().click();
  await page.locator('#mk-page').first().selectOption('3');
  await expect(page.locator('#mk-book').first()).toContainText('Лотос');
});

test('школьная страница: прожиточный минимум 2027', async ({ page }) => {
  await page.goto('shablony/prozhitochnyy-minimum-2027/'); await expect(page.locator('#pmin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pm-region-result').first()).toContainText('26 432');
  await page.locator('#pm-region-select').first().selectOption('Адыгея');
  await expect(page.locator('#pm-region-result').first()).toContainText('17 395');
  await page.locator('#pm-income').first().fill('864000');
  await expect(page.locator('#pm-family-result').first()).toContainText('24 000');
});

test('школьная страница: пени по налогам 2026–2027', async ({ page }) => {
  await page.goto('shablony/peni-po-nalogam/'); await expect(page.locator('#penal')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-otvet').first()).toContainText('7 046,67 руб.');
  await page.locator('#pn-kto').first().selectOption('fiz');
  await page.locator('#pn-summa').first().fill('30000');
  await page.locator('#pn-srok').first().fill('2026-12-01');
  await page.locator('#pn-oplata').first().fill('2026-12-31');
  await expect(page.locator('#pn-otvet').first()).toContainText('420,00 руб.');
});

test('школьная страница: калькулятор усн 2026–2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-usn/'); await expect(page.locator('#usn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#us-itog').first()).toContainText('86 610 руб.');
  await page.locator('#us-d-god').first().fill('3000000');
  await expect(page.locator('#us-itog').first()).toContainText('122 610 руб.');
  await page.locator('#us-obyekt').first().selectOption('dr');
  await expect(page.locator('#us-itog').first()).toContainText('261 392 руб.');
  await page.locator('#us-nds-t').first().fill('25000000');
  await expect(page.locator('#us-nds-itog').first()).toContainText('5 %');
});

test('школьная страница: мрот 2027: на руки и по регионам', async ({ page }) => {
  await page.goto('shablony/mrot-2027/'); await expect(page.locator('#mrot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mrot').first()).toContainText('28');
  await page.locator('#mr27-oklad').first().fill('25000');
  await expect(page.locator('#mr27-otvet-zp').first()).toContainText('Не хватает');
  await page.locator('#mr27-mesyac').first().selectOption('0');
  await expect(page.locator('#mr27-otvet-ch').first()).toContainText('241,13');
  await page.locator('#mr27-deti').first().selectOption('2');
  await expect(page.locator('#mr27-otvet-ndfl').first()).toContainText('25');
  await page.locator('#mr27-tr-pokazat').first().click();
});

test('школьная страница: расписание звонков', async ({ page }) => {
  await page.goto('shablony/raspisanie-zvonkov/'); await expect(page.locator('#zvonki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zk-otvet').first()).toContainText('14:30');
  await page.locator('[data-zg="u45-800"]').first().click();
  await expect(page.locator('#zk-otvet').first()).toContainText('14:35');
  await page.locator('[data-zg="kl1-35"]').first().click();
  await expect(page.locator('#zk-otvet').first()).toContainText('11:50');
  await page.locator('#zk-nachalo').first().fill('9:00');
  await expect(page.locator('#zk-otvet').first()).toContainText('9:35');
});

test('школьная страница: индексация пенсий 2027', async ({ page }) => {
  await page.goto('shablony/indeksaciya-pensiy-2027/'); await expect(page.locator('#indpen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ix-result').first()).toContainText('21 727,08');
  await page.locator('#ix-paid').first().fill('25000');
  await expect(page.locator('#ix-result').first()).toContainText('27 243,30');
  await page.locator('#ix-type').first().selectOption('social');
  await expect(page.locator('#ix-result').first()).toContainText('26 700,00');
});

test('школьная страница: калькулятор налогов 2026–2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-nalogov/'); await expect(page.locator('#nalogi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#na-otvet').first()).toContainText('342 000');
  await page.locator('#na-ndfl-dohod').first().fill('3000000');
  await expect(page.locator('#na-otvet').first()).toContainText('402 000');
  await page.locator('#na-vid').first().selectOption('npd');
  await expect(page.locator('#na-otvet').first()).toContainText('2 000');
  await page.locator('#na-sk-nalog').first().selectOption('usn-god-ul');
  await expect(page.locator('#na-sk-otvet').first()).toContainText('30.03.2026');
});

test('школьная страница: международная красная книга, 4 класс', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-mira/'); await expect(page.locator('#kkmira')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#km-schyot').first()).toContainText('Лист 1 из');
  await page.locator('#km-imya').first().fill('Оля Петрова');
  await page.locator('#km-po-materiku').first().click();
  await expect(page.locator('#km-note').first()).toContainText('Выбрано по одному виду');
  await page.locator('#km-next').first().click();
  await expect(page.locator('#km-schyot').first()).toContainText('Лист 2 из');
});

test('школьная страница: калькулятор патента ип 2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-patenta/'); await expect(page.locator('#patent')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pt-otvet').first()).toContainText('28');
  await page.locator('#pt-dohod').first().fill('2400000');
  await page.locator('#pt-rabotniki').first().check();
  await expect(page.locator('#pt-otvet').first()).toContainText('82');
  await page.locator('#pt-god').first().selectOption('2026');
  await expect(page.locator('#pt-otvet').first()).toContainText('2026');
});

test('школьная страница: проекты для 1 класса', async ({ page }) => {
  await page.goto('shablony/proekty-1-klass/'); await expect(page.locator('#pr1kl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#p1-rasskaz-gotov').first()).toContainText('Меня зовут Коля');
  await page.locator('#p1-predmet').first().selectOption('mat');
  await expect(page.locator('#p1-kartochki').first()).toContainText('Геометрия на моей кухне');
  await page.locator('#p1-imya').first().fill('Лена');
  await expect(page.locator('#p1-rasskaz-gotov').first()).toContainText('Меня зовут Лена');
  await page.locator('#p1-tr-dalshe').first().click();
  await expect(page.locator('#p1-trener-schet').first()).toContainText('Предложение 2 из 8');
});

test('школьная страница: школьные каникулы 2027', async ({ page }) => {
  await page.goto('shablony/kanikuly-2027/'); await expect(page.locator('#kanik')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kn-count').first()).toContainText('Учебных дней: 168');
  await page.locator('#kn-grade').first().selectOption('1');
  await expect(page.locator('#kn-count').first()).toContainText('Учебных дней: 162');
  await page.locator('#kn-system').first().selectOption('trimester');
  await expect(page.locator('#kn-count').first()).toContainText('Учебных дней: 161');
});

test('школьная страница: калькулятор военной пенсии 2026–2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-voennoy-pensii/'); await expect(page.locator('#voenpen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vp-otvet').first()).toContainText('30 371,35');
  await page.locator('#vp-period').first().selectOption('2026_do');
  await expect(page.locator('#vp-otvet').first()).toContainText('29 201,30');
  await page.locator('#vp-period').first().selectOption('2026_posle');
  await page.locator('#vp-vysluga').first().fill('32');
  await expect(page.locator('#vp-otvet').first()).toContainText('55 602,92');
  await page.locator('#vp-ipk').first().fill('50');
  await expect(page.locator('#vp-vtor-otvet').first()).toContainText('8 371,00');
});

test('школьная страница: проекты по английскому языку', async ({ page }) => {
  await page.goto('shablony/proekty-po-angliyskomu/'); await expect(page.locator('#proeng')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pe-otvet').first()).toContainText('Hello! My name is');
  await page.locator('#pe-tema').first().selectOption('g5-great-britain');
  await expect(page.locator('#pe-otvet').first()).toContainText('The United Kingdom lies on islands');
  await page.locator('#pe-city').first().fill('Томск');
  await page.locator('#pe-klass-filtr').first().selectOption('3');
  await page.locator('#pe-tr-ru').first().click();
  await expect(page.locator('#pe-tr-ru').first()).toContainText('Соединённое Королевство');
});

test('школьная страница: что изменится в 2027 году', async ({ page }) => {
  await page.goto('shablony/chto-izmenitsya-v-2027-godu/'); await expect(page.locator('#izm27')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iz-count').first()).toContainText('Подходит пунктов: 3');
  await page.locator('#iz-tag-car').first().check();
  await expect(page.locator('#iz-count').first()).toContainText('Подходит пунктов: 5');
  await page.locator('#iz-month').first().selectOption('3');
  await expect(page.locator('#iz-month-title').first()).toContainText('Март 2027');
});

test('школьная страница: сроки сдачи отчётности 2027', async ({ page }) => {
  await page.goto('shablony/sroki-sdachi-otchetnosti-2027/'); await expect(page.locator('#srokot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sr-otvet').first()).toContainText('26.04.2027');
  await page.locator('#sr-kto').first().selectOption('ooo');
  await page.locator('#sr-rab').first().check();
  await expect(page.locator('#sr-otvet').first()).toContainText('31.03.2027');
  await page.locator('#sr-data').first().fill('31.12.2027');
  await page.locator('#sr-tip').first().selectOption('nalog');
  await expect(page.locator('#sr-perenos-otvet').first()).toContainText('30 декабря 2027');
});

test('школьная страница: впр по математике 5 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-matematike-5-klass/'); await expect(page.locator('#vprma5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vm5-var-status').first()).toContainText('Вариант 1: задание 1 из 17');
  await page.locator('#vm5-variant').first().selectOption('1');
  await expect(page.locator('#vm5-var-status').first()).toContainText('Вариант 2: задание 1 из 17');
  await page.locator('#vm5-next').first().click();
  await expect(page.locator('#vm5-var-status').first()).toContainText('Вариант 2: задание 2 из 17');
  await page.locator('#vm5-new').first().click();
  await expect(page.locator('#vm5-var-status').first()).toContainText('Новый вариант');
});

test('школьная страница: впр по математике 6 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-matematike-6-klass/'); await expect(page.locator('#vprma6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vm6-summary').first()).toContainText('Набрано баллов:');
  await page.locator('#vm6-variant').first().selectOption('1');
  await page.locator('#vm6-new-var').first().click();
  await page.locator('#vm6-tab-train').first().click();
  await page.locator('#vm6-train-sel').first().selectOption('2.1');
  await page.locator('#vm6-tab-plan').first().click();
  await expect(page.locator('#vm6-plan-out').first()).toContainText('Темы для повторения:');
});

test('школьная страница: индивидуальный проект 9 и 10 класс', async ({ page }) => {
  await page.goto('shablony/individualnyy-proekt/'); await expect(page.locator('#indpro')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ip-topic-name').first()).not.toBeEmpty();
  await page.locator('#ip-subject').first().selectOption('Математика');
  await expect(page.locator('#ip-count').first()).toContainText('Подходит тем:');
  await page.locator('#ip-check-0').first().check();
  await expect(page.locator('#ip-check-count').first()).toContainText('Готово: 1 из 24');
});

test('школьная страница: впр 2027: расписание и баллы', async ({ page }) => {
  await page.goto('shablony/vpr-2027/'); await expect(page.locator('#vpr27')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#v27-my-result').first()).toContainText('3 работы');
  await page.locator('#v27-grade').first().selectOption('5');
  await expect(page.locator('#v27-my-result').first()).toContainText('4 работы');
  await page.locator('#v27-points').first().fill('14');
  await expect(page.locator('#v27-mark-result').first()).toContainText('Отметка: 5');
});

test('школьная страница: впр по математике 8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-matematike-8-klass/'); await expect(page.locator('#vprma8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vm8-itog').first()).toContainText('из 22 баллов');
  await page.locator('#vm8-v-ans').first().fill('1');
  await page.locator('#vm8-v-check').first().click();
  await expect(page.locator('#vm8-var-box').first()).toContainText('1 из 1');
  await page.locator('#vm8-tr-sel').first().selectOption('6');
  await expect(page.locator('#vm8-tr-box').first()).toContainText('Номер 6');
});

test('школьная страница: егэ по математике (база) 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-matematike-baza/'); await expect(page.locator('#egebaz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#eb-summary').first()).toContainText('Набрано баллов:');
  await page.locator('#eb-variant').first().selectOption('1');
  await page.locator('#eb-in-0').first().fill('8');
  await page.locator('#eb-check-all').first().click();
  await expect(page.locator('#eb-summary').first()).toContainText('Проверено заданий: 21 из 21');
});

test('школьная страница: впр по математике 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-matematike-7-klass/'); await expect(page.locator('#vprma7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vm7-summary').first()).toContainText('0 из 24');
  await page.locator('#vm7-check-all').first().click();
  await expect(page.locator('#vm7-summary').first()).toContainText('Проверено заданий: 19 из 19');
  await page.locator('#vm7-tab-train').first().click();
  await page.locator('#vm7-train-sel').first().selectOption('17');
  await expect(page.locator('#vm7-train-box').first()).toContainText('Медиана');
});

test('школьная страница: расписание огэ и егэ 2027', async ({ page }) => {
  await page.goto('shablony/raspisanie-oge-ege-2027/'); await expect(page.locator('#rasoge')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ro-my-result').first()).toContainText('2 даты в списке');
  await page.locator('#ro-kind').first().selectOption('ege');
  await expect(page.locator('#ro-my-result').first()).toContainText('04.06.2027');
  await page.locator('#ro-sub-chem').first().check();
  await expect(page.locator('#ro-my-result').first()).toContainText('01.06.2027');
  await page.locator('#ro-tr-case').first().selectOption('one');
  await expect(page.locator('#ro-tr-result').first()).toContainText('01.07.2027');
});

test('школьная страница: впр по информатике 8 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-informatike-8-klass/'); await expect(page.locator('#vprinf8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vi8-summary').first()).toContainText('Набрано баллов:');
  await page.locator('#vi8-tab-truth').first().click();
  await page.locator('#vi8-tt-in').first().fill('A И B');
  await expect(page.locator('#vi8-tt-out').first()).toContainText('Истинных строк (1): 1');
  await page.locator('#vi8-tab-convert').first().click();
  await page.locator('#vi8-cv-in').first().fill('156');
  await expect(page.locator('#vi8-cv-out').first()).toContainText('10011100');
});

test('школьная страница: огэ по информатике 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-informatike/'); await expect(page.locator('#ogeinf')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oi-summary').first()).toContainText('Набрано баллов: 0 из 21');
  await page.locator('#oi-in-0').first().fill('120');
  await page.locator('#oi-check-all').first().click();
  await expect(page.locator('#oi-summary').first()).toContainText('Набрано баллов: 1 из 21');
  await page.locator('#oi-tab-train').first().click();
  await page.locator('#oi-train-sel').first().selectOption('10');
});

test('школьная страница: огэ по математике 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-matematike/'); await expect(page.locator('#ogemat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#om-tr-schet').first()).toContainText('Решите и запишите ответ');
  await page.locator('#om-tr-input').first().fill('0,6875');
  await page.locator('#om-tr-proverit').first().click();
  await expect(page.locator('#om-tr-itog').first()).toContainText('Верно!');
  await page.locator('#om-plan-cel').first().selectOption('5');
  await expect(page.locator('#om-plan-otvet').first()).toContainText('от 22 баллов');
});

test('школьная страница: егэ по математике 2027 (профиль)', async ({ page }) => {
  await page.goto('shablony/ege-po-matematike-profil/'); await expect(page.locator('#egeprof')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ep-summary').first()).toContainText('0 из 32');
  await page.locator('#ep-in-0').first().fill('5');
  await page.locator('.egepf-chk[data-idx="0"]').first().click();
  await expect(page.locator('#ep-summary').first()).toContainText('1 из 32');
  await page.locator('#ep-tab-train').first().click();
  await page.locator('#ep-train-sel').first().selectOption('7');
  await page.locator('#ep-tab-plan').first().click();
  await expect(page.locator('#ep-plan-out').first()).toContainText('70 тестовых баллов');
});

test('школьная страница: огэ по физике 2027: варианты', async ({ page }) => {
  await page.goto('shablony/oge-po-fizike/'); await expect(page.locator('#ogefiz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#of-summary').first()).toContainText('39 баллов');
  await page.locator('#of-in-0').first().fill('231');
  await page.locator('#of-card-0 .ogefz-chk').first().click();
  await expect(page.locator('#of-summary').first()).toContainText('Набрано:');
  await page.locator('#of-tab-train').first().click();
  await expect(page.locator('#of-train-box').first()).toContainText('Выберите номер');
  await page.locator('#of-tab-plan').first().click();
  await expect(page.locator('#of-plan-out').first()).toContainText('Цель:');
});

test('школьная страница: впр по физике 7 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-fizike-7-klass/'); await expect(page.locator('#vprfiz7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vf7-summary').first()).toContainText('0 из 18');
  await page.locator('#vf7-in-0').first().fill('120');
  await page.locator('#vf7-card-0 .vfzsm-chk').first().click();
  await expect(page.locator('#vf7-summary').first()).toContainText('1 из 18');
  await page.locator('#vf7-tab-train').first().click();
  await expect(page.locator('#vf7-train-box').first()).toContainText('Задание 1');
  await page.locator('#vf7-tab-plan').first().click();
  await expect(page.locator('#vf7-plan-out').first()).toContainText('Цель: отметка');
});

test('школьная страница: егэ по информатике 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-informatike/'); await expect(page.locator('#egeinf')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ei-summary').first()).toContainText('Максимум за вариант: 29');
  await page.locator('#ei-tab-train').first().click();
  await expect(page.locator('#ei-train-box').first()).toContainText('Выберите номер и решите задачу');
  await page.locator('#ei-tab-plan').first().click();
  await expect(page.locator('#ei-plan-out').first()).toContainText('Цель: 80 тестовых баллов');
});

test('школьная страница: впр по физике 8 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-fizike-8-klass/'); await expect(page.locator('#vprfiz8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vf8-summary').first()).toContainText('Решите задания');
  await page.locator('#vf8-check-all').first().click();
  await expect(page.locator('#vf8-summary').first()).toContainText('Проверено заданий: 10 из 10');
  await page.locator('#vf8-tab-train').first().click();
  await expect(page.locator('#vf8-train-box').first()).toContainText('Номер 1.');
  await page.locator('#vf8-tab-plan').first().click();
  await expect(page.locator('#vf8-plan-out').first()).toContainText('План на 6 недель');
});

test('школьная страница: огэ по биологии 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-biologii/'); await expect(page.locator('#ogebio')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ob-var-summary').first()).toContainText('Проверено: 0 из 26');
  await page.locator('#ob-ans-0').first().fill('1');
  await page.locator('[data-ob-chk="0"]').first().click();
  await expect(page.locator('#ob-var-summary').first()).toContainText('Проверено заданий: 1 из 26');
  await page.locator('[data-ob-tab="plan"]').first().click();
  await page.locator('#ob-plan-goal').first().selectOption('prof');
  await expect(page.locator('#ob-plan-out').first()).toContainText('33 б.');
});

test('школьная страница: огэ по обществознанию 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-obshchestvoznaniyu/'); await expect(page.locator('#ogeobs')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oo-summary').first()).toContainText('0 из 32');
  await page.locator('#oo-in-1').first().fill('политическая');
  await page.locator('#oo-check-all').first().click();
  await expect(page.locator('#oo-summary').first()).toContainText('1 из 32');
  await page.locator('#oo-tab-train').first().click();
  await expect(page.locator('#oo-train-box').first()).toContainText('Проверить');
  await page.locator('#oo-tab-plan').first().click();
  await expect(page.locator('#oo-plan-out').first()).toContainText('недел');
});

test('школьная страница: огэ по географии 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-geografii/'); await expect(page.locator('#ogegeo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#og-summary').first()).toContainText('Набрано баллов:');
  await page.locator('#og-tab-train').first().click();
  await expect(page.locator('#og-train-box').first()).toContainText('Задание 1');
  await page.locator('#og-tab-tools').first().click();
  await page.locator('#og-sc-m').first().fill('200');
  await expect(page.locator('#og-sc-out').first()).toContainText('700 м');
});

test('школьная страница: баллы огэ 2027', async ({ page }) => {
  await page.goto('shablony/kalkulyator-ballov-oge/'); await expect(page.locator('#ogebal')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#og-otvet').first()).toContainText('Отметка по шкале 2026: 4');
  await page.locator('#og-ball').first().fill('22');
  await expect(page.locator('#og-otvet').first()).toContainText('Отметка по шкале 2026: 5');
  await page.locator('#og-ball').first().fill('18');
  await page.locator('#og-uslovie').first().fill('1');
  await expect(page.locator('#og-otvet').first()).toContainText('Отметка по шкале 2026: 2');
});

test('школьная страница: впр по биологии 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-biologii-7-klass/'); await expect(page.locator('#vprbio7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vb7-summary').first()).toContainText('из 42');
  await page.locator('#vb7-var-sel').first().selectOption('1');
  await page.locator('#vb7-in-0').first().fill('голосеменные');
  await page.locator('#vb7-card-0 .vbsem-chk').first().click();
  await expect(page.locator('#vb7-summary').first()).toContainText('Проверено пунктов: 1 из 26');
  await page.locator('#vb7-tab-plan').first().click();
  await expect(page.locator('#vb7-plan-out').first()).toContainText('Цель «4»');
});

test('школьная страница: впр по биологии 6 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-biologii-6-klass/'); await expect(page.locator('#vprbio6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vb6-otvet').first()).toContainText('Проверено 0 из 26 пунктов');
  await page.locator('#vb6-inp-0').first().fill('фотосинтез');
  await page.locator('#vb6-check-all').first().click();
  await expect(page.locator('#vb6-otvet').first()).toContainText('Проверено 16 из 26 пунктов');
});

test('школьная страница: впр по биологии 5 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-biologii-5-klass/'); await expect(page.locator('#vprbio5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vb5-summary').first()).toContainText('Набрано баллов: 0 из 40');
  await page.locator('#vb5-tab-train').first().click();
  await expect(page.locator('#vb5-train-box').first()).toContainText('Задание 1');
  await page.locator('#vb5-tab-plan').first().click();
  await expect(page.locator('#vb5-plan-out').first()).toContainText('Темы для повторения:');
});

test('школьная страница: впр по географии 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-geografii-7-klass/'); await expect(page.locator('#vprgeo7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vg7-summary').first()).toContainText('0 из 18');
  await page.locator('#vg7-variant').first().selectOption('1');
  await page.locator('#vg7-tab-train').first().click();
  await page.locator('#vg7-train-sel').first().selectOption('14');
  await expect(page.locator('#vg7-train-box').first()).toContainText('Расчёт плотности населения');
});

test('школьная страница: проект «семья слов», 3 класс', async ({ page }) => {
  await page.goto('shablony/proekt-semya-slov/'); await expect(page.locator('#semslo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ss-proj-info').first()).toContainText('Корень -лес-');
  await page.locator('#ss-proj-root').first().selectOption('sneg');
  await expect(page.locator('#ss-proj-info').first()).toContainText('г / ж');
  await page.locator('#ss-proj-vid').first().selectOption('cvetok');
  await expect(page.locator('#ss-proj-story').first()).toContainText('цветке');
  await page.locator('#ss-proj-name').first().fill('Лена');
  await expect(page.locator('#ss-proj-story').first()).toContainText('Лена');
});

test('школьная страница: возьмём под защиту, 2 класс', async ({ page }) => {
  await page.goto('shablony/vozmem-pod-zashchitu/'); await expect(page.locator('#podzas')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vz-status').first()).toContainText('Выбрано: 4 вида.');
  await page.locator('#vz-imya').first().fill('Петя и Оля');
  await page.locator('#vz-mesto').first().fill('город Сосновый');
  await page.locator('#vz-format').first().selectOption('knizhka');
  await expect(page.locator('#vz-status').first()).toContainText('складная книжка из 1 листа');
  await page.locator('#vz-dlina').first().selectOption('12');
  await expect(page.locator('#vz-rasskaz').first()).toContainText('12.');
});

test('школьная страница: впр по биологии 8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-biologii-8-klass/'); await expect(page.locator('#vprbio8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vb8-summary').first()).toContainText('45 баллов');
  await page.locator('#vb8-in-0').first().fill('2');
  await page.locator('#vb8-card-0 .vbvos-chk').first().click();
  await expect(page.locator('#vb8-card-0 .vbvos-res').first()).toContainText('Баллы:');
  await page.locator('#vb8-tab-train').first().click();
  await expect(page.locator('#vb8-train-box').first()).toContainText('Задание');
});

test('школьная страница: впр по истории 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-istorii-7-klass/'); await expect(page.locator('#vprist7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vi7-summary').first()).toContainText('Проверено: 0 из 10');
  await page.locator('#vi7-in-0').first().fill('1543');
  await page.locator('#vi7-card-0 .visem-chk').first().click();
  await expect(page.locator('#vi7-card-0').first()).toContainText('Верно!');
  await page.locator('#vi7-tab-plan').first().click();
  await expect(page.locator('#vi7-plan-out').first()).toContainText('Цель:');
});

test('школьная страница: впр по географии 5 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-geografii-5-klass/'); await expect(page.locator('#vprgeo5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vg5-summary').first()).toContainText('Набрано баллов:');
  await page.locator('#vg5-variant').first().selectOption('1');
  await expect(page.locator('#vg5-summary').first()).toContainText('Проверено заданий: 0 из 16');
  await page.locator('#vg5-tab-train').first().click();
  await expect(page.locator('#vg5-train-box').first()).toContainText('Выберите номер и решите задачу');
  await page.locator('#vg5-tab-dist').first().click();
  await page.locator('#vg5-d2').first().fill('50');
  await expect(page.locator('#vg5-dist-out').first()).toContainText('3330 км');
});

test('школьная страница: творческий проект по технологии', async ({ page }) => {
  await page.goto('shablony/tvorcheskiy-proekt-po-tehnologii/'); await expect(page.locator('#tvorpro')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tt-cost-out').first()).toContainText('245');
  await page.locator('#tt-imya').first().fill('Оля');
  await page.locator('#tt-klass').first().selectOption('7');
  await page.locator('#tt-vid').first().selectOption('plastik');
  await expect(page.locator('#tt-proekt-out').first()).toContainText('Материалы');
  await page.locator('#tt-cena-mag').first().fill('600');
  await expect(page.locator('#tt-cost-out').first()).toContainText('355');
  await expect(page.locator('#tt-vybor-out').first()).toContainText('Вариант 1');
});

test('школьная страница: впр по истории 5 класс', async ({ page }) => {
  await page.goto('shablony/vpr-po-istorii-5-klass/'); await expect(page.locator('#vprist5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vi5-summary').first()).toContainText('из 18');
  await page.locator('#vi5-in-0-0').first().fill('2');
  await page.locator('#vi5-in-0-1').first().fill('8');
  await page.locator('#vi5-card-0 .vipya-chk').first().click();
  await expect(page.locator('#vi5-card-0').first()).toContainText('Верно!');
  await page.locator('#vi5-tab-timeline').first().click();
  await expect(page.locator('#vi5-tl-out').first()).toContainText('2799 лет');
});

test('школьная страница: впр 5 класс 2027: все предметы', async ({ page }) => {
  await page.goto('shablony/vpr-5-klass/'); await expect(page.locator('#vprkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vkls-schet').first()).toContainText('Отвечено: 0 из 16');
  await page.locator('#vkls-proverit').first().click();
  await expect(page.locator('#vkls-itog').first()).toContainText('Верно 0 из 16');
  await page.locator('#vkls-nedel').first().selectOption('4');
  await expect(page.locator('#vkls-plan').first()).toContainText('4 недели');
});

test('школьная страница: впр 6 класс 2027: все предметы', async ({ page }) => {
  await page.goto('shablony/vpr-6-klass/'); await expect(page.locator('#vprkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vkls-schet').first()).toContainText('Отвечено: 0 из 16');
  await page.locator('#vkls-proverit').first().click();
  await expect(page.locator('#vkls-itog').first()).toContainText('Верно 0 из 16');
  await page.locator('#vkls-nedel').first().selectOption('4');
  await expect(page.locator('#vkls-plan').first()).toContainText('4 недели');
});

test('школьная страница: впр 7 класс 2027: все предметы', async ({ page }) => {
  await page.goto('shablony/vpr-7-klass/'); await expect(page.locator('#vprkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vkls-schet').first()).toContainText('Отвечено: 0 из 16');
  await page.locator('#vkls-proverit').first().click();
  await expect(page.locator('#vkls-itog').first()).toContainText('Верно 0 из 16');
  await page.locator('#vkls-nedel').first().selectOption('4');
  await expect(page.locator('#vkls-plan').first()).toContainText('4 недели');
});

test('школьная страница: впр 8 класс 2027: все предметы', async ({ page }) => {
  await page.goto('shablony/vpr-8-klass/'); await expect(page.locator('#vprkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vkls-schet').first()).toContainText('Отвечено: 0 из 16');
  await page.locator('#vkls-proverit').first().click();
  await expect(page.locator('#vkls-itog').first()).toContainText('Верно 0 из 16');
  await page.locator('#vkls-nedel').first().selectOption('4');
  await expect(page.locator('#vkls-plan').first()).toContainText('4 недели');
});

test('школьная страница: впр по географии 6 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-geografii-6-klass/'); await expect(page.locator('#vprgeo6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vg6-summary').first()).toContainText('Решено заданий: 0 из 16');
  await page.locator('#vg6-var-sel').first().selectOption('1');
  await page.locator('#vg6-tab-temp').first().click();
  await page.locator('#vg6-temp-in').first().fill('-6 -2 0 4 9');
  await expect(page.locator('#vg6-temp-out').first()).toContainText('Амплитуда = 15');
});

test('школьная страница: заповедники и парки: проект', async ({ page }) => {
  await page.goto('shablony/proekt-zapovedniki-rossii/'); await expect(page.locator('#zapov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zp-predprosmotr').first()).toContainText('Баргузинский заповедник');
  await page.locator('#zp-imya').first().fill('Миша и Катя');
  await expect(page.locator('#zp-predprosmotr').first()).toContainText('Миша и Катя');
  await page.locator('#zp-dlina').first().selectOption('5');
  await expect(page.locator('#zp-rasskaz-out').first()).toContainText('5.');
  await page.locator('#zp-kviz-next').first().click();
  await expect(page.locator('#zp-kviz-schet').first()).toContainText('Вопрос 2 из 40');
});

test('школьная страница: богатства, отданные людям', async ({ page }) => {
  await page.goto('shablony/bogatstva-otdannye-lyudyam/'); await expect(page.locator('#bogat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bl-itog').first()).toContainText('Николай Иванович Пирогов');
  await page.locator('#bl-uchenik').first().fill('Лена');
  await page.locator('#bl-chelovek').first().selectOption('lomonosov');
  await expect(page.locator('#bl-itog').first()).toContainText('Михаил Васильевич Ломоносов');
  await page.locator('#bl-dlina').first().selectOption('5');
  await expect(page.locator('#bl-rasskaz').first()).toContainText('1711');
  await page.locator('#bl-filtr-poisk').first().fill('пенициллин');
  await expect(page.locator('#bl-tablica-body').first()).toContainText('Ермольева');
});

test('школьная страница: впр по географии 8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-geografii-8-klass/'); await expect(page.locator('#vprgeo8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vg8-summary').first()).toContainText('Набрано баллов: 0 из 19');
  await page.locator('#vg8-tab-train').first().click();
  await expect(page.locator('#vg8-train-box').first()).toContainText('Выберите номер и решите задачу');
  await page.locator('#vg8-tab-plan').first().click();
  await expect(page.locator('#vg8-plan-out').first()).toContainText('Цель: отметка');
  await page.locator('#vg8-tab-variant').first().click();
  await page.locator('#vg8-variant').first().selectOption('1');
  await expect(page.locator('#vg8-summary').first()).toContainText('Проверено заданий: 0 из 16');
});

test('школьная страница: впр по истории 6 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-istorii-6-klass/'); await expect(page.locator('#vprist6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vi6-summary').first()).toContainText('Проверьте хотя бы одно задание');
  await page.locator('#vi6-tab-train').first().click();
  await expect(page.locator('#vi6-train-stat').first()).toContainText('Выберите ответ');
  await page.locator('#vi6-tab-plan').first().click();
  await expect(page.locator('#vi6-plan-out').first()).toContainText('Цель:');
});

test('школьная страница: впр по русскому языку 5 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-russkomu-yazyku-5-klass/'); await expect(page.locator('#vpru5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr5-summary').first()).toContainText('35');
  await page.locator('#vr5-tab-train').first().click();
  await page.locator('#vr5-train-sel').first().selectOption('6');
  await page.locator('#vr5t-auto').first().fill('10');
  await page.locator('#vr5-train-check').first().click();
  await expect(page.locator('#vr5-train-body').first()).toContainText('Верно!');
});

test('школьная страница: впр по русскому языку 6 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-russkomu-yazyku-6-klass/'); await expect(page.locator('#vpru6')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr6-status').first()).toContainText('Вариант 1 · Задание 1 из 11');
  await page.locator('#vr6-jump').first().selectOption('3');
  await page.locator('#vr6-answer').first().fill('бор');
  await page.locator('#vr6-check').first().click();
  await expect(page.locator('#vr6-result').first()).toContainText('Верно: 1 из 1');
  await page.locator('#vr6-finish').first().click();
  await expect(page.locator('#vr6-summary').first()).toContainText('Итог варианта:');
});

test('школьная страница: впр по истории 8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-istorii-8-klass/'); await expect(page.locator('#vprist8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vi8-summary').first()).toContainText('Проверено заданий: 0 из 10');
  await page.locator('#vi8-variant-select').first().selectOption('1');
  await expect(page.locator('#vi8-task-0').first()).toContainText('Ништадтского мира');
  await page.locator('#vi8-tab-plan').first().click();
  await expect(page.locator('#vi8-plan-out').first()).toContainText('Какие номера учить первыми');
});

test('школьная страница: впр по русскому языку 8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-russkomu-yazyku-8-klass/'); await expect(page.locator('#vpru8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr8-live').first()).toContainText('Вариант 1');
  await page.locator('#vr8-next').first().click();
  await expect(page.locator('#vr8-task-title').first()).toContainText('Задание 2 из 12');
  await page.locator('#vr8-v-f0').first().fill('согласование');
  await page.locator('#vr8-v-f1').first().fill('стол из дерева');
  await page.locator('#vr8-check').first().click();
  await expect(page.locator('#vr8-res').first()).toContainText('Баллы: 1 из 1');
});

test('школьная страница: впр по русскому языку 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-russkomu-yazyku-7-klass/'); await expect(page.locator('#vpru7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vr7-summary').first()).toContainText('Баллы: 0 из 35');
  await page.locator('#vr7-tab-one').first().click();
  await page.locator('#vr7-one-num').first().selectOption('6');
  await expect(page.locator('#vr7-one-score').first()).toContainText('Верно: 0 из 0');
  await page.locator('#vr7-tab-plan').first().click();
  await expect(page.locator('#vr7-plan-out').first()).toContainText('Выберите хотя бы одно задание');
});

test('школьная страница: итоговое собеседование 2027', async ({ page }) => {
  await page.goto('shablony/itogovoe-sobesedovanie/'); await expect(page.locator('#itsob')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#is-score-result').first()).toContainText('11 из 17');
  await page.locator('#is-score-phrases').first().fill('10');
  await expect(page.locator('#is-score-result').first()).toContainText('12 из 17');
  await page.locator('#is-score-d4').first().check();
  await expect(page.locator('#is-score-result').first()).toContainText('13 из 17');
  await page.locator('#is-variant').first().selectOption('2');
  await expect(page.locator('#is-stage').first()).toContainText('Сергей Королёв');
});

test('школьная страница: огэ по химии 2027: варианты', async ({ page }) => {
  await page.goto('shablony/oge-po-himii/'); await expect(page.locator('#ogehim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oh-summary').first()).toContainText('38 баллов');
  await page.locator('#oh-tab-train').first().click();
  await page.locator('#oh-train-sel').first().selectOption('18');
  await page.locator('#oh-train-in').first().fill('35');
  await page.locator('#oh-train-chk').first().click();
  await expect(page.locator('#oh-train-res').first()).toContainText('Верно!');
});

test('школьная страница: огэ по русскому языку 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-russkomu-yazyku/'); await expect(page.locator('#ogerus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#or-summary').first()).toContainText('0 из 11');
  await page.locator('#or-v-ans-2').first().fill('13');
  await page.locator('#or-variant-body [data-action=\'check\'][data-n=\'2\']').first().click();
  await expect(page.locator('#or-v-res-2').first()).toContainText('Верно');
  await page.locator('#or-plan-iz').first().fill('5');
  await expect(page.locator('#or-plan-result').first()).toContainText('21 из 38');
});

test('школьная страница: егэ по биологии 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-biologii/'); await expect(page.locator('#egebio')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#eb-prim-out').first()).toContainText('70 тестовых');
  await page.locator('#eb-prim').first().fill('15');
  await expect(page.locator('#eb-prim-out').first()).toContainText('36 тестовых');
  await page.locator('#eb-var-new').first().click();
  await expect(page.locator('#eb-var-box').first()).toContainText('Задание 1');
  await page.locator('#eb-pl-target').first().selectOption('80');
  await expect(page.locator('#eb-pl-out').first()).toContainText('45 из 57');
});

test('школьная страница: егэ по химии 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-himii/'); await expect(page.locator('#egehim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#eh-summary').first()).toContainText('В варианте 34 задания');
  await page.locator('#eh-tab-train').first().click();
  await page.locator('#eh-train-sel').first().selectOption('26');
  await page.locator('#eh-train-in').first().fill('10');
  await page.locator('#eh-train-chk').first().click();
  await expect(page.locator('#eh-train-res').first()).toContainText('Верно!');
});

test('школьная страница: егэ по географии 2027: варианты', async ({ page }) => {
  await page.goto('shablony/ege-po-geografii/'); await expect(page.locator('#egegeo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#eg2-summary').first()).toContainText('Всего заданий: 29');
  await page.locator('#eg2-ans-0').first().fill('Колумбия');
  await page.locator('#eg2-check-all').first().click();
  await expect(page.locator('#eg2-summary').first()).toContainText('Проверено: 29 из 29');
  await page.locator('#eg2-tab-train').first().click();
  await page.locator('#eg2-train-sel').first().selectOption('14');
  await expect(page.locator('#eg2-train-box').first()).toContainText('№ 14');
});

test('школьная страница: егэ по английскому 2027: варианты', async ({ page }) => {
  await page.goto('shablony/ege-po-angliyskomu/'); await expect(page.locator('#egeang')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ea-summary').first()).toContainText('Проверьте хотя бы одно задание');
  await page.locator('#ea-check-all').first().click();
  await expect(page.locator('#ea-summary').first()).toContainText('первичных');
  await page.locator('#ea-tab-train').first().click();
  await page.locator('#ea-train-sel').first().selectOption('25');
  await expect(page.locator('#ea-train-stat').first()).toContainText('Задание 1 из');
});

test('школьная страница: впр по информатике 7 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-informatike-7-klass/'); await expect(page.locator('#vprinf7')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vf7-summary').first()).toContainText('19 баллов');
  await page.locator('#vf7-in-0').first().fill('124');
  await page.locator('#vf7-card-0 .vfsem-chk').first().click();
  await expect(page.locator('#vf7-card-0').first()).toContainText('Верно!');
});

test('школьная страница: впр по химии 8 класс: варианты', async ({ page }) => {
  await page.goto('shablony/vpr-po-himii-8-klass/'); await expect(page.locator('#vprhim8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vh8-summary').first()).toContainText('44 балла');
  await page.locator('#vh8-variant').first().selectOption('1');
  await page.locator('#vh8-check-all').first().click();
  await expect(page.locator('#vh8-summary').first()).toContainText('Проверено заданий: 10 из 10');
  await page.locator('#vh8-tab-train').first().click();
  await expect(page.locator('#vh8-train-box').first()).toContainText('Проверить');
  await page.locator('#vh8-tab-plan').first().click();
  await expect(page.locator('#vh8-plan-out').first()).toContainText('Цель:');
});

test('школьная страница: впр по литературе 5–8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-literature/'); await expect(page.locator('#vprlit')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vl5-summary').first()).toContainText('20 баллов');
  await page.locator('#vl5-sub-1-0').first().fill('эпос');
  await page.locator('#vl5-sub-1-1').first().fill('пейзаж');
  await page.locator('#vl5-sub-1-2').first().fill('найдёныш');
  await page.locator('#vl5-check-all').first().click();
  await expect(page.locator('#vl5-card-1').first()).toContainText('3 из 3');
  await page.locator('#vl5-class').first().selectOption('7');
  await expect(page.locator('#vl5-summary').first()).toContainText('7 класс');
});

test('школьная страница: счёт для 2 класса', async ({ page }) => {
  await page.goto('shablony/primery-2-klass/'); await expect(page.locator('#primkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pk-preview').first()).toContainText('Сложение до 100 без перехода');
  await page.locator('#pk-tema').first().selectOption('stolbik-plus');
  await page.locator('#pk-vid').first().selectOption('stolbik');
  await page.locator('#pk-novyy').first().click();
  await expect(page.locator('#pk-preview').first()).toContainText('Сложение в столбик до 100');
});

test('школьная страница: счёт для 3 класса', async ({ page }) => {
  await page.goto('shablony/primery-3-klass/'); await expect(page.locator('#primkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pk-preview').first()).toContainText('Таблица умножения до 9');
  await page.locator('#pk-tema').first().selectOption('del-ost');
  await page.locator('#pk-novyy').first().click();
  await expect(page.locator('#pk-preview').first()).toContainText('Деление с остатком');
});

test('школьная страница: счёт для 4 класса', async ({ page }) => {
  await page.goto('shablony/primery-4-klass/'); await expect(page.locator('#primkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pk-preview').first()).toContainText('Сложение многозначных чисел');
  await page.locator('#pk-tema').first().selectOption('doli-4');
  await page.locator('#pk-novyy').first().click();
  await expect(page.locator('#pk-preview').first()).toContainText('Доли числа');
});

test('школьная страница: впр по английскому 5–8 класс 2027', async ({ page }) => {
  await page.goto('shablony/vpr-po-angliyskomu-yazyku/'); await expect(page.locator('#vprang58')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#va5-meta').first()).toContainText('5 класс');
  await page.locator('#va5-check-all').first().click();
  await expect(page.locator('#va5-summary').first()).toContainText('отметка');
  await page.locator('button[data-grade=\'8\']').first().click();
  await expect(page.locator('#va5-meta').first()).toContainText('8 класс');
});

test('школьная страница: сообщения для 2 класса', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-2-klass/'); await expect(page.locator('#soobkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sk-itog').first()).toContainText('Обыкновенный ёж');
  await page.locator('#sk-vid').first().selectOption('reka');
  await page.locator('#sk-nazvanie').first().fill('Река Волга');
  await expect(page.locator('#sk-itog').first()).toContainText('Река Волга');
  await page.locator('#sk-ob-vid').first().selectOption('zhivotnoe');
  await expect(page.locator('#sk-ob-schet').first()).toContainText('Показано текстов');
});

test('школьная страница: сообщения для 3 класса', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-3-klass/'); await expect(page.locator('#soobkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sk-itog').first()).toContainText('Обыкновенная белка');
  await page.locator('#sk-vid').first().selectOption('reka');
  await page.locator('#sk-nazvanie').first().fill('Река Волга');
  await expect(page.locator('#sk-itog').first()).toContainText('Река Волга');
  await page.locator('#sk-ob-vid').first().selectOption('zhivotnoe');
  await expect(page.locator('#sk-ob-schet').first()).toContainText('Показано текстов');
});

test('школьная страница: сообщения для 4 класса', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-4-klass/'); await expect(page.locator('#soobkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sk-itog').first()).toContainText('Обыкновенный бобр');
  await page.locator('#sk-vid').first().selectOption('reka');
  await page.locator('#sk-nazvanie').first().fill('Река Волга');
  await expect(page.locator('#sk-itog').first()).toContainText('Река Волга');
  await page.locator('#sk-ob-vid').first().selectOption('zhivotnoe');
  await expect(page.locator('#sk-ob-schet').first()).toContainText('Показано текстов');
});

test('школьная страница: егэ по русскому языку 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-russkomu-yazyku/'); await expect(page.locator('#egerus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#er-summary').first()).toContainText('Проверено 0 из 26');
  await page.locator('#er-primary').first().fill('50');
  await expect(page.locator('#er-scale-answer').first()).toContainText('100 тестовых баллов');
});

test('школьная страница: рабочие листы, 1 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-1-klass/'); await expect(page.locator('#rablist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rl-status').first()).toContainText('Готово: 6 заданий');
  await page.locator('#rl-subject').first().selectOption('rus');
  await page.locator('#rl-count').first().selectOption('8');
  await expect(page.locator('#rl-status').first()).toContainText('8 заданий');
  await page.locator('#rl-new').first().click();
  await expect(page.locator('#rl-status').first()).toContainText('Номер листа: 4');
});

test('школьная страница: рабочие листы, 2 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-2-klass/'); await expect(page.locator('#rablist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rl-status').first()).toContainText('Готово: 6 заданий');
  await page.locator('#rl-subject').first().selectOption('rus');
  await page.locator('#rl-count').first().selectOption('8');
  await expect(page.locator('#rl-status').first()).toContainText('8 заданий');
  await page.locator('#rl-new').first().click();
  await expect(page.locator('#rl-status').first()).toContainText('Номер листа: 4');
});

test('школьная страница: рабочие листы, 3 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-3-klass/'); await expect(page.locator('#rablist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rl-status').first()).toContainText('Готово: 6 заданий');
  await page.locator('#rl-subject').first().selectOption('rus');
  await page.locator('#rl-count').first().selectOption('8');
  await expect(page.locator('#rl-status').first()).toContainText('8 заданий');
  await page.locator('#rl-new').first().click();
  await expect(page.locator('#rl-status').first()).toContainText('Номер листа: 4');
});

test('школьная страница: рабочие листы, 4 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-4-klass/'); await expect(page.locator('#rablist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rl-status').first()).toContainText('Готово: 6 заданий');
  await page.locator('#rl-subject').first().selectOption('rus');
  await page.locator('#rl-count').first().selectOption('8');
  await expect(page.locator('#rl-status').first()).toContainText('8 заданий');
  await page.locator('#rl-new').first().click();
  await expect(page.locator('#rl-status').first()).toContainText('Номер листа: 4');
});

test('школьная страница: задачи по математике, 2 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-2-klass/'); await expect(page.locator('#zadkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zk-zadacha').first()).toContainText('В первом аквариуме лежало');
  await page.locator('#zk-otvet').first().fill('15');
  await page.locator('#zk-btn-proverit').first().click();
  await expect(page.locator('#zk-itog').first()).toContainText('Верно');
});

test('школьная страница: задачи по математике, 3 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-3-klass/'); await expect(page.locator('#zadkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zk-zadacha').first()).toContainText('В одном аквариуме зоопарка');
  await page.locator('#zk-otvet').first().fill('35');
  await page.locator('#zk-btn-proverit').first().click();
  await expect(page.locator('#zk-itog').first()).toContainText('Верно');
});

test('школьная страница: задачи по математике, 4 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-4-klass/'); await expect(page.locator('#zadkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zk-zadacha').first()).toContainText('Велосипедист ехал со скоростью');
  await page.locator('#zk-otvet').first().fill('40');
  await page.locator('#zk-btn-proverit').first().click();
  await expect(page.locator('#zk-itog').first()).toContainText('Верно');
});

test('школьная страница: проекты 2 класс', async ({ page }) => {
  await page.goto('shablony/proekty-2-klass/'); await expect(page.locator('#prnach')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Красная книга');
  await page.locator('#pn-predmet').first().selectOption('mat');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Числа в загадках');
  await page.locator('#pn-vzyat').first().click();
  await page.locator('#pn-imya').first().fill('Петя');
  await expect(page.locator('#pn-list-tabs').first()).toContainText('1. Титул');
});

test('школьная страница: проекты 3 класс', async ({ page }) => {
  await page.goto('shablony/proekty-3-klass/'); await expect(page.locator('#prnach')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Разнообразие природы');
  await page.locator('#pn-predmet').first().selectOption('rus');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Семья слов');
  await page.locator('#pn-vzyat').first().click();
  await page.locator('#pn-imya').first().fill('Оля');
  await expect(page.locator('#pn-list-tabs').first()).toContainText('2. Цель и план');
});

test('школьная страница: проекты 4 класс', async ({ page }) => {
  await page.goto('shablony/proekty-4-klass/'); await expect(page.locator('#prnach')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Красная книга мира');
  await page.locator('#pn-predmet').first().selectOption('mat');
  await expect(page.locator('#pn-kartochki').first()).toContainText('Числа вокруг нас');
  await page.locator('#pn-vzyat').first().click();
  await page.locator('#pn-imya').first().fill('Миша');
  await expect(page.locator('#pn-list-tabs').first()).toContainText('4. Исследование');
});

test('школьная страница: диктанты для 1 класса по четвертям', async ({ page }) => {
  await page.goto('shablony/diktanty-1-klass/'); await expect(page.locator('#dikt1')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#d1-rezultat').first()).toContainText('Выбран диктант');
  await page.locator('#d1-chetvert').first().selectOption('4');
  await page.locator('#d1-orf').first().selectOption('zhishi');
  await page.locator('#d1-proverit').first().click();
  await expect(page.locator('#d1-rezultat').first()).toContainText('Введите текст диктанта');
  await page.locator('#d1-vvod').first().fill('В доме живёт рыжий кот.');
  await page.locator('#d1-proverit').first().click();
  await expect(page.locator('#d1-rezultat').first()).toContainText('Верно');
});

test('школьная страница: рабочие листы по чтению, 2 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-chteniyu-2-klass/'); await expect(page.locator('#rabcht')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rc-status').first()).toContainText('2 листа А4');
  await page.locator('#rc-book').first().selectOption('staryy-ded');
  await expect(page.locator('#rc-status').first()).toContainText('Старый дед и внучек');
  await page.locator('#rc-play').first().click();
  await expect(page.locator('#rc-quiz').first()).toContainText('Знаю содержание');
});

test('школьная страница: рабочие листы по чтению, 3 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-chteniyu-3-klass/'); await expect(page.locator('#rabcht')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rc-status').first()).toContainText('2 листа А4');
  await page.locator('#rc-book').first().selectOption('pryzhok');
  await expect(page.locator('#rc-status').first()).toContainText('Прыжок');
  await page.locator('#rc-play').first().click();
  await expect(page.locator('#rc-quiz').first()).toContainText('Знаю содержание');
});

test('школьная страница: рабочие листы по чтению, 4 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-chteniyu-4-klass/'); await expect(page.locator('#rabcht')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rc-status').first()).toContainText('2 листа А4');
  await page.locator('#rc-book').first().selectOption('gorodok-v-tabakerke');
  await expect(page.locator('#rc-status').first()).toContainText('Городок в табакерке');
  await page.locator('#rc-play').first().click();
  await expect(page.locator('#rc-quiz').first()).toContainText('Знаю содержание');
});

test('школьная страница: тесты: окружающий мир, 2 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-okruzhayushchemu-miru-2-klass/'); await expect(page.locator('#okrkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#ok-tema').first().selectOption('strana');
  await expect(page.locator('#ok-pole').first()).toContainText('Наша страна и её символы');
  await page.locator('#ok-dlina').first().selectOption('10');
  await page.locator('#ok-start').first().click();
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: тесты: окружающий мир, 3 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-okruzhayushchemu-miru-3-klass/'); await expect(page.locator('#okrkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#ok-tema').first().selectOption('cepi');
  await expect(page.locator('#ok-pole').first()).toContainText('Цепи питания');
  await page.locator('#ok-dlina').first().selectOption('10');
  await page.locator('#ok-start').first().click();
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: тесты: окружающий мир, 4 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-okruzhayushchemu-miru-4-klass/'); await expect(page.locator('#okrkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#ok-tema').first().selectOption('zony');
  await expect(page.locator('#ok-pole').first()).toContainText('Природные зоны');
  await page.locator('#ok-dlina').first().selectOption('10');
  await page.locator('#ok-start').first().click();
  await expect(page.locator('#ok-pole').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: карточки по русскому, 2 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-russkomu-2-klass/'); await expect(page.locator('#karrus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kj-preview').first()).toContainText('Партия');
  await page.locator('#kj-tema').first().selectOption('parnye');
  await expect(page.locator('#kj-preview').first()).toContainText('Парные согласные');
  await page.locator('#kj-var').first().selectOption('6');
  await expect(page.locator('#kj-preview').first()).toContainText('6 вариантов');
  await page.locator('#kj-novye').first().click();
  await expect(page.locator('#kj-preview').first()).toContainText('Партия №');
});

test('школьная страница: карточки по русскому, 3 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-russkomu-3-klass/'); await expect(page.locator('#karrus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kj-preview').first()).toContainText('Партия');
  await page.locator('#kj-tema').first().selectOption('koren');
  await expect(page.locator('#kj-preview').first()).toContainText('Корень и однокоренные слова');
  await page.locator('#kj-vid').first().selectOption('2');
  await expect(page.locator('#kj-preview').first()).toContainText('2 карточки на листе');
  await page.locator('#kj-novye').first().click();
  await expect(page.locator('#kj-preview').first()).toContainText('Партия №');
});

test('школьная страница: карточки по русскому, 4 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-russkomu-4-klass/'); await expect(page.locator('#karrus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kj-preview').first()).toContainText('Партия');
  await page.locator('#kj-tema').first().selectOption('spryazhenie');
  await expect(page.locator('#kj-preview').first()).toContainText('Спряжение глаголов');
  await page.locator('#kj-var').first().selectOption('2');
  await expect(page.locator('#kj-preview').first()).toContainText('2 варианта');
  await page.locator('#kj-novye').first().click();
  await expect(page.locator('#kj-preview').first()).toContainText('Партия №');
});

test('школьная страница: контрольные работы 2 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-2-klass/'); await expect(page.locator('#konrab')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-otvet').first()).toContainText('Готово к проверке: 2');
  await page.locator('#kr-chetvert').first().selectOption('q2');
  await page.locator('#kr-predmet').first().selectOption('rus');
  await page.locator('#kr-bez-diktanta').first().check();
  await page.locator('#kr-proverit').first().click();
  await expect(page.locator('#kr-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: контрольные работы 3 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-3-klass/'); await expect(page.locator('#konrab')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-otvet').first()).toContainText('Готово к проверке: 3');
  await page.locator('#kr-chetvert').first().selectOption('q3');
  await page.locator('#kr-predmet').first().selectOption('rus');
  await page.locator('#kr-bez-diktanta').first().check();
  await page.locator('#kr-proverit').first().click();
  await expect(page.locator('#kr-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: контрольные работы 4 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-4-klass/'); await expect(page.locator('#konrab')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-otvet').first()).toContainText('Готово к проверке: 4');
  await page.locator('#kr-chetvert').first().selectOption('god');
  await page.locator('#kr-predmet').first().selectOption('rus');
  await page.locator('#kr-bez-diktanta').first().check();
  await page.locator('#kr-proverit').first().click();
  await expect(page.locator('#kr-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: сочинения, 2 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-2-klass/'); await expect(page.locator('#sochkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sc-chernovik').first()).toContainText('40–60');
  await page.locator('#sc-p0').first().fill('Вчера мы гуляли в парке.');
  await expect(page.locator('#sc-chernovik').first()).toContainText('Вчера мы гуляли в парке.');
  await page.locator('#sc-vid').first().selectOption('kartina');
  await expect(page.locator('#sc-plan').first()).toContainText('1.');
});

test('школьная страница: сочинения, 3 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-3-klass/'); await expect(page.locator('#sochkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sc-chernovik').first()).toContainText('60–90');
  await page.locator('#sc-p0').first().fill('Вчера мы гуляли в парке.');
  await expect(page.locator('#sc-chernovik').first()).toContainText('Вчера мы гуляли в парке.');
  await page.locator('#sc-vid').first().selectOption('kartina');
  await expect(page.locator('#sc-plan').first()).toContainText('1.');
});

test('школьная страница: сочинения, 4 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-4-klass/'); await expect(page.locator('#sochkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sc-chernovik').first()).toContainText('90–130');
  await page.locator('#sc-p0').first().fill('Вчера мы гуляли в парке.');
  await expect(page.locator('#sc-chernovik').first()).toContainText('Вчера мы гуляли в парке.');
  await page.locator('#sc-vid').first().selectOption('kartina');
  await expect(page.locator('#sc-plan').first()).toContainText('1.');
});

test('школьная страница: задачи по математике, 5 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-5-klass/'); await expect(page.locator('#zad56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zv-zadacha').first()).toContainText('Машина ехала');
  await page.locator('#zv-otvet').first().fill('385');
  await page.locator('#zv-btn-proverit').first().click();
  await expect(page.locator('#zv-itog').first()).toContainText('Верно');
});

test('школьная страница: задачи по математике, 6 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-6-klass/'); await expect(page.locator('#zad56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zv-zadacha').first()).toContainText('Товар стоил');
  await page.locator('#zv-otvet').first().fill('1248');
  await page.locator('#zv-btn-proverit').first().click();
  await expect(page.locator('#zv-itog').first()).toContainText('Верно');
});

test('школьная страница: задачи для 1 класса', async ({ page }) => {
  await page.goto('shablony/zadachi-1-klass/'); await expect(page.locator('#zadk1')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zo-schet').first()).toContainText('Прочитайте задачу и выберите ответ');
  await page.locator('#zo-tema').first().selectOption('ostatok');
  await page.locator('#zo-btn-podskazka').first().click();
  await expect(page.locator('#zo-podskazka').first()).toContainText('Подсказка:');
  await page.locator('#zo-btn-reshenie').first().click();
  await expect(page.locator('#zo-reshenie').first()).toContainText('Ответ:');
});

test('школьная страница: сказки', async ({ page }) => {
  await page.goto('shablony/skazki/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-count').first()).toContainText('20 сказок');
  await page.locator('#sk-age').first().selectOption('2');
  await expect(page.locator('#skazki-count').first()).toContainText('2 сказки');
  await page.locator('#sk-age').first().selectOption('0');
  await expect(page.locator('#skazki-count').first()).toContainText('20 сказок');
});

test('школьная страница: сказка «колобок»', async ({ page }) => {
  await page.goto('shablony/skazka-kolobok/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Колобок');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="0"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «репка»', async ({ page }) => {
  await page.goto('shablony/skazka-repka/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Репка');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «теремок»', async ({ page }) => {
  await page.goto('shablony/skazka-teremok/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Теремок');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «курочка ряба»', async ({ page }) => {
  await page.goto('shablony/skazka-kurochka-ryaba/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Курочка Ряба');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «заюшкина избушка»', async ({ page }) => {
  await page.goto('shablony/skazka-zayushkina-izbushka/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Заюшкина избушка');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «волк и семеро козлят»', async ({ page }) => {
  await page.goto('shablony/skazka-volk-i-semero-kozlyat/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Волк и семеро козлят');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «лиса и журавль»', async ({ page }) => {
  await page.goto('shablony/skazka-lisa-i-zhuravl/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Лиса и журавль');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «зимовье зверей»', async ({ page }) => {
  await page.goto('shablony/skazka-zimovye-zverey/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Зимовье зверей');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «гуси-лебеди»', async ({ page }) => {
  await page.goto('shablony/skazka-gusi-lebedi/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Гуси-лебеди');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="0"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: сказка «три медведя»', async ({ page }) => {
  await page.goto('shablony/skazka-tri-medvedya/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Три медведя');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: тесты по чтению, 2 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-chteniyu-2-klass/'); await expect(page.locator('#chtkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ck-schet').first()).toContainText('Отвечено: 0 из 10');
  await page.locator('#ck-razdel').first().selectOption('krylov');
  await expect(page.locator('#ck-test-pole').first()).toContainText('Басни Крылова');
  await page.locator('#ck-dlina').first().selectOption('15');
  await page.locator('#ck-tekst-vybor').first().selectOption('yozhik-2');
  await expect(page.locator('#ck-tekst-pole').first()).toContainText('Ёжик под крыльцом');
});

test('школьная страница: тесты по чтению, 3 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-chteniyu-3-klass/'); await expect(page.locator('#chtkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ck-schet').first()).toContainText('Отвечено: 0 из 10');
  await page.locator('#ck-razdel').first().selectOption('chehov');
  await expect(page.locator('#ck-test-pole').first()).toContainText('Рассказы Чехова');
  await page.locator('#ck-dlina').first().selectOption('20');
  await page.locator('#ck-tekst-vybor').first().selectOption('kaktus-3');
  await expect(page.locator('#ck-tekst-pole').first()).toContainText('Зелёный ёжик на окне');
});

test('школьная страница: тесты по чтению, 4 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-chteniyu-4-klass/'); await expect(page.locator('#chtkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ck-schet').first()).toContainText('Отвечено: 0 из 10');
  await page.locator('#ck-razdel').first().selectOption('terminy');
  await expect(page.locator('#ck-test-pole').first()).toContainText('Литературные термины');
  await page.locator('#ck-dlina').first().selectOption('20');
  await page.locator('#ck-tekst-vybor').first().selectOption('staryy-mayak-4');
  await expect(page.locator('#ck-tekst-pole').first()).toContainText('Огонь на старом маяке');
});

test('школьная страница: рабочие листы, 5 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-5-klass/'); await expect(page.locator('#rlst57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-new').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-mix').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('Повторение');
});

test('школьная страница: рабочие листы, 6 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-6-klass/'); await expect(page.locator('#rlst57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-new').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-mix').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('Повторение');
});

test('школьная страница: рабочие листы, 7 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-7-klass/'); await expect(page.locator('#rlst57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-new').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('лист №');
  await page.locator('#rs-mix').first().click();
  await expect(page.locator('#rs-status').first()).toContainText('Повторение');
});

test('школьная страница: контрольные работы 5 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-5-klass/'); await expect(page.locator('#konr56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kv-otvet').first()).toContainText('Готово к проверке: 5');
  await page.locator('#kv-predmet').first().selectOption('rus');
  await expect(page.locator('#kv-rabota').first()).toContainText('Осенний лес');
  await page.locator('#kv-chetvert').first().selectOption('god');
  await page.locator('#kv-proverit').first().click();
  await expect(page.locator('#kv-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: контрольные работы 6 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-6-klass/'); await expect(page.locator('#konr56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kv-otvet').first()).toContainText('Готово к проверке: 6');
  await page.locator('#kv-predmet').first().selectOption('rus');
  await expect(page.locator('#kv-rabota').first()).toContainText('Пришкольный участок');
  await page.locator('#kv-chetvert').first().selectOption('god');
  await page.locator('#kv-proverit').first().click();
  await expect(page.locator('#kv-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: сочинения, 5 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-5-klass/'); await expect(page.locator('#soch57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sh-chernovik').first()).toContainText('100–130');
  await page.locator('#sh-vid').first().selectOption('kartina');
  await expect(page.locator('#sh-tema').first()).toContainText('Грачи прилетели');
  await page.locator('#sh-p0').first().fill('На картине показана ранняя весна.');
  await expect(page.locator('#sh-chernovik').first()).toContainText('ранняя весна');
});

test('школьная страница: сочинения, 6 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-6-klass/'); await expect(page.locator('#soch57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sh-chernovik').first()).toContainText('130–160');
  await page.locator('#sh-vid').first().selectOption('opisanie');
  await expect(page.locator('#sh-tema').first()).toContainText('Тихая улица после дождя');
  await page.locator('#sh-p0').first().fill('После ливня воздух стал свежим.');
  await expect(page.locator('#sh-chernovik').first()).toContainText('воздух стал свежим');
});

test('школьная страница: сочинения, 7 класс', async ({ page }) => {
  await page.goto('shablony/sochineniya-7-klass/'); await expect(page.locator('#soch57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sh-chernovik').first()).toContainText('160–200');
  await page.locator('#sh-vid').first().selectOption('literatura');
  await expect(page.locator('#sh-tema').first()).toContainText('Остап и Андрий');
  await page.locator('#sh-p0').first().fill('Братья выросли в одной семье.');
  await expect(page.locator('#sh-chernovik').first()).toContainText('в одной семье');
});

test('школьная страница: диктанты, 5 класс', async ({ page }) => {
  await page.goto('shablony/diktanty-5-klass/'); await expect(page.locator('#dikt57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dv-rezultat').first()).toContainText('Осенний сбор в лесу');
  await page.locator('#dv-chetvert').first().selectOption('2');
  await expect(page.locator('#dv-info').first()).toContainText('2 четверть');
  await page.locator('#dv-vvod').first().fill('В цирке.');
  await page.locator('#dv-proverit').first().click();
  await expect(page.locator('#dv-rezultat').first()).toContainText('По словам:');
});

test('школьная страница: диктанты, 6 класс', async ({ page }) => {
  await page.goto('shablony/diktanty-6-klass/'); await expect(page.locator('#dikt57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dv-rezultat').first()).toContainText('Утренняя прогулка по парку');
  await page.locator('#dv-chetvert').first().selectOption('3');
  await expect(page.locator('#dv-info').first()).toContainText('3 четверть');
  await page.locator('#dv-vvod').first().fill('Школьный марафон.');
  await page.locator('#dv-proverit').first().click();
  await expect(page.locator('#dv-rezultat').first()).toContainText('По словам:');
});

test('школьная страница: диктанты, 7 класс', async ({ page }) => {
  await page.goto('shablony/diktanty-7-klass/'); await expect(page.locator('#dikt57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dv-rezultat').first()).toContainText('Аллея после дождя');
  await page.locator('#dv-chetvert').first().selectOption('2');
  await expect(page.locator('#dv-info').first()).toContainText('2 четверть');
  await page.locator('#dv-vvod').first().fill('Подготовка к концерту.');
  await page.locator('#dv-proverit').first().click();
  await expect(page.locator('#dv-rezultat').first()).toContainText('По словам:');
});

test('школьная страница: самостоятельные работы 2 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-2-klass/'); await expect(page.locator('#samkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sm-otvet').first()).toContainText('2 класс');
  await page.locator('#sm-predmet').first().selectOption('rus');
  await page.locator('#sm-novyy').first().click();
  await page.locator('#sm-proverit').first().click();
  await expect(page.locator('#sm-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: самостоятельные работы 3 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-3-klass/'); await expect(page.locator('#samkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sm-otvet').first()).toContainText('3 класс');
  await page.locator('#sm-predmet').first().selectOption('rus');
  await page.locator('#sm-novyy').first().click();
  await page.locator('#sm-proverit').first().click();
  await expect(page.locator('#sm-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: самостоятельные работы 4 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-4-klass/'); await expect(page.locator('#samkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sm-otvet').first()).toContainText('4 класс');
  await page.locator('#sm-predmet').first().selectOption('rus');
  await page.locator('#sm-novyy').first().click();
  await page.locator('#sm-proverit').first().click();
  await expect(page.locator('#sm-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: егэ по обществознанию 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-obshchestvoznaniyu/'); await expect(page.locator('#egeobs')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#eo-scale-answer').first()).toContainText('45 тестовых баллов');
  await page.locator('#eo-primary').first().fill('58');
  await expect(page.locator('#eo-scale-answer').first()).toContainText('100 тестовых баллов');
  await page.locator('#eo-variant').first().selectOption('2');
  await expect(page.locator('#eo-name').first()).toContainText('Вариант 3');
  await expect(page.locator('#eo-summary').first()).toContainText('Проверено 0 из 25 заданий');
});

test('школьная страница: сообщения для 5 класса', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-5-klass/'); await expect(page.locator('#soob56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bv-itog').first()).toContainText('Парфенон');
  await page.locator('#bv-ob-predmet').first().selectOption('Биология');
  await expect(page.locator('#bv-ob-schet').first()).toContainText('Показано тем: 7');
  await page.locator('#bv-tolko-korotkiy').first().check();
  await page.locator('#bv-ochistit').first().click();
  await expect(page.locator('#bv-itog').first()).toContainText('Без названия');
  await page.locator('#bv-nazvanie').first().fill('Колизей');
  await expect(page.locator('#bv-itog').first()).toContainText('Колизей');
});

test('школьная страница: сообщения для 6 класса', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-6-klass/'); await expect(page.locator('#soob56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bv-itog').first()).toContainText('Фотосинтез');
  await page.locator('#bv-ob-predmet').first().selectOption('География');
  await expect(page.locator('#bv-ob-schet').first()).toContainText('Показано тем: 7');
  await page.locator('#bv-tolko-korotkiy').first().check();
  await page.locator('#bv-ochistit').first().click();
  await expect(page.locator('#bv-itog').first()).toContainText('Без названия');
  await page.locator('#bv-nazvanie').first().fill('Атмосфера Земли');
  await expect(page.locator('#bv-itog').first()).toContainText('Атмосфера Земли');
});

test('школьная страница: математика, 5 класс: задания', async ({ page }) => {
  await page.goto('shablony/primery-5-klass/'); await expect(page.locator('#prim56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pv-partiya').first()).toContainText('Номер партии:');
  await page.locator('#pv-tema').first().selectOption('drobi-slozh');
  await expect(page.locator('#pv-pdf-status').first()).toContainText('дроби с одинаковыми знаменателями');
  await page.locator('#pv-novyy').first().click();
  await expect(page.locator('#pv-partiya').first()).toContainText('Номер партии:');
  await page.locator('#pv-tr-hint-btn').first().click();
  await expect(page.locator('#pv-tr-hint').first()).toContainText(' ');
});

test('школьная страница: математика, 6 класс: задания', async ({ page }) => {
  await page.goto('shablony/primery-6-klass/'); await expect(page.locator('#prim56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pv-partiya').first()).toContainText('Номер партии:');
  await page.locator('#pv-tema').first().selectOption('otr-plus');
  await expect(page.locator('#pv-pdf-status').first()).toContainText('сложение и вычитание отрицательных чисел');
  await page.locator('#pv-novyy').first().click();
  await expect(page.locator('#pv-partiya').first()).toContainText('Номер партии:');
  await page.locator('#pv-tr-hint-btn').first().click();
  await expect(page.locator('#pv-tr-hint').first()).toContainText(' ');
});

test('школьная страница: словарные слова, 2 класс', async ({ page }) => {
  await page.goto('shablony/slovarnye-slova-2-klass/'); await expect(page.locator('#slvkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sv-status').first()).toContainText('Слово 1 из 10');
  await page.locator('#sv-rezhim').first().selectOption('oshibka');
  await page.locator('#sv-podskazka-btn').first().click();
  await expect(page.locator('#sv-podskazka-box').first()).toContainText('Подсказка:');
  await page.locator('#sv-kart-n').first().selectOption('8');
  await expect(page.locator('#sv-dikt-status').first()).toContainText('Готово слов для диктанта:');
});

test('школьная страница: словарные слова, 3 класс', async ({ page }) => {
  await page.goto('shablony/slovarnye-slova-3-klass/'); await expect(page.locator('#slvkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sv-status').first()).toContainText('Слово 1 из 10');
  await page.locator('#sv-rezhim').first().selectOption('znachenie');
  await page.locator('#sv-podskazka-btn').first().click();
  await expect(page.locator('#sv-podskazka-box').first()).toContainText('Подсказка:');
  await page.locator('#sv-kart-n').first().selectOption('24');
  await expect(page.locator('#sv-dikt-status').first()).toContainText('Готово слов для диктанта:');
});

test('школьная страница: словарные слова, 4 класс', async ({ page }) => {
  await page.goto('shablony/slovarnye-slova-4-klass/'); await expect(page.locator('#slvkl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sv-status').first()).toContainText('Слово 1 из 10');
  await page.locator('#sv-rezhim').first().selectOption('oshibka');
  await page.locator('#sv-podskazka-btn').first().click();
  await expect(page.locator('#sv-podskazka-box').first()).toContainText('Подсказка:');
  await page.locator('#sv-kart-n').first().selectOption('12');
  await expect(page.locator('#sv-dikt-status').first()).toContainText('Готово слов для диктанта:');
});

test('школьная страница: огэ по английскому языку 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-angliyskomu/'); await expect(page.locator('#ogeang')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oa-summary').first()).toContainText('Проверено 0 из 38 заданий');
  await page.locator('#oa-primary').first().fill('68');
  await expect(page.locator('#oa-scale-answer').first()).toContainText('Отметка «5»');
  await page.locator('#oa-variant').first().selectOption('2');
  await expect(page.locator('#oa-name').first()).toContainText('Вариант 3');
  await expect(page.locator('#oa-summary').first()).toContainText('Проверено 0 из 38 заданий');
});

test('школьная страница: карточки по математике, 2 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-matematike-2-klass/'); await expect(page.locator('#karmat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#km-preview').first()).toContainText('Партия №');
  await page.locator('#km-tema').first().selectOption('perimetr-2');
  await expect(page.locator('#km-preview').first()).toContainText('Периметр многоугольника');
  await page.locator('#km-var').first().selectOption('6');
  await expect(page.locator('#km-preview').first()).toContainText('6 вариантов');
  await page.locator('#km-novye').first().click();
  await expect(page.locator('#km-preview').first()).toContainText('Партия № 2');
});

test('школьная страница: карточки по математике, 3 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-matematike-3-klass/'); await expect(page.locator('#karmat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#km-preview').first()).toContainText('Партия №');
  await page.locator('#km-tema').first().selectOption('doli-3');
  await expect(page.locator('#km-preview').first()).toContainText('Доли числа');
  await page.locator('#km-var').first().selectOption('2');
  await expect(page.locator('#km-preview').first()).toContainText('2 варианта');
  await page.locator('#km-novye').first().click();
  await expect(page.locator('#km-preview').first()).toContainText('Партия № 2');
});

test('школьная страница: карточки по математике, 4 класс', async ({ page }) => {
  await page.goto('shablony/kartochki-po-matematike-4-klass/'); await expect(page.locator('#karmat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#km-preview').first()).toContainText('Партия №');
  await page.locator('#km-tema').first().selectOption('dvizhenie-4');
  await expect(page.locator('#km-preview').first()).toContainText('Скорость, время, расстояние');
  await page.locator('#km-var').first().selectOption('6');
  await expect(page.locator('#km-preview').first()).toContainText('6 вариантов');
  await page.locator('#km-novye').first().click();
  await expect(page.locator('#km-preview').first()).toContainText('Партия № 2');
});

test('школьная страница: контрольные работы 1 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-1-klass/'); await expect(page.locator('#konr1')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ko-otvet').first()).toContainText('Готово к проверке');
  await page.locator('#ko-predmet').first().selectOption('rus');
  await page.locator('#ko-chetvert').first().selectOption('q4');
  await expect(page.locator('#ko-rabota').first()).toContainText('Диктант');
  await page.locator('#ko-proverit').first().click();
  await expect(page.locator('#ko-otvet').first()).toContainText('Получилось:');
});

test('школьная страница: рабочие листы английский 2 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-angliyskomu-2-klass/'); await expect(page.locator('#engrl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#er-status').first()).toContainText('Лист готов:');
  await page.locator('#er-tema').first().selectOption('colors');
  await page.locator('#er-vid').first().selectOption('choice');
  await page.locator('#er-proverit').first().click();
  await expect(page.locator('#er-status').first()).toContainText('Верно:');
});

test('школьная страница: рабочие листы английский 3 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-angliyskomu-3-klass/'); await expect(page.locator('#engrl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#er-status').first()).toContainText('Лист готов:');
  await page.locator('#er-tema').first().selectOption('someany');
  await page.locator('#er-vid').first().selectOption('choice');
  await page.locator('#er-proverit').first().click();
  await expect(page.locator('#er-status').first()).toContainText('Верно:');
});

test('школьная страница: рабочие листы английский 4 класс', async ({ page }) => {
  await page.goto('shablony/rabochie-listy-po-angliyskomu-4-klass/'); await expect(page.locator('#engrl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#er-status').first()).toContainText('Лист готов:');
  await page.locator('#er-tema').first().selectOption('past_irreg');
  await page.locator('#er-vid').first().selectOption('choice');
  await page.locator('#er-proverit').first().click();
  await expect(page.locator('#er-status').first()).toContainText('Верно:');
});

test('школьная страница: егэ по физике 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-fizike/'); await expect(page.locator('#egefiz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ef-summary').first()).toContainText('Проверено 0 из 26 заданий');
  await page.locator('#ef-v-ans-1').first().fill('-4');
  await page.locator('#ef-v-task-1 button[data-action=check]').first().click();
  await expect(page.locator('#ef-v-res-1').first()).toContainText('1 из 1');
  await page.locator('#ef-primary').first().fill('45');
  await expect(page.locator('#ef-scale-answer').first()).toContainText('100 тестовых баллов');
});

test('школьная страница: короткие сказки на ночь', async ({ page }) => {
  await page.goto('shablony/skazki-na-noch/'); await expect(page.locator('#snoch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sn-schet').first()).toContainText('24');
  await page.locator('#sn-age').first().selectOption('3-4');
  await expect(page.locator('#sn-schet').first()).toContainText('8');
  await page.locator('#sn-age').first().selectOption('all');
  await page.locator('#sn-segodnya-open').first().click();
  await expect(page.locator('#sn-audio-status').first()).toContainText('Чтение');
});

test('школьная страница: самостоятельные работы, 5 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-5-klass/'); await expect(page.locator('#smk56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#so-otvet').first()).toContainText('Готово: 5');
  await page.locator('#so-tema').first().selectOption('slozhenie-drobey');
  await page.locator('#so-var').first().selectOption('2');
  await page.locator('#so-novyy').first().click();
  await expect(page.locator('#so-rabota').first()).toContainText('партия № 2');
  await page.locator('#so-proverit').first().click();
  await expect(page.locator('#so-otvet').first()).toContainText('Вар. 1:');
});

test('школьная страница: самостоятельные работы, 6 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-6-klass/'); await expect(page.locator('#smk56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#so-otvet').first()).toContainText('Готово: 6');
  await page.locator('#so-tema').first().selectOption('nod');
  await page.locator('#so-var').first().selectOption('4');
  await page.locator('#so-novyy').first().click();
  await expect(page.locator('#so-rabota').first()).toContainText('партия № 2');
  await page.locator('#so-proverit').first().click();
  await expect(page.locator('#so-otvet').first()).toContainText('Вар. 1:');
});

test('школьная страница: контрольные работы 7 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-7-klass/'); await expect(page.locator('#konr78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ks-otvet').first()).toContainText('Готово к проверке: 7');
  await page.locator('#ks-predmet').first().selectOption('physics');
  await page.locator('#ks-variant').first().selectOption('2');
  await page.locator('#ks-sobrat').first().click();
  await page.locator('#ks-proverit').first().click();
  await expect(page.locator('#ks-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: контрольные работы 8 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-8-klass/'); await expect(page.locator('#konr78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ks-otvet').first()).toContainText('Готово к проверке: 8');
  await page.locator('#ks-predmet').first().selectOption('physics');
  await page.locator('#ks-variant').first().selectOption('2');
  await page.locator('#ks-sobrat').first().click();
  await page.locator('#ks-proverit').first().click();
  await expect(page.locator('#ks-otvet').first()).toContainText('Баллы:');
});

test('школьная страница: лисичка со скалочкой', async ({ page }) => {
  await page.goto('shablony/skazka-lisichka-so-skalochkoy/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Лисичка со скалочкой');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: петушок и бобовое зёрнышко', async ({ page }) => {
  await page.goto('shablony/skazka-petushok-i-bobovoe-zernyshko/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Петушок и бобовое зёрнышко');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="0"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: морозко', async ({ page }) => {
  await page.goto('shablony/skazka-morozko/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Морозко');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: царевна-лягушка', async ({ page }) => {
  await page.goto('shablony/skazka-carevna-lyagushka/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Царевна-лягушка');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="2"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: по щучьему веленью', async ({ page }) => {
  await page.goto('shablony/skazka-po-shchuchemu-veleniyu/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('По щучьему веленью');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: каша из топора', async ({ page }) => {
  await page.goto('shablony/skazka-kasha-iz-topora/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Каша из топора');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="0"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: лиса и волк', async ({ page }) => {
  await page.goto('shablony/skazka-lisa-i-volk/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Лиса и волк');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="2"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: кот и лиса', async ({ page }) => {
  await page.goto('shablony/skazka-kot-i-lisa/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Кот и лиса');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="0"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: вершки и корешки', async ({ page }) => {
  await page.goto('shablony/skazka-vershki-i-koreshki/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('Вершки и корешки');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: у страха глаза велики', async ({ page }) => {
  await page.goto('shablony/skazka-u-straha-glaza-veliki/'); await expect(page.locator('#skazki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazki-name').first()).toContainText('У страха глаза велики');
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 1 из 8');
  await page.locator('#tr-varianty [data-v="1"]').first().click();
  await expect(page.locator('#tr-otvet').first()).toContainText('Верно, без единой ошибки!');
  await page.locator('#tr-knopki [data-k="dalshe"]').first().click();
  await expect(page.locator('#tr-schet').first()).toContainText('Задание 2 из 8');
});

test('школьная страница: подготовка к школе (5–7 лет)', async ({ page }) => {
  await page.goto('shablony/podgotovka-k-shkole/'); await expect(page.locator('#podsh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ph-status').first()).toContainText('Набор готов');
  await page.locator('#ph-vozrast').first().selectOption('6-7');
  await page.locator('#ph-razdel').first().selectOption('logika');
  await page.locator('#ph-novyy').first().click();
  await expect(page.locator('#ph-status').first()).toContainText('номер партии 2');
  await expect(page.locator('#ph-gotov-itog').first()).toContainText('без испытаний');
});

test('школьная страница: сочинение огэ 2027', async ({ page }) => {
  await page.goto('shablony/sochinenie-oge/'); await expect(page.locator('#sochoge')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sg-itog').first()).toContainText('за содержание 0');
  await page.locator('#sg-vid').first().selectOption('13.3');
  await page.locator('#sg-primer-btn').first().click();
  await expect(page.locator('#sg-itog').first()).toContainText('за содержание 8');
  await page.locator('#sg-ochistit').first().click();
  await expect(page.locator('#sg-itog').first()).toContainText('за содержание 0');
});

test('школьная страница: огэ по истории 2027', async ({ page }) => {
  await page.goto('shablony/oge-po-istorii/'); await expect(page.locator('#ogeist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oi-summary').first()).toContainText('Проверено 0 из 23 заданий');
  await page.locator('#oi-v-ans-1').first().fill('542');
  await page.locator('#oi-v-task-1 button[data-action=check]').first().click();
  await expect(page.locator('#oi-v-res-1').first()).toContainText('2 из 2');
  await page.locator('#oi-primary').first().fill('35');
  await expect(page.locator('#oi-scale-answer').first()).toContainText('100% от 35 баллов');
});

test('школьная страница: краткое содержание произведений', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-naydeno').first()).toContainText('Найдено:');
  await page.locator('#kr-poisk').first().fill('Хлестаков');
  await expect(page.locator('#kr-naydeno').first()).toContainText('Найдено: 1 произведение');
  await page.locator('#kr-poisk').first().fill('абракадабра');
  await expect(page.locator('#kr-naydeno').first()).toContainText('пока нет');
});

test('школьная страница: «ревизор»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-revizor/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Васильевич Гоголь');
  await page.locator('#kr-mnenie').first().fill('Запомнилась немая сцена.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась немая сцена.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «шинель»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-shinel/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Васильевич Гоголь');
  await page.locator('#kr-mnenie').first().fill('Жалко Акакия Акакиевича.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Жалко Акакия Акакиевича.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «после бала»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-posle-bala/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Лев Николаевич Толстой');
  await page.locator('#kr-mnenie').first().fill('Запомнилась замшевая перчатка.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась замшевая перчатка.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «капитанская дочка»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-kapitanskaya-dochka/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Пушкин');
  await page.locator('#kr-mnenie').first().fill('Запомнился Савельич.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился Савельич.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «дубровский»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-dubrovskiy/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Пушкин');
  await page.locator('#kr-mnenie').first().fill('Жаль старого Дубровского.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Жаль старого Дубровского.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «тарас бульба»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-taras-bulba/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Васильевич Гоголь');
  await page.locator('#kr-mnenie').first().fill('Запомнился Остап.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился Остап.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «муму»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-mumu/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Иван Сергеевич Тургенев');
  await page.locator('#kr-mnenie').first().fill('Жалко Герасима.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Жалко Герасима.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «евгений онегин»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-evgeniy-onegin/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Пушкин');
  await page.locator('#kr-mnenie').first().fill('Запомнился сон Татьяны.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился сон Татьяны.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «преступление и наказание»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-prestuplenie-i-nakazanie/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Фёдор Михайлович Достоевский');
  await page.locator('#kr-mnenie').first().fill('Запомнилась Соня.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась Соня.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «отцы и дети»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-otcy-i-deti/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Иван Сергеевич Тургенев');
  await page.locator('#kr-mnenie').first().fill('Жалко стариков Базаровых.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Жалко стариков Базаровых.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «кому на руси жить хорошо»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-komu-na-rusi-zhit-horosho/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Алексеевич Некрасов');
  await page.locator('#kr-mnenie').first().fill('Запомнилась Матрёна Тимофеевна.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась Матрёна Тимофеевна.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «бежин луг»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-bezhin-lug/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Иван Сергеевич Тургенев');
  await page.locator('#kr-mnenie').first().fill('Запомнился Павлуша.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился Павлуша.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «кавказский пленник»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-kavkazskiy-plennik/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Лев Николаевич Толстой');
  await page.locator('#kr-mnenie').first().fill('Запомнилась Дина.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась Дина.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «мцыри»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-mcyri/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Михаил Юрьевич Лермонтов');
  await page.locator('#kr-mnenie').first().fill('Запомнился бой с барсом.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился бой с барсом.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «медный всадник»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-mednyy-vsadnik/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Пушкин');
  await page.locator('#kr-mnenie').first().fill('Жаль Евгения.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Жаль Евгения.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «обломов»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-oblomov/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Иван Александрович Гончаров');
  await page.locator('#kr-mnenie').first().fill('Запомнился сон Обломова.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился сон Обломова.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: егэ по истории 2027', async ({ page }) => {
  await page.goto('shablony/ege-po-istorii/'); await expect(page.locator('#egeist')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ei2-summary').first()).toContainText('Проверено 0 из 22 заданий');
  await page.locator('#ei2-v-ans-1').first().fill('5621');
  await page.locator('#ei2-v-task-1 button[data-action=check]').first().click();
  await expect(page.locator('#ei2-v-res-1').first()).toContainText('2 из 2');
  await page.locator('#ei2-primary').first().fill('43');
  await expect(page.locator('#ei2-scale-answer').first()).toContainText('100% от 43 баллов');
});

test('школьная страница: анализ стихотворения: план и разборы', async ({ page }) => {
  await page.goto('shablony/analiz-stihotvoreniya/'); await expect(page.locator('#stih')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#st-svodka').first()).toContainText('Четырёхстопный ямб');
  await page.locator('#st-stih-vybor').first().selectOption('lermontov-tuchi');
  await expect(page.locator('#st-svodka').first()).toContainText('Отметьте ударения');
  await page.locator('#st-tren-rezhim').first().selectOption('sredstvo');
  await page.locator('#st-tren-btn-podsk').first().click();
  await expect(page.locator('#st-tren-podskazka').first()).toContainText('Подсказка:');
});

test('школьная страница: характеристика героя: план и образцы', async ({ page }) => {
  await page.goto('shablony/harakteristika-geroya/'); await expect(page.locator('#hargr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#hg-otvet').first()).toContainText('Павлуша');
  await page.locator('#hg-vid').first().selectOption('sravn');
  await expect(page.locator('#hg-otvet').first()).toContainText('Жилин и Костылин');
  await page.locator('#hg-bank-poisk').first().fill('честный');
  await expect(page.locator('#hg-bank-rez').first()).toContainText('честный');
});

test('школьная страница: контрольные работы 9 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-9-klass/'); await expect(page.locator('#konr9')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kd-otvet').first()).toContainText('Готово к проверке');
  await page.locator('#kd-inp-alg-urav-v1-p1-1').first().fill('-7; 3');
  await page.locator('#kd-proverit').first().click();
  await expect(page.locator('#kd-otvet').first()).toContainText('Баллы: 1 из 9');
  await page.locator('#kd-predmet').first().selectOption('fizika');
  await expect(page.locator('#kd-rabota').first()).toContainText('Физика: Равноускоренное движение');
});

test('школьная страница: сочинение егэ 2027', async ({ page }) => {
  await page.goto('shablony/sochinenie-ege/'); await expect(page.locator('#sochege')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sgeg-itog').first()).toContainText('самопроверка 0');
  await page.locator('#sgeg-primer-btn').first().click();
  await expect(page.locator('#sgeg-itog').first()).toContainText('самопроверка 22');
  await page.locator('#sgeg-ochistit').first().click();
  await expect(page.locator('#sgeg-itog').first()).toContainText('самопроверка 0');
});

test('школьная страница: детские пособия 2027', async ({ page }) => {
  await page.goto('shablony/detskie-posobiya-2027/'); await expect(page.locator('#posob')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ps-answer').first()).toContainText('Может быть положено:');
  await page.locator('#ps-count').first().selectOption('1');
  await expect(page.locator('#ps-answer').first()).toContainText('Единое пособие на детей');
  await page.locator('#ps-reason').first().selectOption('property');
  await expect(page.locator('#ps-refusal').first()).toContainText('Превышены имущественные нормы');
});

test('школьная страница: итоговое сочинение 2026/27', async ({ page }) => {
  await page.goto('shablony/itogovoe-sochinenie/'); await expect(page.locator('#itogsoch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ig-itog').first()).toContainText('незачёт');
  await page.locator('#ig-razdel').first().selectOption('2');
  await page.locator('#ig-primer-btn').first().click();
  await expect(page.locator('#ig-itog').first()).toContainText('По вашим отметкам выполнены оба требования');
  await page.locator('#ig-ochistit').first().click();
  await expect(page.locator('#ig-itog').first()).toContainText('Не выполнено требование № 1');
});

test('школьная страница: как выучить стих', async ({ page }) => {
  await page.goto('shablony/kak-vyuchit-stih/'); await expect(page.locator('#vyust')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vs-tren-pole').first()).toContainText('Ночевала тучка золотая');
  await expect(page.locator('#vs-plan-otvet').first()).toContainText('19 минут');
  await page.locator('#vs-shag').first().selectOption('3');
  await expect(page.locator('#vs-tren-pole').first()).toContainText('Н т з');
  await page.locator('#vs-srok').first().selectOption('nedelya');
  await page.locator('#vs-strof').first().fill('4');
  await expect(page.locator('#vs-plan-otvet').first()).toContainText('45 минут');
});

test('школьная страница: проект по математике 1–6 класс', async ({ page }) => {
  await page.goto('shablony/proekt-po-matematike/'); await expect(page.locator('#promat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pm-result').first()).toContainText('Числа в пословицах и загадках');
  await page.locator('#pm-project').first().selectOption('pattern');
  await expect(page.locator('#pm-result').first()).toContainText('Узоры и орнаменты на посуде');
  await page.locator('#pm-project').first().selectOption('family');
  await page.locator('#pm-task-0').first().fill('5');
  await expect(page.locator('#pm-task-answer').first()).toContainText('175 рублей');
});

test('школьная страница: логические задачи 1–8 классы', async ({ page }) => {
  await page.goto('shablony/logicheskie-zadachi/'); await expect(page.locator('#logz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lz-uslovie').first()).toContainText('Коля, Миша и Игорь');
  await page.locator('#lz-btn-podskazka').first().click();
  await expect(page.locator('#lz-podskazka').first()).toContainText('кепки Коли');
  await page.locator('#lz-btn-razbor').first().click();
  await expect(page.locator('#lz-razbor').first()).toContainText('Ответ:');
  await page.locator('#lz-klass').first().selectOption('5-6');
  await page.locator('#lz-btn-dalshe').first().click();
  await expect(page.locator('#lz-meta').first()).toContainText('5–6 классы');
});

test('школьная страница: самостоятельные работы 7 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-7-klass/'); await expect(page.locator('#smk78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sq-otvet').first()).toContainText('7 класс');
  await page.locator('#sq-tema').first().selectOption('lin-uravneniya');
  await expect(page.locator('#sq-otvet').first()).toContainText('Линейные уравнения');
  await page.locator('#sq-var').first().selectOption('4');
  await expect(page.locator('#sq-otvet').first()).toContainText('4 варианта');
  await page.locator('#sq-novyy').first().click();
  await page.locator('#sq-proverit').first().click();
  await expect(page.locator('#sq-otvet').first()).toContainText('Разбор решений открыт');
});

test('школьная страница: самостоятельные работы 8 класс', async ({ page }) => {
  await page.goto('shablony/samostoyatelnye-raboty-8-klass/'); await expect(page.locator('#smk78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sq-otvet').first()).toContainText('8 класс');
  await page.locator('#sq-tema').first().selectOption('kv-uravneniya');
  await expect(page.locator('#sq-otvet').first()).toContainText('Квадратные уравнения');
  await page.locator('#sq-var').first().selectOption('4');
  await expect(page.locator('#sq-otvet').first()).toContainText('4 варианта');
  await page.locator('#sq-novyy').first().click();
  await page.locator('#sq-proverit').first().click();
  await expect(page.locator('#sq-otvet').first()).toContainText('Разбор решений открыт');
});

test('школьная страница: задачи по физике 7 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-fizike-7-klass/'); await expect(page.locator('#zadfiz78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zadfiz78').first()).toContainText('Задачи по физике 7 класс');
  await page.locator('#zf-tema').first().selectOption('sila-tyazhesti-ves');
  await page.locator('#zf-btn-podskazka').first().click();
  await page.locator('#zf-btn-reshenie').first().click();
  await expect(page.locator('#zf-reshenie').first()).toContainText('Ответ:');
});

test('школьная страница: задачи по физике 8 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-fizike-8-klass/'); await expect(page.locator('#zadfiz78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zadfiz78').first()).toContainText('Задачи по физике 8 класс');
  await page.locator('#zf-tema').first().selectOption('zakon-oma');
  await page.locator('#zf-btn-podskazka').first().click();
  await page.locator('#zf-btn-reshenie').first().click();
  await expect(page.locator('#zf-reshenie').first()).toContainText('Ответ:');
});

test('школьная страница: задачи по геометрии 7–9 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-geometrii/'); await expect(page.locator('#zadgeo79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('.zgsk-vybor-klassa').first()).toContainText('7 класс');
  await expect(page.locator('main').first()).toContainText('Смежные углы');
  await expect(page.locator('#oshibki').first()).toContainText('Частые ошибки');
});

test('школьная страница: задачи по геометрии, 7 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-geometrii-7-klass/'); await expect(page.locator('#zadgeo79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zq-uslovie').first()).toContainText('Миша отметил на прямой точку B');
  await page.locator('#zq-otvet').first().fill('14');
  await page.locator('#zq-check').first().click();
  await expect(page.locator('#zq-itog').first()).toContainText('Верно! Ответ: 14 см');
});

test('школьная страница: задачи по геометрии, 8 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-geometrii-8-klass/'); await expect(page.locator('#zadgeo79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zq-uslovie').first()).toContainText('Соседние стороны параллелограмма ABCD равны 4 см и 10 см');
  await page.locator('#zq-otvet').first().fill('28');
  await page.locator('#zq-check').first().click();
  await expect(page.locator('#zq-itog').first()).toContainText('Верно! Ответ: 28 см');
});

test('школьная страница: задачи по геометрии, 9 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-po-geometrii-9-klass/'); await expect(page.locator('#zadgeo79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zq-uslovie').first()).toContainText('В треугольнике ABC сторона BC = 14 см');
  await page.locator('#zq-otvet').first().fill('28');
  await page.locator('#zq-check').first().click();
  await expect(page.locator('#zq-itog').first()).toContainText('Верно! Ответ: 28 см');
});

test('школьная страница: «герой нашего времени»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-geroy-nashego-vremeni/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Михаил Юрьевич Лермонтов');
  await page.locator('#kr-mnenie').first().fill('Запомнилась глава «Тамань».');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнилась глава «Тамань».');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «горе от ума»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-gore-ot-uma/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Грибоедов');
  await page.locator('#kr-mnenie').first().fill('Чацкого жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Чацкого жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «гроза»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-groza/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Николаевич Островский');
  await page.locator('#kr-mnenie').first().fill('Катерину жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Катерину жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «мёртвые души»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-mertvye-dushi/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Васильевич Гоголь');
  await page.locator('#kr-mnenie').first().fill('Запомнился Плюшкин.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился Плюшкин.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «левша»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-levsha/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Семёнович Лесков');
  await page.locator('#kr-mnenie').first().fill('Левшу очень жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Левшу очень жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «ночь перед рождеством»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-noch-pered-rozhdestvom/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Николай Васильевич Гоголь');
  await page.locator('#kr-mnenie').first().fill('Вакула смелый.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Вакула смелый.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «станционный смотритель»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-stancionnyy-smotritel/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Александр Сергеевич Пушкин');
  await page.locator('#kr-mnenie').first().fill('Вырина жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Вырина жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «вишнёвый сад»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-vishnevyy-sad/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Антон Павлович Чехов');
  await page.locator('#kr-mnenie').first().fill('Запомнился Фирс.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Запомнился Фирс.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «юшка»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-yushka/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Андрей Платонович Платонов');
  await page.locator('#kr-mnenie').first().fill('Юшку жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Юшку жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «аленький цветочек»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-alenkiy-cvetochek/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Сергей Тимофеевич Аксаков');
  await page.locator('#kr-mnenie').first().fill('Чудище доброе.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Чудище доброе.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «чёрная курица»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-chernaya-kurica/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Антоний Погорельский');
  await page.locator('#kr-mnenie').first().fill('Чернушку жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Чернушку жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «городок в табакерке»: кратко', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-gorodok-v-tabakerke/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Владимир Фёдорович Одоевский');
  await page.locator('#kr-mnenie').first().fill('Валик смешной.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Валик смешной.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «каштанка»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-kashtanka/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Антон Павлович Чехов');
  await page.locator('#kr-mnenie').first().fill('Гуся жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Гуся жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: «серебряное копытце»: краткое содержание', async ({ page }) => {
  await page.goto('shablony/kratkoe-soderzhanie-serebryanoe-kopytce/'); await expect(page.locator('#krat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Павел Петрович Бажов');
  await page.locator('#kr-mnenie').first().fill('Мурёнку жаль.');
  await expect(page.locator('#kr-dnevnik-tekst').first()).toContainText('Моё мнение: Мурёнку жаль.');
  await page.locator('#kr-test-proverit').first().click();
  await expect(page.locator('#kr-test-itog').first()).toContainText('Верно: 0 из 14');
});

test('школьная страница: тесты по физике онлайн', async ({ page }) => {
  await page.goto('shablony/testy-po-fizike/'); await expect(page.locator('#testfiz')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tz-progress').first()).toContainText('Вопрос 1 из 10');
  await expect(page.locator('#tz-question').first()).toContainText('Что верно для газа в закрытом сосуде?');
  await page.locator('#tz-answer-3').first().click();
  await expect(page.locator('#tz-status').first()).toContainText('Верно');
  await page.locator('#tz-next').first().click();
  await expect(page.locator('#tz-progress').first()).toContainText('Вопрос 2 из 10');
});

test('школьная страница: тесты по химии онлайн', async ({ page }) => {
  await page.goto('shablony/testy-po-himii/'); await expect(page.locator('#testhim')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#th-progress').first()).toContainText('Вопрос 1 из 10');
  await expect(page.locator('#th-question').first()).toContainText('чистое вещество?');
  await page.locator('#th-answer-0').first().click();
  await expect(page.locator('#th-status').first()).toContainText('Верно');
  await page.locator('#th-next').first().click();
  await expect(page.locator('#th-progress').first()).toContainText('Вопрос 2 из 10');
});

test('школьная страница: сочинения 8 класс: темы и образцы', async ({ page }) => {
  await page.goto('shablony/sochineniya-8-klass/'); await expect(page.locator('#soch89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sj-chernovik').first()).toContainText('ориентир 200–320');
  await page.locator('#sj-vid').first().selectOption('literatura');
  await page.locator('#sj-tema').first().selectOption('8-06');
  await page.locator('#sj-p0').first().fill('В начале книги Пётр ещё незрел и легкомысленно проигрывает деньги.');
  await expect(page.locator('#sj-chernovik').first()).toContainText('Пётр ещё незрел');
  await page.locator('#sj-proverit').first().click();
  await expect(page.locator('#sj-test-itog').first()).toContainText('Верных ответов:');
});

test('школьная страница: сочинения 9 класс: темы и образцы', async ({ page }) => {
  await page.goto('shablony/sochineniya-9-klass/'); await expect(page.locator('#soch89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sj-chernovik').first()).toContainText('ориентир 230–350');
  await page.locator('#sj-vid').first().selectOption('literatura');
  await page.locator('#sj-tema').first().selectOption('9-07');
  await page.locator('#sj-p0').first().fill('В первой главе Евгений скучает среди столичных балов.');
  await expect(page.locator('#sj-chernovik').first()).toContainText('Евгений скучает');
  await page.locator('#sj-proverit').first().click();
  await expect(page.locator('#sj-test-itog').first()).toContainText('Верных ответов:');
});

test('школьная страница: онлайн-тесты 9 класс', async ({ page }) => {
  await page.goto('shablony/testy-9-klass/'); await expect(page.locator('#test9')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#t9-progress').first()).toContainText('Вопрос 1 из 10');
  await expect(page.locator('#t9-question').first()).toContainText('Кто стал председателем Совета министров');
  await page.locator('#t9-answer-0').first().click();
  await expect(page.locator('#t9-status').first()).toContainText('Верно');
  await page.locator('#t9-next').first().click();
  await expect(page.locator('#t9-progress').first()).toContainText('Вопрос 2 из 10');
});

test('школьная страница: тесты по литературе онлайн', async ({ page }) => {
  await page.goto('shablony/testy-po-literature/'); await expect(page.locator('#testlit')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tl-progress').first()).toContainText('Вопрос 1 из 10');
  await expect(page.locator('#tl-question').first()).toContainText('Кто написал рассказ «Муму»?');
  await page.locator('#tl-answer-3').first().click();
  await expect(page.locator('#tl-status').first()).toContainText('Верно.');
  await page.locator('#tl-next').first().click();
  await expect(page.locator('#tl-progress').first()).toContainText('Вопрос 2 из 10');
});

test('школьная страница: тесты по истории, 5 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii-5-klass/'); await expect(page.locator('#istk56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#iz-dlina').first().selectOption('15');
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#iz-tema').first().selectOption('egipet');
  await expect(page.locator('#iz-pole').first()).toContainText('Древний Египет');
  await page.locator('#iz-start').first().click();
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из');
});

test('школьная страница: тесты по истории, 6 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii-6-klass/'); await expect(page.locator('#istk56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#iz-dlina').first().selectOption('15');
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#iz-tema').first().selectOption('ivan3');
  await expect(page.locator('#iz-pole').first()).toContainText('Иван III');
  await page.locator('#iz-start').first().click();
  await expect(page.locator('#iz-pole').first()).toContainText('Вопрос 1 из');
});

test('школьная страница: тесты по биологии 5 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii-5-klass/'); await expect(page.locator('#biok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#bz-tema').first().selectOption('kletka');
  await expect(page.locator('#bz-pole').first()).toContainText('Клетка');
  await page.locator('#bz-dlina').first().selectOption('15');
  await page.locator('#bz-start').first().click();
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 14');
});

test('школьная страница: тесты по биологии 6 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii-6-klass/'); await expect(page.locator('#biok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#bz-tema').first().selectOption('koren');
  await expect(page.locator('#bz-pole').first()).toContainText('Корень');
  await page.locator('#bz-dlina').first().selectOption('10');
  await page.locator('#bz-start').first().click();
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: тесты по биологии 7 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii-7-klass/'); await expect(page.locator('#biok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#bz-tema').first().selectOption('griby');
  await expect(page.locator('#bz-pole').first()).toContainText('Грибы');
  await page.locator('#bz-dlina').first().selectOption('10');
  await page.locator('#bz-start').first().click();
  await expect(page.locator('#bz-pole').first()).toContainText('Вопрос 1 из 10');
});

test('школьная страница: тренажёр английской грамматики', async ({ page }) => {
  await page.goto('shablony/trenazher-po-angliyskomu/'); await expect(page.locator('#trangl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tn-progress').first()).toContainText('Задание 1 из 10');
  await expect(page.locator('#tn-sentence').first()).toContainText('I ___ at home.');
  await page.locator('#tn-choice-2').first().click();
  await expect(page.locator('#tn-feedback').first()).toContainText('Верно!');
  await page.locator('#tn-next').first().click();
  await expect(page.locator('#tn-progress').first()).toContainText('Задание 2 из 10');
});

test('школьная страница: тренажёр по математике', async ({ page }) => {
  await page.goto('shablony/trenazher-po-matematike/'); await expect(page.locator('#tranmat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tm-progress').first()).toContainText('Пример 1 из 10');
  await expect(page.locator('#tm-prompt').first()).toContainText('1 + 2 = ?');
  await page.locator('#tm-key-3').first().click();
  await page.locator('#tm-check').first().click();
  await expect(page.locator('#tm-status').first()).toContainText('Верно!');
  await page.locator('#tm-next').first().click();
  await expect(page.locator('#tm-progress').first()).toContainText('Пример 2 из 10');
});

test('школьная страница: сообщения 7 класс: темы и тексты', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-7-klass/'); await expect(page.locator('#soob78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sx-itog').first()).toContainText('Тихий океан');
  await page.locator('#sx-ob-predmet').first().selectOption('Физика');
  await expect(page.locator('#sx-ob-schet').first()).toContainText('Показано тем: 4');
  await page.locator('#sx-ochistit').first().click();
  await expect(page.locator('#sx-itog').first()).toContainText('Без названия');
});

test('школьная страница: сообщения 8 класс: темы и тексты', async ({ page }) => {
  await page.goto('shablony/soobshcheniya-8-klass/'); await expect(page.locator('#soob78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sx-itog').first()).toContainText('Озеро Байкал');
  await page.locator('#sx-ob-predmet').first().selectOption('Химия');
  await expect(page.locator('#sx-ob-schet').first()).toContainText('Показано тем: 3');
  await page.locator('#sx-ochistit').first().click();
  await expect(page.locator('#sx-itog').first()).toContainText('Без названия');
});

test('школьная страница: классный час: темы и сценарии', async ({ page }) => {
  await page.goto('shablony/klassnyy-chas/'); await expect(page.locator('#klchas')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kv-temy-schet').first()).toContainText('Найдено:');
  await page.locator('#kv-klass').first().selectOption('5');
  await page.locator('#kv-kat').first().selectOption('internet');
  await expect(page.locator('#kv-temy-list').first()).toContainText('наушники');
  await page.locator('#kv-kon-tema').first().fill('Как слушать друг друга');
  await expect(page.locator('#kv-kon-plan').first()).toContainText('Как слушать друг друга');
});

test('школьная страница: рассказ на английском с переводом', async ({ page }) => {
  await page.goto('shablony/rasskaz-na-angliyskom/'); await expect(page.locator('#rasang')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rx-status').first()).toContainText('Готово:');
  await page.locator('#rx-tema').first().selectOption('o-seme');
  await page.locator('#rx-name').first().fill('Лена');
  await page.locator('#rx-gender').first().selectOption('girl');
  await expect(page.locator('#rx-out-ru').first()).toContainText('В моей семье');
  await page.locator('#rx-uroven').first().selectOption('7-9');
  await expect(page.locator('#rx-status').first()).toContainText('предложений');
});

test('школьная страница: тесты по истории 7 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii-7-klass/'); await expect(page.locator('#istk79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#iy-tema').first().selectOption('smuta');
  await expect(page.locator('#iy-pole').first()).toContainText('Смутное время');
  await page.locator('#iy-dlina').first().selectOption('15');
  await page.locator('#iy-start').first().click();
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из');
});

test('школьная страница: тесты по истории 8 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii-8-klass/'); await expect(page.locator('#istk79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#iy-tema').first().selectOption('petr-sev');
  await expect(page.locator('#iy-pole').first()).toContainText('Пётр Первый и Северная война');
  await page.locator('#iy-dlina').first().selectOption('15');
  await page.locator('#iy-start').first().click();
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из');
});

test('школьная страница: тесты по истории 9 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-istorii-9-klass/'); await expect(page.locator('#istk79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#iy-tema').first().selectOption('g1812');
  await expect(page.locator('#iy-pole').first()).toContainText('Отечественная война 1812 года');
  await page.locator('#iy-dlina').first().selectOption('15');
  await page.locator('#iy-start').first().click();
  await expect(page.locator('#iy-pole').first()).toContainText('Вопрос 1 из');
});

test('школьная страница: тренажёр по русскому языку', async ({ page }) => {
  await page.goto('shablony/trenazher-po-russkomu-yazyku/'); await expect(page.locator('#tranrus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tu-progress').first()).toContainText('Задание 1 из 10');
  await expect(page.locator('#tu-question').first()).toContainText('в___да');
  await page.locator('#tu-choice-1').first().click();
  await expect(page.locator('#tu-status').first()).toContainText('Верно!');
  await page.locator('#tu-next').first().click();
  await expect(page.locator('#tu-progress').first()).toContainText('Задание 2 из 10');
});

test('школьная страница: тесты по географии 5 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii-5-klass/'); await expect(page.locator('#geok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#gz-dlina').first().selectOption('15');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#gz-tema').first().selectOption('plan');
  await expect(page.locator('#geok57').first()).toContainText('План местности и масштаб');
});

test('школьная страница: тесты по географии 6 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii-6-klass/'); await expect(page.locator('#geok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#gz-dlina').first().selectOption('15');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#gz-tema').first().selectOption('atmosfera');
  await expect(page.locator('#geok57').first()).toContainText('Атмосфера и элементы погоды');
});

test('школьная страница: тесты по географии 7 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii-7-klass/'); await expect(page.locator('#geok57')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#gz-dlina').first().selectOption('15');
  await expect(page.locator('#geok57').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#gz-tema').first().selectOption('afrika');
  await expect(page.locator('#geok57').first()).toContainText('Африка');
});

test('школьная страница: тесты по географии 8 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii-8-klass/'); await expect(page.locator('#geok89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gy-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#gy-tema').first().selectOption('vremya');
  await expect(page.locator('#gy-pole').first()).toContainText('Часовые зоны');
  await page.locator('#gy-dlina').first().selectOption('15');
  await expect(page.locator('#gy-pole').first()).toContainText('Вопрос 1 из 14');
});

test('школьная страница: тесты по географии 9 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-geografii-9-klass/'); await expect(page.locator('#geok89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gy-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#gy-tema').first().selectOption('tek');
  await expect(page.locator('#gy-pole').first()).toContainText('Топливно-энергетический');
  await page.locator('#gy-dlina').first().selectOption('20');
  await expect(page.locator('#gy-pole').first()).toContainText('Вопрос 1 из 14');
});

test('школьная страница: тесты по биологии 8 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii-8-klass/'); await expect(page.locator('#biok89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#by-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#by-tema').first().selectOption('ryby');
  await page.locator('#by-dlina').first().selectOption('10');
  await page.locator('#by-start').first().click();
  await expect(page.locator('#by-pole').first()).toContainText('Рыбы');
});

test('школьная страница: тесты по биологии 9 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-biologii-9-klass/'); await expect(page.locator('#biok89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#by-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#by-tema').first().selectOption('serdce');
  await page.locator('#by-dlina').first().selectOption('10');
  await page.locator('#by-start').first().click();
  await expect(page.locator('#by-pole').first()).toContainText('Сердце и сосуды');
});

test('школьная страница: тесты по обществознанию 8 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-obshchestvoznaniyu-8-klass/'); await expect(page.locator('#obsk89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#oz-dlina').first().selectOption('15');
  await expect(page.locator('#oz-pole').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#oz-tema').first().selectOption('nalogi');
  await expect(page.locator('#oz-pole').first()).toContainText('Налоги простыми словами');
});

test('школьная страница: тесты по обществознанию 9 класс', async ({ page }) => {
  await page.goto('shablony/testy-po-obshchestvoznaniyu-9-klass/'); await expect(page.locator('#obsk89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#oz-pole').first()).toContainText('Вопрос 1 из 10');
  await page.locator('#oz-dlina').first().selectOption('15');
  await expect(page.locator('#oz-pole').first()).toContainText('Вопрос 1 из 15');
  await page.locator('#oz-tema').first().selectOption('trudovoe');
  await expect(page.locator('#oz-pole').first()).toContainText('Трудовое право');
});

test('школьная страница: контрольные по русскому, 7 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-po-russkomu-7-klass/'); await expect(page.locator('#konrus79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kq-otvet').first()).toContainText('Готово: 7');
  await page.locator('#kq-tema').first().selectOption('prich');
  await expect(page.locator('#kq-otvet').first()).toContainText('12 заданий');
  await page.locator('#kq-otvety').first().click();
  await expect(page.locator('#kq-otvet').first()).toContainText('Показаны ответы');
});

test('школьная страница: контрольные по русскому, 8 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-po-russkomu-8-klass/'); await expect(page.locator('#konrus79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kq-otvet').first()).toContainText('Готово: 8');
  await page.locator('#kq-tema').first().selectOption('odnosost');
  await expect(page.locator('#kq-otvet').first()).toContainText('12 заданий');
  await page.locator('#kq-otvety').first().click();
  await expect(page.locator('#kq-otvet').first()).toContainText('Показаны ответы');
});

test('школьная страница: контрольные по русскому, 9 класс', async ({ page }) => {
  await page.goto('shablony/kontrolnye-raboty-po-russkomu-9-klass/'); await expect(page.locator('#konrus79')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kq-otvet').first()).toContainText('Готово: 9');
  await page.locator('#kq-tema').first().selectOption('spp');
  await expect(page.locator('#kq-otvet').first()).toContainText('12 заданий');
  await page.locator('#kq-otvety').first().click();
  await expect(page.locator('#kq-otvet').first()).toContainText('Показаны ответы');
});

test('школьная страница: диктанты по русскому языку, 8 класс', async ({ page }) => {
  await page.goto('shablony/diktanty-8-klass/'); await expect(page.locator('#dikt89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dq-rezultat').first()).toContainText('Повторение: кабачок-великан');
  await page.locator('#dq-chetvert').first().selectOption('2');
  await expect(page.locator('#dq-rezultat').first()).toContainText('Приложение: пароход-музей');
  await page.locator('#dq-proverit').first().click();
  await expect(page.locator('#dq-rezultat').first()).toContainText('Введите текст диктанта');
});

test('школьная страница: диктанты по русскому языку, 9 класс', async ({ page }) => {
  await page.goto('shablony/diktanty-9-klass/'); await expect(page.locator('#dikt89')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dq-rezultat').first()).toContainText('Повторение: почти непотопляемый');
  await page.locator('#dq-chetvert').first().selectOption('2');
  await expect(page.locator('#dq-rezultat').first()).toContainText('СПП определительное: бюро находок');
  await page.locator('#dq-proverit').first().click();
  await expect(page.locator('#dq-rezultat').first()).toContainText('Введите текст диктанта');
});

test('школьная страница: словарные слова, 5 класс', async ({ page }) => {
  await page.goto('shablony/slovarnye-slova-5-klass/'); await expect(page.locator('#slv56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 220 слов из 220.');
  await expect(page.locator('#vq-schet').first()).toContainText('Слово 1 из 10.');
  await page.locator('#vq-filtr-vid').first().selectOption('удвоенная');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 29 слов из 220.');
  await page.locator('#vq-filtr-vid').first().selectOption('vse');
  await page.locator('#vq-poisk').first().fill('абонемент');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 1 слово из 220.');
});

test('школьная страница: словарные слова, 6 класс', async ({ page }) => {
  await page.goto('shablony/slovarnye-slova-6-klass/'); await expect(page.locator('#slv56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 220 слов из 220.');
  await expect(page.locator('#vq-schet').first()).toContainText('Слово 1 из 10.');
  await page.locator('#vq-filtr-vid').first().selectOption('удвоенная');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 41 слово из 220.');
  await page.locator('#vq-filtr-vid').first().selectOption('vse');
  await page.locator('#vq-poisk').first().fill('авангард');
  await expect(page.locator('#vq-poisk-count').first()).toContainText('Показано: 1 слово из 220.');
});

test('школьная страница: изложения, 5 класс: тексты с планом', async ({ page }) => {
  await page.goto('shablony/izlozheniya-5-klass/'); await expect(page.locator('#izl56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('main').first()).toContainText('Старый компас деда');
  await page.locator('#ix-vvod').first().fill('Коля нашёл в столе латунный компас. Дедушка рассказал, как в туман стрелка помогла ему выйти к сторожке. Вечером Коля сшил для компаса чехол.');
  await page.locator('#ix-proverit').first().click();
  await expect(page.locator('main').first()).toContainText('Опорных слов найдено');
  await page.locator('#ix-vid').first().selectOption('szhatoe');
  await expect(page.locator('#ix-metki').first()).toContainText('Сжатое');
});

test('школьная страница: изложения, 6 класс: тексты с планом', async ({ page }) => {
  await page.goto('shablony/izlozheniya-6-klass/'); await expect(page.locator('#izl56')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('main').first()).toContainText('Мастерская старого часовщика');
  await page.locator('#ix-vvod').first().fill('В мастерской на верстаке под лампой с зелёным абажуром лежали пинцеты, а на стене тикали ходики с маятником. Мастер дал Коле шестерёнку.');
  await page.locator('#ix-proverit').first().click();
  await expect(page.locator('main').first()).toContainText('Опорных слов найдено');
  await page.locator('#ix-vid').first().selectOption('szhatoe');
  await expect(page.locator('#ix-metki').first()).toContainText('Сжатое');
});

test('школьная страница: изложения, 7 класс', async ({ page }) => {
  await page.goto('shablony/izlozheniya-7-klass/'); await expect(page.locator('#izl78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iy-info').first()).toContainText('Первая полка');
  await page.locator('#iy-vid').first().selectOption('szhatoe');
  await expect(page.locator('#iy-info').first()).toContainText('сжатое');
  await page.locator('#iy-vvod').first().fill('Перед контрольной Лена шла к остановке через туманный сквер. Она села в первый трамвай, открыла тетрадь и вспомнила формулы.');
  await page.locator('#iy-proverit').first().click();
  await expect(page.locator('#iy-rezultat').first()).toContainText('Опорные слова нашлись');
});

test('школьная страница: изложения, 8 класс', async ({ page }) => {
  await page.goto('shablony/izlozheniya-8-klass/'); await expect(page.locator('#izl78')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iy-info').first()).toContainText('Деревянное чудо на острове');
  await page.locator('#iy-vid').first().selectOption('szhatoe');
  await expect(page.locator('#iy-info').first()).toContainText('сжатое');
  await page.locator('#iy-vvod').first().fill('Байкал похож на море. Его глубина 1642 метра, из него вытекает Ангара, а в чистой воде живёт нерпа.');
  await page.locator('#iy-proverit').first().click();
  await expect(page.locator('#iy-rezultat').first()).toContainText('Опорные слова нашлись');
});

test('школьная страница: сжатое изложение огэ: тренажёр', async ({ page }) => {
  await page.goto('shablony/szhatoe-izlozhenie-oge/'); await expect(page.locator('#szhizl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#iz-slova-schet').first()).toContainText('Слов: 0 (минимум 70)');
  await page.locator('#iz-vvod').first().fill('Признать свою ошибку труднее, чем найти ей оправдание.\n\nКогда человек прямо признаёт, что был неправ, разговор переходит к делу.\n\nПромах прощают легче, чем попытку его скрыть.');
  await expect(page.locator('#iz-slova-schet').first()).toContainText('Слов: 26');
  await page.locator('#iz-proverit').first().click();
  await expect(page.locator('#iz-otvet').first()).toContainText('Абзацев ровно 3');
  await page.locator('#iz-upr-tip').first().selectOption('obobshchenie');
  await expect(page.locator('#iz-upr-karta').first()).toContainText('Обобщение');
});

test('школьная страница: сочинение по картине, 2–7 класс', async ({ page }) => {
  await page.goto('shablony/sochinenie-po-kartine/'); await expect(page.locator('#sochkar')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xk-stat').first()).toContainText('слов');
  await page.locator('#xk-kartina').first().selectOption('mart-levitan');
  await expect(page.locator('#xk-plan').first()).toContainText('Лошадь у крыльца');
  await expect(page.locator('#xk-sovet').first()).toContainText('ориентир');
  await page.locator('#xk-uroven').first().selectOption('star');
  await expect(page.locator('#xk-stat').first()).toContainText('150–220');
  await page.locator('#xk-proverit').first().click();
  await expect(page.locator('#xk-test-itog').first()).toContainText('Верных ответов');
});

test('школьная страница: сценарий дня рождения дома', async ({ page }) => {
  await page.goto('shablony/scenariy-dnya-rozhdeniya/'); await expect(page.locator('#scdrozh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xs-otvet').first()).toContainText('Экспедиция за кухонным столом');
  await page.locator('#xs-vozrast').first().selectOption('5-6');
  await expect(page.locator('#xs-otvet').first()).toContainText('Почта с крыши');
  await page.locator('#xs-minut').first().selectOption('30');
  await expect(page.locator('#xs-otvet').first()).toContainText('= 30');
});

test('школьная страница: игры и конкурсы на день рождения', async ({ page }) => {
  await page.goto('shablony/igry-na-den-rozhdeniya/'); await expect(page.locator('#scdrozh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xs-ig-schet').first()).toContainText('Найдено: 60');
  await page.locator('#xs-ig-vozrast').first().selectOption('3-4');
  await expect(page.locator('#xs-ig-list').first()).toContainText('Каша для великана');
  await page.locator('#xs-ig-sbros').first().click();
  await page.locator('#xs-ig-poisk').first().fill('мост');
  await expect(page.locator('#xs-ig-schet').first()).toContainText('Найдено: 2');
});

test('школьная страница: биографии писателей кратко', async ({ page }) => {
  await page.goto('shablony/biografii-pisateley/'); await expect(page.locator('#biogp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xb-schet').first()).toContainText('Найдено писателей: 30 из 30');
  await page.locator('#xb-poisk').first().fill('Пушкин');
  await expect(page.locator('#xb-schet').first()).toContainText('Найдено писателей: 1 из 30');
  await page.locator('#xb-poisk').first().fill('');
  await page.locator('#xb-sovrem-kto').first().selectOption('lermontov');
  await expect(page.locator('#xb-sovrem-otvet').first()).toContainText('Лермонтов');
});

test('школьная страница: биография пушкина кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-pushkina/'); await expect(page.locator('#biogp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xb-rasskaz-slov').first()).toContainText('Объём: 118');
  await page.locator('[data-dlina="5-7"]').first().click();
  await expect(page.locator('#xb-rasskaz-slov').first()).toContainText('Объём: 281');
  await page.locator('#xb-dok-min').first().selectOption('5');
  await expect(page.locator('#xb-dok-slov').first()).toContainText('примерно 5');
  await expect(page.locator('#xb-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: биография лермонтова кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-lermontova/'); await expect(page.locator('#biogp')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xb-rasskaz-slov').first()).toContainText('Объём: 113');
  await page.locator('[data-dlina="5-7"]').first().click();
  await expect(page.locator('#xb-rasskaz-slov').first()).toContainText('Объём: 281');
  await page.locator('#xb-dok-min').first().selectOption('5');
  await expect(page.locator('#xb-dok-slov').first()).toContainText('примерно 5');
  await expect(page.locator('#xb-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: задания на лето: 1–4 класс', async ({ page }) => {
  await page.goto('shablony/zadaniya-na-leto/'); await expect(page.locator('#zadleto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xl-itog').first()).toContainText('4 листа');
  await page.locator('#xl-klass').first().selectOption('2');
  await expect(page.locator('#xl-itog').first()).toContainText('После 2 класса');
  await page.locator('#xl-treker-sbros').first().click();
  await expect(page.locator('#xl-treker-schet').first()).toContainText('0 из 40');
});

test('школьная страница: задания на лето после 1 класса', async ({ page }) => {
  await page.goto('shablony/zadaniya-na-leto-posle-1-klassa/'); await expect(page.locator('#zadleto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xl-vopros').first()).toContainText('День 1');
  await page.locator('#xl-otvet').first().fill('13');
  await page.locator('#xl-proverit').first().click();
  await expect(page.locator('#xl-status').first()).toContainText('Верно');
  await expect(page.locator('#xl-razbor').first()).toContainText('Ответ');
  await page.locator('#xl-podskazka-btn').first().click();
  await expect(page.locator('#xl-podskazka').first()).toContainText('Подсказка');
});

test('школьная страница: задания на лето после 2 класса', async ({ page }) => {
  await page.goto('shablony/zadaniya-na-leto-posle-2-klassa/'); await expect(page.locator('#zadleto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xl-vopros').first()).toContainText('День 1');
  await page.locator('#xl-otvet').first().fill('7');
  await page.locator('#xl-proverit').first().click();
  await expect(page.locator('#xl-status').first()).toContainText('Верно');
  await expect(page.locator('#xl-razbor').first()).toContainText('Ответ');
  await page.locator('#xl-podskazka-btn').first().click();
  await expect(page.locator('#xl-podskazka').first()).toContainText('Подсказка');
});

test('школьная страница: задания на лето после 3 класса', async ({ page }) => {
  await page.goto('shablony/zadaniya-na-leto-posle-3-klassa/'); await expect(page.locator('#zadleto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xl-vopros').first()).toContainText('День 1');
  await page.locator('#xl-otvet').first().fill('117');
  await page.locator('#xl-proverit').first().click();
  await expect(page.locator('#xl-status').first()).toContainText('Верно');
  await expect(page.locator('#xl-razbor').first()).toContainText('Ответ');
  await page.locator('#xl-podskazka-btn').first().click();
  await expect(page.locator('#xl-podskazka').first()).toContainText('Подсказка');
});

test('школьная страница: задания на лето после 4 класса', async ({ page }) => {
  await page.goto('shablony/zadaniya-na-leto-posle-4-klassa/'); await expect(page.locator('#zadleto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xl-vopros').first()).toContainText('День 1');
  await page.locator('#xl-otvet').first().fill('16130');
  await page.locator('#xl-proverit').first().click();
  await expect(page.locator('#xl-status').first()).toContainText('Верно');
  await expect(page.locator('#xl-razbor').first()).toContainText('Ответ');
  await page.locator('#xl-podskazka-btn').first().click();
  await expect(page.locator('#xl-podskazka').first()).toContainText('Подсказка');
});

test('школьная страница: задания по русскому, 1 класс', async ({ page }) => {
  await page.goto('shablony/zadaniya-po-russkomu-yazyku-1-klass/'); await expect(page.locator('#ruszad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xq-itog').first()).toContainText('В этом наборе отвечено:');
  await page.locator('#xq-tema').first().selectOption('zhi-shi');
  await page.locator('#xq-kol').first().selectOption('5');
  await expect(page.locator('#xq-itog').first()).toContainText('0 из 5');
  await page.locator('#xq-v-2-3').first().click();
  await expect(page.locator('#xq-r-2').first()).toContainText('Верно!');
  await expect(page.locator('#xq-r-2').first()).toContainText('В трёх рядах спряталось');
  await expect(page.locator('#xq-itog').first()).toContainText('1 из 5');
});

test('школьная страница: задания по русскому, 2 класс', async ({ page }) => {
  await page.goto('shablony/zadaniya-po-russkomu-yazyku-2-klass/'); await expect(page.locator('#ruszad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xq-itog').first()).toContainText('В этом наборе отвечено:');
  await page.locator('#xq-tema').first().selectOption('bezudarnaya');
  await page.locator('#xq-kol').first().selectOption('5');
  await expect(page.locator('#xq-itog').first()).toContainText('0 из 5');
  await page.locator('#xq-v-1-0').first().click();
  await expect(page.locator('#xq-r-1').first()).toContainText('Верно!');
  await expect(page.locator('#xq-r-1').first()).toContainText('В слове «свет» она');
  await expect(page.locator('#xq-itog').first()).toContainText('1 из 5');
});

test('школьная страница: задания по русскому, 3 класс', async ({ page }) => {
  await page.goto('shablony/zadaniya-po-russkomu-yazyku-3-klass/'); await expect(page.locator('#ruszad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xq-itog').first()).toContainText('В этом наборе отвечено:');
  await page.locator('#xq-tema').first().selectOption('padezhi');
  await page.locator('#xq-kol').first().selectOption('5');
  await expect(page.locator('#xq-itog').first()).toContainText('0 из 5');
  await page.locator('#xq-v-1-2').first().click();
  await expect(page.locator('#xq-r-1').first()).toContainText('Верно!');
  await expect(page.locator('#xq-r-1').first()).toContainText('Над, за, перед (чем?)');
  await expect(page.locator('#xq-itog').first()).toContainText('1 из 5');
});

test('школьная страница: задания по русскому, 4 класс', async ({ page }) => {
  await page.goto('shablony/zadaniya-po-russkomu-yazyku-4-klass/'); await expect(page.locator('#ruszad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xq-itog').first()).toContainText('В этом наборе отвечено:');
  await page.locator('#xq-tema').first().selectOption('spryazh');
  await page.locator('#xq-kol').first().selectOption('5');
  await expect(page.locator('#xq-itog').first()).toContainText('0 из 5');
  await page.locator('#xq-v-1-0').first().click();
  await expect(page.locator('#xq-r-1').first()).toContainText('Верно!');
  await expect(page.locator('#xq-r-1').first()).toContainText('Клеить – на -ить,');
  await expect(page.locator('#xq-itog').first()).toContainText('1 из 5');
});

test('школьная страница: сценарий на 23 февраля', async ({ page }) => {
  await page.goto('shablony/scenariy-23-fevralya/'); await expect(page.locator('#scfevr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xf-otvet').first()).toContainText('Кот на дереве');
  await page.locator('#xf-vozrast').first().selectOption('kl34');
  await expect(page.locator('#xf-otvet').first()).toContainText('Гора Выручайка');
  await page.locator('#xf-minut').first().selectOption('10');
  await expect(page.locator('#xf-otvet').first()).toContainText('= 10');
});

test('школьная страница: конкурсы на 23 февраля', async ({ page }) => {
  await page.goto('shablony/konkursy-na-23-fevralya/'); await expect(page.locator('#scfevr')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xf-k-schet').first()).toContainText('Найдено: 40');
  await page.locator('#xf-k-vozrast').first().selectOption('sad45');
  await expect(page.locator('#xf-k-list').first()).toContainText('Большая волна');
  await page.locator('#xf-k-sbros').first().click();
  await page.locator('#xf-k-poisk').first().fill('алфавит');
  await expect(page.locator('#xf-k-schet').first()).toContainText('Найдено: 1');
});

test('школьная страница: сценарий на 8 марта', async ({ page }) => {
  await page.goto('shablony/scenariy-8-marta/'); await expect(page.locator('#scmart')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xv-otvet').first()).toContainText('Лавка, где платят улыбкой');
  await page.locator('#xv-vozrast').first().selectOption('kl34');
  await expect(page.locator('#xv-otvet').first()).toContainText('Первая капель');
  await page.locator('#xv-minut').first().selectOption('10');
  await expect(page.locator('#xv-otvet').first()).toContainText('= 10');
});

test('школьная страница: конкурсы на 8 марта', async ({ page }) => {
  await page.goto('shablony/konkursy-na-8-marta/'); await expect(page.locator('#scmart')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xv-k-schet').first()).toContainText('Найдено: 40');
  await page.locator('#xv-k-vozrast').first().selectOption('sad34');
  await expect(page.locator('#xv-k-list').first()).toContainText('Лепесток к лепестку');
  await page.locator('#xv-k-sbros').first().click();
  await page.locator('#xv-k-poisk').first().fill('зонт');
  await expect(page.locator('#xv-k-schet').first()).toContainText('Найдено: 1');
});

test('школьная страница: амурский тигр – красная книга', async ({ page }) => {
  await page.goto('shablony/amurskiy-tigr/'); await expect(page.locator('#zverkk')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#xz-klass').first().selectOption('2');
  await expect(page.locator('#xz-status').first()).toContainText('Текст для 2 класса готов');
  await page.locator('#xz-avtor').first().fill('Коля');
  await page.locator('#xz-podskazka').first().click();
  await expect(page.locator('#xz-razbor').first()).toContainText('Подсказка');
});

test('школьная страница: снежный барс (ирбис) – красная книга', async ({ page }) => {
  await page.goto('shablony/snezhnyy-bars/'); await expect(page.locator('#zverkk')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#xz-klass').first().selectOption('4');
  await expect(page.locator('#xz-status').first()).toContainText('Текст для 4 класса готов');
  await page.locator('#xz-avtor').first().fill('Лена');
  await page.locator('#xz-podskazka').first().click();
  await expect(page.locator('#xz-razbor').first()).toContainText('Подсказка');
});

test('школьная страница: белый медведь – красная книга', async ({ page }) => {
  await page.goto('shablony/belyy-medved/'); await expect(page.locator('#zverkk')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#xz-klass').first().selectOption('2');
  await expect(page.locator('#xz-status').first()).toContainText('Текст для 2 класса готов');
  await page.locator('#xz-avtor').first().fill('Петя');
  await page.locator('#xz-podskazka').first().click();
  await expect(page.locator('#xz-razbor').first()).toContainText('Подсказка');
});

test('школьная страница: зубр – красная книга россии', async ({ page }) => {
  await page.goto('shablony/zubr/'); await expect(page.locator('#zverkk')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#xz-klass').first().selectOption('4');
  await expect(page.locator('#xz-status').first()).toContainText('Текст для 4 класса готов');
  await page.locator('#xz-avtor').first().fill('Оля');
  await page.locator('#xz-podskazka').first().click();
  await expect(page.locator('#xz-razbor').first()).toContainText('Подсказка');
});

test('школьная страница: манул – красная книга россии', async ({ page }) => {
  await page.goto('shablony/manul/'); await expect(page.locator('#zverkk')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#xz-klass').first().selectOption('2');
  await expect(page.locator('#xz-status').first()).toContainText('Текст для 2 класса готов');
  await page.locator('#xz-avtor').first().fill('Миша');
  await page.locator('#xz-podskazka').first().click();
  await expect(page.locator('#xz-razbor').first()).toContainText('Подсказка');
});

test('школьная страница: биография толстого кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-tolstogo/'); await expect(page.locator('#biogp2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('[data-dlina="5-7"]').first().click();
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('#xw-dok-min').first().selectOption('5');
  await expect(page.locator('#xw-dok-slov').first()).toContainText('5 минут');
  await page.locator('#xw-viktorina-sbros').first().click();
  await expect(page.locator('#xw-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: биография чехова кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-chehova/'); await expect(page.locator('#biogp2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('[data-dlina="9"]').first().click();
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('#xw-dok-klass').first().selectOption('9');
  await expect(page.locator('#xw-dok-slov').first()).toContainText('3 минуты');
  await page.locator('#xw-viktorina-sbros').first().click();
  await expect(page.locator('#xw-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: биография некрасова кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-nekrasova/'); await expect(page.locator('#biogp2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('[data-dlina="5-7"]').first().click();
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('#xw-dok-min').first().selectOption('1');
  await expect(page.locator('#xw-dok-slov').first()).toContainText('1 минута');
  await page.locator('#xw-viktorina-sbros').first().click();
  await expect(page.locator('#xw-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: биография есенина кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-esenina/'); await expect(page.locator('#biogp2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('[data-dlina="5-7"]').first().click();
  await expect(page.locator('#xw-rasskaz-slov').first()).toContainText('слов');
  await page.locator('#xw-dok-klass').first().selectOption('1-4');
  await expect(page.locator('#xw-dok-slov').first()).toContainText('3 минуты');
  await page.locator('#xw-viktorina-sbros').first().click();
  await expect(page.locator('#xw-viktorina-schet').first()).toContainText('Всего вопросов: 20');
});

test('школьная страница: как нарисовать бабочку поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-babochku/'); await expect(page.locator('#baboch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#baboch').first()).toContainText('Классическая');
  await page.locator('#baboch [data-bab="sboku"]').first().click();
  await expect(page.locator('#baboch').first()).toContainText('профиль');
});

test('школьная страница: как нарисовать цветок поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-cvetok/'); await expect(page.locator('#cvetok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#cvetok').first()).toContainText('Ромашка');
  await page.locator('#cvetok [data-cvet="roza"]').first().click();
  await expect(page.locator('#cvetok').first()).toContainText('спираль');
});

test('школьная страница: как нарисовать ёжика поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-ezhika/'); await expect(page.locator('#ezhik')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ezhik').first()).toContainText('Ёжик сбоку');
});

test('школьная страница: поделки на день космонавтики', async ({ page }) => {
  await page.goto('shablony/podelki-na-den-kosmonavtiki/'); await expect(page.locator('#kosmod')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kosmod').first()).toContainText('Ракета');
  await page.locator('#kosmod [data-pod="sistema"]').first().click();
  await expect(page.locator('#kosmod').first()).toContainText('Солнце');
});

test('школьная страница: как нарисовать машину поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-mashinu/'); await expect(page.locator('#mashina')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mashina').first()).toContainText('Легковая машина');
});

test('школьная страница: как нарисовать рыбку поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-rybku/'); await expect(page.locator('#rybka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rybka').first()).toContainText('Золотая рыбка');
});

test('школьная страница: как нарисовать сову поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-sovu/'); await expect(page.locator('#sova')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sova').first()).toContainText('Простая сова');
});

test('школьная страница: разностное сравнение', async ({ page }) => {
  await page.goto('shablony/raznostnoe-sravnenie/'); await expect(page.locator('#sravzad')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: кратное сравнение', async ({ page }) => {
  await page.goto('shablony/kratnoe-sravnenie/'); await expect(page.locator('#sravzad')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: приведение к единице', async ({ page }) => {
  await page.goto('shablony/privedenie-k-edinice/'); await expect(page.locator('#sravzad')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: числа по сумме и разности', async ({ page }) => {
  await page.goto('shablony/chisla-po-summe-i-raznosti/'); await expect(page.locator('#sravzad')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: задачи на разрезы', async ({ page }) => {
  await page.goto('shablony/zadachi-na-razrezy/'); await expect(page.locator('#syuzhet')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: головы и ноги', async ({ page }) => {
  await page.goto('shablony/golovy-i-nogi/'); await expect(page.locator('#syuzhet')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: задачи на совместную работу', async ({ page }) => {
  await page.goto('shablony/zadachi-na-sovmestnuyu-rabotu/'); await expect(page.locator('#syuzhet')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: пропорциональное деление', async ({ page }) => {
  await page.goto('shablony/proporcionalnoe-delenie/'); await expect(page.locator('#syuzhet')).toHaveAttribute('data-gotovo', '1');
  await page.locator('#resheniya').first().click();
  await expect(page.locator('#resheniya').first()).toContainText('Скрыть решения');
});

test('школьная страница: река амур – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-amur/'); await expect(page.locator('#amur')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Амуре: 2, 3 и 4 класс');
  await page.locator('#amur-assemble').first().click();
  await expect(page.locator('#amur-words').first()).toContainText('Слов:');
});

test('школьная страница: антитеза в литературе', async ({ page }) => {
  await page.goto('shablony/antiteza-v-literature/'); await expect(page.locator('#antiteza')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#antiteza').first()).toContainText('Кратко');
  await page.locator('#antiteza-reset').first().click();
  await expect(page.locator('#antiteza-score').first()).toContainText('Отвечено:');
});

test('школьная страница: астероиды', async ({ page }) => {
  await page.goto('shablony/asteroidy/'); await expect(page.locator('#asteroidy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое астероиды');
  await page.locator('#asteroidy-tfreset').first().click();
  await expect(page.locator('#asteroidy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#asteroidy-reset').first().click();
  await expect(page.locator('#asteroidy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: атмосферное давление', async ({ page }) => {
  await page.goto('shablony/atmosfernoe-davlenie/'); await expect(page.locator('#atmosdavlenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое атмосферное давление');
  await page.locator('#atmosdavlenie-tfreset').first().click();
  await expect(page.locator('#atmosdavlenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#atmosdavlenie-reset').first().click();
  await expect(page.locator('#atmosdavlenie-score').first()).toContainText('Отвечено:');
  await page.locator('#atmosdavlenie-inputreset').first().click();
  await expect(page.locator('#atmosdavlenie-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: атмосферные осадки', async ({ page }) => {
  await page.goto('shablony/atmosfernye-osadki/'); await expect(page.locator('#atmososadki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое атмосферные осадки');
  await page.locator('#atmososadki-tfreset').first().click();
  await expect(page.locator('#atmososadki-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#atmososadki-reset').first().click();
  await expect(page.locator('#atmososadki-score').first()).toContainText('Отвечено:');
});

test('школьная страница: иван айвазовский – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-ayvazovskogo/'); await expect(page.locator('#ayvazovskiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ayvazovskiy').first()).toContainText('Краткое');
  await page.locator('#ayvazovskiy-reset').first().click();
  await expect(page.locator('#ayvazovskiy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: как определить азимут', async ({ page }) => {
  await page.goto('shablony/kak-opredelit-azimut/'); await expect(page.locator('#azimut')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#azimut').first()).toContainText('Кратко');
  await page.locator('#azimut-reset').first().click();
  await expect(page.locator('#azimut-score').first()).toContainText('Отвечено:');
});

test('школьная страница: бах: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-baha/'); await expect(page.locator('#bah')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bah').first()).toContainText('Бах');
  await page.locator('#bah-assemble').first().click();
  await expect(page.locator('#bah-words').first()).toContainText('Слов:');
});

test('школьная страница: биография барто', async ({ page }) => {
  await page.goto('shablony/biografiya-barto/'); await expect(page.locator('#barto')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Агнии Барто');
  await page.locator('#barto-tfreset').first().click();
  await expect(page.locator('#barto-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#barto-reset').first().click();
  await expect(page.locator('#barto-score').first()).toContainText('Отвечено:');
});

test('школьная страница: венерин башмачок – красная книга', async ({ page }) => {
  await page.goto('shablony/venerin-bashmachok/'); await expect(page.locator('#bashmachok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bashmachok').first()).toContainText('Венерин башмачок настоящий');
  await page.locator('#bashmachok-assemble').first().click();
  await expect(page.locator('#bashmachok-words').first()).toContainText('Слов:');
});

test('школьная страница: озеро байкал – окружающий мир', async ({ page }) => {
  await page.goto('shablony/ozero-baykal/'); await expect(page.locator('#baykal')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о Байкале: 2, 3 и 4 класс');
  await page.locator('#baykal-assemble').first().click();
  await expect(page.locator('#baykal-words').first()).toContainText('Слов:');
});

test('школьная страница: бажов: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-bazhova/'); await expect(page.locator('#bazhov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bazhov').first()).toContainText('Бажов');
  await page.locator('#bazhov-assemble').first().click();
  await expect(page.locator('#bazhov-words').first()).toContainText('Слов:');
});

test('школьная страница: берёза повислая', async ({ page }) => {
  await page.goto('shablony/bereza-povislaya/'); await expect(page.locator('#berezapovislaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о берёзе повислой');
  await page.locator('#berezapovislaya-tfreset').first().click();
  await expect(page.locator('#berezapovislaya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#berezapovislaya-reset').first().click();
  await expect(page.locator('#berezapovislaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: витус беринг – 5 класс', async ({ page }) => {
  await page.goto('shablony/vitus-bering/'); await expect(page.locator('#bering')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bering').first()).toContainText('Краткое');
  await page.locator('#bering-reset').first().click();
  await expect(page.locator('#bering-score').first()).toContainText('Отвечено:');
});

test('школьная страница: бетховен: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-bethovena/'); await expect(page.locator('#bethoven')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bethoven').first()).toContainText('Бетховен');
  await page.locator('#bethoven-assemble').first().click();
  await expect(page.locator('#bethoven-words').first()).toContainText('Слов:');
});

test('школьная страница: бианки: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-bianki/'); await expect(page.locator('#bianki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bianki').first()).toContainText('Бианки');
  await page.locator('#bianki-assemble').first().click();
  await expect(page.locator('#bianki-words').first()).toContainText('Слов:');
});

test('школьная страница: биография блока кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-bloka/'); await expect(page.locator('#blok')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#blok').first()).toContainText('Блок');
  await page.locator('#blok-assemble').first().click();
  await expect(page.locator('#blok-words').first()).toContainText('Слов:');
});

test('школьная страница: богородская игрушка', async ({ page }) => {
  await page.goto('shablony/bogorodskaya-igrushka/'); await expect(page.locator('#bogorod')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сообщение о богородской игрушке');
  await page.locator('#bogorod-tfreset').first().click();
  await expect(page.locator('#bogorod-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#bogorod-reset').first().click();
  await expect(page.locator('#bogorod-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография брюллова', async ({ page }) => {
  await page.goto('shablony/biografiya-bryullova/'); await expect(page.locator('#bryullov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Карла Брюллова');
  await page.locator('#bryullov-tfreset').first().click();
  await expect(page.locator('#bryullov-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#bryullov-reset').first().click();
  await expect(page.locator('#bryullov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: поделки из бумаги для детей', async ({ page }) => {
  await page.goto('shablony/podelki-iz-bumagi-dlya-detey/'); await expect(page.locator('#bumagadeti')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#bumagadeti-status').first()).toContainText('Пять поделок из бумаги');
});

test('школьная страница: иван бунин', async ({ page }) => {
  await page.goto('shablony/biografiya-bunina/'); await expect(page.locator('#bunin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Ивана Бунина');
  await page.locator('#bunin-tfreset').first().click();
  await expect(page.locator('#bunin-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#bunin-reset').first().click();
  await expect(page.locator('#bunin-score').first()).toContainText('Отвечено:');
});

test('школьная страница: каспийское море – окружающий мир', async ({ page }) => {
  await page.goto('shablony/kaspiyskoe-more/'); await expect(page.locator('#caspiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#caspiy').first()).toContainText('Каспийское море');
  await page.locator('#caspiy-assemble').first().click();
  await expect(page.locator('#caspiy-words').first()).toContainText('Слов:');
});

test('школьная страница: цена, количество, стоимость', async ({ page }) => {
  await page.goto('shablony/cena-kolichestvo-stoimost/'); await expect(page.locator('#cena3')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#cena3-seriya-1').first()).toContainText('Одна покупка');
  await page.locator('#cena3-1-1').first().fill('64');
  await page.locator('[data-task="1"] [data-check]').first().click();
  await expect(page.locator('[data-task="1"] .cena3-feedback').first()).toContainText('Всё верно!');
  await page.locator('#cena3-series').first().selectOption('5');
  await expect(page.locator('#cena3-seriya-5').first()).toContainText('Одинаковая цена');
});

test('школьная страница: чайковский: биография для детей', async ({ page }) => {
  await page.goto('shablony/chaykovskiy-dlya-detey/'); await expect(page.locator('#chaykovskiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#chaykovskiy').first()).toContainText('Чайковский');
  await page.locator('#chaykovskiy-assemble').first().click();
  await expect(page.locator('#chaykovskiy-words').first()).toContainText('Слов:');
});

test('школьная страница: чёрное море – окружающий мир', async ({ page }) => {
  await page.goto('shablony/chernoe-more/'); await expect(page.locator('#chernoe')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#chernoe').first()).toContainText('Чёрное море');
  await page.locator('#chernoe-assemble').first().click();
  await expect(page.locator('#chernoe-words').first()).toContainText('Слов:');
});

test('школьная страница: числовые и буквенные выражения', async ({ page }) => {
  await page.goto('shablony/chislovye-i-bukvennye-vyrazheniya/'); await expect(page.locator('#chislobukv')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое числовые и буквенные выражения');
  await page.locator('#chislobukv-tfreset').first().click();
  await expect(page.locator('#chislobukv-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#chislobukv-reset').first().click();
  await expect(page.locator('#chislobukv-score').first()).toContainText('Отвечено:');
  await page.locator('#chislobukv-inputreset').first().click();
  await expect(page.locator('#chislobukv-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: числовой луч', async ({ page }) => {
  await page.goto('shablony/chislovoy-luch/'); await expect(page.locator('#chislovoyluch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как читать числовой луч');
  await page.locator('#chislovoyluch-tfreset').first().click();
  await expect(page.locator('#chislovoyluch-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#chislovoyluch-reset').first().click();
  await expect(page.locator('#chislovoyluch-score').first()).toContainText('Отвечено:');
  await page.locator('#chislovoyluch-inputreset').first().click();
  await expect(page.locator('#chislovoyluch-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: биография чуковского', async ({ page }) => {
  await page.goto('shablony/biografiya-chukovskogo/'); await expect(page.locator('#chukovskiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Корнея Чуковского');
  await page.locator('#chukovskiy-tfreset').first().click();
  await expect(page.locator('#chukovskiy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#chukovskiy-reset').first().click();
  await expect(page.locator('#chukovskiy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: деление дробей', async ({ page }) => {
  await page.goto('shablony/delenie-drobey/'); await expect(page.locator('#deleniedrobey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как делить дроби');
  await page.locator('#deleniedrobey-tfreset').first().click();
  await expect(page.locator('#deleniedrobey-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#deleniedrobey-reset').first().click();
  await expect(page.locator('#deleniedrobey-score').first()).toContainText('Отвечено:');
  await page.locator('#deleniedrobey-inputreset').first().click();
  await expect(page.locator('#deleniedrobey-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: семён дежнёв – 5 класс', async ({ page }) => {
  await page.goto('shablony/semyon-dezhnev/'); await expect(page.locator('#dezhnev')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dezhnev').first()).toContainText('Краткое');
  await page.locator('#dezhnev-reset').first().click();
  await expect(page.locator('#dezhnev-score').first()).toContainText('Отвечено:');
});

test('школьная страница: диалектизмы', async ({ page }) => {
  await page.goto('shablony/dialektizmy/'); await expect(page.locator('#dialektizmy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое диалектизмы');
  await page.locator('#dialektizmy-tfreset').first().click();
  await expect(page.locator('#dialektizmy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#dialektizmy-reset').first().click();
  await expect(page.locator('#dialektizmy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: диалог и монолог', async ({ page }) => {
  await page.goto('shablony/dialog-i-monolog/'); await expect(page.locator('#dialogimonolog')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Чем отличаются диалог и монолог');
  await page.locator('#dialogimonolog-tfreset').first().click();
  await expect(page.locator('#dialogimonolog-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#dialogimonolog-reset').first().click();
  await expect(page.locator('#dialogimonolog-score').first()).toContainText('Отвечено:');
});

test('школьная страница: доли, 3 класс', async ({ page }) => {
  await page.goto('shablony/doli-3-klass/'); await expect(page.locator('#doli3')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#doli3 h2').first()).toContainText('Как читать и находить доли');
  await page.locator('#doli3-q1 button[data-option="0"]').first().click();
  await expect(page.locator('#doli3-score').first()).toContainText('Отвечено: 1 из 60. Верно: 1.');
  await page.locator('#doli3-reset').first().click();
  await expect(page.locator('#doli3-score').first()).toContainText('Отвечено: 0 из 60. Верно: 0.');
});

test('школьная страница: река дон – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-don/'); await expect(page.locator('#don')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Доне: 2, 3 и 4 класс');
  await page.locator('#don-assemble').first().click();
  await expect(page.locator('#don-words').first()).toContainText('Слов:');
});

test('школьная страница: дополнение в предложении', async ({ page }) => {
  await page.goto('shablony/dopolnenie-v-predlozhenii/'); await expect(page.locator('#dopolnenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое дополнение');
  await page.locator('#dopolnenie-tfreset').first().click();
  await expect(page.locator('#dopolnenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#dopolnenie-reset').first().click();
  await expect(page.locator('#dopolnenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография достоевского кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-dostoevskogo/'); await expect(page.locator('#dostoevsky')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dostoevsky').first()).toContainText('Достоевский');
  await page.locator('#dostoevsky-assemble').first().click();
  await expect(page.locator('#dostoevsky-words').first()).toContainText('Слов:');
});

test('школьная страница: драгунский: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-dragunskogo/'); await expect(page.locator('#dragunskiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dragunskiy').first()).toContainText('Драгунский');
  await page.locator('#dragunskiy-assemble').first().click();
  await expect(page.locator('#dragunskiy-words').first()).toContainText('Слов:');
});

test('школьная страница: дуб черешчатый', async ({ page }) => {
  await page.goto('shablony/dub-chereshchatyy/'); await expect(page.locator('#dubcheresh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о дубе черешчатом');
  await page.locator('#dubcheresh-tfreset').first().click();
  await expect(page.locator('#dubcheresh-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#dubcheresh-reset').first().click();
  await expect(page.locator('#dubcheresh-score').first()).toContainText('Отвечено:');
});

test('школьная страница: дыхание растений', async ({ page }) => {
  await page.goto('shablony/dyhanie-rasteniy/'); await expect(page.locator('#dyhanierasteniy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как дышат растения');
  await page.locator('#dyhanierasteniy-tfreset').first().click();
  await expect(page.locator('#dyhanierasteniy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#dyhanierasteniy-reset').first().click();
  await expect(page.locator('#dyhanierasteniy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: дымковская игрушка – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/dymkovskaya-igrushka/'); await expect(page.locator('#dymkovskaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#dymkovskaya').first()).toContainText('2–3 класс');
  await page.locator('#dymkovskaya-reset').first().click();
  await expect(page.locator('#dymkovskaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: единицы времени', async ({ page }) => {
  await page.goto('shablony/edinicy-vremeni/'); await expect(page.locator('#edinicyvremeni')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как переводить единицы времени');
  await page.locator('#edinicyvremeni-tfreset').first().click();
  await expect(page.locator('#edinicyvremeni-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#edinicyvremeni-reset').first().click();
  await expect(page.locator('#edinicyvremeni-score').first()).toContainText('Отвечено:');
  await page.locator('#edinicyvremeni-inputreset').first().click();
  await expect(page.locator('#edinicyvremeni-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: древний египет', async ({ page }) => {
  await page.goto('shablony/drevniy-egipet/'); await expect(page.locator('#egipet')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о Древнем Египте');
  await page.locator('#egipet-tfreset').first().click();
  await expect(page.locator('#egipet-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#egipet-reset').first().click();
  await expect(page.locator('#egipet-score').first()).toContainText('Отвечено:');
});

test('школьная страница: гора эльбрус – окружающий мир', async ({ page }) => {
  await page.goto('shablony/gora-elbrus/'); await expect(page.locator('#elbrus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о горе Эльбрус: 2, 3 и 4 класс');
  await page.locator('#elbrus-assemble').first().click();
  await expect(page.locator('#elbrus-words').first()).toContainText('Слов:');
});

test('школьная страница: ель обыкновенная', async ({ page }) => {
  await page.goto('shablony/el-obyknovennaya/'); await expect(page.locator('#elobykn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о ели обыкновенной');
  await page.locator('#elobykn-tfreset').first().click();
  await expect(page.locator('#elobykn-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#elobykn-reset').first().click();
  await expect(page.locator('#elobykn-score').first()).toContainText('Отвечено:');
});

test('школьная страница: река енисей – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-enisey/'); await expect(page.locator('#enisey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Енисее: 2, 3 и 4 класс');
  await page.locator('#enisey-assemble').first().click();
  await expect(page.locator('#enisey-words').first()).toContainText('Слов:');
});

test('школьная страница: эпитет', async ({ page }) => {
  await page.goto('shablony/epitet/'); await expect(page.locator('#epitet')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#epitet').first()).toContainText('Кратко');
  await page.locator('#epitet-reset').first().click();
  await expect(page.locator('#epitet-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография фета кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-feta/'); await expect(page.locator('#fet')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#fet').first()).toContainText('Фет');
  await page.locator('#fet-assemble').first().click();
  await expect(page.locator('#fet-words').first()).toContainText('Слов:');
});

test('школьная страница: февральская лазурь', async ({ page }) => {
  await page.goto('shablony/sochinenie-po-kartine-fevralskaya-lazur/'); await expect(page.locator('#fevrlazur')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сочинение по картине «Февральская лазурь»');
  await page.locator('#fevrlazur-tfreset').first().click();
  await expect(page.locator('#fevrlazur-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#fevrlazur-reset').first().click();
  await expect(page.locator('#fevrlazur-score').first()).toContainText('Отвечено:');
});

test('школьная страница: филимоновская игрушка – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/filimonovskaya-igrushka/'); await expect(page.locator('#filimonovskaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#filimonovskaya').first()).toContainText('2–3 класс');
  await page.locator('#filimonovskaya-reset').first().click();
  await expect(page.locator('#filimonovskaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: гагарин: биография для детей', async ({ page }) => {
  await page.goto('shablony/gagarin-dlya-detey/'); await expect(page.locator('#gagarin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gagarin').first()).toContainText('Гагарин');
  await page.locator('#gagarin-assemble').first().click();
  await expect(page.locator('#gagarin-words').first()).toContainText('Слов:');
});

test('школьная страница: всеволод гаршин', async ({ page }) => {
  await page.goto('shablony/biografiya-garshina/'); await expect(page.locator('#garshin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Всеволода Гаршина');
  await page.locator('#garshin-tfreset').first().click();
  await expect(page.locator('#garshin-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#garshin-reset').first().click();
  await expect(page.locator('#garshin-score').first()).toContainText('Отвечено:');
});

test('школьная страница: географическая оболочка', async ({ page }) => {
  await page.goto('shablony/geograficheskaya-obolochka/'); await expect(page.locator('#geogobolochka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое географическая оболочка');
  await page.locator('#geogobolochka-tfreset').first().click();
  await expect(page.locator('#geogobolochka-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#geogobolochka-reset').first().click();
  await expect(page.locator('#geogobolochka-score').first()).toContainText('Отвечено:');
});

test('школьная страница: географические координаты', async ({ page }) => {
  await page.goto('shablony/geograficheskie-koordinaty/'); await expect(page.locator('#geokoordinaty')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#geokoordinaty').first()).toContainText('Кратко');
  await page.locator('#geokoordinaty-reset').first().click();
  await expect(page.locator('#geokoordinaty-score').first()).toContainText('Отвечено:');
});

test('школьная страница: гипербола', async ({ page }) => {
  await page.goto('shablony/giperbola-v-literature/'); await expect(page.locator('#giperbola')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#giperbola').first()).toContainText('Кратко');
  await page.locator('#giperbola-reset').first().click();
  await expect(page.locator('#giperbola-score').first()).toContainText('Отвечено:');
});

test('школьная страница: глинка: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-glinki/'); await expect(page.locator('#glinka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#glinka').first()).toContainText('Глинка');
  await page.locator('#glinka-assemble').first().click();
  await expect(page.locator('#glinka-words').first()).toContainText('Слов:');
});

test('школьная страница: максим горький', async ({ page }) => {
  await page.goto('shablony/biografiya-gorkogo/'); await expect(page.locator('#gorkiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Максима Горького');
  await page.locator('#gorkiy-tfreset').first().click();
  await expect(page.locator('#gorkiy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#gorkiy-reset').first().click();
  await expect(page.locator('#gorkiy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: городецкая роспись – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/gorodeckaya-rospis/'); await expect(page.locator('#gorodeckaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gorodeckaya').first()).toContainText('2–3 класс');
  await page.locator('#gorodeckaya-reset').first().click();
  await expect(page.locator('#gorodeckaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: характеристика городничего', async ({ page }) => {
  await page.goto('shablony/harakteristika-gorodnichego/'); await expect(page.locator('#gorodnichiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gorodnichiy').first()).toContainText('Кратко');
  await page.locator('#gorodnichiy-reset').first().click();
  await expect(page.locator('#gorodnichiy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: параллели и меридианы', async ({ page }) => {
  await page.goto('shablony/paralleli-i-meridiany/'); await expect(page.locator('#gradusnayaset')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое параллели и меридианы');
  await page.locator('#gradusnayaset-tfreset').first().click();
  await expect(page.locator('#gradusnayaset-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#gradusnayaset-reset').first().click();
  await expect(page.locator('#gradusnayaset-score').first()).toContainText('Отвечено:');
});

test('школьная страница: грамматические задания 2 класс', async ({ page }) => {
  await page.goto('shablony/grammaticheskie-zadaniya-2-klass/'); await expect(page.locator('#gramzad2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#predlozhenie').first()).toContainText('Предложение');
  await expect(page.locator('#listy').first()).toContainText('распечатать');
});

test('школьная страница: грамматические задания 3 класс', async ({ page }) => {
  await page.goto('shablony/grammaticheskie-zadaniya-3-klass/'); await expect(page.locator('#gramzad3')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gramzad3-info').first()).toContainText('40 заданий');
  await page.locator('#gramzad3-predlozhenie-1 [data-option="0"]').first().click();
  await expect(page.locator('#gramzad3-predlozhenie-1 .gramzad3-result').first()).toContainText('Верно!');
  await page.locator('#predlozhenie [data-reset]').first().click();
  await expect(page.locator('#predlozhenie .gramzad3-progress').first()).toContainText('Отвечено: 0 из 5');
});

test('школьная страница: грамматические задания 4 класс', async ({ page }) => {
  await page.goto('shablony/grammaticheskie-zadaniya-4-klass/'); await expect(page.locator('#gramzad4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gramzad4-start').first()).toContainText('Выберите комплект');
  await page.locator('#gramzad4-v-1-1').first().fill('ёж ночует');
  await page.locator('#gramzad4-b-1-1').first().click();
  await expect(page.locator('#gramzad4-o-1-1').first()).toContainText('Верно!');
});

test('школьная страница: грамматические задания 5 класс', async ({ page }) => {
  await page.goto('shablony/grammaticheskie-zadaniya-5-klass/'); await expect(page.locator('#gramzad5')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gramzad5-total').first()).toContainText('Проверено: 0 из 35');
  await page.locator('#gramzad5-1-1').first().fill('под-');
  await page.locator('#gramzad5 [data-task=gramzad5-1-1] summary').first().click();
  await page.locator('#gramzad5 [data-task=gramzad5-1-1] button[data-mark=yes]').first().click();
  await expect(page.locator('#gramzad5-total').first()).toContainText('Совпало: 1');
});

test('школьная страница: древняя греция', async ({ page }) => {
  await page.goto('shablony/drevnyaya-greciya/'); await expect(page.locator('#greciya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о Древней Греции');
  await page.locator('#greciya-tfreset').first().click();
  await expect(page.locator('#greciya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#greciya-reset').first().click();
  await expect(page.locator('#greciya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: характеристика гринёва', async ({ page }) => {
  await page.goto('shablony/harakteristika-grineva/'); await expect(page.locator('#grinev')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#grinev').first()).toContainText('Кратко');
  await page.locator('#grinev-reset').first().click();
  await expect(page.locator('#grinev-score').first()).toContainText('Отвечено:');
});

test('школьная страница: гжельская роспись – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/gzhelskaya-rospis/'); await expect(page.locator('#gzhel')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#gzhel').first()).toContainText('2–3 класс');
  await page.locator('#gzhel-reset').first().click();
  await expect(page.locator('#gzhel-score').first()).toContainText('Отвечено:');
});

test('школьная страница: характеристика хлестакова', async ({ page }) => {
  await page.goto('shablony/harakteristika-hlestakova/'); await expect(page.locator('#hlestakov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#hlestakov').first()).toContainText('Кратко');
  await page.locator('#hlestakov-reset').first().click();
  await expect(page.locator('#hlestakov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: хохломская роспись – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/hohlomskaya-rospis/'); await expect(page.locator('#hohloma')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#hohloma').first()).toContainText('2–3 класс');
  await page.locator('#hohloma-reset').first().click();
  await expect(page.locator('#hohloma-score').first()).toContainText('Отвечено:');
});

test('школьная страница: древняя индия', async ({ page }) => {
  await page.goto('shablony/drevnyaya-indiya/'); await expect(page.locator('#indiya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о Древней Индии');
  await page.locator('#indiya-tfreset').first().click();
  await expect(page.locator('#indiya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#indiya-reset').first().click();
  await expect(page.locator('#indiya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: извержение вулкана', async ({ page }) => {
  await page.goto('shablony/izverzhenie-vulkana/'); await expect(page.locator('#izverzhenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Почему извергаются вулканы');
  await page.locator('#izverzhenie-tfreset').first().click();
  await expect(page.locator('#izverzhenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#izverzhenie-reset').first().click();
  await expect(page.locator('#izverzhenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: калан – красная книга', async ({ page }) => {
  await page.goto('shablony/kalan/'); await expect(page.locator('#kalan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kalan').first()).toContainText('Калан');
  await page.locator('#kalan-assemble').first().click();
  await expect(page.locator('#kalan-words').first()).toContainText('Слов:');
});

test('школьная страница: каргопольская игрушка – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/kargopolskaya-igrushka/'); await expect(page.locator('#kargopolskaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kargopolskaya').first()).toContainText('2–3 класс');
  await page.locator('#kargopolskaya-reset').first().click();
  await expect(page.locator('#kargopolskaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: поделки из картона', async ({ page }) => {
  await page.goto('shablony/podelki-iz-kartona/'); await expect(page.locator('#kartondeti')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kartondeti').first()).toContainText('шаблоны распечатать');
});

test('школьная страница: древний китай', async ({ page }) => {
  await page.goto('shablony/drevniy-kitay/'); await expect(page.locator('#kitay')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о Древнем Китае');
  await page.locator('#kitay-tfreset').first().click();
  await expect(page.locator('#kitay-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#kitay-reset').first().click();
  await expect(page.locator('#kitay-score').first()).toContainText('Отвечено:');
});

test('школьная страница: красная книга ленинградской области', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-leningradskoy-oblasti/'); await expect(page.locator('#kklenobl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kklenobl').first()).toContainText('Красная книга Ленинградской области');
  await page.locator('#kklenobl-assemble').first().click();
  await expect(page.locator('#kklenobl-words').first()).toContainText('Слов:');
});

test('школьная страница: красная книга московской области', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-moskovskoy-oblasti/'); await expect(page.locator('#kkmosobl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kkmosobl').first()).toContainText('Красная книга Московской области');
  await page.locator('#kkmosobl-assemble').first().click();
  await expect(page.locator('#kkmosobl-words').first()).toContainText('Слов:');
});

test('школьная страница: красная книга ростовской области', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-rostovskoy-oblasti/'); await expect(page.locator('#kkrostov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kkrostov').first()).toContainText('Красная книга Ростовской области');
  await page.locator('#kkrostov-assemble').first().click();
  await expect(page.locator('#kkrostov-words').first()).toContainText('Слов:');
});

test('школьная страница: красная книга свердловской области', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-sverdlovskoy-oblasti/'); await expect(page.locator('#kksverdl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kksverdl').first()).toContainText('Красная книга Свердловской области');
  await page.locator('#kksverdl-assemble').first().click();
  await expect(page.locator('#kksverdl-words').first()).toContainText('Слов:');
});

test('школьная страница: христофор колумб – 5 класс', async ({ page }) => {
  await page.goto('shablony/hristofor-kolumb/'); await expect(page.locator('#kolumb')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kolumb').first()).toContainText('Краткое');
  await page.locator('#kolumb-reset').first().click();
  await expect(page.locator('#kolumb-score').first()).toContainText('Отвечено:');
});

test('школьная страница: кометы', async ({ page }) => {
  await page.goto('shablony/komety/'); await expect(page.locator('#komety')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое кометы');
  await page.locator('#komety-tfreset').first().click();
  await expect(page.locator('#komety-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#komety-reset').first().click();
  await expect(page.locator('#komety-score').first()).toContainText('Отвечено:');
});

test('школьная страница: задания на числовой оси', async ({ page }) => {
  await page.goto('shablony/koordinatnaya-pryamaya/'); await expect(page.locator('#koordinatpryam')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как устроена координатная прямая');
  await page.locator('#koordinatpryam-tfreset').first().click();
  await expect(page.locator('#koordinatpryam-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#koordinatpryam-reset').first().click();
  await expect(page.locator('#koordinatpryam-score').first()).toContainText('Отвечено:');
  await page.locator('#koordinatpryam-inputreset').first().click();
  await expect(page.locator('#koordinatpryam-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: биография крамского', async ({ page }) => {
  await page.goto('shablony/biografiya-kramskogo/'); await expect(page.locator('#kramskoy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Ивана Крамского');
  await page.locator('#kramskoy-tfreset').first().click();
  await expect(page.locator('#kramskoy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#kramskoy-reset').first().click();
  await expect(page.locator('#kramskoy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: красная книга башкортостана', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-respubliki-bashkortostan/'); await expect(page.locator('#krasnayabash')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сообщение о Красной книге');
  await page.locator('#krasnayabash-tfreset').first().click();
  await expect(page.locator('#krasnayabash-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#krasnayabash-reset').first().click();
  await expect(page.locator('#krasnayabash-score').first()).toContainText('Отвечено:');
});

test('школьная страница: красная книга татарстана', async ({ page }) => {
  await page.goto('shablony/krasnaya-kniga-respubliki-tatarstan/'); await expect(page.locator('#krasnayatatar')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сообщение о Красной книге');
  await page.locator('#krasnayatatar-tfreset').first().click();
  await expect(page.locator('#krasnayatatar-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#krasnayatatar-reset').first().click();
  await expect(page.locator('#krasnayatatar-score').first()).toContainText('Отвечено:');
});

test('школьная страница: красный волк – красная книга', async ({ page }) => {
  await page.goto('shablony/krasnyy-volk/'); await expect(page.locator('#krasnyyvolk')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#krasnyyvolk').first()).toContainText('Красный волк');
  await page.locator('#krasnyyvolk-assemble').first().click();
  await expect(page.locator('#krasnyyvolk-words').first()).toContainText('Слов:');
});

test('школьная страница: круговая диаграмма', async ({ page }) => {
  await page.goto('shablony/krugovaya-diagramma/'); await expect(page.locator('#krugdiagramma')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как читать круговую диаграмму');
  await page.locator('#krugdiagramma-tfreset').first().click();
  await expect(page.locator('#krugdiagramma-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#krugdiagramma-reset').first().click();
  await expect(page.locator('#krugdiagramma-score').first()).toContainText('Отвечено:');
  await page.locator('#krugdiagramma-inputreset').first().click();
  await expect(page.locator('#krugdiagramma-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: круг и окружность', async ({ page }) => {
  await page.goto('shablony/krug-i-okruzhnost/'); await expect(page.locator('#krugokruzh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Чем круг отличается от окружности');
  await page.locator('#krugokruzh-tfreset').first().click();
  await expect(page.locator('#krugokruzh-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#krugokruzh-reset').first().click();
  await expect(page.locator('#krugokruzh-score').first()).toContainText('Отвечено:');
  await page.locator('#krugokruzh-inputreset').first().click();
  await expect(page.locator('#krugokruzh-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: кружевница', async ({ page }) => {
  await page.goto('shablony/sochinenie-po-kartine-kruzhevnica/'); await expect(page.locator('#kruzhevnica')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сочинение по картине «Кружевница»');
  await page.locator('#kruzhevnica-tfreset').first().click();
  await expect(page.locator('#kruzhevnica-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#kruzhevnica-reset').first().click();
  await expect(page.locator('#kruzhevnica-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография куинджи', async ({ page }) => {
  await page.goto('shablony/biografiya-kuindzhi/'); await expect(page.locator('#kuindzhi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Архипа Куинджи');
  await page.locator('#kuindzhi-tfreset').first().click();
  await expect(page.locator('#kuindzhi-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#kuindzhi-reset').first().click();
  await expect(page.locator('#kuindzhi-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография куприна кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-kuprina/'); await expect(page.locator('#kuprin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kuprin').first()).toContainText('Куприн');
  await page.locator('#kuprin-assemble').first().click();
  await expect(page.locator('#kuprin-words').first()).toContainText('Слов:');
});

test('школьная страница: борис кустодиев – биография 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-kustodieva/'); await expect(page.locator('#kustodiev')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#soobshchenie').first()).toContainText('Сообщение о художнике');
  await page.locator('#kustodiev-reset').first().click();
  await expect(page.locator('#kustodiev-score').first()).toContainText('Отвечено:');
});

test('школьная страница: кутузов: биография для детей', async ({ page }) => {
  await page.goto('shablony/kutuzov-dlya-detey/'); await expect(page.locator('#kutuzov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#kutuzov').first()).toContainText('Кутузов');
  await page.locator('#kutuzov-assemble').first().click();
  await expect(page.locator('#kutuzov-words').first()).toContainText('Слов:');
});

test('школьная страница: ладожское озеро – окружающий мир', async ({ page }) => {
  await page.goto('shablony/ladozhskoe-ozero/'); await expect(page.locator('#ladoga')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ladoga').first()).toContainText('Ладожское озеро');
  await page.locator('#ladoga-assemble').first().click();
  await expect(page.locator('#ladoga-words').first()).toContainText('Слов:');
});

test('школьная страница: ледники', async ({ page }) => {
  await page.goto('shablony/ledniki/'); await expect(page.locator('#ledniki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое ледники');
  await page.locator('#ledniki-tfreset').first().click();
  await expect(page.locator('#ledniki-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#ledniki-reset').first().click();
  await expect(page.locator('#ledniki-score').first()).toContainText('Отвечено:');
});

test('школьная страница: ледоход', async ({ page }) => {
  await page.goto('shablony/ledohod/'); await expect(page.locator('#ledohod')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое ледоход');
  await page.locator('#ledohod-tfreset').first().click();
  await expect(page.locator('#ledohod-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#ledohod-reset').first().click();
  await expect(page.locator('#ledohod-score').first()).toContainText('Отвечено:');
});

test('школьная страница: лексическое значение слова', async ({ page }) => {
  await page.goto('shablony/leksicheskoe-znachenie-slova/'); await expect(page.locator('#leksznach')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое лексическое значение');
  await page.locator('#leksznach-tfreset').first().click();
  await expect(page.locator('#leksznach-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#leksznach-reset').first().click();
  await expect(page.locator('#leksznach-score').first()).toContainText('Отвечено:');
});

test('школьная страница: река лена – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-lena/'); await expect(page.locator('#lena')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Лене: 2, 3 и 4 класс');
  await page.locator('#lena-assemble').first().click();
  await expect(page.locator('#lena-words').first()).toContainText('Слов:');
});

test('школьная страница: дальневосточный леопард – красная книга', async ({ page }) => {
  await page.goto('shablony/dalnevostochnyy-leopard/'); await expect(page.locator('#leopard')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#leopard').first()).toContainText('Дальневосточный леопард');
  await page.locator('#leopard-assemble').first().click();
  await expect(page.locator('#leopard-words').first()).toContainText('Слов:');
});

test('школьная страница: жизнь леса, 4 класс', async ({ page }) => {
  await page.goto('shablony/zhizn-lesa-4-klass/'); await expect(page.locator('#les4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#les4').first()).toContainText('Коротко');
  await page.locator('#les4-reset').first().click();
  await expect(page.locator('#les4-score').first()).toContainText('Отвечено:');
});

test('школьная страница: исаак ильич левитан – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-levitana/'); await expect(page.locator('#levitan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#levitan').first()).toContainText('Краткое');
  await page.locator('#levitan-reset').first().click();
  await expect(page.locator('#levitan-score').first()).toContainText('Отвечено:');
});

test('школьная страница: лотос орехоносный – красная книга', async ({ page }) => {
  await page.goto('shablony/lotos-orehonosnyy/'); await expect(page.locator('#lotos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lotos').first()).toContainText('Лотос орехоносный');
  await page.locator('#lotos-assemble').first().click();
  await expect(page.locator('#lotos-words').first()).toContainText('Слов:');
});

test('школьная страница: жизнь луга, 4 класс', async ({ page }) => {
  await page.goto('shablony/zhizn-luga-4-klass/'); await expect(page.locator('#lug4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#lug4').first()).toContainText('Коротко');
  await page.locator('#lug4-reset').first().click();
  await expect(page.locator('#lug4-score').first()).toContainText('Отвечено:');
});

test('школьная страница: луна – спутник земли – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/luna-sputnik-zemli/'); await expect(page.locator('#luna')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#luna').first()).toContainText('2–3 класс');
  await page.locator('#luna-reset').first().click();
  await expect(page.locator('#luna-score').first()).toContainText('Отвечено:');
});

test('школьная страница: фернан магеллан – 5 класс', async ({ page }) => {
  await page.goto('shablony/fernan-magellan/'); await expect(page.locator('#magellan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#magellan').first()).toContainText('Краткое');
  await page.locator('#magellan-reset').first().click();
  await expect(page.locator('#magellan-score').first()).toContainText('Отвечено:');
});

test('школьная страница: марс – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-mars/'); await expect(page.locator('#mars')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mars').first()).toContainText('2–3 класс');
  await page.locator('#mars-reset').first().click();
  await expect(page.locator('#mars-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография маршака', async ({ page }) => {
  await page.goto('shablony/biografiya-marshaka/'); await expect(page.locator('#marshak')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Самуила Маршака');
  await page.locator('#marshak-tfreset').first().click();
  await expect(page.locator('#marshak-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#marshak-reset').first().click();
  await expect(page.locator('#marshak-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сценарий масленицы для детей', async ({ page }) => {
  await page.goto('shablony/scenariy-maslenicy/'); await expect(page.locator('#maslenica')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#maslenica-status').first()).toContainText('2 сценария');
  await page.locator('#maslenica-choice').first().selectOption('school');
  await expect(page.locator('#maslenica-status').first()).toContainText('1 сценарий');
});

test('школьная страница: масштаб карты', async ({ page }) => {
  await page.goto('shablony/masshtab-karty/'); await expect(page.locator('#masshtab')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#masshtab').first()).toContainText('Кратко');
  await page.locator('#masshtab-reset').first().click();
  await expect(page.locator('#masshtab-score').first()).toContainText('Отвечено:');
});

test('школьная страница: устный счёт по математике, 1 класс', async ({ page }) => {
  await page.goto('shablony/matematicheskiy-diktant-1-klass/'); await expect(page.locator('#matdikt1')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#matdikt1 h2').first()).toContainText('Выберите математический диктант');
  await page.locator('#seriya1 summary').first().click();
  await expect(page.locator('#seriya1 details ol').first()).toContainText('2, 3');
});

test('школьная страница: устный счёт по математике, 2 класс', async ({ page }) => {
  await page.goto('shablony/matematicheskiy-diktant-2-klass/'); await expect(page.locator('#matdikt2')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#diktant-1').first()).toContainText('Повторение до 20');
  await page.locator('#matdikt2-choice').first().selectOption('3');
  await expect(page.locator('#diktant-3').first()).toContainText('Счёт без перехода через десяток');
});

test('школьная страница: устный счёт по математике, 3 класс', async ({ page }) => {
  await page.goto('shablony/matematicheskiy-diktant-3-klass/'); await expect(page.locator('#matdikt3')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#seriya-1').first()).toContainText('Сложение и вычитание до 100');
  await page.locator('#matdikt3-tema').first().selectOption('5');
  await expect(page.locator('#seriya-5').first()).toContainText('Деление с остатком');
  await page.locator('#matdikt3-tema').first().selectOption('all');
});

test('школьная страница: устный счёт по математике, 4 класс', async ({ page }) => {
  await page.goto('shablony/matematicheskiy-diktant-4-klass/'); await expect(page.locator('#matdikt4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#serii').first()).toContainText('по темам');
  await expect(page.locator('#listy').first()).toContainText('распечатать');
});

test('школьная страница: математическая сказка, 1–4 класс', async ({ page }) => {
  await page.goto('shablony/matematicheskaya-skazka/'); await expect(page.locator('#matskazka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skazka-1-1').first()).toContainText('Фонарики для облаков');
  await page.locator('#matskazka-grade').first().selectOption('3');
  await expect(page.locator('#skazka-3-2').first()).toContainText('Ковёр для лунного театра');
});

test('школьная страница: биография маяковского кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-mayakovskogo/'); await expect(page.locator('#mayakovsky')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mayakovsky').first()).toContainText('Маяковский');
  await page.locator('#mayakovsky-assemble').first().click();
  await expect(page.locator('#mayakovsky-words').first()).toContainText('Слов:');
});

test('школьная страница: менделеев: биография для детей', async ({ page }) => {
  await page.goto('shablony/mendeleev-dlya-detey/'); await expect(page.locator('#mendeleevbio')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mendeleevbio').first()).toContainText('Менделеев');
  await page.locator('#mendeleevbio-assemble').first().click();
  await expect(page.locator('#mendeleevbio-words').first()).toContainText('Слов:');
});

test('школьная страница: меркурий – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-merkuriy/'); await expect(page.locator('#merkuriy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#merkuriy').first()).toContainText('2–3 класс');
  await page.locator('#merkuriy-reset').first().click();
  await expect(page.locator('#merkuriy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: метафора', async ({ page }) => {
  await page.goto('shablony/metafora/'); await expect(page.locator('#metafora')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#metafora').first()).toContainText('Кратко');
  await page.locator('#metafora-reset').first().click();
  await expect(page.locator('#metafora-score').first()).toContainText('Отвечено:');
});

test('школьная страница: метеоры и метеориты', async ({ page }) => {
  await page.goto('shablony/meteory-i-meteority/'); await expect(page.locator('#meteory')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Чем отличаются метеоры и метеориты');
  await page.locator('#meteory-tfreset').first().click();
  await expect(page.locator('#meteory-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#meteory-reset').first().click();
  await expect(page.locator('#meteory-score').first()).toContainText('Отвечено:');
});

test('школьная страница: мезенская роспись – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/mezenskaya-rospis/'); await expect(page.locator('#mezenskaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mezenskaya').first()).toContainText('2–3 класс');
  await page.locator('#mezenskaya-reset').first().click();
  await expect(page.locator('#mezenskaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: микротема текста', async ({ page }) => {
  await page.goto('shablony/mikrotema-teksta/'); await expect(page.locator('#mikrotema')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как определить микротему текста');
  await page.locator('#mikrotema-tfreset').first().click();
  await expect(page.locator('#mikrotema-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#mikrotema-reset').first().click();
  await expect(page.locator('#mikrotema-score').first()).toContainText('Отвечено:');
});

test('школьная страница: проект «мир книг» – 4 класс', async ({ page }) => {
  await page.goto('shablony/proekt-mir-knig-4-klass/'); await expect(page.locator('#mirknig')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#proekt-1').first()).toContainText('Мир книг: русские литературные сказки');
  await expect(page.locator('#proekt-2').first()).toContainText('Мир книг: для чего нужны разные издания');
});

test('школьная страница: многочлены 7 класс', async ({ page }) => {
  await page.goto('shablony/mnogochleny-7-klass/'); await expect(page.locator('#mnogochleny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mnogochleny').first()).toContainText('Кратко');
  await page.locator('#mnogochleny-reset').first().click();
  await expect(page.locator('#mnogochleny-score').first()).toContainText('Отвечено:');
});

test('школьная страница: многоугольник', async ({ page }) => {
  await page.goto('shablony/mnogougolnik/'); await expect(page.locator('#mnogougolnik')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое многоугольник');
  await page.locator('#mnogougolnik-tfreset').first().click();
  await expect(page.locator('#mnogougolnik-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#mnogougolnik-reset').first().click();
  await expect(page.locator('#mnogougolnik-score').first()).toContainText('Отвечено:');
  await page.locator('#mnogougolnik-inputreset').first().click();
  await expect(page.locator('#mnogougolnik-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: многозначные слова', async ({ page }) => {
  await page.goto('shablony/mnogoznachnye-slova/'); await expect(page.locator('#mnogoznachnye')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как понять значение многозначного слова');
  await page.locator('#mnogoznachnye-tfreset').first().click();
  await expect(page.locator('#mnogoznachnye-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#mnogoznachnye-reset').first().click();
  await expect(page.locator('#mnogoznachnye-score').first()).toContainText('Отвечено:');
});

test('школьная страница: моцарт: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-mocarta/'); await expect(page.locator('#mocart')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mocart').first()).toContainText('Моцарт');
  await page.locator('#mocart-assemble').first().click();
  await expect(page.locator('#mocart-words').first()).toContainText('Слов:');
});

test('школьная страница: мода, медиана, размах', async ({ page }) => {
  await page.goto('shablony/moda-mediana-razmah/'); await expect(page.locator('#modamediana')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как найти моду, медиану и размах');
  await page.locator('#modamediana-tfreset').first().click();
  await expect(page.locator('#modamediana-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#modamediana-reset').first().click();
  await expect(page.locator('#modamediana-score').first()).toContainText('Отвечено:');
  await page.locator('#modamediana-inputreset').first().click();
  await expect(page.locator('#modamediana-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: сочинение «моя мама», рассказ о маме', async ({ page }) => {
  await page.goto('shablony/sochinenie-moya-mama/'); await expect(page.locator('#moyamama')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#opisanie-1').first()).toContainText('Моя мама любит рисовать');
  await page.locator('#moyamama-grade').first().selectOption('5');
  await expect(page.locator('#opisanie-6').first()).toContainText('Что для меня значит внимание');
});

test('школьная страница: мусоргский: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-musorgskogo/'); await expect(page.locator('#musorgsky')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#musorgsky').first()).toContainText('Мусоргский');
  await page.locator('#musorgsky-assemble').first().click();
  await expect(page.locator('#musorgsky-words').first()).toContainText('Слов:');
});

test('школьная страница: неологизмы', async ({ page }) => {
  await page.goto('shablony/neologizmy/'); await expect(page.locator('#neologizmy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое неологизмы');
  await page.locator('#neologizmy-tfreset').first().click();
  await expect(page.locator('#neologizmy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#neologizmy-reset').first().click();
  await expect(page.locator('#neologizmy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: нептун – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-neptun/'); await expect(page.locator('#neptun')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#neptun').first()).toContainText('2–3 класс');
  await page.locator('#neptun-reset').first().click();
  await expect(page.locator('#neptun-score').first()).toContainText('Отвечено:');
});

test('школьная страница: афанасий никитин – 5 класс', async ({ page }) => {
  await page.goto('shablony/afanasiy-nikitin/'); await expect(page.locator('#nikitin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#nikitin').first()).toContainText('Краткое');
  await page.locator('#nikitin-reset').first().click();
  await expect(page.locator('#nikitin-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография носова', async ({ page }) => {
  await page.goto('shablony/biografiya-nosova/'); await expect(page.locator('#nosov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Николая Носова');
  await page.locator('#nosov-tfreset').first().click();
  await expect(page.locator('#nosov-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#nosov-reset').first().click();
  await expect(page.locator('#nosov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: приведение дробей к общему знаменателю', async ({ page }) => {
  await page.goto('shablony/privedenie-drobey-k-obshchemu-znamenatelyu/'); await expect(page.locator('#obshchiyznam')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как привести дроби к общему знаменателю');
  await page.locator('#obshchiyznam-tfreset').first().click();
  await expect(page.locator('#obshchiyznam-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#obshchiyznam-reset').first().click();
  await expect(page.locator('#obshchiyznam-score').first()).toContainText('Отвечено:');
  await page.locator('#obshchiyznam-inputreset').first().click();
  await expect(page.locator('#obshchiyznam-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: обстоятельство в предложении', async ({ page }) => {
  await page.goto('shablony/obstoyatelstvo-v-predlozhenii/'); await expect(page.locator('#obstoyatelstvo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое обстоятельство');
  await page.locator('#obstoyatelstvo-tfreset').first().click();
  await expect(page.locator('#obstoyatelstvo-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#obstoyatelstvo-reset').first().click();
  await expect(page.locator('#obstoyatelstvo-score').first()).toContainText('Отвечено:');
});

test('школьная страница: одночлены, 7 класс', async ({ page }) => {
  await page.goto('shablony/odnochleny-7-klass/'); await expect(page.locator('#odnochleny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#odnochleny').first()).toContainText('Кратко');
  await page.locator('#odnochleny-reset').first().click();
  await expect(page.locator('#odnochleny-score').first()).toContainText('Отвечено:');
});

test('школьная страница: река ока – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-oka/'); await expect(page.locator('#oka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Оке: 2, 3 и 4 класс');
  await page.locator('#oka-assemble').first().click();
  await expect(page.locator('#oka-words').first()).toContainText('Слов:');
});

test('школьная страница: океанические течения', async ({ page }) => {
  await page.goto('shablony/okeanicheskie-techeniya/'); await expect(page.locator('#okeantech')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое океанические течения');
  await page.locator('#okeantech-tfreset').first().click();
  await expect(page.locator('#okeantech-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#okeantech-reset').first().click();
  await expect(page.locator('#okeantech-score').first()).toContainText('Отвечено:');
});

test('школьная страница: олицетворение', async ({ page }) => {
  await page.goto('shablony/olicetvorenie/'); await expect(page.locator('#olicetvorenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#olicetvorenie').first()).toContainText('Кратко');
  await page.locator('#olicetvorenie-reset').first().click();
  await expect(page.locator('#olicetvorenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: описание весны для 1–5 класса', async ({ page }) => {
  await page.goto('shablony/opisanie-vesny/'); await expect(page.locator('#opisanievesny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#opisanie-1').first()).toContainText('Весна во дворе');
  await page.locator('#opisanievesny-grade').first().selectOption('5');
  await expect(page.locator('#opisanie-6').first()).toContainText('Весеннее утро у реки');
});

test('школьная страница: описание зимы для 1–5 класса', async ({ page }) => {
  await page.goto('shablony/opisanie-zimy/'); await expect(page.locator('#opisaniezimy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#opisanie-1').first()).toContainText('Солнечный зимний день');
  await page.locator('#opisaniezimy-grade').first().selectOption('5');
  await expect(page.locator('#opisanie-6').first()).toContainText('Зимние сумерки в городе');
});

test('школьная страница: определение в предложении', async ({ page }) => {
  await page.goto('shablony/opredelenie/'); await expect(page.locator('#opredelenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Правило и примеры');
  await page.locator('#opredelenie-tfreset').first().click();
  await expect(page.locator('#opredelenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#opredelenie-reset').first().click();
  await expect(page.locator('#opredelenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: опыление растений', async ({ page }) => {
  await page.goto('shablony/opylenie-rasteniy/'); await expect(page.locator('#opylenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое опыление');
  await page.locator('#opylenie-tfreset').first().click();
  await expect(page.locator('#opylenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#opylenie-reset').first().click();
  await expect(page.locator('#opylenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: биография островского кратко', async ({ page }) => {
  await page.goto('shablony/biografiya-ostrovskogo/'); await expect(page.locator('#ostrovsky')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#ostrovsky').first()).toContainText('Островский');
  await page.locator('#ostrovsky-assemble').first().click();
  await expect(page.locator('#ostrovsky-words').first()).toContainText('Слов:');
});

test('школьная страница: паустовский: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-paustovskogo/'); await expect(page.locator('#paustovskiy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#paustovskiy').first()).toContainText('Паустовский');
  await page.locator('#paustovskiy-assemble').first().click();
  await expect(page.locator('#paustovskiy-words').first()).toContainText('Слов:');
});

test('школьная страница: розовый пеликан – красная книга', async ({ page }) => {
  await page.goto('shablony/rozovyy-pelikan/'); await expect(page.locator('#pelikan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pelikan').first()).toContainText('Розовый пеликан');
  await page.locator('#pelikan-assemble').first().click();
  await expect(page.locator('#pelikan-words').first()).toContainText('Слов:');
});

test('школьная страница: переместительное свойство', async ({ page }) => {
  await page.goto('shablony/peremestitelnoe-svoystvo/'); await expect(page.locator('#peremest')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Переместительное свойство сложения и умножения');
  await page.locator('#peremest-tfreset').first().click();
  await expect(page.locator('#peremest-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#peremest-reset').first().click();
  await expect(page.locator('#peremest-score').first()).toContainText('Отвечено:');
  await page.locator('#peremest-inputreset').first().click();
  await expect(page.locator('#peremest-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: перенос слов, 1–2 класс', async ({ page }) => {
  await page.goto('shablony/perenos-slov/'); await expect(page.locator('#perenos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#perenos-1').first()).toContainText('Простые переносы');
  await page.locator('#perenos-choice').first().selectOption('3');
  await expect(page.locator('#perenos-3').first()).toContainText('Слова с й');
});

test('школьная страница: первый снег', async ({ page }) => {
  await page.goto('shablony/sochinenie-po-kartine-pervyy-sneg/'); await expect(page.locator('#pervyysneg')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сочинение по картине «Первый снег»');
  await page.locator('#pervyysneg-tfreset').first().click();
  await expect(page.locator('#pervyysneg-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#pervyysneg-reset').first().click();
  await expect(page.locator('#pervyysneg-score').first()).toContainText('Отвечено:');
});

test('школьная страница: пион тонколистный – красная книга', async ({ page }) => {
  await page.goto('shablony/pion-tonkolistnyy/'); await expect(page.locator('#pion')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pion').first()).toContainText('Пион тонколистный');
  await page.locator('#pion-assemble').first().click();
  await expect(page.locator('#pion-words').first()).toContainText('Слов:');
});

test('школьная страница: земля – сообщения для школы', async ({ page }) => {
  await page.goto('shablony/planeta-zemlya/'); await expect(page.locator('#planetazemlya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сообщение о планете Земля');
  await page.locator('#planetazemlya-tfreset').first().click();
  await expect(page.locator('#planetazemlya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#planetazemlya-reset').first().click();
  await expect(page.locator('#planetazemlya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: план местности', async ({ page }) => {
  await page.goto('shablony/plan-mestnosti-5-klass/'); await expect(page.locator('#planmestnosti')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#planmestnosti').first()).toContainText('Кратко');
  await page.locator('#planmestnosti-reset').first().click();
  await expect(page.locator('#planmestnosti-score').first()).toContainText('Отвечено:');
});

test('школьная страница: план текста', async ({ page }) => {
  await page.goto('shablony/plan-teksta/'); await expect(page.locator('#planteksta')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как составить план текста');
  await page.locator('#planteksta-tfreset').first().click();
  await expect(page.locator('#planteksta-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#planteksta-reset').first().click();
  await expect(page.locator('#planteksta-score').first()).toContainText('Отвечено:');
});

test('школьная страница: почему дует ветер', async ({ page }) => {
  await page.goto('shablony/pochemu-duet-veter/'); await expect(page.locator('#pochemuveter')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Откуда берётся ветер');
  await page.locator('#pochemuveter-tfreset').first().click();
  await expect(page.locator('#pochemuveter-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#pochemuveter-reset').first().click();
  await expect(page.locator('#pochemuveter-score').first()).toContainText('Отвечено:');
});

test('школьная страница: поделки в детский сад своими руками', async ({ page }) => {
  await page.goto('shablony/podelki-v-detskiy-sad/'); await expect(page.locator('#podelkisad')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#mladshie').first()).toContainText('3–4');
  await expect(page.locator('#listy').first()).toContainText('А4');
});

test('школьная страница: приведение подобных слагаемых', async ({ page }) => {
  await page.goto('shablony/privedenie-podobnyh-slagaemyh/'); await expect(page.locator('#podobnye')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как приводить подобные слагаемые');
  await page.locator('#podobnye-tfreset').first().click();
  await expect(page.locator('#podobnye-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#podobnye-reset').first().click();
  await expect(page.locator('#podobnye-score').first()).toContainText('Отвечено:');
  await page.locator('#podobnye-inputreset').first().click();
  await expect(page.locator('#podobnye-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: подземные воды', async ({ page }) => {
  await page.goto('shablony/podzemnye-vody/'); await expect(page.locator('#podzemvody')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как образуются подземные воды');
  await page.locator('#podzemvody-tfreset').first().click();
  await expect(page.locator('#podzemvody-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#podzemvody-reset').first().click();
  await expect(page.locator('#podzemvody-score').first()).toContainText('Отвечено:');
});

test('школьная страница: погода и климат', async ({ page }) => {
  await page.goto('shablony/pogoda-i-klimat/'); await expect(page.locator('#pogodaklimat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Чем погода отличается от климата');
  await page.locator('#pogodaklimat-tfreset').first().click();
  await expect(page.locator('#pogodaklimat-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#pogodaklimat-reset').first().click();
  await expect(page.locator('#pogodaklimat-score').first()).toContainText('Отвечено:');
});

test('школьная страница: василий поленов – биография 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-polenova/'); await expect(page.locator('#polenov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#soobshchenie').first()).toContainText('Сообщение о художнике');
  await page.locator('#polenov-reset').first().click();
  await expect(page.locator('#polenov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: половодье', async ({ page }) => {
  await page.goto('shablony/polovode/'); await expect(page.locator('#polovode')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое половодье');
  await page.locator('#polovode-tfreset').first().click();
  await expect(page.locator('#polovode-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#polovode-reset').first().click();
  await expect(page.locator('#polovode-score').first()).toContainText('Отвечено:');
});

test('школьная страница: пояса освещённости', async ({ page }) => {
  await page.goto('shablony/poyasa-osveshchennosti/'); await expect(page.locator('#poyasaosvesh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое пояса освещённости');
  await page.locator('#poyasaosvesh-tfreset').first().click();
  await expect(page.locator('#poyasaosvesh-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#poyasaosvesh-reset').first().click();
  await expect(page.locator('#poyasaosvesh-score').first()).toContainText('Отвечено:');
});

test('школьная страница: имена прилагательные в загадках, 3 класс', async ({ page }) => {
  await page.goto('shablony/proekt-imena-prilagatelnye-v-zagadkah/'); await expect(page.locator('#prilagzagadki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zagadki').first()).toContainText('16 загадок');
  await expect(page.locator('#listy').first()).toContainText('Рабочие листы');
});

test('школьная страница: приливы и отливы', async ({ page }) => {
  await page.goto('shablony/prilivy-i-otlivy/'); await expect(page.locator('#prilivy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Почему бывают приливы и отливы');
  await page.locator('#prilivy-tfreset').first().click();
  await expect(page.locator('#prilivy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#prilivy-reset').first().click();
  await expect(page.locator('#prilivy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: пришвин: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-prishvina/'); await expect(page.locator('#prishvin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#prishvin').first()).toContainText('Пришвин');
  await page.locator('#prishvin-assemble').first().click();
  await expect(page.locator('#prishvin-words').first()).toContainText('Слов:');
});

test('школьная страница: признаки весны', async ({ page }) => {
  await page.goto('shablony/priznaki-vesny/'); await expect(page.locator('#priznakivesny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие бывают признаки весны');
  await page.locator('#priznakivesny-tfreset').first().click();
  await expect(page.locator('#priznakivesny-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#priznakivesny-reset').first().click();
  await expect(page.locator('#priznakivesny-score').first()).toContainText('Отвечено:');
});

test('школьная страница: признаки зимы', async ({ page }) => {
  await page.goto('shablony/priznaki-zimy/'); await expect(page.locator('#priznakizimy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие бывают признаки зимы');
  await page.locator('#priznakizimy-tfreset').first().click();
  await expect(page.locator('#priznakizimy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#priznakizimy-reset').first().click();
  await expect(page.locator('#priznakizimy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: профессионализмы', async ({ page }) => {
  await page.goto('shablony/professionalizmy/'); await expect(page.locator('#professionalizmy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое профессионализмы');
  await page.locator('#professionalizmy-tfreset').first().click();
  await expect(page.locator('#professionalizmy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#professionalizmy-reset').first().click();
  await expect(page.locator('#professionalizmy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: прокофьев: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-prokofeva/'); await expect(page.locator('#prokofiev')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#prokofiev').first()).toContainText('Прокофьев');
  await page.locator('#prokofiev-assemble').first().click();
  await expect(page.locator('#prokofiev-words').first()).toContainText('Слов:');
});

test('школьная страница: прямая и обратная пропорциональность', async ({ page }) => {
  await page.goto('shablony/pryamaya-i-obratnaya-proporcionalnost/'); await expect(page.locator('#proporcvd')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как различать прямую и обратную пропорциональность');
  await page.locator('#proporcvd-tfreset').first().click();
  await expect(page.locator('#proporcvd-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#proporcvd-reset').first().click();
  await expect(page.locator('#proporcvd-score').first()).toContainText('Отвечено:');
  await page.locator('#proporcvd-inputreset').first().click();
  await expect(page.locator('#proporcvd-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: прорастание семян', async ({ page }) => {
  await page.goto('shablony/prorastanie-semyan/'); await expect(page.locator('#prorastsemyan')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие условия нужны для прорастания семян');
  await page.locator('#prorastsemyan-tfreset').first().click();
  await expect(page.locator('#prorastsemyan-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#prorastsemyan-reset').first().click();
  await expect(page.locator('#prorastsemyan-score').first()).toContainText('Отвечено:');
});

test('школьная страница: прямая, луч и отрезок', async ({ page }) => {
  await page.goto('shablony/pryamaya-luch-otrezok/'); await expect(page.locator('#pryamayaluch')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Чем отличаются прямая, луч и отрезок');
  await page.locator('#pryamayaluch-tfreset').first().click();
  await expect(page.locator('#pryamayaluch-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#pryamayaluch-reset').first().click();
  await expect(page.locator('#pryamayaluch-score').first()).toContainText('Отвечено:');
});

test('школьная страница: прямое и переносное значение слова', async ({ page }) => {
  await page.goto('shablony/pryamoe-i-perenosnoe-znachenie-slova/'); await expect(page.locator('#pryamoeznach')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как различать прямое и переносное значение');
  await page.locator('#pryamoeznach-tfreset').first().click();
  await expect(page.locator('#pryamoeznach-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#pryamoeznach-reset').first().click();
  await expect(page.locator('#pryamoeznach-score').first()).toContainText('Отвечено:');
});

test('школьная страница: рациональные числа', async ({ page }) => {
  await page.goto('shablony/racionalnye-chisla/'); await expect(page.locator('#racionalnye')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое рациональные числа');
  await page.locator('#racionalnye-tfreset').first().click();
  await expect(page.locator('#racionalnye-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#racionalnye-reset').first().click();
  await expect(page.locator('#racionalnye-score').first()).toContainText('Отвечено:');
  await page.locator('#racionalnye-inputreset').first().click();
  await expect(page.locator('#racionalnye-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: рахманинов: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-rahmaninova/'); await expect(page.locator('#rahmaninov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rahmaninov').first()).toContainText('Рахманинов');
  await page.locator('#rahmaninov-assemble').first().click();
  await expect(page.locator('#rahmaninov-words').first()).toContainText('Слов:');
});

test('школьная страница: распределительное свойство умножения', async ({ page }) => {
  await page.goto('shablony/raspredelitelnoe-svoystvo-umnozheniya/'); await expect(page.locator('#raspredel')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Распределительное свойство умножения');
  await page.locator('#raspredel-tfreset').first().click();
  await expect(page.locator('#raspredel-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#raspredel-reset').first().click();
  await expect(page.locator('#raspredel-score').first()).toContainText('Отвечено:');
  await page.locator('#raspredel-inputreset').first().click();
  await expect(page.locator('#raspredel-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: растения зимой', async ({ page }) => {
  await page.goto('shablony/rasteniya-zimoy/'); await expect(page.locator('#rastenzimoy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как растения зимуют');
  await page.locator('#rastenzimoy-tfreset').first().click();
  await expect(page.locator('#rastenzimoy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#rastenzimoy-reset').first().click();
  await expect(page.locator('#rastenzimoy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: свойства равенств', async ({ page }) => {
  await page.goto('shablony/svoystva-ravenstv/'); await expect(page.locator('#ravensvo')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Основные свойства равенств');
  await page.locator('#ravensvo-tfreset').first().click();
  await expect(page.locator('#ravensvo-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#ravensvo-reset').first().click();
  await expect(page.locator('#ravensvo-score').first()).toContainText('Отвечено:');
  await page.locator('#ravensvo-inputreset').first().click();
  await expect(page.locator('#ravensvo-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: разложение многочлена на множители', async ({ page }) => {
  await page.goto('shablony/razlozhenie-mnogochlena-na-mnozhiteli/'); await expect(page.locator('#razlozhenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#razlozhenie').first()).toContainText('Кратко');
  await page.locator('#razlozhenie-reset').first().click();
  await expect(page.locator('#razlozhenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: стихотворные размеры', async ({ page }) => {
  await page.goto('shablony/stihotvornye-razmery/'); await expect(page.locator('#razmery')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#razmery').first()).toContainText('Кратко');
  await page.locator('#razmery-reset').first().click();
  await expect(page.locator('#razmery-score').first()).toContainText('Отвечено:');
});

test('школьная страница: река обь – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-ob/'); await expect(page.locator('#rekaob')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Оби: 2, 3 и 4 класс');
  await page.locator('#rekaob-assemble').first().click();
  await expect(page.locator('#rekaob-words').first()).toContainText('Слов:');
});

test('школьная страница: реки россии', async ({ page }) => {
  await page.goto('shablony/reki-rossii/'); await expect(page.locator('#reki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое объяснение');
  await page.locator('#reki-tfreset').first().click();
  await expect(page.locator('#reki-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#reki-reset').first().click();
  await expect(page.locator('#reki-score').first()).toContainText('Отвечено:');
});

test('школьная страница: основные формы рельефа земли', async ({ page }) => {
  await page.goto('shablony/osnovnye-formy-relefa-zemli/'); await expect(page.locator('#relef')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое объяснение');
  await page.locator('#relef-tfreset').first().click();
  await expect(page.locator('#relef-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#relef-reset').first().click();
  await expect(page.locator('#relef-score').first()).toContainText('Отвечено:');
});

test('школьная страница: илья ефимович репин – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-repina/'); await expect(page.locator('#repin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#repin').first()).toContainText('Краткое');
  await page.locator('#repin-reset').first().click();
  await expect(page.locator('#repin-score').first()).toContainText('Отвечено:');
});

test('школьная страница: проект «рифма», 2 класс', async ({ page }) => {
  await page.goto('shablony/proekt-rifma-2-klass/'); await expect(page.locator('#rifma')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rifma h2').first()).toContainText('Что такое рифма');
  await page.locator('#rifma-q1 summary').first().click();
  await expect(page.locator('#rifma-q1 details p').first()).toContainText('приве́т');
});

test('школьная страница: римский-корсаков: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-rimskogo-korsakova/'); await expect(page.locator('#rimsky')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rimsky').first()).toContainText('Римский-Корсаков');
  await page.locator('#rimsky-assemble').first().click();
  await expect(page.locator('#rimsky-words').first()).toContainText('Слов:');
});

test('школьная страница: рододендрон шлиппенбаха – красная книга', async ({ page }) => {
  await page.goto('shablony/rododendron-shlippenbaha/'); await expect(page.locator('#rododendron')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rododendron').first()).toContainText('Рододендрон Шлиппенбаха');
  await page.locator('#rododendron-assemble').first().click();
  await expect(page.locator('#rododendron-words').first()).toContainText('Слов:');
});

test('школьная страница: михаил салтыков-щедрин', async ({ page }) => {
  await page.goto('shablony/biografiya-saltykova-shchedrina/'); await expect(page.locator('#saltykov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Салтыкова-Щедрина');
  await page.locator('#saltykov-tfreset').first().click();
  await expect(page.locator('#saltykov-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#saltykov-reset').first().click();
  await expect(page.locator('#saltykov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сатурн – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-saturn/'); await expect(page.locator('#saturn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#saturn').first()).toContainText('2–3 класс');
  await page.locator('#saturn-reset').first().click();
  await expect(page.locator('#saturn-score').first()).toContainText('Отвечено:');
});

test('школьная страница: алексей саврасов – биография 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-savrasova/'); await expect(page.locator('#savrasov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#soobshchenie').first()).toContainText('Сообщение о художнике');
  await page.locator('#savrasov-reset').first().click();
  await expect(page.locator('#savrasov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сайгак – красная книга', async ({ page }) => {
  await page.goto('shablony/saygak/'); await expect(page.locator('#saygak')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#saygak').first()).toContainText('Сайгак');
  await page.locator('#saygak-assemble').first().click();
  await expect(page.locator('#saygak-words').first()).toContainText('Слов:');
});

test('школьная страница: распространение семян', async ({ page }) => {
  await page.goto('shablony/rasprostranenie-semyan/'); await expect(page.locator('#semenaraznos')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как распространяются семена');
  await page.locator('#semenaraznos-tfreset').first().click();
  await expect(page.locator('#semenaraznos-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#semenaraznos-reset').first().click();
  await expect(page.locator('#semenaraznos-score').first()).toContainText('Отвечено:');
});

test('школьная страница: валентин александрович серов – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-serova/'); await expect(page.locator('#serov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#serov').first()).toContainText('Краткое');
  await page.locator('#serov-reset').first().click();
  await expect(page.locator('#serov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: схема предложения, 1 класс', async ({ page }) => {
  await page.goto('shablony/shema-predlozheniya-1-klass/'); await expect(page.locator('#shemapredl1')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vybor').first()).toContainText('Выбери схему');
  await expect(page.locator('#listy').first()).toContainText('распечатать');
});

test('школьная страница: иван иванович шишкин – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-shishkina/'); await expect(page.locator('#shishkin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#shishkin').first()).toContainText('Краткое');
  await page.locator('#shishkin-reset').first().click();
  await expect(page.locator('#shishkin-score').first()).toContainText('Отвечено:');
});

test('школьная страница: шопен: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-shopena/'); await expect(page.locator('#shopen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#shopen').first()).toContainText('Шопен');
  await page.locator('#shopen-assemble').first().click();
  await expect(page.locator('#shopen-words').first()).toContainText('Слов:');
});

test('школьная страница: шуберт: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-shuberta/'); await expect(page.locator('#shubert')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#shubert').first()).toContainText('Шуберт');
  await page.locator('#shubert-assemble').first().click();
  await expect(page.locator('#shubert-words').first()).toContainText('Слов:');
});

test('школьная страница: раскрытие скобок', async ({ page }) => {
  await page.goto('shablony/raskrytie-skobok/'); await expect(page.locator('#skobki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#skobki').first()).toContainText('Кратко');
  await page.locator('#skobki-reset').first().click();
  await expect(page.locator('#skobki-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сложение дробей с разными знаменателями', async ({ page }) => {
  await page.goto('shablony/slozhenie-drobey-s-raznymi-znamenatelyami/'); await expect(page.locator('#slozheniedrobey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как складывать дроби с разными знаменателями');
  await page.locator('#slozheniedrobey-tfreset').first().click();
  await expect(page.locator('#slozheniedrobey-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#slozheniedrobey-reset').first().click();
  await expect(page.locator('#slozheniedrobey-score').first()).toContainText('Отвечено:');
  await page.locator('#slozheniedrobey-inputreset').first().click();
  await expect(page.locator('#slozheniedrobey-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: смешанные числа', async ({ page }) => {
  await page.goto('shablony/smeshannye-chisla/'); await expect(page.locator('#smeshannyechisla')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое смешанные числа');
  await page.locator('#smeshannyechisla-tfreset').first().click();
  await expect(page.locator('#smeshannyechisla-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#smeshannyechisla-reset').first().click();
  await expect(page.locator('#smeshannyechisla-score').first()).toContainText('Отвечено:');
  await page.locator('#smeshannyechisla-inputreset').first().click();
  await expect(page.locator('#smeshannyechisla-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: сочетательное свойство', async ({ page }) => {
  await page.goto('shablony/sochetatelnoe-svoystvo/'); await expect(page.locator('#sochetat')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сочетательное свойство сложения и умножения');
  await page.locator('#sochetat-tfreset').first().click();
  await expect(page.locator('#sochetat-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#sochetat-reset').first().click();
  await expect(page.locator('#sochetat-score').first()).toContainText('Отвечено:');
  await page.locator('#sochetat-inputreset').first().click();
  await expect(page.locator('#sochetat-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: сокращение дробей', async ({ page }) => {
  await page.goto('shablony/sokrashchenie-drobey/'); await expect(page.locator('#sokrdrobey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как сокращать дроби');
  await page.locator('#sokrdrobey-tfreset').first().click();
  await expect(page.locator('#sokrdrobey-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#sokrdrobey-reset').first().click();
  await expect(page.locator('#sokrdrobey-score').first()).toContainText('Отвечено:');
  await page.locator('#sokrdrobey-inputreset').first().click();
  await expect(page.locator('#sokrdrobey-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: солёность морской воды', async ({ page }) => {
  await page.goto('shablony/solenost-morskoy-vody/'); await expect(page.locator('#solenostvody')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое солёность морской воды');
  await page.locator('#solenostvody-tfreset').first().click();
  await expect(page.locator('#solenostvody-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#solenostvody-reset').first().click();
  await expect(page.locator('#solenostvody-score').first()).toContainText('Отвечено:');
  await page.locator('#solenostvody-inputreset').first().click();
  await expect(page.locator('#solenostvody-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: солнце – звезда', async ({ page }) => {
  await page.goto('shablony/solnce-zvezda/'); await expect(page.locator('#solncezvezda')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сообщение о Солнце');
  await page.locator('#solncezvezda-tfreset').first().click();
  await expect(page.locator('#solncezvezda-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#solncezvezda-reset').first().click();
  await expect(page.locator('#solncezvezda-score').first()).toContainText('Отвечено:');
});

test('школьная страница: природное сообщество, 4 класс', async ({ page }) => {
  await page.goto('shablony/prirodnoe-soobshchestvo-4-klass/'); await expect(page.locator('#soob4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#soob4').first()).toContainText('Коротко');
  await page.locator('#soob4-reset').first().click();
  await expect(page.locator('#soob4-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сосна обыкновенная', async ({ page }) => {
  await page.goto('shablony/sosna-obyknovennaya/'); await expect(page.locator('#sosnaobykn')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткое сообщение о сосне обыкновенной');
  await page.locator('#sosnaobykn-tfreset').first().click();
  await expect(page.locator('#sosnaobykn-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#sosnaobykn-reset').first().click();
  await expect(page.locator('#sosnaobykn-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сравнение в литературе', async ({ page }) => {
  await page.goto('shablony/sravnenie-v-literature/'); await expect(page.locator('#sravnenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sravnenie').first()).toContainText('Кратко');
  await page.locator('#sravnenie-reset').first().click();
  await expect(page.locator('#sravnenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: сравнение чисел', async ({ page }) => {
  await page.goto('shablony/sravnenie-chisel/'); await expect(page.locator('#sravneniechisel')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как сравнивать числа');
  await page.locator('#sravneniechisel-tfreset').first().click();
  await expect(page.locator('#sravneniechisel-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#sravneniechisel-reset').first().click();
  await expect(page.locator('#sravneniechisel-score').first()).toContainText('Отвечено:');
  await page.locator('#sravneniechisel-inputreset').first().click();
  await expect(page.locator('#sravneniechisel-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: средняя линия треугольника', async ({ page }) => {
  await page.goto('shablony/srednyaya-liniya-treugolnika/'); await expect(page.locator('#srednyayatreug')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Свойства средней линии треугольника');
  await page.locator('#srednyayatreug-tfreset').first().click();
  await expect(page.locator('#srednyayatreug-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#srednyayatreug-reset').first().click();
  await expect(page.locator('#srednyayatreug-score').first()).toContainText('Отвечено:');
  await page.locator('#srednyayatreug-inputreset').first().click();
  await expect(page.locator('#srednyayatreug-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: средняя линия трапеции', async ({ page }) => {
  await page.goto('shablony/srednyaya-liniya-trapecii/'); await expect(page.locator('#srednyaytrap')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как найти среднюю линию трапеции');
  await page.locator('#srednyaytrap-tfreset').first().click();
  await expect(page.locator('#srednyaytrap-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#srednyaytrap-reset').first().click();
  await expect(page.locator('#srednyaytrap-score').first()).toContainText('Отвечено:');
  await page.locator('#srednyaytrap-inputreset').first().click();
  await expect(page.locator('#srednyaytrap-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: стерх – красная книга', async ({ page }) => {
  await page.goto('shablony/sterh/'); await expect(page.locator('#sterh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sterh').first()).toContainText('Стерх');
  await page.locator('#sterh-assemble').first().click();
  await expect(page.locator('#sterh-words').first()).toContainText('Слов:');
});

test('школьная страница: стихи на 23 февраля для детей', async ({ page }) => {
  await page.goto('shablony/stihi-na-23-fevralya-dlya-detey/'); await expect(page.locator('#stihi23')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#detsad34').first()).toContainText('Детский сад');
  await expect(page.locator('#listy').first()).toContainText('распечатать');
});

test('школьная страница: стихи на 8 марта для детей', async ({ page }) => {
  await page.goto('shablony/stihi-na-8-marta-dlya-detey/'); await expect(page.locator('#stihi8')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#stihi8-info').first()).toContainText('18 из 18');
  await page.locator('#stihi8-age').first().selectOption('korotkie');
  await expect(page.locator('#stihi8-info').first()).toContainText('6 из 18');
  await page.locator('#stihi8-reset').first().click();
  await expect(page.locator('#stihi8-info').first()).toContainText('18 из 18');
});

test('школьная страница: стихи про зиму для детей', async ({ page }) => {
  await page.goto('shablony/stihi-pro-zimu-dlya-detey/'); await expect(page.locator('#stihizima')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#detsad').first()).toContainText('Детский сад');
  await expect(page.locator('#listy').first()).toContainText('распечатать');
});

test('школьная страница: столбчатая диаграмма', async ({ page }) => {
  await page.goto('shablony/stolbchataya-diagramma/'); await expect(page.locator('#stolbdiagramma')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как читать столбчатую диаграмму');
  await page.locator('#stolbdiagramma-tfreset').first().click();
  await expect(page.locator('#stolbdiagramma-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#stolbdiagramma-reset').first().click();
  await expect(page.locator('#stolbdiagramma-score').first()).toContainText('Отвечено:');
  await page.locator('#stolbdiagramma-inputreset').first().click();
  await expect(page.locator('#stolbdiagramma-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: василий суриков – биография 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-surikova/'); await expect(page.locator('#surikov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#soobshchenie').first()).toContainText('Сообщение о художнике');
  await page.locator('#surikov-reset').first().click();
  await expect(page.locator('#surikov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: суворов: биография для детей', async ({ page }) => {
  await page.goto('shablony/suvorov-dlya-detey/'); await expect(page.locator('#suvorov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#suvorov').first()).toContainText('Суворов');
  await page.locator('#suvorov-assemble').first().click();
  await expect(page.locator('#suvorov-words').first()).toContainText('Слов:');
});

test('школьная страница: свиридов: биография для детей', async ({ page }) => {
  await page.goto('shablony/biografiya-sviridova/'); await expect(page.locator('#sviridov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#sviridov').first()).toContainText('Свиридов');
  await page.locator('#sviridov-assemble').first().click();
  await expect(page.locator('#sviridov-words').first()).toContainText('Слов:');
});

test('школьная страница: основное свойство дроби', async ({ page }) => {
  await page.goto('shablony/osnovnoe-svoystvo-drobi/'); await expect(page.locator('#svoystvodrobi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Основное свойство дроби');
  await page.locator('#svoystvodrobi-tfreset').first().click();
  await expect(page.locator('#svoystvodrobi-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#svoystvodrobi-reset').first().click();
  await expect(page.locator('#svoystvodrobi-score').first()).toContainText('Отвечено:');
  await page.locator('#svoystvodrobi-inputreset').first().click();
  await expect(page.locator('#svoystvodrobi-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: согласование, управление, примыкание', async ({ page }) => {
  await page.goto('shablony/soglasovanie-upravlenie-primykanie/'); await expect(page.locator('#svyazslov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как определить вид связи слов');
  await page.locator('#svyazslov-tfreset').first().click();
  await expect(page.locator('#svyazslov-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#svyazslov-reset').first().click();
  await expect(page.locator('#svyazslov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: средства связи предложений в тексте', async ({ page }) => {
  await page.goto('shablony/sredstva-svyazi-predlozheniy-v-tekste/'); await expect(page.locator('#svyazteksta')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как связаны предложения в тексте');
  await page.locator('#svyazteksta-tfreset').first().click();
  await expect(page.locator('#svyazteksta-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#svyazteksta-reset').first().click();
  await expect(page.locator('#svyazteksta-score').first()).toContainText('Отвечено:');
});

test('школьная страница: таблица частот', async ({ page }) => {
  await page.goto('shablony/tablica-chastot/'); await expect(page.locator('#tablicachastot')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как составить таблицу частот');
  await page.locator('#tablicachastot-tfreset').first().click();
  await expect(page.locator('#tablicachastot-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#tablicachastot-reset').first().click();
  await expect(page.locator('#tablicachastot-score').first()).toContainText('Отвечено:');
  await page.locator('#tablicachastot-inputreset').first().click();
  await expect(page.locator('#tablicachastot-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: тема и главная мысль текста', async ({ page }) => {
  await page.goto('shablony/tema-i-glavnaya-mysl-teksta/'); await expect(page.locator('#temaimysl')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как определить тему и главную мысль');
  await page.locator('#temaimysl-tfreset').first().click();
  await expect(page.locator('#temaimysl-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#temaimysl-reset').first().click();
  await expect(page.locator('#temaimysl-score').first()).toContainText('Отвечено:');
});

test('школьная страница: терешкова: биография для детей', async ({ page }) => {
  await page.goto('shablony/tereshkova-dlya-detey/'); await expect(page.locator('#tereshkova')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tereshkova').first()).toContainText('Терешкова');
  await page.locator('#tereshkova-assemble').first().click();
  await expect(page.locator('#tereshkova-words').first()).toContainText('Слов:');
});

test('школьная страница: термины в русском языке', async ({ page }) => {
  await page.goto('shablony/terminy-v-russkom-yazyke/'); await expect(page.locator('#terminyrya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое термины');
  await page.locator('#terminyrya-tfreset').first().click();
  await expect(page.locator('#terminyrya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#terminyrya-reset').first().click();
  await expect(page.locator('#terminyrya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: тис ягодный – красная книга', async ({ page }) => {
  await page.goto('shablony/tis-yagodnyy/'); await expect(page.locator('#tis')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о тисе ягодном: 2, 3 и 4 класс');
  await page.locator('#tis-assemble').first().click();
  await expect(page.locator('#tis-words').first()).toContainText('Слов:');
});

test('школьная страница: твёрдые и мягкие согласные', async ({ page }) => {
  await page.goto('shablony/tverdye-i-myagkie-soglasnye/'); await expect(page.locator('#tverdmyag')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#tverdmyag h2').first()).toContainText('Таблица твёрдых и мягких согласных');
  await page.locator('#tverdmyag-q1 summary').first().click();
  await expect(page.locator('#tverdmyag-q1 details p').first()).toContainText('[ж]');
});

test('школьная страница: умножение дробей', async ({ page }) => {
  await page.goto('shablony/umnozhenie-drobey/'); await expect(page.locator('#umnozheniedrobey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как умножать дроби');
  await page.locator('#umnozheniedrobey-tfreset').first().click();
  await expect(page.locator('#umnozheniedrobey-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#umnozheniedrobey-reset').first().click();
  await expect(page.locator('#umnozheniedrobey-score').first()).toContainText('Отвечено:');
  await page.locator('#umnozheniedrobey-inputreset').first().click();
  await expect(page.locator('#umnozheniedrobey-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: уран – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-uran/'); await expect(page.locator('#uran')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#uran').first()).toContainText('2–3 класс');
  await page.locator('#uran-reset').first().click();
  await expect(page.locator('#uran-score').first()).toContainText('Отвечено:');
});

test('школьная страница: устаревшие слова', async ({ page }) => {
  await page.goto('shablony/ustarevshie-slova/'); await expect(page.locator('#ustarevshie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое устаревшие слова');
  await page.locator('#ustarevshie-tfreset').first().click();
  await expect(page.locator('#ustarevshie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#ustarevshie-reset').first().click();
  await expect(page.locator('#ustarevshie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: васко да гама – 5 класс', async ({ page }) => {
  await page.goto('shablony/vasko-da-gama/'); await expect(page.locator('#vaskodagama')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vaskodagama').first()).toContainText('Краткое');
  await page.locator('#vaskodagama-reset').first().click();
  await expect(page.locator('#vaskodagama-score').first()).toContainText('Отвечено:');
});

test('школьная страница: виктор михайлович васнецов – 5 класс', async ({ page }) => {
  await page.goto('shablony/biografiya-vasnecova/'); await expect(page.locator('#vasnecov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vasnecov').first()).toContainText('Краткое');
  await page.locator('#vasnecov-reset').first().click();
  await expect(page.locator('#vasnecov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: венера – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-venera/'); await expect(page.locator('#venera')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#venera').first()).toContainText('2–3 класс');
  await page.locator('#venera-reset').first().click();
  await expect(page.locator('#venera-score').first()).toContainText('Отвечено:');
});

test('школьная страница: весенние месяцы', async ({ page }) => {
  await page.goto('shablony/vesennie-mesyacy/'); await expect(page.locator('#vesennmesyacy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие месяцы весенние');
  await page.locator('#vesennmesyacy-tfreset').first().click();
  await expect(page.locator('#vesennmesyacy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vesennmesyacy-reset').first().click();
  await expect(page.locator('#vesennmesyacy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: правильные и неправильные дроби', async ({ page }) => {
  await page.goto('shablony/pravilnye-i-nepravilnye-drobi/'); await expect(page.locator('#vidydrobey')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как различать правильные и неправильные дроби');
  await page.locator('#vidydrobey-tfreset').first().click();
  await expect(page.locator('#vidydrobey-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vidydrobey-reset').first().click();
  await expect(page.locator('#vidydrobey-score').first()).toContainText('Отвечено:');
  await page.locator('#vidydrobey-inputreset').first().click();
  await expect(page.locator('#vidydrobey-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: виды облаков', async ({ page }) => {
  await page.goto('shablony/vidy-oblakov/'); await expect(page.locator('#vidyoblakov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие бывают облака');
  await page.locator('#vidyoblakov-tfreset').first().click();
  await expect(page.locator('#vidyoblakov-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vidyoblakov-reset').first().click();
  await expect(page.locator('#vidyoblakov-score').first()).toContainText('Отвечено:');
});

test('школьная страница: виды определений', async ({ page }) => {
  await page.goto('shablony/soglasovannye-i-nesoglasovannye-opredeleniya/'); await expect(page.locator('#vidyopredeleniy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как различать виды определений');
  await page.locator('#vidyopredeleniy-tfreset').first().click();
  await expect(page.locator('#vidyopredeleniy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vidyopredeleniy-reset').first().click();
  await expect(page.locator('#vidyopredeleniy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: влажность воздуха', async ({ page }) => {
  await page.goto('shablony/vlazhnost-vozduha/'); await expect(page.locator('#vlazhnost')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое влажность воздуха');
  await page.locator('#vlazhnost-tfreset').first().click();
  await expect(page.locator('#vlazhnost-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vlazhnost-reset').first().click();
  await expect(page.locator('#vlazhnost-score').first()).toContainText('Отвечено:');
  await page.locator('#vlazhnost-inputreset').first().click();
  await expect(page.locator('#vlazhnost-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: жизнь пресного водоёма, 4 класс', async ({ page }) => {
  await page.goto('shablony/zhizn-presnogo-vodoema-4-klass/'); await expect(page.locator('#vodoem4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vodoem4').first()).toContainText('Коротко');
  await page.locator('#vodoem4-reset').first().click();
  await expect(page.locator('#vodoem4-score').first()).toContainText('Отвечено:');
});

test('школьная страница: река волга – окружающий мир', async ({ page }) => {
  await page.goto('shablony/reka-volga/'); await expect(page.locator('#volga')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#rasskaz').first()).toContainText('Сообщение о реке Волге: 2, 3 и 4 класс');
  await page.locator('#volga-assemble').first().click();
  await expect(page.locator('#volga-words').first()).toContainText('Слов:');
});

test('школьная страница: вратарь', async ({ page }) => {
  await page.goto('shablony/sochinenie-po-kartine-vratar/'); await expect(page.locator('#vratar')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Сочинение по картине «Вратарь»');
  await page.locator('#vratar-tfreset').first().click();
  await expect(page.locator('#vratar-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vratar-reset').first().click();
  await expect(page.locator('#vratar-score').first()).toContainText('Отвечено:');
});

test('школьная страница: задачи на время 4 класс', async ({ page }) => {
  await page.goto('shablony/zadachi-na-vremya-4-klass/'); await expect(page.locator('#vremya4')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vremya4-tema-1').first()).toContainText('Начало события');
  await page.locator('#vremya4-tema').first().selectOption('5');
  await expect(page.locator('#vremya4-tema-5').first()).toContainText('Циферблат и шкала времени');
  await page.locator('#vremya4-tema').first().selectOption('all');
});

test('школьная страница: время по часам', async ({ page }) => {
  await page.goto('shablony/vremya-po-chasam/'); await expect(page.locator('#vremyapochasam')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как определить время по часам');
  await page.locator('#vremyapochasam-tfreset').first().click();
  await expect(page.locator('#vremyapochasam-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vremyapochasam-reset').first().click();
  await expect(page.locator('#vremyapochasam-score').first()).toContainText('Отвечено:');
  await page.locator('#vremyapochasam-inputreset').first().click();
  await expect(page.locator('#vremyapochasam-inputscore').first()).toContainText('Отвечено:');
});

test('школьная страница: биография врубеля', async ({ page }) => {
  await page.goto('shablony/biografiya-vrubelya/'); await expect(page.locator('#vrubel')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Краткая биография Михаила Врубеля');
  await page.locator('#vrubel-tfreset').first().click();
  await expect(page.locator('#vrubel-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vrubel-reset').first().click();
  await expect(page.locator('#vrubel-score').first()).toContainText('Отвечено:');
});

test('школьная страница: второстепенные члены предложения', async ({ page }) => {
  await page.goto('shablony/vtorostepennye-chleny-predlozheniya/'); await expect(page.locator('#vtorostep')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Правило и таблица');
  await page.locator('#vtorostep-tfreset').first().click();
  await expect(page.locator('#vtorostep-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vtorostep-reset').first().click();
  await expect(page.locator('#vtorostep-score').first()).toContainText('Отвечено:');
});

test('школьная страница: русская выхухоль – красная книга', async ({ page }) => {
  await page.goto('shablony/vyhuhol/'); await expect(page.locator('#vyhuhol')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#vyhuhol').first()).toContainText('Русская выхухоль');
  await page.locator('#vyhuhol-assemble').first().click();
  await expect(page.locator('#vyhuhol-words').first()).toContainText('Слов:');
});

test('школьная страница: выветривание', async ({ page }) => {
  await page.goto('shablony/vyvetrivanie/'); await expect(page.locator('#vyvetrivanie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое выветривание');
  await page.locator('#vyvetrivanie-tfreset').first().click();
  await expect(page.locator('#vyvetrivanie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#vyvetrivanie-reset').first().click();
  await expect(page.locator('#vyvetrivanie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: юпитер – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/planeta-yupiter/'); await expect(page.locator('#yupiter')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#yupiter').first()).toContainText('2–3 класс');
  await page.locator('#yupiter-reset').first().click();
  await expect(page.locator('#yupiter-score').first()).toContainText('Отвечено:');
});

test('школьная страница: загадки про зиму с ответами', async ({ page }) => {
  await page.goto('shablony/zagadki-pro-zimu/'); await expect(page.locator('#zagadkizima')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zagadkizima-info').first()).toContainText('40 загадок');
  await page.locator('#zagadkizima-q1 summary').first().click();
  await expect(page.locator('#zagadkizima-q1 details p').first()).toContainText('Зима');
  await page.locator('#malyshi [data-open="none"]').first().click();
});

test('школьная страница: заимствованные слова', async ({ page }) => {
  await page.goto('shablony/zaimstvovannye-slova/'); await expect(page.locator('#zaimstvslova')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое заимствованные слова');
  await page.locator('#zaimstvslova-tfreset').first().click();
  await expect(page.locator('#zaimstvslova-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zaimstvslova-reset').first().click();
  await expect(page.locator('#zaimstvslova-score').first()).toContainText('Отвечено:');
});

test('школьная страница: солнечное и лунное затмение', async ({ page }) => {
  await page.goto('shablony/solnechnoe-i-lunnoe-zatmenie/'); await expect(page.locator('#zatmeniya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Почему происходят солнечное и лунное затмения');
  await page.locator('#zatmeniya-tfreset').first().click();
  await expect(page.locator('#zatmeniya-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zatmeniya-reset').first().click();
  await expect(page.locator('#zatmeniya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: землетрясение', async ({ page }) => {
  await page.goto('shablony/zemletryaseniya/'); await expect(page.locator('#zemletryasenie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Почему происходят землетрясения');
  await page.locator('#zemletryasenie-tfreset').first().click();
  await expect(page.locator('#zemletryasenie-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zemletryasenie-reset').first().click();
  await expect(page.locator('#zemletryasenie-score').first()).toContainText('Отвечено:');
});

test('школьная страница: жаргонизмы', async ({ page }) => {
  await page.goto('shablony/zhargonizmy/'); await expect(page.locator('#zhargonizmy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Что такое жаргонизмы');
  await page.locator('#zhargonizmy-tfreset').first().click();
  await expect(page.locator('#zhargonizmy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zhargonizmy-reset').first().click();
  await expect(page.locator('#zhargonizmy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: женьшень настоящий – красная книга', async ({ page }) => {
  await page.goto('shablony/zhenshen/'); await expect(page.locator('#zhenshen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zhenshen').first()).toContainText('Женьшень настоящий');
  await page.locator('#zhenshen-assemble').first().click();
  await expect(page.locator('#zhenshen-words').first()).toContainText('Слов:');
});

test('школьная страница: животные зимой', async ({ page }) => {
  await page.goto('shablony/zhivotnye-zimoy/'); await expect(page.locator('#zhivotzimoy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Как животные зимуют');
  await page.locator('#zhivotzimoy-tfreset').first().click();
  await expect(page.locator('#zhivotzimoy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zhivotzimoy-reset').first().click();
  await expect(page.locator('#zhivotzimoy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: жостовская роспись – 2–4 класс', async ({ page }) => {
  await page.goto('shablony/zhostovskaya-rospis/'); await expect(page.locator('#zhostovskaya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zhostovskaya').first()).toContainText('2–3 класс');
  await page.locator('#zhostovskaya-reset').first().click();
  await expect(page.locator('#zhostovskaya-score').first()).toContainText('Отвечено:');
});

test('школьная страница: зимние игры для детей', async ({ page }) => {
  await page.goto('shablony/zimnie-igry-dlya-detey/'); await expect(page.locator('#zimnieigry')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zimnieigry').first()).toContainText('Выберите игры');
  await page.locator('#zimnieigry-age').first().selectOption('0');
  await expect(page.locator('#zimnieigry-status').first()).toContainText('6 игр');
  await page.locator('#zimnieigry-place').first().selectOption('room');
  await expect(page.locator('#zimnieigry-status').first()).toContainText('3 игры');
});

test('школьная страница: зимние месяцы', async ({ page }) => {
  await page.goto('shablony/zimnie-mesyacy/'); await expect(page.locator('#zimniemesyacy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pravilo').first()).toContainText('Какие месяцы зимние');
  await page.locator('#zimniemesyacy-tfreset').first().click();
  await expect(page.locator('#zimniemesyacy-tfscore').first()).toContainText('Отвечено:');
  await page.locator('#zimniemesyacy-reset').first().click();
  await expect(page.locator('#zimniemesyacy-score').first()).toContainText('Отвечено:');
});

test('школьная страница: зимние поделки в школу', async ({ page }) => {
  await page.goto('shablony/zimnie-podelki-v-shkolu/'); await expect(page.locator('#zimniepodelki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#zimniepodelki').first()).toContainText('Выберите работу');
});

test('школьная страница: тренажёр по фонетике, 62 задания', async ({ page }) => {
  await page.goto('shablony/zvonkie-i-gluhie-soglasnye/'); await expect(page.locator('#zvonkgluh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#seriya-1').first()).toContainText('Первый твёрдый звук');
  await page.locator('#zvonkgluh-select').first().selectOption('3');
  await expect(page.locator('#seriya-3').first()).toContainText('Найди пару по звонкости');
  await page.locator('#zvonkgluh-select').first().selectOption('all');
});

test('школьная страница: как нарисовать белку поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-belku/'); await expect(page.locator('#belka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#belka').first()).toContainText('Белку с орехом');
});

test('школьная страница: как нарисовать пингвина поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-pingvina/'); await expect(page.locator('#pingvin')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#pingvin').first()).toContainText('Пингвина стоя');
});

test('школьная страница: раскраски цветы', async ({ page }) => {
  await page.goto('shablony/raskraski-cvety/'); await expect(page.locator('#raskraskicvety')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskraskicvety').first()).toContainText('Букет роз');
});

test('школьная страница: раскраски фрукты', async ({ page }) => {
  await page.goto('shablony/raskraski-frukti/'); await expect(page.locator('#raskraskifrukti')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskraskifrukti').first()).toContainText('Спелое яблоко');
});

test('школьная страница: раскраски морские животные', async ({ page }) => {
  await page.goto('shablony/raskraski-morskie-zhivotnye/'); await expect(page.locator('#raskraskimorskie')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskraskimorskie').first()).toContainText('Добрый кит');
});

test('школьная страница: раскраски птицы', async ({ page }) => {
  await page.goto('shablony/raskraski-pticy/'); await expect(page.locator('#raskraskipticy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskraskipticy').first()).toContainText('Снегирь на ветке');
});

test('школьная страница: раскраски бабочки', async ({ page }) => {
  await page.goto('shablony/raskraski-babochki/'); await expect(page.locator('#raskrbabochki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskrbabochki').first()).toContainText('Бабочка над лугом');
});

test('школьная страница: раскраски домашние животные', async ({ page }) => {
  await page.goto('shablony/raskraski-domashnie-zhivotnye/'); await expect(page.locator('#raskrdomzhiv')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskrdomzhiv').first()).toContainText('Пушистый котёнок');
});

test('школьная страница: раскраски лесные звери', async ({ page }) => {
  await page.goto('shablony/raskraski-lesnye-zveri/'); await expect(page.locator('#raskrleszveri')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskrleszveri').first()).toContainText('Зайчик на поляне');
});

test('школьная страница: раскраски транспорт', async ({ page }) => {
  await page.goto('shablony/raskraski-transport/'); await expect(page.locator('#raskrtransport')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskrtransport').first()).toContainText('Легковая машина');
});

test('школьная страница: раскраски зима', async ({ page }) => {
  await page.goto('shablony/raskraski-zimnie-scenki/'); await expect(page.locator('#raskrzimscen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#raskrzimscen').first()).toContainText('Зимний снеговик');
});

test('школьная страница: как нарисовать черепаху', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-cherepahu/'); await expect(page.locator('#risunokcherep')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokcherep').first()).toContainText('Добрая черепаха');
});

test('школьная страница: как нарисовать дерево', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-derevo/'); await expect(page.locator('#risunokdereva')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokdereva').first()).toContainText('Пышный дуб');
});

test('школьная страница: как нарисовать домик', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-domik/'); await expect(page.locator('#risunokdomika')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokdomika').first()).toContainText('Уютный домик');
});

test('школьная страница: как нарисовать гриб', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-grib/'); await expect(page.locator('#risunokgriba')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokgriba').first()).toContainText('Крепкий боровик');
});

test('школьная страница: как нарисовать грушу', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-grushu/'); await expect(page.locator('#risunokgrushi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokgrushi').first()).toContainText('Жёлтая груша');
});

test('школьная страница: как нарисовать кактус', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-kaktus/'); await expect(page.locator('#risunokkaktus')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokkaktus').first()).toContainText('Кактус в горшке');
});

test('школьная страница: как нарисовать кекс', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-keks/'); await expect(page.locator('#risunokkeks')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokkeks').first()).toContainText('Кекс с вишенкой');
});

test('школьная страница: как нарисовать клубнику', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-klubniku/'); await expect(page.locator('#risunokklubniki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokklubniki').first()).toContainText('Спелая клубника');
});

test('школьная страница: как нарисовать кораблик', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-korablik/'); await expect(page.locator('#risunokkorablika')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokkorablika').first()).toContainText('Парусник');
});

test('школьная страница: как нарисовать корону', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-koronu/'); await expect(page.locator('#risunokkorony')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokkorony').first()).toContainText('Золотая корона');
});

test('школьная страница: как нарисовать божью коровку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-bozhju-korovku/'); await expect(page.locator('#risunokkorov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokkorov').first()).toContainText('Божья коровка');
});

test('школьная страница: как нарисовать луну', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-lunu/'); await expect(page.locator('#risunokluny')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokluny').first()).toContainText('Полумесяц со звёздами');
});

test('школьная страница: как нарисовать лягушку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-lyagushku/'); await expect(page.locator('#risunoklyag')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoklyag').first()).toContainText('Весёлая лягушка');
});

test('школьная страница: как нарисовать мишку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-mishku/'); await expect(page.locator('#risunokmishki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokmishki').first()).toContainText('Плюшевый мишка');
});

test('школьная страница: как нарисовать мороженое', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-morozhenoe/'); await expect(page.locator('#risunokmorozh')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokmorozh').first()).toContainText('Мороженое в рожке');
});

test('школьная страница: как нарисовать облако', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-oblako/'); await expect(page.locator('#risunokoblaka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokoblaka').first()).toContainText('Облачко с улыбкой');
});

test('школьная страница: как нарисовать паровозик', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-parovozik/'); await expect(page.locator('#risunokparov')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokparov').first()).toContainText('Весёлый паровозик');
});

test('школьная страница: как нарисовать пчёлку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-pchelku/'); await expect(page.locator('#risunokpchely')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokpchely').first()).toContainText('Весёлая пчёлка');
});

test('школьная страница: как нарисовать радугу', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-radugu/'); await expect(page.locator('#risunokradugi')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokradugi').first()).toContainText('Радуга с облаками');
});

test('школьная страница: как нарисовать ромашку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-romashku/'); await expect(page.locator('#risunokromashki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokromashki').first()).toContainText('Полевая ромашка');
});

test('школьная страница: как нарисовать розу', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-rozu/'); await expect(page.locator('#risunokrozy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokrozy').first()).toContainText('Классическая роза');
});

test('школьная страница: как нарисовать самолёт', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-samolet/'); await expect(page.locator('#risunoksamoletya')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoksamoletya').first()).toContainText('Пассажирский лайнер');
});

test('школьная страница: как нарисовать сердечко', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-serdechko/'); await expect(page.locator('#risunokserdechka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokserdechka').first()).toContainText('Сердечко с бликом');
});

test('школьная страница: как нарисовать воздушный шар', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-vozdushnyj-shar/'); await expect(page.locator('#risunokshara')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokshara').first()).toContainText('Классический шар');
});

test('школьная страница: как нарисовать щенка', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-shchenka/'); await expect(page.locator('#risunokshchen')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokshchen').first()).toContainText('Весёлый щенок');
});

test('школьная страница: как нарисовать синицу', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-sinicu/'); await expect(page.locator('#risunoksinicy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoksinicy').first()).toContainText('Синица на ветке');
});

test('школьная страница: как нарисовать снеговика', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-snegovika/'); await expect(page.locator('#risunoksnegovika')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoksnegovika').first()).toContainText('Снеговик с ведром');
});

test('школьная страница: как нарисовать солнце', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-solnce/'); await expect(page.locator('#risunoksolnca')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoksolnca').first()).toContainText('Улыбающееся солнце');
});

test('школьная страница: как нарисовать торт', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-tort/'); await expect(page.locator('#risunoktorta')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoktorta').first()).toContainText('Праздничный торт');
});

test('школьная страница: как нарисовать тюльпан', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-tulpan/'); await expect(page.locator('#risunoktulpana')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunoktulpana').first()).toContainText('Простой тюльпан');
});

test('школьная страница: как нарисовать улитку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-ulitku/'); await expect(page.locator('#risunokulitki')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokulitki').first()).toContainText('Маленькая улитка');
});

test('школьная страница: как нарисовать вишенку', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-vishenku/'); await expect(page.locator('#risunokvishni')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokvishni').first()).toContainText('Пара вишенок');
});

test('школьная страница: как нарисовать яблоко', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-yabloko/'); await expect(page.locator('#risunokyabloka')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokyabloka').first()).toContainText('Красное яблоко');
});

test('школьная страница: как нарисовать зайца', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-zayca/'); await expect(page.locator('#risunokzayca')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokzayca').first()).toContainText('Сидячий зайчик');
});

test('школьная страница: как нарисовать зонтик', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-zontik/'); await expect(page.locator('#risunokzontika')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokzontika').first()).toContainText('Яркий зонтик');
});

test('школьная страница: как нарисовать звезду', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-zvezdu/'); await expect(page.locator('#risunokzvezdy')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#risunokzvezdy').first()).toContainText('Пятиконечная звезда');
});

test('школьная страница: как нарисовать снегиря поэтапно', async ({ page }) => {
  await page.goto('shablony/kak-narisovat-snegirya/'); await expect(page.locator('#snegir')).toHaveAttribute('data-gotovo', '1');
  await expect(page.locator('#snegir').first()).toContainText('Снегиря на ветке');
});

test('грамота с именем собирается и скачивается', async ({ page }) => {
  await page.goto('shablony/gramoty/');
  await page.selectOption('[name="frame"]', 'sport');
  await page.fill('[name="title"]', 'Благодарность');
  await expect(page.locator('[name="kind"]')).toHaveValue('Объявляется');
  await page.fill('[name="who"]', 'Петров Иван');
  await expect(page.locator('#gramota-view')).toContainText('Петров Иван');
  const wait = page.waitForEvent('download');
  await page.click('#gramota button');
  const file = await wait;
  expect(file.suggestedFilename().replace(/_/g, ' ')).toBe('Благодарность — Петров Иван.pdf'); // Safari на Linux меняет пробелы на «_»
  expect((await PDFDocument.load(readFileSync(await file.path()))).getPageCount()).toBe(1);
});

test('буквы для вырезания: своя надпись, флажки, трафарет и большие буквы', async ({ page }) => {
  await page.goto('shablony/bukvy-dlya-vyrezaniya/');
  const listov = async () => {
    const wait = page.waitForEvent('download');
    await page.click('#nadpis [type="submit"]');
    return (await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount();
  };
  const itog = page.locator('#nadpis-itog');
  await expect(itog).toContainText('высотой 12 см');
  await page.fill('[name="tekst"]', 'Маша');
  await page.selectOption('[name="vysota"]', '180');
  await expect(itog).toContainText('Выйдет 4 листа А4, буквы высотой 18 см');
  await expect(page.locator('#nadpis-view svg')).toHaveCount(4);
  expect(await listov()).toBe(4);
  // Узор виден только у букв с узором, высота — не у флажков
  await page.selectOption('[name="vid"]', 'flazhki');
  await expect(page.locator('[name="uzor"]')).toBeHidden();
  await expect(page.locator('[name="vysota"]')).toBeHidden();
  await page.selectOption('[name="flagov"]', '80');
  await expect(itog).toContainText('4 флажка на одном листе');
  expect(await listov()).toBe(1);
  await page.click('[data-znak="♥"]');
  await expect(page.locator('[name="tekst"]')).toHaveValue('Маша♥');
  await expect(itog).toContainText('5 флажков на 2 листах');
  await page.selectOption('[name="vid"]', 'trafaret');
  await page.selectOption('[name="vysota"]', 'plakat');
  await page.fill('[name="tekst"]', 'Да');
  await expect(itog).toContainText('Выйдет 8 листов А4');
  expect(await listov(), 'каждая буква из четырёх листов').toBe(8);
  // Строчные остаются строчными там, где они есть
  await page.selectOption('[name="shrift"]', 'pechatnye');
  await page.selectOption('[name="vysota"]', '60');
  await page.fill('[name="tekst"]', '🎉');
  await expect(itog).toContainText('Напишите слово или число');
  await expect(page.locator('#nadpis [type="submit"]')).toBeDisabled();
  await page.click('[data-slovo="Мама"]');
  await expect(itog).toContainText('Выйдет 1 лист А4, буквы высотой 6 см');
  // Соседняя страница: то же поле с числом
  await page.goto('shablony/cifry-dlya-vyrezaniya/');
  await expect(itog).toContainText('Выйдет 2 листа А4, цифры высотой 18 см');
  expect(await listov()).toBe(2);
});

test('цветы из бумаги: свой цветок — лепестки, слои, размер и PDF', async ({ page }) => {
  await page.goto('shablony/cvety-iz-bumagi/');
  const itog = page.locator('#cvetok-itog');
  const listy = page.locator('#cvetok-view > svg');
  const listov = async () => {
    const wait = page.waitForEvent('download');
    await page.click('#cvetok [type="submit"]');
    return (await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount();
  };
  await expect(itog).toContainText('Слои вырежьте и склейте стопкой');
  await expect(page.locator('#cvetok-view figcaption')).toHaveText('так получится');
  expect(await listov()).toBe(await listy.count());
  // Один слой: лист заполнен одинаковыми, картинка «так получится» не нужна
  await page.selectOption('[name="sloyov"]', '1');
  await page.selectOption('[name="D"]', '80');
  await expect(itog).toHaveText('Выйдет 6 цветков на листе А4.');
  await expect(page.locator('#cvetok-view figcaption')).toHaveCount(0);
  await page.selectOption('[name="vid"]', 'kontur');
  await expect(page.locator('[name="cvet"]')).toBeHidden();
  expect(await listov()).toBe(1);
  // Готовые варианты ставят всё сразу
  await page.click('#cvetok .chips button:text-is("Ромашка")');
  await expect(page.locator('[name="n"]')).toHaveValue('12');
  await expect(page.locator('[name="forma"]')).toHaveValue('uzkie');
  await expect(itog).toHaveText('Выйдет 2 цветка на листе А4.');
  await page.click('#cvetok .chips button:text-is("Пышный")');
  await expect(itog).toContainText('Выйдет 1 цветок');
  // Выбор размера у готовых шаблонов работает и здесь
  await expect(page.locator('.razmer')).toBeVisible();
});

test('семейное древо: имена и фото встают на лист, лишнюю рамку можно убрать', async ({ page }) => {
  await page.goto('shablony/semeynoe-drevo/');
  const li = (id) => page.locator(`#drevo-lyudi li[data-id="${id}"]`);
  const listov = async () => {
    const wait = page.waitForEvent('download');
    await page.click('#drevo [type="submit"]');
    return (await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount();
  };
  await li('ya').locator('[name="imya"]').fill('Ваня');
  await li('bab-m').locator('[name="imya"]').fill('Галина Сергеевна (Орлова)');
  await expect(page.locator('#drevo-view')).toContainText('(Орлова)');
  await expect(li('papa').locator('.drevo-kadr')).toBeHidden();
  await li('papa').locator('[type="file"]').setInputFiles(makePng('papa.png', 600, 800, [90, 140, 220]));
  await expect(page.locator('#drevo-view image')).toHaveCount(1);
  await expect(li('papa').locator('.drevo-kadr')).toBeVisible();
  const bylo = await page.locator('#drevo-view image').getAttribute('href');
  await li('papa').locator('[name="zoom"]').fill('2');
  await expect(page.locator('#drevo-view image')).toHaveCount(1);
  expect(bylo).toContain('data:image/jpeg');
  await page.click('#drevo-eshche [data-eshche="sestra"]');
  await expect(page.locator('#drevo-lyudi li')).toHaveCount(8);
  await li('ded-p').locator('.drevo-bolshe').click();
  await li('ded-p').locator('[name="ubrat"]').click();
  await expect(page.locator('#drevo-lyudi li')).toHaveCount(7);
  await expect(page.locator('#drevo-eshche [data-vernut="ded-p"]')).toBeVisible();
  expect(await listov()).toBe(1);
  await page.selectOption('[name="list"]', '4');
  expect(await listov(), 'плакат').toBe(4);
  // Имена переживают обновление страницы, снимки нигде не хранятся
  await page.reload();
  await expect(li('bab-m').locator('[name="imya"]')).toHaveValue('Галина Сергеевна (Орлова)');
  await expect(page.locator('#drevo-view image')).toHaveCount(0);
  await page.selectOption('[name="skolko"]', '15');
  await expect(page.locator('#drevo-lyudi li')).toHaveCount(15);
  await page.selectOption('[name="yazyk"]', 'en');
  await expect(page.locator('#drevo-view')).toContainText('My Family Tree');
});

test('рисунок по шагам: окно листает шаги от первой линии до готового рисунка', async ({ page }) => {
  await page.goto('shablony/risunok-na-23-fevralya/');
  await expect(page.locator('.razmer')).toHaveCount(0); // размер листа здесь не выбирают
  await page.click('button[data-risuem="tank"]');
  const okno = page.locator('dialog.risuem');
  await expect(okno).toBeVisible();
  await expect(okno.locator('b')).toHaveText('Как нарисовать танк');
  await expect(okno.locator('small')).toHaveText('Шаг 1 из 6');
  const chastey = () => okno.locator('svg path').count();
  const vnachale = await chastey();
  await expect(okno.getByRole('button', { name: 'Назад' })).toBeDisabled();
  await okno.locator('.prosmotr-list').click(); // по рисунку — тоже дальше
  await expect(okno.locator('small')).toHaveText('Шаг 2 из 6');
  expect(await chastey()).toBeGreaterThan(vnachale);
  for (let i = 0; i < 4; i++) await okno.getByRole('button', { name: 'Дальше' }).click();
  await expect(okno.locator('.risuem-slova')).toHaveText('Обведите чёрным и раскрасьте.');
  expect(await okno.locator('svg').innerHTML()).not.toContain('#e0254a'); // готовый — без красных линий шага
  await okno.getByRole('button', { name: 'Готово' }).click();
  await expect(okno).toBeHidden();
  await page.locator('img[data-risuem="zvezda"]').click(); // большая картинка открывает то же окно с начала
  await expect(okno.locator('small')).toHaveText('Шаг 1 из 6');
  await page.keyboard.press('Escape');
  await expect(okno).toBeHidden();
});

test('лёгкие рисунки: картинка и «покажите любой» открывают шаги, без списка шагов ведут к картинке', async ({ page }) => {
  await page.goto('shablony/legkie-risunki/');
  const okno = page.locator('dialog.risuem');
  await page.locator('.vybor a[data-risuem="panda"]').click();
  await expect(okno.locator('#risuem-title')).toHaveText('Как нарисовать панду');
  await expect(okno.locator('small')).toHaveText('Шаг 1 из 4');
  await okno.locator('[data-zakryt]').click();
  await page.locator('[data-lyuboj]').click();
  await expect(okno).toBeVisible();
  await expect(okno.locator('#risuem-title')).toContainText('Как нарисовать');
  await page.route('**/risunki.json', (r) => r.abort());
  await page.reload();
  await page.locator('.vybor a[data-risuem="grib"]').click();
  await expect(page).toHaveURL(/#grib$/);
});

test('что нарисовать: карточка идеи открывает шаги с другой страницы, друг видит ту же идею', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async (d) => void (window.sent = `${d.text}\n${d.url ?? ''}`) });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void (window.sent = t) } });
  });
  await page.goto('shablony/chto-narisovat/#ideya=panda.shar.raduga.3');
  const fraza = page.locator('.ideya-fraza');
  await expect(fraza).toHaveText('Панда летит на воздушном шаре на радуге');
  await page.locator('.ideya-karty a').first().click();
  const okno = page.locator('dialog.risuem');
  await expect(okno.locator('#risuem-title')).toHaveText('Как нарисовать панду');
  await okno.locator('[data-zakryt]').click();
  await page.getByRole('button', { name: 'Сменить место' }).click();
  await expect(fraza).toHaveText(/^Панда летит на воздушном шаре (?!на радуге)/);
  await page.getByRole('button', { name: 'Другая идея' }).click();
  await expect(fraza).not.toHaveText(/^Панда/);
  await page.locator('[name="uroven"][value="2"]').check({ force: true });
  await expect(page.locator('.ideya-karty li:visible')).toHaveCount(2);
  const slova = await fraza.textContent();
  await page.getByRole('button', { name: isMobile ? 'Отправить другу' : 'Скопировать для друга' }).click();
  const sent = await page.evaluate(() => window.sent);
  expect(sent).toContain(`Нарисуй: ${slova.toLowerCase()}`);
  await page.goto('about:blank');
  await page.goto(`shablony/chto-narisovat/${sent.match(/#ideya=\S+/)[0]}`);
  await expect(fraza).toHaveText(slova);
});

test('подборки: отметки сужают список, кнопка выбирает из оставшихся, ссылка открывает отметку', async ({ page }) => {
  for (const put of ['chto-sdelat-iz-bumagi/', 'chto-raspechatat/']) {
    await page.goto(`shablony/${put}`);
    const vidno = page.locator('.podborka-razdel a[data-m]:visible');
    const vsego = await page.locator('.podborka-razdel a[data-m]').count();
    const itog = page.locator('.podborka [role="status"]');
    await expect(itog).toHaveText(new RegExp(`^Всего: ${vsego} ид`));
    await expect(page.locator('h1')).toContainText(String(vsego));
    const [a, b] = await page.locator('.podborka .chips button').evaluateAll((q) => q.slice(0, 2).map((k) => k.id));
    await page.locator(`#${a}`).click();
    await page.locator(`#${b}`).click();
    const nado = await page.locator('.podborka-razdel a[data-m]').evaluateAll((q, m) => q.filter((k) => m.every((v) => k.dataset.m.split(' ').includes(v))).length, [a, b]);
    expect(nado).toBeGreaterThan(0);
    await expect(vidno).toHaveCount(nado);
    await page.locator('[data-udivi]').click();
    const adres = await page.locator('.podborka-vybor a').getAttribute('href');
    expect(await vidno.evaluateAll((q) => q.map((k) => k.getAttribute('href')))).toContain(adres);
    await page.getByRole('button', { name: 'Показать все' }).click();
    await expect(vidno).toHaveCount(vsego);
  }
  await page.goto('shablony/chto-sdelat-iz-bumagi/#bez-kleya');
  await expect(page.locator('#bez-kleya')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.podborka [role="status"]')).toHaveText(/^Подходит: \d+ ид/);
});

test('валентинка по ссылке: слова доходят до получателя, но не до счётчика', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    localStorage.setItem('knizhkoy-cookie', 'ok'); // счётчик включён, но наружу его не пускает beforeEach
    Object.defineProperty(navigator, 'share', { value: async (d) => void (window.sent = d.url ?? d.text) });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void (window.sent = t) } });
  });
  await page.goto('shablony/valentinka-onlayn/');
  const tekst = page.locator('[name="tekst"]');
  await page.locator('[name="geroj"][value="magnit"]').check({ force: true });
  await expect(tekst, 'у каждого рисунка своя фраза').toHaveValue('Меня к тебе тянет');
  await page.fill('[name="komu"]', 'Маше');
  await page.fill('[name="ot"]', 'Петя');
  await page.getByRole('button', { name: 'Где ты, там и дом' }).click();
  await expect(page.locator('#valentinka canvas')).toHaveAttribute('aria-label', /Маше\. Где ты, там и дом\. — Петя$/);
  await page.locator('[name="geroj"][value="sova"]').check({ force: true });
  await expect(tekst, 'выбранные слова рисунок не меняет').toHaveValue('Где ты, там и дом');
  await page.locator('#valentinka').getByRole('button', { name: isMobile ? 'Отправить валентинку' : 'Скопировать ссылку' }).click();
  const [ssylka] = (await page.evaluate(() => window.sent)).match(/http\S+$/);
  expect(ssylka).toMatch(/\/valentinka\/#[0-9A-Za-z]{20,}$/);

  await page.goto(ssylka);
  await expect(page, 'хвост ссылки сразу убран из адреса').toHaveURL(/\/valentinka\/$/);
  const otkrytka = page.locator('#v-scena canvas');
  await expect(otkrytka, 'пока конверт закрыт').toBeHidden();
  await page.getByRole('button', { name: 'Открыть конверт' }).click();
  await expect(otkrytka).toBeVisible();
  await expect(otkrytka).toHaveAttribute('aria-label', 'Валентинка. Маше. Где ты, там и дом. — Петя');
  expect(await page.evaluate(() => JSON.stringify([...window.ym.a].map((a) => [...a])))).not.toMatch(/#|Маше|Петя|там и дом/);
  const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Сохранить картинкой' }).click()]);
  expect(png.suggestedFilename()).toBe('valentinka.png');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Открыть конверт' }), 'обновили страницу — валентинка на месте').toBeVisible();
  await page.goto(ssylka.slice(0, -5)); // в той же вкладке, ссылка оборвана
  await expect(page.locator('h1')).toHaveText('Валентинка не открылась');
  await expect(page.getByRole('link', { name: 'Сделать валентинку' })).toBeVisible();
});

const LICHNOE = ['broshyura/', 'knizhka-iz-lista/', 'kniga-iz-tetradey/', 'kartinka-na-neskolko-listov-a4/', 'foto-v-pdf/', 'kalendar-2027/', 'valentinka/', ...['gramoty', 'propisi', 'semeynoe-drevo', 'pismo-dedu-morozu', 'pismo-ot-deda-moroza', 'bukvy-dlya-vyrezaniya', 'raskraska-iz-foto', 'foto-po-kletochkam', 'valentinka-onlayn', 'titulnyy-list', 'ramki-a4', 'ramka-po-gostu', 'proekt-krasnaya-kniga', 'foto-v-ramku', 'risunok-moya-semya', 'proekt-moya-semya', 'proekt-professii', 'proekt-tayna-imeni', 'gerb-semi', 'gerb-klassa', 'razvertka-korobki', 'semeynye-tradicii', 'pismo-soldatu', 'rebusy', 'generator-rebusov', 'krossvordy', 'sostavit-krossvord', 'solnechnaya-sistema', 'alfavit', 'angliyskiy-alfavit', 'slovarnye-slova', 'diktanty', 'diktanty-3-klass', 'tehnika-chteniya', 'tehnika-chteniya-1-klass', 'razbor-slova-po-sostavu', 'foneticheskiy-razbor', 'proverochnoe-slovo', 'orfogrammy', 'chitatelskiy-dnevnik', 'chitatelskiy-dnevnik-2-klass', 'chasti-rechi', 'morfologicheskiy-razbor', 'razbor-predlozheniya', 'sinonimy', 'antonimy', 'omonimy', 'cepi-pitaniya', 'frazeologizmy', 'zagadki', 'poslovicy', 'skorogovorki', 'fizminutki', 'palchikovaya-gimnastika', 'artikulyacionnaya-gimnastika', 'viktoriny', 'konsultacii-dlya-roditeley', 'drobi', 'uravneniya', 'sudoku', 'filvordy', 'yaponskie-krossvordy', 'rimskie-cifry', 'chislo-propisyu', 'proizvodstvennyy-kalendar-2027', 'vostochnyy-kalendar', 'tablica-mendeleeva', 'stolbik', 'procenty', 'desyatichnye-drobi', 'perimetr-i-ploshchad', 'edinicy-izmereniya', 'nod-i-nok', 'priznaki-delimosti', 'tablica-kvadratov', 'formuly-sokrashchennogo-umnozheniya', 'zadachi-na-dvizhenie', 'sklonenie-sushchestvitelnyh', 'spryazhenie-glagolov', 'nepravilnye-glagoly', 'tablica-rastvorimosti', 'strany-i-stolicy', 'angliyskie-slova', 'cveta-na-angliyskom', 'chisla-na-angliyskom', 'dni-nedeli-na-angliyskom', 'mesyacy-na-angliyskom', 'semya-na-angliyskom', 'zhivotnye-na-angliyskom', 'eda-na-angliyskom', 'professii-na-angliyskom', 'odezhda-na-angliyskom', 'chasti-tela-na-angliyskom', 'vremena-v-angliyskom', 'present-simple', 'present-continuous', 'past-simple', 'present-perfect', 'future-simple', 'glagol-to-be', 'mestoimeniya-v-angliyskom', 'mnozhestvennoe-chislo-v-angliyskom', 'artikli-v-angliyskom', 'vremena-goda', 'poleznye-iskopaemye', 'stroenie-rasteniya', 'krugovorot-vody', 'pereletnye-pticy', 'narodnye-promysly', 'zhivotnye-i-ih-detenyshi', 'professii-dlya-detey', 'opyty-dlya-detey', 'podvizhnye-igry', 'kartoteka-progulok', 'pravila-bezopasnosti-dlya-detey', 'dinozavry-dlya-detey', 'stroenie-cheloveka', 'griby-siedobnye-i-yadovitye', 'harakteristika-na-rebenka', 'kalkulyator-ocenok', 'srednee-arifmeticheskoe', 'sistemy-schisleniya', 'diskriminant', 'teorema-pifagora', 'tablica-istinnosti', 'ploshchad-treugolnika', 'ploshchad-trapecii', 'dlina-okruzhnosti', 'prostye-chisla', 'generator-sluchaynyh-chisel', 'dorozhnye-znaki', 'otkrytka-s-dnem-rozhdeniya', 'otkrytka-s-novym-godom', 'otkrytka-23-fevralya', 'otkrytka-8-marta', 'otkrytka-s-dnem-rozhdeniya-mame', 'otkrytka-s-dnem-rozhdeniya-prikolnaya', 'otkrytka-spokoynoy-nochi', 'otkrytka-s-yubileem', 'vpr-4-klass', 'vpr-po-matematike-4-klass', 'vpr-po-russkomu-yazyku-4-klass', 'vpr-po-okruzhayushchemu-miru-4-klass', 'vpr-po-angliyskomu-yazyku-4-klass', 'testy-po-matematike', 'testy-po-russkomu-yazyku', 'testy-po-okruzhayushchemu-miru', 'izlozheniya', 'kontrolnoe-spisyvanie', 'sochineniya', 'odnokorennye-slova', 'organy-chuvstv', 'organizm-cheloveka-3-klass', 'nashe-pitanie', 'opora-tela-i-dvizhenie', 'ogon-voda-i-gaz', 'shkola-kulinarov', 'kto-nas-zashchishchaet', 'narechie', 'sozvezdiya', 'paronimy', 'prichastnyy-oborot', 'mir-drevnosti-4-klass', 'srednie-veka-4-klass', 'esli-hochesh-byt-zdorov-2-klass', 'beregis-avtomobilya-2-klass', 'dorozhnye-znaki-3-klass', 'domashnie-opasnosti-2-klass', 'rezhim-dnya-dlya-detey', 'pozhar-2-klass', 'poleznye-iskopaemye-3-klass', 'chtoby-put-byl-schastlivym-3-klass', 'opasnye-mesta-3-klass', 'ekologicheskaya-bezopasnost-3-klass', 'priroda-i-nasha-bezopasnost-3-klass', 'na-vode-i-v-lesu-2-klass', 'drevnyaya-rus-4-klass', 'opasnye-neznakomcy-2-klass', 'rastenievodstvo-3-klass', 'zhivotnovodstvo-3-klass', 'kakaya-byvaet-promyshlennost-3-klass', 'chto-takoe-dengi-3-klass', 'semeynyy-byudzhet-3-klass', 'novoe-vremya-4-klass', 'dyhanie-i-krovoobrashchenie-3-klass', 'umey-preduprezhdat-bolezni-3-klass', 'zdorovyy-obraz-zhizni-3-klass', 'strana-gorodov-4-klass', 'dikie-i-domashnie-zhivotnye', 'gruppy-zhivotnyh', 'nasekomye', 'dikorastushchie-i-kulturnye-rasteniya', 'pervocvety', 'dvenadcat-mesyacev', 'den-kosmonavtiki', 'kulikovskaya-bitva-4-klass', 'dlya-chego-nuzhna-ekonomika-3-klass', 'noveyshee-vremya-4-klass', 'petr-velikiy-4-klass', 'lomonosov-4-klass', 'formy-zemnoy-poverhnosti-2-klass', 'vodnye-bogatstva-2-klass', 'orientirovanie-na-mestnosti-2-klass', 'moskovskiy-kreml-2-klass', 'gorod-na-neve-2-klass', 'zhizn-drevnih-slavyan-4-klass', 'otechestvennaya-voyna-1812-goda-4-klass', 'ekaterina-velikaya-4-klass', 'rossiya-na-karte-2-klass', 'nashi-blizhayshie-sosedi-3-klass', 'emocii-dlya-detey', 'goroda-rossii', 'strany-mira-proekt', 'velikaya-otechestvennaya-voyna-4-klass', 'puteshestvie-po-materikam-2-klass', 'goroda-geroi', 'ekonomika-rodnogo-kraya', 'materiki-i-okeany', 'komnatnye-rasteniya', 'simvoly-rossii', 'zolotoe-kolco-rossii', 'svoystva-vody', 'morskie-obitateli', 'derevya-kustarniki-travy', 'transport-dlya-detey', 'pochemu-raduga-raznocvetnaya-1-klass', 'narody-rossii', 'vidy-sporta', 'muzykalnye-instrumenty', 'porody-sobak-dlya-detey', 'ovoshchi-i-frukty-dlya-detey', 'vremena-glagola', 'poryadok-deystviy', 'logarifmy', 'proizvodnaya', 'kvadratnyy-koren', 'deeprichastnyy-oborot', 'slovosochetanie', 'imya-prilagatelnoe', 'n-i-nn', 'odnosostavnye-predlozheniya', 'mestoimeniya', 'velikie-polkovodcy-rossii', 'cvety-nazvaniya-dlya-detey', 'prirodnye-yavleniya-dlya-detey', 'zhivotnye-afriki-dlya-detey', 'zapovedniki-rossii-4-klass', 'tablica-sinusov', 'past-continuous', 'past-perfect', 'present-perfect-continuous', 'future-continuous', 'modalnye-glagoly-v-angliyskom', 'uslovnye-predlozheniya-v-angliyskom', 'stepeni-sravneniya-v-angliyskom', 'there-is-there-are', 'predlogi-v-angliyskom', 'gerundiy', 'passivnyy-zalog-v-angliyskom', 'prityazhatelnyy-padezh-v-angliyskom', 'kosvennaya-rech-v-angliyskom', 'vremya-na-angliyskom', 'frazovye-glagoly', 'voprosy-v-angliyskom', 'poryadok-slov-v-angliyskom', 'some-any', 'much-many', 'poryadkovye-chislitelnye-v-angliyskom', 'complex-object', 'to-be-going-to', 'used-to', 'have-got', 'infinitiv-v-angliyskom', 'narechiya-v-angliyskom', 'povelitelnoe-naklonenie-v-angliyskom', 'prichastie-v-angliyskom', 'formuly-po-fizike', 'molyarnaya-massa', 'valentnost', 'priznaki-ravenstva-treugolnikov', 'arifmeticheskaya-progressiya', 'geometricheskaya-progressiya', 'tablica-stepeney', 'svoystva-stepeney', 'sistema-uravneniy', 'neravenstva', 'grafik-funkcii', 'stepen-okisleniya', 'dostoprimechatelnosti-rossii', 'dni-voinskoy-slavy-rossii', 'pticy-nazvaniya-dlya-detey', 'ryby-nazvaniya-dlya-detey', 'padezhi-russkogo-yazyka', 'stepeni-sravneniya-prilagatelnyh', 'lesnye-zhivotnye-dlya-detey', 'parallelogramm', 'podobie-treugolnikov', 'vektory', 'teoriya-veroyatnosti', 'teorema-kosinusov', 'ovr', 'trigonometricheskie-uravneniya', 'elektronnaya-konfiguraciya', 'pryamougolnyy-treugolnik', 'romb', 'ravnobedrennyy-treugolnik', 'oksidy', 'trapeciya', 'bissektrisa', 'sredstva-vyrazitelnosti', 'deeprichastie', 'stroenie-kletki', 'vvodnye-slova', 'odnorodnye-chleny-predlozheniya', 'tipy-himicheskih-reakciy', 'fotosintez', 'slozhnopodchinennoe-predlozhenie', 'pristavki-pre-i-pri', 'stili-rechi', 'prichastie', 'imya-sushchestvitelnoe', 'glagol', 'predlogi', 'imya-chislitelnoe', 'sila-treniya', 'slozhnosochinennoe-predlozhenie', 'klimaticheskie-poyasa', 'pryamaya-rech', 'vpisannyy-ugol', 'nervnaya-sistema', 'vidy-predlozheniy', 'tipy-teksta', 'obyom-figur', 'vidy-skazuemyh', 'krovenosnaya-sistema', 'zakon-oma', 'teorema-vieta', 'otricatelnye-chisla', 'pokazatelnye-uravneniya', 'plotnost-veshchestv', 'pervoobraznaya-i-integral', 'mitoz', 'meyoz', 'soyuzy', 'zakony-nyutona', 'sila-arhimeda', 'himicheskaya-svyaz', 'kolichestvo-teploty', 'kineticheskaya-i-potencialnaya-energiya', 'pishchevaritelnaya-sistema', 'skelet-cheloveka', 'stroenie-cvetka', 'stroenie-lista', 'myshcy-cheloveka', 'bessoyuznoe-slozhnoe-predlozhenie', 'endokrinnaya-sistema', 'gornye-porody', 'sila-tyazhesti', 'stroenie-serdca', 'tkani-rasteniy', 'massovaya-dolya', 'stroenie-semeni', 'stroenie-atmosfery', 'impuls-tela', 'stroenie-glaza', 'mehanicheskaya-rabota', 'gidrosfera', 'stroenie-steblya', 'slozhnoe-predlozhenie', 'ravnouskorennoe-dvizhenie', 'parabola', 'sila-uprugosti', 'srednyaya-skorost', 'prelomlenie-sveta', 'magnitnoe-pole', 'proporciya', 'mediana-treugolnika', 'vysota-treugolnika', 'dyhatelnaya-sistema', 'stroenie-kornya', 'vydelitelnaya-sistema', 'parallelnye-pryamye', 'biosfera', 'litosfera', 'stroenie-uha', 'bakterii', 'alkany', 'zemnovodnye', 'golosemennye', 'chlenistonogie', 'presmykayushchiesya', 'stroenie-griba', 'mollyuski', 'mlekopitayushchie', 'pokrytosemennye', 'vodorosli', 'ionnye-uravneniya', 'chervi', 'korni-s-cheredovaniem', 'stroenie-atoma', 'kisloty', 'koordinatnaya-ploskost', 'mehanicheskie-kolebaniya', 'zakon-kulona', 'soedinenie-provodnikov', 'paporotniki', 'mhi', 'gazovye-zakony', 'kishechnopolostnye', 'socvetiya', 'lishayniki', 'prosteyshie', 'rakoobraznye', 'paukoobraznye', 'vegetativnoe-razmnozhenie', 'kolichestvo-veshchestva', 'iglokozhie', 'lineynaya-funkciya', 'smezhnye-ugly', 'sila-toka', 'tire-mezhdu-podlezhashchim-i-skazuemym', 'ugly-treugolnika', 'gidroliz-soley', 'glavnye-chleny-predlozheniya', 'pravopisanie-pristavok', 'kolichestvo-simvolov', 'delenie-s-ostatkom', 'kartochki-dlya-detey', 'taymer-onlayn', 'razryady-chisel', 'tablica-slozheniya', 'vidy-treugolnikov', 'storony-gorizonta', 'pryamougolnik', 'razdelitelnyy-myagkiy-znak', 'dlina-volny', 'teorema-sinusov', 'davlenie', 'vpisannaya-okruzhnost', 'modul-chisla', 'matematicheskie-rebusy', 'udareniya', 'chetyrehugolnik', 'tonkaya-linza', 'nakloneniya-glagola', 'kalendar-prirody', 'formuly-trigonometrii', 'okruglenie-chisel', 'sostav-pochvy', 'vidy-plodov', 'portfolio-uchenika', 'ne-s-glagolami', 'virusy', 'kalkulyator-dney', 'vitaminy', 'stroenie-zemli', 'obosoblennye-opredeleniya', 'chastica', 'kalkulyator-stazha', 'obrashchenie', 'znaki-zodiaka', 'grecheskiy-alfavit', 'formuly-ploshchadey', 'razmery-detskoy-odezhdy', 'postroenie-secheniy', 'tsya-i-tsya', 'kalkulyator-nds', 'azbuka-morze', 'generator-qr-koda', 'generator-paroley', 'matricy', 'morskoy-boy', 'transliteraciya', 'generator-shtrih-kodov', 'domino', 'kalkulyator-vremeni', 'skolko-let', 'skolko-gramm-v-lozhke', 'koleso-fortuny', 'kalkulyator-onlayn', 'kreditnyy-kalkulyator', 'shahmaty', 'shashki', 'raschet-oboev', 'pravila-voleybola', 'pravila-basketbola', 'kalkulyator-vkladov', 'kalkulyator-otpusknyh', 'kalkulyator-bolnichnogo', 'kalkulyator-ndfl', 'nardy', 'kalkulyator-imt', 'krestiki-noliki', 'pravila-futbola', 'loto', 'pasyans-kosynka', 'pasyans-pauk', 'madzhong', 'slova-iz-slova', 'ugaday-slovo', 'trenazher-pechati', 'igra-2048', 'raschet-peney', 'krossvordy-onlayn', 'skanvordy', 'tri-v-ryad', 'ipotechnyy-kalkulyator', 'raschet-pri-uvolnenii', 'konverter-edinic', 'kalkulyator-pensii', 'zmeyka', 'igra-durak', 'pasyans-soliter', 'kalkulyator-drobey', 'kalkulyator-edinogo-posobiya', 'kalkulyator-kaloriy', 'kalkulyator-beremennosti', 'kalkulyator-gosposhliny', 'dosrochnoe-pogashenie', 'sekundomer-onlayn', 'igry-na-dvoih', 'saper-onlayn', 'kalkulyator-rashoda-topliva', 'kalkulyator-ballov-ege', 'kalkulyator-vznosov-ip', 'kalkulyator-ploshchadi', 'igry-onlayn', 'pazly-onlayn', 'igra-shariki', 'pyatnashki', 'pianino-onlayn', 'rost-i-ves-rebenka', 'kalkulyator-osago', 'transportnyy-nalog', 'nalog-na-vklady', 'testy-5-klass', 'generator-teksta', 'kalkulyator-procentov', 'kalkulyator-skf', 'pasyansy-onlayn', 'testy-6-klass', 'testy-7-klass', 'testy-8-klass', 'testy-po-istorii', 'igry-dlya-detey-onlayn', 'kalkulyator-zarplaty', 'risovalka-onlayn', 'testy-po-angliyskomu-yazyku', 'kalkulyator-alimentov', 'kalkulyator-betona', 'testy-po-biologii', 'kalkulyator-dekretnyh', 'testy-po-geografii', 'testy-po-obshchestvoznaniyu', 'kalkulyator-plitki', 'testy-po-informatike', 'test-na-erudiciyu', 'naydi-otlichiya-onlayn', 'proekt-moya-shkola', 'kak-pomoch-pticam-zimoy', 'proekt-moya-malaya-rodina', 'proekt-raznoobrazie-prirody', 'temy-proektov', 'rasskaz-o-slove', 'proekt-krasnaya-kniga-rossii', 'kalkulyator-materinskogo-kapitala', 'temy-proektov-5-9-klass', 'zashchita-proekta', 'kak-sdelat-knizhku-malyshku', 'prozhitochnyy-minimum-2027', 'peni-po-nalogam', 'kalkulyator-usn', 'mrot-2027', 'raspisanie-zvonkov', 'indeksaciya-pensiy-2027', 'kalkulyator-nalogov', 'krasnaya-kniga-mira', 'kalkulyator-patenta', 'proekty-1-klass', 'kanikuly-2027', 'kalkulyator-voennoy-pensii', 'proekty-po-angliyskomu', 'chto-izmenitsya-v-2027-godu', 'sroki-sdachi-otchetnosti-2027', 'vpr-po-matematike-5-klass', 'vpr-po-matematike-6-klass', 'individualnyy-proekt', 'vpr-2027', 'vpr-po-matematike-8-klass', 'ege-po-matematike-baza', 'vpr-po-matematike-7-klass', 'raspisanie-oge-ege-2027', 'vpr-po-informatike-8-klass', 'oge-po-informatike', 'oge-po-matematike', 'ege-po-matematike-profil', 'oge-po-fizike', 'vpr-po-fizike-7-klass', 'ege-po-informatike', 'vpr-po-fizike-8-klass', 'oge-po-biologii', 'oge-po-obshchestvoznaniyu', 'oge-po-geografii', 'kalkulyator-ballov-oge', 'vpr-po-biologii-7-klass', 'vpr-po-biologii-6-klass', 'vpr-po-biologii-5-klass', 'vpr-po-geografii-7-klass', 'proekt-semya-slov', 'vozmem-pod-zashchitu', 'vpr-po-biologii-8-klass', 'vpr-po-istorii-7-klass', 'vpr-po-geografii-5-klass', 'tvorcheskiy-proekt-po-tehnologii', 'vpr-po-istorii-5-klass', 'vpr-5-klass', 'vpr-6-klass', 'vpr-7-klass', 'vpr-8-klass', 'vpr-po-geografii-6-klass', 'proekt-zapovedniki-rossii', 'bogatstva-otdannye-lyudyam', 'vpr-po-geografii-8-klass', 'vpr-po-istorii-6-klass', 'vpr-po-russkomu-yazyku-5-klass', 'vpr-po-russkomu-yazyku-6-klass', 'vpr-po-istorii-8-klass', 'vpr-po-russkomu-yazyku-8-klass', 'vpr-po-russkomu-yazyku-7-klass', 'itogovoe-sobesedovanie', 'oge-po-himii', 'oge-po-russkomu-yazyku', 'ege-po-biologii', 'ege-po-himii', 'ege-po-geografii', 'ege-po-angliyskomu', 'vpr-po-informatike-7-klass', 'vpr-po-himii-8-klass', 'vpr-po-literature', 'primery-2-klass', 'primery-3-klass', 'primery-4-klass', 'vpr-po-angliyskomu-yazyku', 'soobshcheniya-2-klass', 'soobshcheniya-3-klass', 'soobshcheniya-4-klass', 'ege-po-russkomu-yazyku', 'rabochie-listy-1-klass', 'rabochie-listy-2-klass', 'rabochie-listy-3-klass', 'rabochie-listy-4-klass', 'zadachi-2-klass', 'zadachi-3-klass', 'zadachi-4-klass', 'proekty-2-klass', 'proekty-3-klass', 'proekty-4-klass', 'doklad-o-zhivotnom', 'diktanty-1-klass', 'rabochie-listy-po-chteniyu-2-klass', 'rabochie-listy-po-chteniyu-3-klass', 'rabochie-listy-po-chteniyu-4-klass', 'testy-po-okruzhayushchemu-miru-2-klass', 'testy-po-okruzhayushchemu-miru-3-klass', 'testy-po-okruzhayushchemu-miru-4-klass', 'kartochki-po-russkomu-2-klass', 'kartochki-po-russkomu-3-klass', 'kartochki-po-russkomu-4-klass', 'kontrolnye-raboty-2-klass', 'kontrolnye-raboty-3-klass', 'kontrolnye-raboty-4-klass', 'sochineniya-2-klass', 'sochineniya-3-klass', 'sochineniya-4-klass', 'zadachi-5-klass', 'zadachi-6-klass', 'zadachi-1-klass', 'skazki', 'skazka-kolobok', 'skazka-repka', 'skazka-teremok', 'skazka-kurochka-ryaba', 'skazka-zayushkina-izbushka', 'skazka-volk-i-semero-kozlyat', 'skazka-lisa-i-zhuravl', 'skazka-zimovye-zverey', 'skazka-gusi-lebedi', 'skazka-tri-medvedya', 'testy-po-chteniyu-2-klass', 'testy-po-chteniyu-3-klass', 'testy-po-chteniyu-4-klass', 'rabochie-listy-5-klass', 'rabochie-listy-6-klass', 'rabochie-listy-7-klass', 'kontrolnye-raboty-5-klass', 'kontrolnye-raboty-6-klass', 'sochineniya-5-klass', 'sochineniya-6-klass', 'sochineniya-7-klass', 'diktanty-5-klass', 'diktanty-6-klass', 'diktanty-7-klass', 'samostoyatelnye-raboty-2-klass', 'samostoyatelnye-raboty-3-klass', 'samostoyatelnye-raboty-4-klass', 'ege-po-obshchestvoznaniyu', 'soobshcheniya-5-klass', 'soobshcheniya-6-klass', 'primery-5-klass', 'primery-6-klass', 'slovarnye-slova-2-klass', 'slovarnye-slova-3-klass', 'slovarnye-slova-4-klass', 'oge-po-angliyskomu', 'kartochki-po-matematike-2-klass', 'kartochki-po-matematike-3-klass', 'kartochki-po-matematike-4-klass', 'kontrolnye-raboty-1-klass', 'rabochie-listy-po-angliyskomu-2-klass', 'rabochie-listy-po-angliyskomu-3-klass', 'rabochie-listy-po-angliyskomu-4-klass', 'ege-po-fizike', 'skazki-na-noch', 'samostoyatelnye-raboty-5-klass', 'samostoyatelnye-raboty-6-klass', 'kontrolnye-raboty-7-klass', 'kontrolnye-raboty-8-klass', 'skazka-lisichka-so-skalochkoy', 'skazka-petushok-i-bobovoe-zernyshko', 'skazka-morozko', 'skazka-carevna-lyagushka', 'skazka-po-shchuchemu-veleniyu', 'skazka-kasha-iz-topora', 'skazka-lisa-i-volk', 'skazka-kot-i-lisa', 'skazka-vershki-i-koreshki', 'skazka-u-straha-glaza-veliki', 'podgotovka-k-shkole', 'sochinenie-oge', 'oge-po-istorii', 'kratkoe-soderzhanie', 'kratkoe-soderzhanie-revizor', 'kratkoe-soderzhanie-shinel', 'kratkoe-soderzhanie-posle-bala', 'kratkoe-soderzhanie-kapitanskaya-dochka', 'kratkoe-soderzhanie-dubrovskiy', 'kratkoe-soderzhanie-taras-bulba', 'kratkoe-soderzhanie-mumu', 'kratkoe-soderzhanie-evgeniy-onegin', 'kratkoe-soderzhanie-prestuplenie-i-nakazanie', 'kratkoe-soderzhanie-otcy-i-deti', 'kratkoe-soderzhanie-komu-na-rusi-zhit-horosho', 'kratkoe-soderzhanie-bezhin-lug', 'kratkoe-soderzhanie-kavkazskiy-plennik', 'kratkoe-soderzhanie-mcyri', 'kratkoe-soderzhanie-mednyy-vsadnik', 'kratkoe-soderzhanie-oblomov', 'ege-po-istorii', 'analiz-stihotvoreniya', 'harakteristika-geroya', 'kontrolnye-raboty-9-klass', 'sochinenie-ege', 'detskie-posobiya-2027', 'itogovoe-sochinenie', 'kak-vyuchit-stih', 'proekt-po-matematike', 'logicheskie-zadachi', 'samostoyatelnye-raboty-7-klass', 'samostoyatelnye-raboty-8-klass', 'zadachi-po-fizike-7-klass', 'zadachi-po-fizike-8-klass', 'zadachi-po-geometrii', 'zadachi-po-geometrii-7-klass', 'zadachi-po-geometrii-8-klass', 'zadachi-po-geometrii-9-klass', 'kratkoe-soderzhanie-geroy-nashego-vremeni', 'kratkoe-soderzhanie-gore-ot-uma', 'kratkoe-soderzhanie-groza', 'kratkoe-soderzhanie-mertvye-dushi', 'kratkoe-soderzhanie-levsha', 'kratkoe-soderzhanie-noch-pered-rozhdestvom', 'kratkoe-soderzhanie-stancionnyy-smotritel', 'kratkoe-soderzhanie-vishnevyy-sad', 'kratkoe-soderzhanie-yushka', 'kratkoe-soderzhanie-alenkiy-cvetochek', 'kratkoe-soderzhanie-chernaya-kurica', 'kratkoe-soderzhanie-gorodok-v-tabakerke', 'kratkoe-soderzhanie-kashtanka', 'kratkoe-soderzhanie-serebryanoe-kopytce', 'testy-po-fizike', 'testy-po-himii', 'sochineniya-8-klass', 'sochineniya-9-klass', 'testy-9-klass', 'testy-po-literature', 'testy-po-istorii-5-klass', 'testy-po-istorii-6-klass', 'testy-po-biologii-5-klass', 'testy-po-biologii-6-klass', 'testy-po-biologii-7-klass', 'trenazher-po-angliyskomu', 'trenazher-po-matematike', 'soobshcheniya-7-klass', 'soobshcheniya-8-klass', 'klassnyy-chas', 'rasskaz-na-angliyskom', 'testy-po-istorii-7-klass', 'testy-po-istorii-8-klass', 'testy-po-istorii-9-klass', 'trenazher-po-russkomu-yazyku', 'testy-po-geografii-5-klass', 'testy-po-geografii-6-klass', 'testy-po-geografii-7-klass', 'testy-po-geografii-8-klass', 'testy-po-geografii-9-klass', 'testy-po-biologii-8-klass', 'testy-po-biologii-9-klass', 'testy-po-obshchestvoznaniyu-8-klass', 'testy-po-obshchestvoznaniyu-9-klass', 'kontrolnye-raboty-po-russkomu-7-klass', 'kontrolnye-raboty-po-russkomu-8-klass', 'kontrolnye-raboty-po-russkomu-9-klass', 'diktanty-8-klass', 'diktanty-9-klass', 'slovarnye-slova-5-klass', 'slovarnye-slova-6-klass', 'izlozheniya-5-klass', 'izlozheniya-6-klass', 'izlozheniya-7-klass', 'izlozheniya-8-klass', 'szhatoe-izlozhenie-oge', 'sochinenie-po-kartine', 'scenariy-dnya-rozhdeniya', 'igry-na-den-rozhdeniya', 'biografii-pisateley', 'biografiya-pushkina', 'biografiya-lermontova', 'zadaniya-na-leto', 'zadaniya-na-leto-posle-1-klassa', 'zadaniya-na-leto-posle-2-klassa', 'zadaniya-na-leto-posle-3-klassa', 'zadaniya-na-leto-posle-4-klassa', 'zadaniya-po-russkomu-yazyku-1-klass', 'zadaniya-po-russkomu-yazyku-2-klass', 'zadaniya-po-russkomu-yazyku-3-klass', 'zadaniya-po-russkomu-yazyku-4-klass', 'scenariy-23-fevralya', 'konkursy-na-23-fevralya', 'scenariy-8-marta', 'konkursy-na-8-marta', 'amurskiy-tigr', 'snezhnyy-bars', 'belyy-medved', 'zubr', 'manul', 'biografiya-tolstogo', 'biografiya-chehova', 'biografiya-nekrasova', 'biografiya-esenina', 'kak-narisovat-babochku', 'kak-narisovat-cvetok', 'kak-narisovat-ezhika', 'podelki-na-den-kosmonavtiki', 'kak-narisovat-mashinu', 'kak-narisovat-rybku', 'kak-narisovat-sovu', 'raznostnoe-sravnenie', 'kratnoe-sravnenie', 'privedenie-k-edinice', 'chisla-po-summe-i-raznosti', 'zadachi-na-razrezy', 'golovy-i-nogi', 'zadachi-na-sovmestnuyu-rabotu', 'proporcionalnoe-delenie', 'reka-amur', 'antiteza-v-literature', 'asteroidy', 'atmosfernoe-davlenie', 'atmosfernye-osadki', 'biografiya-ayvazovskogo', 'kak-opredelit-azimut', 'biografiya-baha', 'biografiya-barto', 'venerin-bashmachok', 'ozero-baykal', 'biografiya-bazhova', 'bereza-povislaya', 'vitus-bering', 'biografiya-bethovena', 'biografiya-bianki', 'biografiya-bloka', 'bogorodskaya-igrushka', 'biografiya-bryullova', 'podelki-iz-bumagi-dlya-detey', 'biografiya-bunina', 'kaspiyskoe-more', 'cena-kolichestvo-stoimost', 'chaykovskiy-dlya-detey', 'chernoe-more', 'chislovye-i-bukvennye-vyrazheniya', 'chislovoy-luch', 'biografiya-chukovskogo', 'delenie-drobey', 'semyon-dezhnev', 'dialektizmy', 'dialog-i-monolog', 'doli-3-klass', 'reka-don', 'dopolnenie-v-predlozhenii', 'biografiya-dostoevskogo', 'biografiya-dragunskogo', 'dub-chereshchatyy', 'dyhanie-rasteniy', 'dymkovskaya-igrushka', 'edinicy-vremeni', 'drevniy-egipet', 'gora-elbrus', 'el-obyknovennaya', 'reka-enisey', 'epitet', 'biografiya-feta', 'sochinenie-po-kartine-fevralskaya-lazur', 'filimonovskaya-igrushka', 'gagarin-dlya-detey', 'biografiya-garshina', 'geograficheskaya-obolochka', 'geograficheskie-koordinaty', 'giperbola-v-literature', 'biografiya-glinki', 'biografiya-gorkogo', 'gorodeckaya-rospis', 'harakteristika-gorodnichego', 'paralleli-i-meridiany', 'grammaticheskie-zadaniya-2-klass', 'grammaticheskie-zadaniya-3-klass', 'grammaticheskie-zadaniya-4-klass', 'grammaticheskie-zadaniya-5-klass', 'drevnyaya-greciya', 'harakteristika-grineva', 'gzhelskaya-rospis', 'harakteristika-hlestakova', 'hohlomskaya-rospis', 'drevnyaya-indiya', 'izverzhenie-vulkana', 'kalan', 'kargopolskaya-igrushka', 'podelki-iz-kartona', 'drevniy-kitay', 'krasnaya-kniga-leningradskoy-oblasti', 'krasnaya-kniga-moskovskoy-oblasti', 'krasnaya-kniga-rostovskoy-oblasti', 'krasnaya-kniga-sverdlovskoy-oblasti', 'hristofor-kolumb', 'komety', 'koordinatnaya-pryamaya', 'biografiya-kramskogo', 'krasnaya-kniga-respubliki-bashkortostan', 'krasnaya-kniga-respubliki-tatarstan', 'krasnyy-volk', 'krugovaya-diagramma', 'krug-i-okruzhnost', 'sochinenie-po-kartine-kruzhevnica', 'biografiya-kuindzhi', 'biografiya-kuprina', 'biografiya-kustodieva', 'kutuzov-dlya-detey', 'ladozhskoe-ozero', 'ledniki', 'ledohod', 'leksicheskoe-znachenie-slova', 'reka-lena', 'dalnevostochnyy-leopard', 'zhizn-lesa-4-klass', 'biografiya-levitana', 'lotos-orehonosnyy', 'zhizn-luga-4-klass', 'luna-sputnik-zemli', 'fernan-magellan', 'planeta-mars', 'biografiya-marshaka', 'scenariy-maslenicy', 'masshtab-karty', 'matematicheskiy-diktant-1-klass', 'matematicheskiy-diktant-2-klass', 'matematicheskiy-diktant-3-klass', 'matematicheskiy-diktant-4-klass', 'matematicheskaya-skazka', 'biografiya-mayakovskogo', 'mendeleev-dlya-detey', 'planeta-merkuriy', 'metafora', 'meteory-i-meteority', 'mezenskaya-rospis', 'mikrotema-teksta', 'proekt-mir-knig-4-klass', 'mnogochleny-7-klass', 'mnogougolnik', 'mnogoznachnye-slova', 'biografiya-mocarta', 'moda-mediana-razmah', 'sochinenie-moya-mama', 'biografiya-musorgskogo', 'neologizmy', 'planeta-neptun', 'afanasiy-nikitin', 'biografiya-nosova', 'privedenie-drobey-k-obshchemu-znamenatelyu', 'obstoyatelstvo-v-predlozhenii', 'odnochleny-7-klass', 'reka-oka', 'okeanicheskie-techeniya', 'olicetvorenie', 'opisanie-vesny', 'opisanie-zimy', 'opredelenie', 'opylenie-rasteniy', 'biografiya-ostrovskogo', 'biografiya-paustovskogo', 'rozovyy-pelikan', 'peremestitelnoe-svoystvo', 'perenos-slov', 'sochinenie-po-kartine-pervyy-sneg', 'pion-tonkolistnyy', 'planeta-zemlya', 'plan-mestnosti-5-klass', 'plan-teksta', 'pochemu-duet-veter', 'podelki-v-detskiy-sad', 'privedenie-podobnyh-slagaemyh', 'podzemnye-vody', 'pogoda-i-klimat', 'biografiya-polenova', 'polovode', 'poyasa-osveshchennosti', 'proekt-imena-prilagatelnye-v-zagadkah', 'prilivy-i-otlivy', 'biografiya-prishvina', 'priznaki-vesny', 'priznaki-zimy', 'professionalizmy', 'biografiya-prokofeva', 'pryamaya-i-obratnaya-proporcionalnost', 'prorastanie-semyan', 'pryamaya-luch-otrezok', 'pryamoe-i-perenosnoe-znachenie-slova', 'racionalnye-chisla', 'biografiya-rahmaninova', 'raspredelitelnoe-svoystvo-umnozheniya', 'rasteniya-zimoy', 'svoystva-ravenstv', 'razlozhenie-mnogochlena-na-mnozhiteli', 'stihotvornye-razmery', 'reka-ob', 'reki-rossii', 'osnovnye-formy-relefa-zemli', 'biografiya-repina', 'proekt-rifma-2-klass', 'biografiya-rimskogo-korsakova', 'rododendron-shlippenbaha', 'biografiya-saltykova-shchedrina', 'planeta-saturn', 'biografiya-savrasova', 'saygak', 'rasprostranenie-semyan', 'biografiya-serova', 'shema-predlozheniya-1-klass', 'biografiya-shishkina', 'biografiya-shopena', 'biografiya-shuberta', 'raskrytie-skobok', 'slozhenie-drobey-s-raznymi-znamenatelyami', 'smeshannye-chisla', 'sochetatelnoe-svoystvo', 'sokrashchenie-drobey', 'solenost-morskoy-vody', 'solnce-zvezda', 'prirodnoe-soobshchestvo-4-klass', 'sosna-obyknovennaya', 'sravnenie-v-literature', 'sravnenie-chisel', 'srednyaya-liniya-treugolnika', 'srednyaya-liniya-trapecii', 'sterh', 'stihi-na-23-fevralya-dlya-detey', 'stihi-na-8-marta-dlya-detey', 'stihi-pro-zimu-dlya-detey', 'stolbchataya-diagramma', 'biografiya-surikova', 'suvorov-dlya-detey', 'biografiya-sviridova', 'osnovnoe-svoystvo-drobi', 'soglasovanie-upravlenie-primykanie', 'sredstva-svyazi-predlozheniy-v-tekste', 'tablica-chastot', 'tema-i-glavnaya-mysl-teksta', 'tereshkova-dlya-detey', 'terminy-v-russkom-yazyke', 'tis-yagodnyy', 'tverdye-i-myagkie-soglasnye', 'umnozhenie-drobey', 'planeta-uran', 'ustarevshie-slova', 'vasko-da-gama', 'biografiya-vasnecova', 'planeta-venera', 'vesennie-mesyacy', 'pravilnye-i-nepravilnye-drobi', 'vidy-oblakov', 'soglasovannye-i-nesoglasovannye-opredeleniya', 'vlazhnost-vozduha', 'zhizn-presnogo-vodoema-4-klass', 'reka-volga', 'sochinenie-po-kartine-vratar', 'zadachi-na-vremya-4-klass', 'vremya-po-chasam', 'biografiya-vrubelya', 'vtorostepennye-chleny-predlozheniya', 'vyhuhol', 'vyvetrivanie', 'planeta-yupiter', 'zagadki-pro-zimu', 'zaimstvovannye-slova', 'solnechnoe-i-lunnoe-zatmenie', 'zemletryaseniya', 'zhargonizmy', 'zhenshen', 'zhivotnye-zimoy', 'zhostovskaya-rospis', 'zimnie-igry-dlya-detey', 'zimnie-mesyacy', 'zimnie-podelki-v-shkolu', 'zvonkie-i-gluhie-soglasnye', 'kak-narisovat-belku', 'kak-narisovat-pingvina', 'raskraski-cvety', 'raskraski-frukti', 'raskraski-morskie-zhivotnye', 'raskraski-pticy', 'raskraski-babochki', 'raskraski-domashnie-zhivotnye', 'raskraski-lesnye-zveri', 'raskraski-transport', 'raskraski-zimnie-scenki', 'kak-narisovat-cherepahu', 'kak-narisovat-derevo', 'kak-narisovat-domik', 'kak-narisovat-grib', 'kak-narisovat-grushu', 'kak-narisovat-kaktus', 'kak-narisovat-keks', 'kak-narisovat-klubniku', 'kak-narisovat-korablik', 'kak-narisovat-koronu', 'kak-narisovat-bozhju-korovku', 'kak-narisovat-lunu', 'kak-narisovat-lyagushku', 'kak-narisovat-mishku', 'kak-narisovat-morozhenoe', 'kak-narisovat-oblako', 'kak-narisovat-parovozik', 'kak-narisovat-pchelku', 'kak-narisovat-radugu', 'kak-narisovat-romashku', 'kak-narisovat-rozu', 'kak-narisovat-samolet', 'kak-narisovat-serdechko', 'kak-narisovat-vozdushnyj-shar', 'kak-narisovat-shchenka', 'kak-narisovat-sinicu', 'kak-narisovat-snegovika', 'kak-narisovat-solnce', 'kak-narisovat-tort', 'kak-narisovat-tulpan', 'kak-narisovat-ulitku', 'kak-narisovat-vishenku', 'kak-narisovat-yabloko', 'kak-narisovat-zayca', 'kak-narisovat-zontik', 'kak-narisovat-zvezdu', 'kak-narisovat-snegirya'].map((x) => `shablony/${x}/`)];
// По 40 страниц на тест: все сразу не успевают за отведённые 90 секунд
for (let n = 0; n < LICHNOE.length; n += 40) test(`счётчик не видит личного: имён файлов, вписанных слов, снимков (с ${n + 1}-й страницы)`, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('knizhkoy-cookie', 'ok'));
  for (const adres of LICHNOE.slice(n, n + 40)) {
    await page.goto(adres);
    const vidno = await page.evaluate(() => [...document.querySelectorAll('input:not([type]), input[type="text"], textarea, canvas, #file-info, #error, #images, #preview, [id$="-view"]')].filter((el) => !el.closest('.ym-hide-content')).map((el) => el.id || el.name || el.tagName));
    expect(vidno.filter((x) => !/^(sig|check)-sizes$/.test(x)), adres).toEqual([]); // «sizes» — это число страниц в тетрадях
  }
});

test('маски: большие — по одной на лист, поменьше — по две; к ободку ушки убираются', async ({ page }) => {
  await page.goto('shablony/maski/');
  await expect(page.locator('#nabor [type="submit"]')).toBeDisabled();
  await page.click('[data-tale="teremok"]');
  await expect(page.locator('#nabor-itog')).toHaveText('6 масок, 6 листов А4');
  await expect(page.locator('#nabor-band')).toBeHidden();
  const first = page.waitForEvent('download');
  await page.click('#nabor [type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await first).path()))).getPageCount()).toBe(6);
  await page.selectOption('[name="size"]', 'half');
  await expect(page.locator('[name="ears"]')).toHaveValue('yes');
  await expect(page.locator('#nabor-itog')).toHaveText('6 масок, 3 листа А4');
  await page.uncheck('.pics input[value="volk"]');
  await expect(page.locator('#nabor-itog')).toHaveText('5 масок, 3 листа А4');
  await expect(page.locator('[data-tale="teremok"]')).toHaveAttribute('aria-pressed', 'false');
  await page.check('[name="band"]');
  await expect(page.locator('[name="ears"]')).toHaveValue('no');
  await page.selectOption('[name="copies"]', '2');
  await expect(page.locator('#nabor-itog')).toHaveText('10 масок, 10 листов А4');
  const wait = page.waitForEvent('download');
  await page.click('#nabor [type="submit"]');
  expect((await PDFDocument.load(readFileSync(await (await wait).path()))).getPageCount()).toBe(10);
  await page.click('#nabor [type="reset"]');
  await expect(page.locator('#nabor-itog')).toContainText('Отметьте зверей');
});

test('раскраска на экране: заливка, кисть внутри линий, отмена, продолжить потом, лист А4', async ({ page }) => {
  await page.goto('shablony/raskraski-onlayn/');
  const okno = page.locator('dialog.raskras');
  const cvet = (x, y) => okno.locator('canvas').first().evaluate((c, [x, y]) => c.getContext('2d').getImageData(c.width * x, c.height * y, 1, 1).data.slice(0, 3).join(), [x, y]);
  const mesto = async (x, y) => { const r = await okno.locator('.raskras-list').boundingBox(); return [r.x + r.width * x, r.y + r.height * y]; };
  const vzyat = (imya) => okno.getByRole('radio', { name: imya, exact: true }).check({ force: true });
  await expect(page.locator('#svoi')).toBeHidden();
  await page.locator('.pics a[href$="raskraska-lev.pdf"]').click();
  await expect(okno).toHaveAttribute('data-vid', 'krasim', { timeout: 30_000 });
  await expect(page).toHaveURL(/#raskrasit-lev$/);
  await expect(okno.locator('[data-delo="gotovo"]')).toBeDisabled();

  await vzyat('жёлтый');
  await page.mouse.click(...(await mesto(0.5, 0.3)));
  expect(await cvet(0.5, 0.3)).toBe('255,217,26');
  expect(await cvet(0.12, 0.35)).toBe('255,255,255'); // грива чистая

  // Кисть начала на морде и ушла за край листа: дальше линии краски нет
  await vzyat('Кисть');
  await vzyat('синий');
  await page.mouse.move(...(await mesto(0.5, 0.3)));
  await page.mouse.down();
  await page.mouse.move(...(await mesto(0.02, 0.3)), { steps: 8 });
  await page.mouse.up();
  expect(await cvet(0.4, 0.3)).toBe('30,111,224');
  expect(await cvet(0.12, 0.3)).toBe('255,255,255');
  await okno.locator('[data-delo="otmenit"]').click();
  expect(await cvet(0.4, 0.3)).toBe('255,217,26');

  // Закрыли, перезагрузили страницу — начатое на месте
  await okno.locator('[data-delo="zakryt"]').click();
  await expect(okno).toBeHidden();
  await expect(page).toHaveURL(/raskraski-onlayn\/$/);
  await expect(page.locator('#svoi a')).toHaveText('Лев');
  await page.reload();
  await page.locator('#svoi a').click();
  await expect(okno).toHaveAttribute('data-vid', 'krasim', { timeout: 30_000 });
  expect(await cvet(0.5, 0.3)).toBe('255,217,26');

  await okno.locator('[data-delo="gotovo"]').click();
  await expect(okno.locator('.raskras-itog img')).toHaveAttribute('src', /^data:image\/jpeg/);
  const wait = page.waitForEvent('download');
  await okno.locator('[data-delo="pdf"]').click();
  const file = await wait;
  expect(file.suggestedFilename()).toBe('Лев.pdf');
  const [list] = (await PDFDocument.load(readFileSync(await file.path()))).getPages();
  expect([list.getWidth(), list.getHeight()].map(Math.round)).toEqual([595, 842]);

  // «Заново» убирает и сохранённое
  await okno.locator('[data-delo="dalshe"]').click();
  await okno.locator('[data-delo="zanovo"]').click();
  await page.keyboard.press('Escape');
  await expect(okno).toBeHidden();
  await expect(page.locator('#svoi')).toBeHidden();
});

test('кисточка на странице раскрасок открывает то же окно, «назад» закрывает его, а не страницу', async ({ page }) => {
  await page.goto('shablony/raskraski/lisa/');
  const okno = page.locator('dialog.raskras');
  await page.locator('.kist').nth(1).click();
  await expect(okno).toHaveAttribute('data-vid', 'krasim', { timeout: 30_000 });
  await expect(okno.locator('#raskras-imya')).toHaveText('Лиса спит');
  await page.goBack();
  await expect(okno).toBeHidden();
  await expect(page).toHaveURL(/lisa\/$/);
  await page.goto('shablony/raskraski/volk/#raskrasit-volk'); // ссылка сразу на рисунок
  await expect(okno).toHaveAttribute('data-vid', 'krasim', { timeout: 30_000 });
  await expect(okno.locator('#raskras-imya')).toHaveText('Волк');
  await page.goto('shablony/dorisuj/'); // на обычных листах кисточки нет
  await expect(page.locator('.lupa').first()).toBeVisible();
  await expect(page.locator('.kist')).toHaveCount(0);
});

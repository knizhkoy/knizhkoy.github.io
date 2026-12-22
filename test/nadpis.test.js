import test from 'node:test';
import assert from 'node:assert/strict';
import { CVETA, figury, ochistit, raskladka, stolbik, UZORY, VIDY, vSvg } from '../site/js/engine/nadpis.js';

const N = {};
for (const n of ['kruglye', 'pechatnye', 'shirokie']) N[n] = (await import(`../site/js/engine/bukvy-${n}.js`)).default;
const RUS = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const FRAZY = [RUS, 'С Новым 2027 годом!', 'Щ', '♥ Маме ★', 'Happy Birthday, Bob!', '1234567890+-='];

test('надпись: в каждом начертании есть все буквы, цифры и знаки', () => {
  for (const [n, b] of Object.entries(N)) {
    for (const ch of `${RUS}0123456789-!?,.+=♥★`) assert.ok(b[ch], `${n}: нет «${ch}»`);
    for (const f of [...FRAZY, 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG', 'the quick brown fox jumps over the lazy dog']) assert.equal(ochistit(f, b)[1], true, `${n}: «${f}» вошло не целиком`);
  }
  // Там, где есть строчные, они остаются строчными
  assert.equal(ochistit('Мама ё', N.pechatnye)[0], 'Мама ё');
  assert.equal(ochistit('Мама ё', N.kruglye)[0], 'МАМА Ё');
});

test('надпись: латиница, тире и лишние пробелы не мешают', () => {
  assert.deepEqual(ochistit('  MAMA — ❤️  ', N.kruglye), ['МАМА - ♥', true]);
  assert.deepEqual(ochistit('Ура 🎉 да', N.kruglye), ['УРА ДА', false]);
  assert.deepEqual(ochistit('🎉', N.kruglye), ['', false]);
  assert.equal(raskladka('', N.kruglye).listy.length, 0);
  assert.equal(raskladka('', N.kruglye, { vid: 'flazhki' }).listy.length, 0);
});

test('надпись: буквы не выходят за лист, не налезают друг на друга, ни одна не потерялась', () => {
  for (const [n, b] of Object.entries(N)) for (const fraza of FRAZY) for (const vid of ['kontur', 'flazhki']) for (const vysota of [200, 120, 60, 40]) for (const poOdnoy of vid === 'flazhki' ? [false] : [false, true]) {
    const gde = `${n}, «${fraza}», ${vid}, ${vysota}${poOdnoy ? ', по одной' : ''}`;
    const [s] = ochistit(fraza, b);
    const { listy, vysota: vyshlo } = raskladka(s, b, { vid, vysota, poOdnoy });
    assert.ok(vyshlo > 20 && (vid === 'flazhki' || vyshlo <= vysota + 0.01), `${gde}: высота ${vyshlo}`);
    assert.equal(listy.flatMap((l) => l.bukvy.map((q) => q.ch)).join(''), vid === 'flazhki' ? s.replace(/ /g, '★') : s.replace(/ /g, ''), gde);
    if (poOdnoy) assert.ok(listy.every((l) => l.bukvy.length === 1), gde);
    for (const { W, H, bukvy } of listy) {
      const ramki = bukvy.map(({ ch, x, y, k, flag }) => (flag ? [flag.x, flag.y, flag.w, flag.h] : [x, y + b[ch][3] * k, b[ch][0] * k, (b[ch][4] - b[ch][3]) * k]));
      ramki.forEach(([x, y, w, h], i) => {
        assert.ok(x >= 6 && y >= 6 && x + w <= W - 6 && y + h <= H - 6, `${gde}: ${bukvy[i].ch} за краем листа`);
        for (const [u, v, p, q] of ramki.slice(i + 1)) assert.ok(x + w <= u + 0.01 || u + p <= x + 0.01 || y + h <= v + 0.01 || v + q <= y + 0.01, `${gde}: ${bukvy[i].ch} налезла на соседа`);
      });
      for (const { ch, x, k, flag } of bukvy) if (flag) assert.ok(x >= flag.x + 1 && x + b[ch][0] * k <= flag.x + flag.w - 1, `${gde}: ${ch} шире флажка`);
    }
  }
});

test('надпись: любой вид, цвет и узор рисуются без пустых чисел', () => {
  for (const vid of Object.keys(VIDY)) for (const cvet of Object.keys(CVETA)) for (const uzor of vid === 'uzor' ? Object.keys(UZORY) : ['goroh']) {
    const [l] = raskladka('МИР', N.kruglye, { vid, vysota: 90 }).listy;
    const svg = vSvg(figury(l, N.kruglye, { vid, cvet, uzor }));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), `${vid}, ${cvet}, ${uzor}`);
    if (cvet === 'bez' && vid !== 'trafaret') assert.ok(!/fill="#(?!ffffff|888888)/.test(svg), `${vid}, ${uzor}: «без цвета», а заливка есть`);
  }
});

test('надпись: ряды слов на картинке помещаются в прямоугольник', () => {
  for (const b of Object.values(N)) for (const { ch, x, y, k } of stolbik(['С ДНЁМ', 'РОЖДЕНИЯ!'], b, 90, 80)) assert.ok(x >= -0.01 && x + b[ch][0] * k <= 90.01 && y + b[ch][3] * k >= -0.01 && y + b[ch][4] * k <= 80.01, ch);
});

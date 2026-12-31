// Проверки движка и банка слов для «Проект «Семья слов»».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEMI, LISHNEE_ZADANIYA, VOPROSY_PROEKTA } from '../site/js/engine/semslo-slova.js';
import {
  VIDY_RISUNKA,
  naytiSemju,
  razobratMorf,
  slozhitMorf,
  formatMorfTekst,
  formatMorfHtml,
  svoyaSemya,
  proveritLishnee,
  vseLishnie,
  risunokElem,
  risunokSvg,
  sobratRasskaz,
  pomeshaetsya,
} from '../site/js/engine/semslo.js';

test('в банке ровно 60 уникальных корней и у каждого 10–16 слов', () => {
  assert.equal(SEMI.length, 60);
  const ids = new Set(SEMI.map((s) => s.id));
  assert.equal(ids.size, 60);
  for (const s of SEMI) {
    assert.ok(s.slova.length >= 10 && s.slova.length <= 16, `${s.id}: ${s.slova.length}`);
    assert.ok(s.rasskaz.length >= 5 && s.rasskaz.length <= 7, `${s.id}: rasskaz ${s.rasskaz.length}`);
    assert.equal(s.predl.length, 3, `${s.id}: predl`);
  }
});

test('части слова точно собираются в слово, корень совпадает, повторов между семьями нет', () => {
  const seen = new Map();
  for (const s of SEMI) {
    for (const [w, pos, morf] of s.slova) {
      assert.ok(pos.length >= 3, `${s.id}/${w}: часть речи`);
      const parts = razobratMorf(morf);
      assert.equal(slozhitMorf(morf), w, `${s.id}/${w}: разбор не сходится (${morf})`);
      assert.ok(parts.some((p) => p.t === 'k' && s.korni.includes(p.v)), `${s.id}/${w}: нет корня из ${s.korni}`);
      const low = w.toLowerCase();
      assert.ok(!seen.has(low), `повтор слова «${w}» в ${seen.get(low)} и ${s.id}`);
      seen.set(low, s.id);
    }
  }
});

test('корни-двойники разделены и не содержат ложных однокоренных', () => {
  const vod = naytiSemju('vod').slova.map((x) => x[0].toLowerCase());
  assert.ok(!vod.includes('водитель') && !vod.includes('водить'));
  const gora = naytiSemju('gor-gora').slova.map((x) => x[0].toLowerCase());
  const gore = naytiSemju('gor-gore').slova.map((x) => x[0].toLowerCase());
  assert.ok(!gora.includes('горе') && !gora.includes('горевать'));
  assert.ok(!gore.includes('горка') && !gore.includes('горный'));
  const sol = naytiSemju('sol').slova.map((x) => x[0].toLowerCase());
  const soln = naytiSemju('soln').slova.map((x) => x[0].toLowerCase());
  assert.ok(!sol.includes('солнце') && !sol.includes('солнечный'));
  assert.ok(!soln.includes('соль') && !soln.includes('солёный'));
  const letat = naytiSemju('let-letat').slova.map((x) => x[0].toLowerCase());
  assert.ok(!letat.includes('лето') && !letat.includes('летний'));
  const mir = naytiSemju('mir').slova.map((x) => x[0].toLowerCase());
  assert.ok(!mir.includes('мерить') && !mir.includes('примерять'));
});

test('60 заданий «лишнее слово»: ровно одно чужое слово в каждом', () => {
  assert.equal(LISHNEE_ZADANIYA.length, 60);
  assert.equal(vseLishnie().length, 60);
  for (const z of LISHNEE_ZADANIYA) {
    assert.equal(z.slova.length, 4);
    assert.equal(new Set(z.slova).size, 4);
    assert.ok(z.slova.includes(z.otvet), `${z.id}: нет ответа`);
    const s = naytiSemju(z.id);
    const fam = new Set(s.slova.map((w) => w[0].toLowerCase()));
    const chuzhie = z.slova.filter((w) => !fam.has(w.toLowerCase()));
    assert.equal(chuzhie.length, 1, `${z.id}: чужих ${chuzhie.length} (${chuzhie})`);
    assert.equal(chuzhie[0], z.otvet);
    assert.equal(proveritLishnee(z, z.otvet).ok, true);
    assert.equal(proveritLishnee(z, z.slova.find((w) => w !== z.otvet)).ok, false);
  }
});

test('рисунки всех четырёх видов не выходят за границы и не содержат NaN', () => {
  const les = naytiSemju('les');
  for (const [vid] of VIDY_RISUNKA) {
    const elems = risunokElem({ vid, koren: les.koren, slova: les.slova, ox: 0, oy: 0, cvetno: true });
    for (const e of elems) {
      if (e.t !== undefined) {
        assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.size));
        assert.ok(e.x >= 4 && e.x <= 182, `${vid}: x=${e.x} для «${e.t}»`);
        assert.ok(e.y >= 4 && e.y <= 154, `${vid}: y=${e.y} для «${e.t}»`);
      }
    }
    const svg = risunokSvg({ vid, koren: les.koren, slova: les.slova, cvetno: false });
    assert.ok(!/NaN|undefined|null/.test(svg), vid);
  }
});

test('своя семья слов очищает повторы и находит слова без корня', () => {
  const r = svoyaSemya('сад', 'сад, садик, САД, кошка; садовый\nпосадка');
  assert.deepEqual(r.slova, ['сад', 'садик', 'кошка', 'садовый', 'посадка']);
  assert.deepEqual(r.bezKornya, ['кошка']);
});

test('рассказ для класса имеет 5, 8 или 12 предложений и зависит от выбранных полей', () => {
  const r5 = sobratRasskaz({ imya: 'Коля', klass: '3 «А»', semya: naytiSemju('les'), dlin: 5 });
  const r8 = sobratRasskaz({ imya: 'Лена', klass: '3 «Б»', semya: naytiSemju('sneg'), dlin: 8 });
  const r12 = sobratRasskaz({ imya: 'Петя', klass: '3 «В»', semya: naytiSemju('dom'), dlin: 12 });
  assert.equal(r5.length, 5);
  assert.equal(r8.length, 8);
  assert.equal(r12.length, 12);
  assert.notEqual(r5.join(' '), r8.slice(0, 5).join(' '));
  assert.ok(r5[0].includes('Коля'));
  assert.ok(r8[0].includes('Лена'));
  assert.equal(VOPROSY_PROEKTA.length, 12);
});

test('форматирование разбора, длинного тире нет, ширина строк укладывается', () => {
  assert.equal(formatMorfTekst('p:под|k:снеж|s:ник|o:'), 'под (приставка) + снеж (корень) + ник (суффикс) + нулевое оконч.');
  assert.ok(formatMorfHtml('k:лес|o:').includes('class="ko"'));
  assert.ok(pomeshaetsya('Короткая строка для листа А4', 4.2, 172));
  for (const f of ['site/js/engine/semslo-slova.js', 'site/js/engine/semslo.js', 'site/js/semslo-stranica.js']) {
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('\u2014'), `найдено длинное тире в ${f}`);
  }
});

// Страница «Логические задачи с ответами: 1–8 классы».
// Без длинного тире.
import { KLASS_NAZV, VID_NAZV, novayaZadacha, proveritOtvet, sobratNaborDlyaPdf } from './engine/logz.js';
import { listyPdf } from './engine/list-pdf.js';
import { shirina } from './engine/shirina.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const root = document.getElementById('logz');
if (root) {
  const el = (id) => document.getElementById(`lz-${id}`);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let seed = 1;
  let cur = null;
  let vernoCount = 0;
  let vsegoCount = 0;
  let otvechena = false;
  let shriftyCache = null;

  const obnovitSchet = () => {
    const s = el('schet');
    if (s) s.textContent = vsegoCount ? `Решено верно: ${vernoCount} из ${vsegoCount}` : 'Решено верно: 0';
  };

  function risovatTablicu(tableData) {
    if (!tableData) return '';
    const { rows, cols } = tableData;
    const head = `<tr><th>Имя</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
    const body = rows.map((r, i) => `<tr><th>${esc(r)}</th>${cols.map((_, j) => `<td><button type="button" class="lgzd-cell" data-r="${i}" data-c="${j}" data-s="0" aria-label="${esc(r)}: ${esc(cols[j])}">?</button></td>`).join('')}</tr>`).join('');
    return `<div class="lgzd-tabl-wrap"><table class="lgzd-grid"><thead>${head}</thead><tbody>${body}</tbody></table><p class="hint">Нажимайте на клетки, чтобы переключать: ? → да → нет.</p></div>`;
  }

  function pokazatZadachu() {
    const klass = el('klass').value;
    const vid = el('vid').value;
    cur = novayaZadacha(klass, vid, seed);
    otvechena = false;
    el('meta').textContent = `${KLASS_NAZV[cur.klass] || klass} · ${cur.vidName || VID_NAZV[cur.vid] || 'Логическая задача'}`;
    el('uslovie').textContent = cur.condition;
    el('vopros').textContent = cur.question;
    el('svg').innerHTML = cur.svg || '';
    el('tablica').innerHTML = cur.tableData ? risovatTablicu(cur.tableData) : '';
    el('vvod').value = '';
    el('itog').textContent = '';
    el('itog').className = 'lgzd-itog';
    el('podskazka').textContent = cur.hint;
    el('podskazka').hidden = true;
    el('razbor').innerHTML = `<p><b>Ответ: ${esc(cur.answer)}</b></p><ol class="sk-shagi">${cur.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
    el('razbor').hidden = true;

    const varBox = el('varianty');
    if (cur.options && cur.options.length) {
      varBox.innerHTML = cur.options.map((opt, idx) => `<button type="button" class="btn" data-opt="${idx}">${'АБВГ'[idx]}) ${esc(opt)}</button>`).join('');
      varBox.hidden = false;
    } else {
      varBox.innerHTML = '';
      varBox.hidden = true;
    }
    obnovitSchet();
  }

  function zafiksirovat(ok, msg) {
    if (!otvechena) {
      otvechena = true;
      vsegoCount++;
      if (ok) vernoCount++;
    }
    el('itog').textContent = msg;
    el('itog').className = `lgzd-itog ${ok ? 'lgzd-da' : 'lgzd-net'}`;
    obnovitSchet();
    if (ok) el('razbor').hidden = false;
  }

  el('tablica').addEventListener('click', (e) => {
    const btn = e.target.closest('.lgzd-cell');
    if (!btn) return;
    schitaem('logz');
    const st = (Number(btn.dataset.s) + 1) % 3;
    btn.dataset.s = String(st);
    btn.textContent = st === 1 ? 'да' : st === 2 ? 'нет' : '?';
    btn.className = `lgzd-cell${st === 1 ? ' lgzd-cell-da' : st === 2 ? ' lgzd-cell-net' : ''}`;
  });

  el('varianty').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-opt]');
    if (!btn || !cur) return;
    schitaem('logz');
    const idx = Number(btn.dataset.opt);
    const ok = idx === cur.verno;
    el('varianty').querySelectorAll('button').forEach((b) => b.classList.remove('lgzd-da', 'lgzd-net'));
    btn.classList.add(ok ? 'lgzd-da' : 'lgzd-net');
    zafiksirovat(ok, ok ? 'Верно! Посмотрите разбор ниже.' : 'Пока нет. Попробуйте другой вариант или откройте подсказку.');
  });

  el('forma').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cur) return;
    schitaem('logz');
    const res = proveritOtvet(cur, el('vvod').value);
    if (res.pusto) {
      el('itog').textContent = 'Введите ответ или нажмите одну из кнопок выше.';
      el('itog').className = 'lgzd-itog';
      return;
    }
    zafiksirovat(res.verno, res.verno ? 'Верно! Посмотрите разбор ниже.' : 'Пока нет. Проверьте рассуждение или откройте подсказку.');
  });

  el('btn-podskazka').addEventListener('click', () => {
    schitaem('logz');
    el('podskazka').hidden = !el('podskazka').hidden;
  });

  el('btn-razbor').addEventListener('click', () => {
    schitaem('logz');
    if (!otvechena) {
      otvechena = true;
      vsegoCount++;
      obnovitSchet();
    }
    el('razbor').hidden = !el('razbor').hidden;
  });

  el('btn-dalshe').addEventListener('click', () => {
    schitaem('logz');
    seed++;
    pokazatZadachu();
  });

  el('klass').addEventListener('change', () => {
    schitaem('logz');
    seed++;
    pokazatZadachu();
  });

  el('vid').addEventListener('change', () => {
    schitaem('logz');
    seed++;
    pokazatZadachu();
  });

  // Сборка PDF прямо в браузере (4–8 задач и отдельно ответы)
  const razbitPdf = (t, w, size, zh = false) => {
    const out = [''];
    for (const s of String(t).split(' ')) {
      const p = `${out[out.length - 1]} ${s}`.trim();
      if (out[out.length - 1] && shirina(p, size, zh) > w) out.push(s);
      else out[out.length - 1] = p;
    }
    return out;
  };

  // Листы: задачи не обрезаются, не поместившиеся переходят на следующий лист, свободное место занимают строчки.
  function stranicyPdf(nabor, klass, otvety) {
    const [size, shag, niz] = [4.6, 6.2, 280];
    const bloki = nabor.map((z, i) => {
      const abzacy = otvety ? [`${i + 1}. Ответ: ${z.answer}.`, ...z.steps] : [`${i + 1}. ${z.condition}`];
      const stroki = abzacy.flatMap((t, k) => razbitPdf(t, 180, size, otvety && !k).map((s) => ({ s, z: otvety && !k })));
      return { stroki, h: stroki.length * shag + (otvety ? 4 : 2 * 9 + 4) };
    });
    let gruppy = [[]];
    let h = 36;
    for (const b of bloki) {
      if (h + b.h > niz && gruppy.at(-1).length) { gruppy.push([]); h = 36; }
      gruppy.at(-1).push(b);
      h += b.h;
    }
    // Поровну на листы, если так помещается: без листа с одной задачей.
    const po = Math.ceil(bloki.length / gruppy.length);
    const rovno = gruppy.map((_, i) => bloki.slice(i * po, (i + 1) * po));
    if (rovno.every((g) => g.length && g.reduce((s, b) => s + b.h, 36) <= niz)) gruppy = rovno;
    return gruppy.map((g) => {
      const list = [];
      const T = (t, x, y, s, sleva = true, zhirno = false, c = '#222222') => list.push({ t: String(t), x, y, size: s, sleva, zhirno, c });
      const L = (y) => list.push({ d: `M14 ${y.toFixed(1)}L196 ${y.toFixed(1)}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
      T(`Логические задачи (${KLASS_NAZV[klass]})${otvety ? ': ответы' : ''}`, 105, 18, 6.6, false, true);
      T(otvety ? 'Сверь своё решение с разбором ниже' : 'Реши задачи и запиши ответы на строчках', 105, 25, 4.4, false, false, '#444444');
      const dobavka = otvety ? 0 : Math.max(0, (niz - 36 - g.reduce((s, b) => s + b.h, 0)) / g.length);
      let y = 36;
      for (const b of g) {
        b.stroki.forEach((r, k) => T(r.s, 14, y + k * shag, size, true, r.z, r.z ? '#b30062' : '#222222'));
        const konec = y + b.h + dobavka;
        if (!otvety) for (let l = y + b.stroki.length * shag + 4; l < konec - 4; l += 9) L(l);
        y = konec;
      }
      for (let l = y + 6; otvety && l <= niz; l += 10) L(l);
      return list;
    });
  }

  async function zagruzitShrifty() {
    if (shriftyCache) return shriftyCache;
    const [r, b] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((res) => res.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((res) => res.arrayBuffer()),
    ]);
    shriftyCache = [new Uint8Array(r), new Uint8Array(b)];
    return shriftyCache;
  }

  el('btn-pdf').addEventListener('click', async () => {
    schitaem('logz');
    const status = el('pdf-status');
    const klass = el('klass').value;
    const vid = el('vid').value;
    const kol = Math.max(4, Math.min(8, Number(el('pdf-kol').value) || 6));
    status.textContent = 'Собираю PDF...';
    try {
      const nabor = sobratNaborDlyaPdf(klass, vid, kol, seed + 100);
      const listy = [...stranicyPdf(nabor, klass, false), ...stranicyPdf(nabor, klass, true)];
      const shrifty = await zagruzitShrifty();
      const bytes = await listyPdf(listy, shrifty, `Логические задачи ${klass}`);
      savePdf(bytes, `logicheskie-zadachi-${klass}.pdf`, el('btn-pdf'));
      status.textContent = `Готово. Задач в файле: ${nabor.length}, ответы на отдельном листе.`;
    } catch (err) {
      status.textContent = 'Не удалось собрать PDF на этом устройстве. Попробуйте готовые листы ниже.';
    }
  });

  pokazatZadachu();
  gotovo('logz');
}

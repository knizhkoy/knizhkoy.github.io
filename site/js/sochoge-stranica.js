// Страница «Сочинение ОГЭ 2027»: помощник по заданиям 13.1–13.3, счёт слов, самопроверка по критериям, PDF, поиск понятий и мини-тест.
import { OBRAZCY, VOPROSY_TEST, abzacyTekst, obrazecPoTeme, poluchitVid, razobratChernovik, slovTekst, stranicyPdf } from './engine/sochoge.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('sochoge');
if (root) {
  const KLUCH = 'sochoge-chernovik';
  const GALKI = { opora: 'ck-opora', sk1: 'ck-sk1', primer1: 'ck-p1', poyasn1: 'ck-e1', primer2: 'ck-p2', poyasn2: 'ck-e2', kompOk: 'ck-komp' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`sg-${id}`);
  const opcii = (a) => a.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

  const chitatPolya = () => ({
    vidId: el('vid').value,
    tema: el('tema').value.trim(),
    chernovik: el('tekst').value,
    izlozhenie: el('izl').value,
    proverka: { ...Object.fromEntries(Object.entries(GALKI).map(([k, id]) => [k, el(id).checked])), logOsh: Number(el('log').value) },
  });
  const zapomnit = (d) => { try { localStorage.setItem(KLUCH, JSON.stringify(d)); } catch { /* память закрыта: черновик живёт, пока открыта страница */ } };
  const vspomnit = () => { try { return JSON.parse(localStorage.getItem(KLUCH)); } catch { return null; } };
  const galki = (p = {}) => {
    for (const [k, id] of Object.entries(GALKI)) el(id).checked = Boolean(p[k]);
    el('log').value = ['0', '1', '3'].includes(String(p.logOsh)) ? String(p.logOsh) : '0';
  };

  const obnovit = () => {
    const d = chitatPolya();
    const r = razobratChernovik(d);
    const b = r.bally;
    const povt = r.povtory.length
      ? `<p class="sgoe-povt">Часто повторяются: ${r.povtory.map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Проверьте, нельзя ли заменить часть повторов.</p>`
      : '';
    el('itog').innerHTML = `<p class="sk-itogo"><b>${slovTekst(r.slov)}</b> <span>${abzacyTekst(r.abzacy)} · за содержание ${b.vsego}\u00a0из\u00a08</span></p>
      <p class="sgoe-sovet sgoe-st-${r.status}">${esc(r.sovet)}</p>
      ${b.nol ? `<p class="sgoe-warn">${esc(b.prichina)}</p>` : `<p class="sgoe-bally">СК1 – ${b.sk1} из 1, СК2 – ${b.sk2} из 4, СК3 – ${b.sk3} из 2, СК4 – ${b.sk4} из 1</p>`}
      ${r.gram ? `<p class="sgoe-povt">${esc(r.gram)}</p>` : ''}${povt}`;
    const ob = obrazecPoTeme(d.tema);
    el('ishodnyy').hidden = !ob;
    el('ishodnyy-tekst').textContent = ob ? ob.tekst : '';
    el('tema-spisok').value = ob && ob.vid === d.vidId ? ob.tema : '';
    zapomnit(d);
  };

  const pokazatVid = () => {
    const vid = poluchitVid(el('vid').value);
    el('plan').innerHTML = vid.plan.map(([p, v]) => `<li><b>${esc(p)}.</b> ${esc(v)}</li>`).join('');
    el('nachalo').innerHTML = opcii(vid.nachala);
    el('svyazka').innerHTML = opcii(vid.svyazki);
    el('tema-spisok').innerHTML = `${opcii(vid.temy)}<option value="">Своя тема</option>`;
    // Свою формулировку не трогаем, тему со страницы меняем вместе с заданием.
    const tema = el('tema').value.trim();
    const chuzhaya = obrazecPoTeme(tema) && !vid.temy.includes(tema);
    if (!tema || chuzhaya) el('tema').value = vid.temy[0];
  };

  const izmenit = (f) => () => { schitaem('sochoge'); f?.(); obnovit(); };
  const vstavit = (id, sNovoy) => izmenit(() => {
    const ta = el('tekst');
    const v = ta.value.trimEnd();
    ta.value = v ? `${v}${sNovoy ? '\n\n' : ' '}${el(id).value}` : el(id).value;
    ta.focus();
  });
  // Свой текст без вопроса не стираем.
  const mozhnoSteret = (vopros) => {
    const t = el('tekst').value.trim();
    return !t || OBRAZCY.some((o) => o.sochinenie.join('\n\n') === t) || window.confirm(vopros);
  };

  el('vid').onchange = izmenit(pokazatVid);
  el('tema-spisok').onchange = izmenit(() => {
    el('tema').value = el('tema-spisok').value;
    if (!el('tema').value) el('tema').focus();
  });
  for (const id of ['tema', 'tekst', 'izl']) el(id).oninput = izmenit();
  for (const id of [...Object.values(GALKI), 'log']) el(id).onchange = izmenit();
  el('vst-nach').onclick = vstavit('nachalo', true);
  el('vst-sv').onclick = vstavit('svyazka', false);
  el('primer-btn').onclick = () => {
    if (!mozhnoSteret('Заменить ваш черновик образцом?')) return;
    izmenit(() => {
      const vidId = el('vid').value;
      const ob = OBRAZCY.find((o) => o.vid === vidId && o.tema === el('tema').value.trim()) || OBRAZCY.find((o) => o.vid === vidId);
      el('tema').value = ob.tema;
      el('tekst').value = ob.sochinenie.join('\n\n');
      galki({ opora: 1, sk1: 1, primer1: 1, poyasn1: 1, primer2: 1, poyasn2: 1, kompOk: 1 });
    })();
  };
  el('ochistit').onclick = () => {
    if (!mozhnoSteret('Стереть черновик?')) return;
    izmenit(() => { el('tekst').value = ''; el('izl').value = ''; galki(); })();
  };

  el('ponyatie-poisk').oninput = () => {
    const q = el('ponyatie-poisk').value.trim().toLowerCase().replaceAll('ё', 'е');
    let vidno = 0;
    root.querySelectorAll('.sgoe-pon-card').forEach((k) => {
      k.hidden = !k.dataset.poisk.includes(q);
      if (!k.hidden) vidno += 1;
    });
    el('ponyatie-net').hidden = vidno > 0;
  };

  const pokazatTest = () => {
    el('test-list').innerHTML = VOPROSY_TEST.map((q, i) => `
      <div class="sgoe-vopr" id="sg-q${i}" role="group" aria-labelledby="sg-qt${i}">
        <p id="sg-qt${i}"><b>${i + 1}.</b> ${esc(q.vopros)}</p>
        <div class="sgoe-var">${q.otvety.map((o, j) => `<label class="sgoe-check"><input type="radio" name="sg-q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>
      </div>`).join('');
    el('test-itog').textContent = '';
  };
  el('test-check').onclick = () => {
    schitaem('sochoge');
    let verno = 0;
    VOPROSY_TEST.forEach((q, i) => {
      const b = el(`q${i}`);
      b.classList.remove('sgoe-da', 'sgoe-net');
      b.querySelector('.sgoe-razb')?.remove();
      const val = b.querySelector('input:checked')?.value;
      const ok = val !== undefined && Number(val) === q.verno;
      if (ok) verno += 1;
      b.classList.add(ok ? 'sgoe-da' : 'sgoe-net');
      b.insertAdjacentHTML('beforeend', `<p class="sgoe-razb"><b>${ok ? 'Верно.' : val === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Правильный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.pochemu)}</p>`);
    });
    el('test-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${VOPROSY_TEST.length}</p>`;
  };
  el('test-snova').onclick = () => { schitaem('sochoge'); pokazatTest(); };

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('sochoge');
    const st = el('pdf-status');
    el('pdf').disabled = true;
    st.textContent = 'Собираем лист А4…';
    try {
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
      const d = chitatPolya();
      const bytes = await listyPdf(stranicyPdf(d), shrifty, `Сочинение ОГЭ ${d.vidId}: черновик`);
      savePdf(bytes, `sochinenie-oge-${d.vidId.replace('.', '-')}.pdf`, el('pdf'));
      st.textContent = 'Файл PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите лист для черновика ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  const bylo = vspomnit();
  if (bylo && typeof bylo === 'object') {
    el('vid').value = poluchitVid(bylo.vidId).id;
    el('tema').value = String(bylo.tema ?? '').slice(0, 300);
    el('tekst').value = String(bylo.chernovik ?? '').slice(0, 6000);
    el('izl').value = String(bylo.izlozhenie ?? '');
    galki(bylo.proverka ?? {});
  }
  pokazatVid();
  obnovit();
  pokazatTest();
  gotovo('sochoge');
}

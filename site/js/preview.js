// Таблица листов (HTML): тетрадь, лист, лицо, оборот — как считают вручную в тетради.
// Картинки листов с миниатюрами страниц — в sheets.js.

const num = (p) => (p === null ? '—' : String(p));

export function sheetTableHtml(plan) {
  let html = '<table class="sheets"><thead><tr><th>Тетрадь</th><th>Лист</th><th>Лицо</th><th>Оборот</th></tr></thead><tbody>';
  for (const sig of plan.signatures) {
    for (const sh of sig.sheets) {
      html +=
        `<tr><td>${sig.number}</td><td>${sh.inSignature}</td>` +
        `<td>${num(sh.front[0])} / ${num(sh.front[1])}</td><td>${num(sh.back[0])} / ${num(sh.back[1])}</td></tr>`;
    }
  }
  return html + '</tbody></table>';
}

# -*- coding: utf-8 -*-
"""Листы глазами программы: python listy.py <папка пакета>. Размер А4, шрифт вшит, буквы не мельче, ничего за краем, лист не пустой."""
import re, sys, warnings
from pathlib import Path
warnings.filterwarnings('ignore')
import pymupdf

sys.stdout.reconfigure(encoding='utf-8')
MM = 72 / 25.4
beda = []
for f in sorted(Path(sys.argv[1]).glob('pdf/*/*.pdf')):
    try:
        d = pymupdf.open(f)
        if d.needs_pass or not 1 <= len(d) <= 60:
            beda.append(f'{f.name}: пароль или странное число страниц: {len(d)}')
            continue
        for n, s in enumerate(d, 1):
            gde = f'{f.name}, страница {n}'
            w, h = sorted((s.rect.width / MM, s.rect.height / MM))
            if abs(w - 210) > 1.5 or abs(h - 297) > 1.5:
                beda.append(f'{gde}: размер {w:.0f} × {h:.0f} мм, а не А4')
            slova = [x for bl in s.get_text('dict')['blocks'] for ln in bl.get('lines', []) for x in ln['spans'] if x['text'].strip()]
            melko = [x for x in slova if x['size'] < 11.4 and 'книжкой.рф' not in x['text'] and len(x['text'].strip()) > 3]   # 11,4 пункта – строка около 4 мм
            if sum(len(x['text']) for x in melko) > 60:
                beda.append(f"{gde}: мелкие буквы {min(x['size'] for x in melko):.1f} пт: «{melko[0]['text'][:40]}»")
            for x in slova:
                x0, y0, x1, y1 = x['bbox']
                if x0 < 4 * MM or x1 > s.rect.width - 4 * MM or y0 < 3 * MM or y1 > s.rect.height - 2 * MM:
                    beda.append(f"{gde}: текст у самого края или за ним: «{x['text'][:40]}»")
                    break
            risunki = s.get_drawings()
            niz = max([x['bbox'][3] for x in slova if 'книжкой.рф' not in x['text']] + [r['rect'].y1 for r in risunki if r['rect'].height < s.rect.height * .97] + [i['bbox'][3] for i in s.get_image_info()] + [0]) / MM
            if niz < 200 and h > 290 and s.rect.height > s.rect.width:
                beda.append(f'{gde}: лист заполнен только до {niz:.0f} мм из 297')
            if re.search('\ufffd|\\bundefined\\b|\\bNaN\\b', s.get_text()):
                beda.append(f'{gde}: битые знаки')
        for sh in {x[3]: x for s in d for x in s.get_fonts()}.values():
            if sh[1] == 'n/a':
                beda.append(f'{f.name}: шрифт {sh[3]} не вшит')
    except Exception as e:
        beda.append(f'{f.name}: не открывается: {e}')
for x in beda[:60]:
    print('ОШИБКА  ', x)
print(f'листы: ошибок {len(beda)}')
sys.exit(1 if beda else 0)

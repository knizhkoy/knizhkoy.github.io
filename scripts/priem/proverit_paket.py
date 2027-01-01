# -*- coding: utf-8 -*-
"""Проверка пакета страниц для сайта.  python3 proverit_paket.py <папка пакета> [spiski.json]
Одна и та же программа стоит у того, кто пакет делает, и у того, кто принимает. Ничего из пакета не запускает, только читает.
Код выхода 0 – можно сдавать; 1 – есть ошибки; 2 – ошибок нет, но тема особая (здоровье, деньги): пакет ждёт человека.
Строки ВЗГЛЯНУТЬ – не ошибка, посмотри сам."""
import ast, hashlib, html, json, operator, re, sys
from collections import Counter
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
P = Path(sys.argv[1]).resolve()
S = json.loads((Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).with_name('spiski.json')).read_text('utf-8'))
PAPKI, FAJLY, IMPORTMAP = set(S['papki']), set(S['fajly']), S['importmap']
RYADOM = set(S.get('ryadom', []))   # страницы других пакетов того же захода
DOMEN = 'https://xn--f1adebcpk.xn--p1ai/'
beda, vzglyad = [], []
b, v = beda.append, vzglyad.append

SLUG = r'[a-z0-9]+(?:-[a-z0-9]+)*'
KLYUCH = r'[a-z][a-z0-9]{2,15}'
MOZHNO = [(re.compile(p), kb) for p, kb in [
    (rf'site/shablony/{SLUG}/index\.html$', 300), (rf'site/shablony/{SLUG}/[a-z0-9-]+\.webp$', 250),
    (rf'site/js/{KLYUCH}-stranica\.js$', 300), (rf'site/js/engine/{KLYUCH}(?:-[a-z0-9]+)*\.js$', 300),
    (rf'site/css/{KLYUCH}\.css$', 60), (rf'site/og/shablony-{SLUG}\.jpg$', 300), (rf'pdf/{SLUG}/[a-z0-9-]+\.pdf$', 3000),
    (rf'podklyuchenie/{KLYUCH}\.json$', 100), (rf'proverka/otvety-{SLUG}\.json$', 300), (r'zapiska\.md$', 200), (r'opis\.txt$', 500), (r'ishodniki/.+$', 1500)]]

fajly = {}
for f in P.rglob('*'):
    if f.is_symlink():
        b(f'ссылка вместо файла: {f.name}')
    elif f.is_file():
        fajly[f.relative_to(P).as_posix()] = f
for imya, f in fajly.items():
    pr = next((kb for r, kb in MOZHNO if r.match(imya)), None)
    if pr is None:
        b(f'лишний файл, таких не принимаем: {imya}')
    elif f.stat().st_size > pr * 1024:
        b(f'{imya}: больше {pr} КБ')
    if imya in FAJLY:
        b(f'{imya}: такой файл на сайте уже есть, прежние файлы не меняем')
    g = f.read_bytes()
    if (imya.endswith('.webp') and not (g[:4] == b'RIFF' and g[8:12] == b'WEBP')) or (imya.endswith('.pdf') and g[:5] != b'%PDF-') or (imya.endswith('.jpg') and g[:2] != b'\xff\xd8'):
        b(f'{imya}: внутри не то, что обещает имя')
    if imya.endswith('.pdf') and re.search(rb'/(JavaScript|Launch|EmbeddedFile|OpenAction)\b', g):
        b(f'{imya}: в PDF есть действия или вложения')

if 'opis.txt' not in fajly:
    b('нет opis.txt')
else:
    opis = {}
    for s in fajly['opis.txt'].read_text('utf-8').splitlines():
        m = re.match(r'([0-9a-f]{64})\s+(.+)$', s.strip())
        if m:
            opis[m[2]] = m[1]
    for imya, f in fajly.items():
        if imya != 'opis.txt' and opis.get(imya) != hashlib.sha256(f.read_bytes()).hexdigest():
            b(f'{imya}: нет в описи или отпечаток не сходится')
    for imya in sorted(set(opis) - set(fajly)):
        b(f'{imya}: в описи есть, файла нет')
if 'zapiska.md' not in fajly:
    b('нет zapiska.md: что сделано, источники, что не подтверждено')

novye = {i.split('/')[2] for i in fajly if i.startswith('site/shablony/') and i.endswith('/index.html')}
klyuchi = {Path(i).stem for i in fajly if i.startswith('podklyuchenie/')}
if not novye:
    b('в пакете нет ни одной страницы')
if not klyuchi:
    b('нет podklyuchenie/<ключ>.json')
for p in sorted(novye & PAPKI):
    b(f'страница {p} на сайте уже есть')
for i in fajly:
    m = re.match(rf'site/shablony/({SLUG})/', i) or re.match(rf'pdf/({SLUG})/', i) or re.match(rf'site/og/shablony-({SLUG})\.jpg', i)
    if m and m[1] not in novye:
        b(f'{i}: нет страницы {m[1]}')
    m = re.match(rf'site/js/(?:engine/)?({KLYUCH})', i) or re.match(rf'site/css/({KLYUCH})\.css', i)
    if m and not any(m[1].startswith(k) for k in klyuchi):
        b(f'{i}: имя файла должно начинаться с ключа из podklyuchenie')

SLOVA = [r'@gmail', r'[A-Z]:\\Users', r'/home/\w+/', r'TODO', r'lorem', r'\bundefined\b', r'\bNaN\b', r'\[object']
KOD = [(r'\bfetch\s*\(', 'сеть'), (r'XMLHttpRequest|WebSocket|EventSource|sendBeacon', 'сеть'), (r'\beval\s*\(|new\s+Function', 'исполнение строки'),
       (r'document\.(cookie|write)', 'cookie или document.write'), (r'importScripts|serviceWorker', 'служебный работник'),
       (r'geolocation|getUserMedia|clipboard\.read', 'доступ к устройству'), (r'\(\?<[=!]', 'просмотр назад в регулярке: старые телефоны не понимают'),
       (r'createElement\(\s*[\'"](?:script|iframe)', 'создаёт скрипт или рамку'), (r'https?://(?!www\.w3\.org/|xn--f1adebcpk\.xn--p1ai)', 'чужой адрес'),
       (r'(?:window|self|globalThis|document|top|parent)\s*\[', 'обращение к странице по имени в скобках'), (r'\batob\b|fromCharCode|\\x[0-9a-f]{2}|\\u00[0-7][0-9a-f]', 'спрятанный текст'),
       (r'\bconstructor\s*\(\s*[\'"]|\.constructor\b', 'исполнение строки'), (r'new\s+(?:Image|Worker|SharedWorker|RTCPeerConnection)\b', 'сеть или работник'),
       (r'(?:window|document|self|top)\.location\s*=|location\.(?:assign|replace|href\s*=)|window\.open\b', 'уводит на другую страницу'),
       (r'postMessage|\bparent\.|\btop\.', 'разговор с другим окном'), (r'[^\n]{3000}', 'строка длиннее 3000 знаков: код должен читаться')]


def ot(papka, put):
    """Куда ведёт относительный путь из папки"""
    ch = list(papka)
    for x in put.split('#')[0].split('?')[0].split('/'):
        if x == '..':
            ch = ch[:-1]
        elif x not in ('', '.'):
            ch.append(x)
    return '/'.join(ch)


def chistyi(t):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t)).strip()


for i, f in fajly.items():
    if i.startswith('ishodniki/') or not i.endswith(('.html', '.js', '.css', '.json', '.md')):
        continue
    try:
        t = f.read_text('utf-8')
    except UnicodeDecodeError:
        b(f'{i}: не UTF-8')
        continue
    if t.startswith('\ufeff'):
        b(f'{i}: лишний знак BOM в начале')
    for s in SLOVA:
        if i.endswith('.js') and s in (r'\bundefined\b', r'\bNaN\b'):
            continue
        if re.search(s, t):
            b(f'{i}: нашлось «{s}»')
    if i.endswith('.js'):
        for r, chto in KOD:
            if re.search(r, t):
                b(f'{i}: {chto}')
        for m in re.findall(r'''(?:from|import)\s*\(?\s*['"]([^'"\n]+)['"]''', t):
            if m.startswith('.'):
                q = ot(i.split('/')[:-1], m)
                if q not in fajly and q not in FAJLY:
                    b(f'{i}: нет файла {q}')
            elif m not in ('pdf-lib', '@pdf-lib/fontkit') and re.search(r'''from\s*['"]''' + re.escape(m), t):
                b(f'{i}: берёт код из «{m}»')
    if i.endswith('.css'):
        if re.search(r'url\(|@import|expression', t):
            b(f'{i}: в стилях ссылки на файлы')
        for sel in re.findall(r'(?:^|[{}])\s*([^{}@][^{}]*)\{', re.sub(r'/\*.*?\*/', '', t, flags=re.S)):
            for odin in sel.split(','):
                if not re.search(r'[.#](?!article\b|wrap\b)[a-z]', odin):
                    b(f'{i}: правило «{odin.strip()[:50]}» затронет весь сайт, нужен свой класс')
    if '—' in t and i.endswith('.js'):
        v(f'{i}: длинное тире, у нас короткое «–»')

SVOI_JS = {'../../js/stats.js', '../../js/pwa.js', '../../js/share-page.js'}
for p in sorted(novye):
    t = fajly[f'site/shablony/{p}/index.html'].read_text('utf-8')

    def r(s, f=0):
        return re.findall(s, t, f)
    adres = f'{DOMEN}shablony/{p}/'
    title = (r(r'<title>([^<]*)</title>') or [''])[0].replace(' | Книжкой', '')
    op = (r(r'<meta name="description" content="([^"]*)"') or [''])[0]
    if not 20 <= len(title) <= 65:
        b(f'{p}: title {len(title)} знаков, надо 20–65')
    if not 140 <= len(op) <= 160:
        b(f'{p}: описание {len(op)} знаков, надо 140–160')
    if len(r(r'<h1[ >]')) != 1:
        b(f'{p}: заголовок h1 должен быть один')
    if r(r'<link rel="canonical" href="([^"]*)"') != [adres]:
        b(f'{p}: canonical должен быть {adres}')
    dv = [k for k, n in Counter(r(r'\sid="([^"]+)"')).items() if n > 1]
    if dv:
        b(f'{p}: повторы id: {", ".join(dv[:5])}')
    if r(r'<(?:iframe|object|embed|form|base)\b'):
        b(f'{p}: рамки и формы не принимаем')
    if r(r'<[^>]*\son[a-z]+\s*='):
        b(f'{p}: обработчики прямо в разметке')
    if r(r'javascript:'):
        b(f'{p}: ссылка javascript:')
    if r(r'<meta[^>]+http-equiv|noindex'):
        b(f'{p}: запрет индексации или перенаправление')
    for a, telo in r(r'<script([^>]*)>(.*?)</script>', re.S):
        src = re.search(r'src="([^"]*)"', a)
        if src:
            if src[1] not in SVOI_JS and not (re.fullmatch(rf'\.\./\.\./js/{KLYUCH}-stranica\.js', src[1]) and 'site/' + src[1][6:] in fajly):
                b(f'{p}: чужой скрипт {src[1]}')
        elif 'importmap' in a:
            if re.sub(r'\s', '', telo) != re.sub(r'\s', '', IMPORTMAP):
                b(f'{p}: importmap изменён')
        elif 'application/ld+json' in a:
            try:
                json.loads(telo)
            except ValueError:
                b(f'{p}: данные для поиска (ld+json) не читаются')
        else:
            b(f'{p}: код прямо в странице')
    for u in SVOI_JS:
        if f'src="{u}"' not in t:
            b(f'{p}: пропал {u}')
    for u in r(r'\s(?:href|src)="([^"]*)"'):
        if u.startswith('#'):
            if len(u) > 1 and f'id="{u[1:]}"' not in t:
                b(f'{p}: якоря {u} на странице нет')
        elif u.startswith('data:image/svg+xml'):
            pass
        elif re.match(r'[a-z]+:|//', u):
            if not u.startswith((DOMEN, 'https://t.me/knizhkoy_bot')):
                b(f'{p}: чужой адрес {u}')
        else:
            q = ot(['shablony', p], u)
            if re.search(r'\.[a-z0-9]{2,12}$', q):
                if q not in fajly and 'site/' + q not in fajly and 'site/' + q not in FAJLY:
                    b(f'{p}: нет файла {q}')
            elif q.startswith('shablony/') and q.count('/') == 1 and q[9:] not in PAPKI | novye | RYADOM:
                b(f'{p}: нет страницы {q}')
    tekst = chistyi(re.sub(r'<(script|style)[^>]*>.*?</\1>', '', (r(r'<main.*?</main>', re.S) or [''])[0], flags=re.S))
    if len(tekst) < 2500:
        b(f'{p}: на странице мало текста без скрипта: {len(tekst)} знаков')
    if '—' in tekst:
        b(f'{p}: длинное тире в тексте, у нас короткое «–»')
    if '"' in tekst:
        v(f'{p}: прямые кавычки в тексте, нужны «ёлочки»')
    if 'Рядом:' not in tekst:
        b(f'{p}: нет строки «Рядом» со ссылками')
    pov = [k for k, n in Counter(x.strip() for x in re.split(r'(?<=[.!?])\s', tekst) if len(x) > 60).items() if n > 1]
    if pov:
        v(f'{p}: повторы предложений: {len(pov)}, первое: {pov[0][:80]}')
    for im in r(r'<img[^>]*>'):
        if not re.search(r'alt="[^"]{5,}"', im) or 'width=' not in im:
            b(f'{p}: у картинки нет alt или размеров: {im[:80]}')
    listy = sorted(x for x in fajly if x.startswith(f'pdf/{p}/'))
    for x in listy:
        if x.split('/')[-1] not in t:
            b(f'{p}: лист {x} не показан на странице')
    if not listy:
        v(f'{p}: листов для печати нет')
    v(f'{p}: «{title}», текста {len(tekst)} знаков, листов {len(listy)}')

def razmer(g):
    """Ширина и высота webp или jpg по заголовку"""
    if g[12:16] == b'VP8X':
        return 1 + int.from_bytes(g[24:27], 'little'), 1 + int.from_bytes(g[27:30], 'little')
    if g[12:16] == b'VP8 ':
        return int.from_bytes(g[26:28], 'little') & 0x3fff, int.from_bytes(g[28:30], 'little') & 0x3fff
    if g[12:16] == b'VP8L':
        n = int.from_bytes(g[21:25], 'little')
        return (n & 0x3fff) + 1, (n >> 14 & 0x3fff) + 1
    i = 2
    while g[:2] == b'\xff\xd8' and i + 9 < len(g):
        if g[i + 1] in (0xc0, 0xc1, 0xc2):
            return int.from_bytes(g[i + 7:i + 9], 'big'), int.from_bytes(g[i + 5:i + 7], 'big')
        i += 2 + int.from_bytes(g[i + 2:i + 4], 'big')
    return 0, 0


for p in sorted(novye):
    nado = {f'site/shablony/{p}/karta-{p}.webp': (480, 480), f'site/shablony/{p}/{p}.webp': (1200, 800), f'site/og/shablony-{p}.jpg': (1200, 630)}
    nado |= {f'site/shablony/{p}/{Path(x).stem}.webp': (480, 679) for x in fajly if x.startswith(f'pdf/{p}/')}
    for imya, r0 in nado.items():
        if imya not in fajly:
            b(f'{p}: нет картинки {imya}')
        elif razmer(fajly[imya].read_bytes()) != r0:
            b(f'{imya}: размер {razmer(fajly[imya].read_bytes())}, а нужен {r0}')


def norm(t):
    t = html.unescape(re.sub(r'<[^>]+>', '', str(t))).replace('\u00a0', ' ').replace('\u202f', ' ')
    return re.sub(r'^\d+[.)]\s*', '', re.sub(r'\s+', ' ', t).strip()).rstrip(' .').lower()


def schitat(s):
    """Только числа, скобки и + - * /"""
    dey = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv, ast.USub: operator.neg}

    def hod(u):
        if isinstance(u, ast.Constant) and type(u.value) in (int, float):
            return u.value
        if isinstance(u, ast.BinOp):
            return dey[type(u.op)](hod(u.left), hod(u.right))
        if isinstance(u, ast.UnaryOp):
            return dey[type(u.op)](hod(u.operand))
        raise ValueError
    if len(s) > 200:
        raise ValueError
    return hod(ast.parse(s, mode='eval').body)


zapiska = fajly['zapiska.md'].read_text('utf-8', 'replace') if 'zapiska.md' in fajly else ''
OSOBOE = re.compile(r'лекарств|таблетк|лечени|симптом|болезн|перв\w+ помощ|артериальн|диет|беременн|прививк|пособи[ейя]\b|пенси|налог|кредит|ипотек|вклад\w* в банк|зарплат|штраф|алимент|материнск\w+ капитал|страховк|осаго|банкрот|субсид|льгот', re.I)
osobye = []
for p in sorted(novye):
    t = fajly[f'site/shablony/{p}/index.html'].read_text('utf-8')
    glavnoe = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', (re.findall(r'<main.*?</main>', t, re.S) or [''])[0], flags=re.S)
    tekst = chistyi(glavnoe)
    shapka = ' '.join(re.findall(r'<title>([^<]*)|name="description" content="([^"]*)', t)[i][j] for i in range(len(re.findall(r'<title>([^<]*)|name="description" content="([^"]*)', t))) for j in (0, 1))
    if OSOBOE.search(shapka) or len(OSOBOE.findall(tekst)) > 5:
        osobye.append(p)
    voprosy = [norm(x) for x in re.findall(r'<(?:\w+)[^>]*\sdata-vopros\b[^>]*>(.*?)</(?:p|li|h3|h4|td|summary|legend|div)>', glavnoe, re.S)]
    skr = ''.join(f.read_text('utf-8', 'replace') for i, f in fajly.items() if i.startswith('site/js/') and i.endswith('.js'))
    imya = f'proverka/otvety-{p}.json'
    est = re.search(r'викторин|провер(?:ь|ьте) себя|\bтест(?:ы|ов)?\b|диктант|вычисли|\bреши(?:те)?\b|вопрос(?:ы|ов) с ответами', tekst, re.I)
    if est and not voprosy and 'генератор' not in zapiska.lower():
        b(f'{p}: на странице есть «{est[0]}», а вопросов с data-vopros нет: пометь каждый вопрос и заполни {imya}')
    if voprosy and imya not in fajly:
        b(f'{p}: вопросов {len(voprosy)}, а таблицы {imya} нет')
    if imya not in fajly:
        continue
    try:
        TO = json.loads(fajly[imya].read_text('utf-8'))
        assert isinstance(TO, list) and all(isinstance(x, dict) for x in TO)
    except (ValueError, AssertionError):
        b(f'{imya}: не читается, нужен список записей')
        continue
    vtab = [norm(x.get('vopros', '')) for x in TO]
    vse = norm(glavnoe) + ' ' + norm(skr)
    for x in sorted(set(voprosy) - set(vtab)):
        b(f'{p}: вопроса нет в таблице ответов: «{x[:70]}»')
    for x in sorted(set(vtab) - set(voprosy)):
        b(f'{p}: вопрос из таблицы на странице не найден: «{x[:70]}»')
    for x in TO:
        im = str(x.get('vopros', ''))[:60]
        o, w = norm(x.get('otvet', '')), norm(x.get('vtoroy', ''))
        if not o or not w:
            b(f'{p}: «{im}»: пустой ответ')
        elif o != w:
            b(f'{p}: «{im}»: ответы двух заходов разные: «{o[:40]}» и «{w[:40]}»')
        elif o not in vse:
            b(f'{p}: «{im}»: такого ответа на странице нет: «{o[:40]}»')
        if x.get('schet'):
            try:
                z = schitat(str(x['schet']))
                chisla = [float(k.replace(' ', '').replace(',', '.')) for k in re.findall(r'-?\d[\d ]*(?:,\d+)?', o.replace('−', '-'))]
                priblizhenno = re.search(r'≈|около|приблиз|округл', o + norm(im))
                if not any(abs(z - k) <= (0.5 if priblizhenno else 1e-6) for k in chisla):
                    b(f'{p}: «{im}»: по счёту {z:g}, а в ответе «{o[:40]}»')
            except (ValueError, KeyError, SyntaxError, ZeroDivisionError, RecursionError):
                b(f'{p}: «{im}»: schet не считается: {str(x["schet"])[:60]}')
        elif not str(x.get('istochnik', '')).strip():
            b(f'{p}: «{im}»: нет ни счёта, ни источника')
    v(f'{p}: вопросов с ответами {len(TO)}')

opisany = set()
for i in sorted(x for x in fajly if x.startswith('podklyuchenie/')):
    try:
        L = json.loads(fajly[i].read_text('utf-8'))
    except ValueError as e:
        b(f'{i}: не читается: {e}')
        continue
    for z in L:
        p = z.get('papka', '?')
        opisany.add(p)
        if p not in novye:
            b(f'{i}: папки {p} нет в пакете')
            continue
        t = fajly[f'site/shablony/{p}/index.html'].read_text('utf-8')
        kont = str(z.get('konteyner', ''))
        if not re.fullmatch(r'#[a-z][a-z0-9-]{2,30}', kont) or f'id="{kont[1:]}"' not in t:
            b(f'{i}: {p}: konteyner должен быть #<ключ> и найтись на странице')
        elif not any(f"gotovo('{kont[1:]}')" in f.read_text('utf-8', 'replace') for k, f in fajly.items() if k.startswith('site/js/')):
            b(f"{i}: {p}: скрипт страницы не вызывает gotovo('{kont[1:]}')")
        if re.search(r'[<>&\\`]', json.dumps({k: w for k, w in z.items() if k != 'proverka'}, ensure_ascii=False).replace('\\"', '<')):
            b(f'{i}: {p}: в строках есть < > & " или обратная черта')
        for pole, n in (('zaprosy', 2), ('sosedi', 2), ('poisk', 10), ('slova_listov', 5)):
            if len(z.get(pole, '')) < n:
                b(f'{i}: {p}: заполни {pole}')
        P4 = z.get('podborka', [])
        if len(P4) != 4 or P4[3] != 's' or f'pdf/{p}/{P4[0]}.pdf' not in fajly or len(P4[1]) > 45:
            b(f'{i}: {p}: podborka – [папка-лист без .pdf, название до 45 знаков, подпись, "s"]')
        for x in z.get('razdely', []):
            if len(x) != 4 or not re.fullmatch(r'[a-z0-9-]+', str(x[0])):
                b(f'{i}: {p}: раздел – [якорь, название, подпись, слова]: {str(x)[:60]}')
        for x in z.get('proverka', []):
            if x[0] not in ('zhdat', 'click', 'check', 'fill', 'selectOption') or not re.fullmatch(r'[#.\w\[\]="-]+(?: [#.\w\[\]="-]+)*', str(x[1])):
                b(f'{i}: {p}: шаг проверки не понят: {str(x)[:60]}')
        if not 5 <= len(z.get('nazvanie', '')) <= 40:
            b(f'{i}: {p}: nazvanie от 5 до 40 знаков')
        if not 3 <= len(z.get('podpis', '')) <= 34:
            b(f'{i}: {p}: podpis от 3 до 34 знаков')
        for pole in ('nazvanie', 'podpis', 'poisk', 'slova_listov'):
            if re.search(r'занят|подар|пример|с рисунками', z.get(pole, '').lower()):
                b(f'{i}: {p}: в «{pole}» слово, которое ломает поиск (занятие, подарок, пример, с рисунками)')
        for x in z.get('razdely', []):
            if f'id="{x[0]}"' not in t:
                b(f'{i}: {p}: нет якоря {x[0]}')
            if len(x[1]) > 40:
                b(f'{i}: {p}: название раздела длиннее 40 знаков: {x[1]}')
        for x in z.get('sosedi', []):
            if x not in PAPKI | novye | RYADOM:
                b(f'{i}: {p}: соседа {x} на сайте нет')
for p in sorted(novye - opisany):
    b(f'{p}: страница не описана в podklyuchenie')

for x in beda:
    print('ОШИБКА  ', x)
for x in vzglyad:
    print('ВЗГЛЯНУТЬ', x)
for p in osobye:
    print('ПРОСМОТР', f'{p}: тема особая (здоровье, помощь, деньги, законы), до сайта её читает человек')
print(f'страниц {len(novye)}, файлов {len(fajly)}, ошибок {len(beda)}')
sys.exit(1 if beda else 2 if osobye else 0)

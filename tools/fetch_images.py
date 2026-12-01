"""Скачивает картинки из data.json в img/w/ (ч/б превью ≤800px → img.src, цветная ≤1600px → img.full).
Источник: img.wiki = "en:Title" / "ru:Title" — главная картинка статьи Википедии (PageImages API);
или img.file — имя файла на Wikimedia Commons. Запускается в GitHub Actions (.github/workflows/images.yml)."""
import hashlib, io, json, sys, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data.json'
OUT = ROOT / 'img' / 'w'
UA = 'summa-technologiae-companion/1.0 (https://github.com/samvelkoch/summa-technologiae)'


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def resolve(im: dict) -> tuple[str, str]:
    """→ (url картинки, url страницы-источника)."""
    if im.get('wiki'):
        lang, title = im['wiki'].split(':', 1)
        q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'pageimages', 'piprop': 'original|thumbnail',
                                    'pithumbsize': 1600, 'redirects': 1, 'titles': title})
        pages = json.loads(get(f'https://{lang}.wikipedia.org/w/api.php?{q}'))['query']['pages']
        for pg in pages.values():
            src = (pg.get('thumbnail') or pg.get('original') or {}).get('source')
            if src:
                return src, f'https://{lang}.wikipedia.org/wiki/' + urllib.parse.quote(pg['title'].replace(' ', '_'))
        raise LookupError('no page image for ' + im['wiki'])
    name = im['file'].replace(' ', '_')
    return ('https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(name) + '?width=1600',
            'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(name))


def items(d: dict):
    for s in d.get('world', []):
        for it in s['items']:
            if it.get('img'):
                yield it['img']
    for p in d.get('people', []):
        if p.get('img'):
            yield p['img']


def main() -> int:
    d = json.loads(DATA.read_text(encoding='utf-8'))
    (OUT / 'full').mkdir(parents=True, exist_ok=True)
    changed, failed = False, []
    for im in items(d):
        key = im.get('wiki') or im.get('file')
        if not key:
            continue
        slug = hashlib.sha1(key.encode()).hexdigest()[:12] + '.jpg'
        dst, big = OUT / slug, OUT / 'full' / slug
        if not dst.exists() or not big.exists() or not im.get('page'):
            try:
                url, page = resolve(im)
                pic = ImageOps.exif_transpose(Image.open(io.BytesIO(get(url))))
                g = pic.convert('L'); g.thumbnail((800, 800)); g.save(dst, 'JPEG', quality=76, optimize=True, progressive=True)
                c = pic.convert('RGB'); c.thumbnail((1600, 1600)); c.save(big, 'JPEG', quality=82, optimize=True, progressive=True)
                im['page'] = page; im.setdefault('credit', 'Википедия' if im.get('wiki') else 'Wikimedia Commons')
                changed = True
                print('ok  ', key, c.size)
                time.sleep(0.5)
            except Exception as e:  # noqa: BLE001 — логируем и идём дальше
                failed.append(key); print('FAIL', key, repr(e)); continue
        for k, v in (('src', 'img/w/' + slug), ('full', 'img/w/full/' + slug)):
            if im.get(k) != v:
                im[k] = v; changed = True
    if changed:
        DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('failed:', failed)
    return 0


if __name__ == '__main__':
    sys.exit(main())

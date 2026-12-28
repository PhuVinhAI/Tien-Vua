"""Package only the checked-in delivery list. Never collect workspace state."""
import hashlib, json, re, sys, zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'package.json').read_text(encoding='utf-8'))['version']
tag = 'v' + (version[:-4] if version.endswith('.0.0') else version)
if not re.fullmatch(r'v[0-9]+(?:[.][0-9]+){0,2}(?:-[a-zA-Z0-9.-]+)?', tag):
    sys.exit('Phiên bản không hợp lệ.')
target = root / 'artifacts' / tag
target.mkdir(parents=True, exist_ok=True)
archive = target / ('Tien-Vua-Project-' + tag + '.zip')
prefix = 'Tien-Vua-' + tag + '/'
paths = [p.strip() for p in (root/'tools/files.txt').read_text(encoding='utf-8').splitlines() if p.strip()]
dist = root / 'dist'
for asset in dist.rglob('*'):
    if asset.is_symlink():
        sys.exit('Liên kết không hợp lệ ' + str(asset))
    if asset.is_file():
        name = asset.relative_to(root).as_posix()
        if name not in ('dist/index.html', 'dist/THIRD-PARTY.txt') and not re.fullmatch(
            r'dist/assets/[-a-zA-Z0-9_.]+[.](?:js|css|svg|ttf|png|webp|woff2)', name
        ):
            sys.exit('Xét duyệt tệp web mới ' + name)
        paths.append(name)
if len(set(paths)) != len(paths):
    sys.exit('Danh sách tệp bị trùng.')
payload = {}
for name in sorted(paths):
    src = root / name
    if Path(name).is_absolute() or root not in src.parents or not src.is_file() or src.resolve() != src or '..' in src.parts:
        sys.exit('Kiểm tra lại đường dẫn ' + name)
    if any(p in {'.git','.openai','node_modules','.env','artifacts','.build'} or p.startswith('.env.') for p in Path(name).parts):
        sys.exit('Tệp riêng tư hoặc thư mục tạm ' + name)
    payload[name] = src.read_bytes()
html = payload['dist/index.html'].decode()
refs = re.findall(r'(?:href|src)="[.]/(assets/[^"]+)"', html)
if not refs or any('dist/' + ref not in payload for ref in refs):
    sys.exit('Thiếu tệp của ứng dụng web.')
if not any(k.startswith('dist/assets/bot.worker-') for k in payload):
    sys.exit('Thiếu Web Worker.')
digest = lambda b: hashlib.sha256(b).hexdigest()
payload['SHA256SUMS'] = ''.join(digest(data)+'  '+key+'\n' for key,data in payload.items()).encode()
staged = archive.with_suffix('.zip.tmp')
with zipfile.ZipFile(staged,'w') as z:
    for key,data in payload.items():
        item=zipfile.ZipInfo(prefix+key, (2026,1,1,0,0,0))
        item.create_system=3
        item.external_attr=0o100644 << 16
        z.writestr(item,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
with zipfile.ZipFile(staged) as z:
    if z.testzip() is not None or any(z.read(prefix+k)!=v for k,v in payload.items()):
        sys.exit('Lỗi xác minh ZIP.')
staged.replace(archive)
print('ZIP ',digest(archive.read_bytes()))
print(archive)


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
paths.append('dist/server/index.js')
if len(set(paths)) != len(paths):
    sys.exit('Danh sách tệp bị trùng.')
# Catch new modules left out of the handoff. Never include an unreviewed file automatically.
required = {'.ts', '.vue', '.json', '.css', '.svg', '.sql', '.py', '.mts', '.md', '.html', '.png', '.webp', '.ttf', '.woff2', '.webmanifest'}
manifest = set(paths)
missing = sorted(
    p.relative_to(root).as_posix()
    for folder in ('src', 'server', 'studio', 'tests', 'tools', 'docs', 'drizzle', 'public')
    for p in (root / folder).rglob('*')
    if p.is_file() and p.suffix in required and p.relative_to(root).as_posix() not in manifest
)
if missing:
    sys.exit('Kiểm tra tệp nguồn ngoài tools/files.txt trước khi đóng gói.\n' + '\n'.join(missing))
payload = {}
for name in sorted(paths):
    src = root / name
    if Path(name).is_absolute() or root not in src.parents or not src.is_file() or src.resolve() != src or '..' in src.parts:
        sys.exit('Kiểm tra lại đường dẫn ' + name)
    if any(p in {'.git','.openai','node_modules','.env','artifacts','.build'} or p.startswith('.env.') for p in Path(name).parts):
        sys.exit('Tệp riêng tư hoặc thư mục tạm ' + name)
    payload[name] = src.read_bytes()
web = root / '.build' / 'web'
for asset in web.rglob('*'):
    if asset.is_symlink():
        sys.exit('Liên kết không hợp lệ ' + str(asset))
    if asset.is_file():
        name = 'dist/client/'+asset.relative_to(web).as_posix()
        if name not in ('dist/client/index.html','dist/client/THIRD-PARTY.txt',
                         'dist/client/tien-vua.webmanifest', 'dist/client/crown-180.png',
                         'dist/client/crown-192.png', 'dist/client/crown-512.png') and not re.fullmatch(
            r'dist/client/assets/[-a-zA-Z0-9_.]+[.](?:js|css|svg|ttf|png|webp|woff2)', name
        ):
            sys.exit('Xét duyệt tệp web mới ' + name)
        payload[name] = asset.read_bytes()
html = payload['dist/client/index.html'].decode()
refs = re.findall(r'(?:href|src)="[.]/(assets/[^"]+)"', html)
if not refs or any('dist/client/' + ref not in payload for ref in refs):
    sys.exit('Thiếu tệp của ứng dụng web.')
if not any(k.startswith('dist/client/assets/bot.worker-') for k in payload):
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


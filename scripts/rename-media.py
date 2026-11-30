"""One-time copy of renamed media to their new names on media.betterframes.dev.

    python3 scripts/rename-media.py            Print the plan. Makes no network calls.
    python3 scripts/rename-media.py --apply    Copy each file and switch its manifest URL.

The study leftover rename gave the recorded films' posters and the Base44 cut's clips new lookup
names, but their files are still uploaded under the old ones. For each such entry this downloads the current file, checks its SHA-256,
uploads the same bytes under the new name, confirms the public hostname serves them, and only then
switches the URL in data/preview-media.json, as scripts/publish-previews.py does. The old objects
stay in place. Delete this script once it has run.
"""
import concurrent.futures
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'data/preview-media.json'
BUCKET = 'betterframes-previews'
ORIGIN = 'https://media.betterframes.dev'
TYPES = {'.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4'}
CACHE = 'public, max-age=31536000, immutable'
HEADERS = {'User-Agent': 'BetterFrames-MediaPublisher/1.0'}


def expected(logical, record):
    # Film poster names already carry a hash of every width in the set.
    if logical.startswith('/film-posters/'):
        return ORIGIN + logical
    stem, ext = os.path.splitext(logical)
    return f'{ORIGIN}{stem}.{record["sha256"][:20]}{ext}'


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=60) as response:
        return response.read(), response.headers.get_content_type()


def copy(logical, record):
    target = expected(logical, record)
    ext = os.path.splitext(logical)[1]
    data, _ = fetch(record['url'])
    if hashlib.sha256(data).hexdigest() != record['sha256']:
        raise RuntimeError(f'{logical}: current file does not match its recorded SHA-256')
    with tempfile.NamedTemporaryFile(suffix=ext) as tmp:
        tmp.write(data)
        tmp.flush()
        key = target[len(ORIGIN) + 1:]
        command = ['wrangler', 'r2', 'object', 'put', f'{BUCKET}/{key}', '--remote',
                   '--file', tmp.name, '--content-type', TYPES[ext], '--cache-control', CACHE]
        for attempt in range(3):
            run = subprocess.run(command, capture_output=True, text=True)
            if run.returncode == 0:
                break
            if attempt == 2:
                raise RuntimeError(f'{logical}: upload failed: {run.stderr[-800:]}')
            time.sleep(2 ** attempt)
    for attempt in range(5):
        served, kind = fetch(target)
        if kind == TYPES[ext] and hashlib.sha256(served).hexdigest() == record['sha256']:
            return target
        time.sleep(2 ** attempt)
    raise RuntimeError(f'{logical}: {target} does not serve the uploaded file')


def main():
    manifest = json.loads(MANIFEST.read_text())
    todo = [(logical, record) for logical, record in manifest.items() if record['url'] != expected(logical, record)]
    if '--apply' not in sys.argv:
        print(f'{len(todo)} of {len(manifest)} media files need a copy under their new name (dry run, nothing sent).')
        for logical, record in todo[:3]:
            print(f'  {record["url"]}\n    -> {expected(logical, record)}')
        return
    lock = threading.Lock()
    done = 0

    def work(item):
        nonlocal done
        logical, record = item
        url = copy(logical, record)
        with lock:
            manifest[logical]['url'] = url
            done += 1
            if done % 50 == 0 or done == len(todo):
                MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + '\n')
                print(f'{done}/{len(todo)} copied')

    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(work, todo))
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + '\n')
    print('All renamed media now resolve under their new names.')


if __name__ == '__main__':
    main()

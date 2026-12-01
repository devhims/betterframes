"""Publish rendered media with Wrangler and record the verified URLs for offline builds."""
import argparse
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
import urllib.request
import fcntl

ROOT = Path(__file__).resolve().parents[1]
RENDERS = ROOT / ".private/preview-renders"
MANIFEST = ROOT / "data/preview-media.json"
BUCKET = "betterframes-previews"
ORIGIN = "https://media.betterframes.dev"
TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4"}
CACHE = "public, max-age=31536000, immutable"


def publish(file, previous):
    data = file.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    path = file.relative_to(RENDERS)
    # Film poster names already carry a content hash shared by all widths.
    key = path.as_posix() if path.parts[0] == "film-posters" else path.with_name(f"{file.stem}.{digest[:20]}{file.suffix}").as_posix()
    record = {"url": f"{ORIGIN}/{key}", "sha256": digest}
    if previous and previous["sha256"] == digest and previous["url"] == record["url"]:
        return previous
    if file.suffix == ".mp4":
        info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=nb_frames,r_frame_rate", "-of", "json", file])
        stream = json.loads(info)["streams"][0]
        n, d = map(int, stream["r_frame_rate"].split("/"))
        record.update(frames=int(stream["nb_frames"]), fps=n / d)
    command = ["wrangler", "r2", "object", "put", f"{BUCKET}/{key}", "--remote",
        "--file", str(file), "--content-type", TYPES[file.suffix], "--cache-control", CACHE]
    for attempt in range(3):
        run = subprocess.run(command, capture_output=True, text=True)
        if run.returncode == 0:
            break
        if attempt == 2:
            raise RuntimeError(f"Upload failed for {path}: {run.stderr[-800:]}")
        time.sleep(2 ** attempt)
    # Only switch catalog URLs once the public hostname serves the exact file.
    for attempt in range(5):
        try:
            request = urllib.request.Request(record["url"], headers={"User-Agent": "BetterFrames-MediaPublisher/1.0"})
            with urllib.request.urlopen(request, timeout=30) as response:
                if response.headers.get_content_type() != TYPES[file.suffix] or hashlib.sha256(response.read()).hexdigest() != digest:
                    raise ValueError(f"Unexpected public content for {path}")
            return record
        except (OSError, ValueError):
            if attempt == 4:
                raise
            time.sleep(2 ** attempt)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--files", nargs="+", metavar="FILENAME",
                        help="Publish only these files from component-previews")
    args = parser.parse_args()
    if args.files:
        files = []
        for name in args.files:
            if not re.fullmatch(r"[a-z0-9-]+\.(?:mp4|png|jpg)", name):
                parser.error(f"Invalid component preview filename: {name}")
            file = RENDERS / "component-previews" / name
            if not file.is_file() or file.is_symlink():
                parser.error(f"Missing component preview: {name}")
            files.append(file)
    else:
        files = sorted(file for folder in ("component-previews", "component-review/clips", "film-previews", "film-card-previews",
                "component-posters", "film-posters", "reference-films")
            for file in (RENDERS / folder).glob("*") if file.is_file() and not file.is_symlink()
            and re.fullmatch(r"[a-zA-Z0-9_-]+(?:\.[0-9a-f]{20})?(?:\.[0-9]+)?\.(?:mp4|png|jpg|webp)", file.name))
    if not files:
        raise SystemExit(f"No rendered previews in {RENDERS}")
    with (RENDERS / ".publish.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
        changed = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            tasks = {}
            for file in files:
                path = "/" + file.relative_to(RENDERS).as_posix()
                tasks[pool.submit(publish, file, manifest.get(path))] = path
            for count, result in enumerate(concurrent.futures.as_completed(tasks), 1):
                path = tasks[result]
                try:
                    entry = result.result()
                except Exception:
                    for pending in tasks:
                        pending.cancel()
                    raise
                changed += manifest.get(path) != entry
                manifest[path] = entry
                if count % 50 == 0:
                    print(f"Checked {count}/{len(files)}", flush=True)
        if not changed:
            print(f"All {len(manifest)} published previews are current.")
            return
        with tempfile.NamedTemporaryFile(mode="w", dir=MANIFEST.parent, delete=False) as tmp:
            json.dump(manifest, tmp, indent=2, sort_keys=True)
            tmp.write("\n")
        os.chmod(tmp.name, 0o644)
        os.replace(tmp.name, MANIFEST)
        print(f"Published {changed} updated previews. Manifest covers {len(manifest)} files.")


if __name__ == "__main__":
    main()

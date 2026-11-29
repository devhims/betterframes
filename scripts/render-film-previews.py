"""Render continuous opening clips from catalog films into the ignored media cache."""
import argparse
import concurrent.futures
import csv
import json
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".private/preview-renders/film-previews"
# Catalog cards show clips at roughly 300-400 CSS pixels. A 480p cut keeps them sharp on
# high-density screens at about a quarter of the 720p bytes, so previews start sooner.
CARDS = ROOT / ".private/preview-renders/film-card-previews"
CARD_ARGS = ["-vf", "scale=-2:480,fps=24", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
    "-maxrate", "650k", "-bufsize", "1300k", "-g", "48", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart"]
SECONDS = 8
WATCH_PAGE_ONLY = set(json.loads((ROOT / "data/film-playback.json").read_text())["watchPageOnly"])


def sources():
    with (ROOT / "data/films.csv").open() as stream:
        for row in csv.DictReader(stream):
            url = row["youtube_url"]
            film_id = parse_qs(urlsplit(url).query)["v"][0]
            if not re.fullmatch(r"[\w-]{11}", film_id):
                raise ValueError("Invalid catalog ID: " + film_id)
            if film_id not in WATCH_PAGE_ONLY:
                yield film_id, url
    for film in json.loads((ROOT / "public/registry/reviewed-films.json").read_text()):
        if film.get("video") and film["components"]:
            yield film["id"], ROOT / "public" / film["video"].lstrip("/")


def render(job):
    film_id, source = job
    target = OUT / (film_id + ".mp4")
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        if isinstance(source, str):
            # Fetch only the opening of the published film, with anonymous access.
            subprocess.run(["yt-dlp", "--ignore-config", "--no-playlist", "--no-progress",
                "--no-warnings", "--socket-timeout", "20", "--retries", "1",
                "--extractor-retries", "1", "--download-sections", "*0-8",
                "-f", "bestvideo[height<=720][ext=mp4]/bestvideo[height<=720]/best[height<=720]",
                "-o", tmp + "/source.%(ext)s", source], check=True, timeout=120,
                stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            source, = Path(tmp).glob("source.*")
        result = Path(tmp) / "clip.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(source), "-t", str(SECONDS),
            "-map", "0:v:0", "-an", "-vf", "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
            "-c:v", "libx264", "-threads", "2", "-crf", "21", "-preset", "veryfast",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(result)], check=True, timeout=120)
        result.replace(target)
    render_card(target)
    print(film_id, flush=True)


def render_card(clip):
    """Derive the card-sized cut from the 720p opening clip."""
    with tempfile.TemporaryDirectory(dir=CARDS) as tmp:
        result = Path(tmp) / "card.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(clip), *CARD_ARGS, str(result)],
            check=True, timeout=120)
        result.replace(CARDS / clip.name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Re-render specific films. By default, render missing clips.")
    parser.add_argument("--source-dir", type=Path, help="Directory of original films named <catalog-id>.mp4")
    parser.add_argument("--cards-only", action="store_true", help="Only derive missing card cuts from rendered clips")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    CARDS.mkdir(parents=True, exist_ok=True)
    if args.cards_only:
        clips = [clip for clip in sorted(OUT.glob("*.mp4"))
            if (not args.ids or clip.stem in args.ids) and (args.ids or not (CARDS / clip.name).exists())]
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            for clip, _ in zip(clips, pool.map(render_card, clips)):
                print(clip.stem, flush=True)
        return
    catalog = dict(sources())
    unknown = set(args.ids) - catalog.keys()
    if unknown:
        parser.error("Unavailable film IDs: " + ", ".join(sorted(unknown)))
    jobs = []
    for film_id, source in catalog.items():
        if (args.ids and film_id not in args.ids) or (not args.ids and (OUT / (film_id + ".mp4")).exists()):
            continue
        local = args.source_dir and args.source_dir / (film_id + ".mp4")
        jobs.append((film_id, local if local and local.is_file() else source))
    failed = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        tasks = {pool.submit(render, job): job[0] for job in jobs}
        for task in concurrent.futures.as_completed(tasks):
            try:
                task.result()
            except (OSError, ValueError, subprocess.SubprocessError) as error:
                film_id = tasks[task]
                failed.append(film_id)
                # Downloader diagnostics can contain signed media URLs.
                detail = type(error).__name__
                if isinstance(error, subprocess.CalledProcessError) and error.stderr:
                    message = error.stderr.decode(errors="replace").strip().splitlines()
                    if message:
                        detail = re.sub(r"https?://\S+", "[URL]", message[-1])[:300]
                print(f"{film_id}: {detail}", flush=True)
    if failed:
        raise SystemExit("Failed films: " + ", ".join(sorted(failed)))


if __name__ == "__main__":
    main()

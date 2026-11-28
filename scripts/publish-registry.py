"""Sync the reviewed Free registry to the same R2 bucket as the previews."""
import concurrent.futures
import json
import re
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/r"
BUCKET = "betterframes-component-previews"
ORIGIN = "https://media.betterframes.dev/r/"
INDEX = "registry.json"


def remote(name, method="GET"):
    request = urllib.request.Request(ORIGIN + name, method=method, headers={
        "User-Agent": "BetterFrames-RegistryPublisher/1.0", "Cache-Control": "no-cache",
    })
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return None
        raise


def registry_ids(index):
    if index["name"] != "@betterframes":
        raise ValueError("Expected the public Better Frames registry")
    ids = [entry["name"] for entry in index["items"]]
    if not ids or len(set(ids)) != len(ids) or "registry" in ids:
        raise ValueError("Invalid public registry index")
    return set(ids)


def publish(name, data):
    method = "HEAD" if data is None else "GET"
    if remote(name, method) == data:
        return
    key = f"{BUCKET}/r/{name}"
    if data is None:
        subprocess.run(["wrangler", "r2", "object", "delete", key, "--remote"], check=True)
    else:
        subprocess.run(["wrangler", "r2", "object", "put", key, "--remote", "--pipe",
                        "--content-type", "application/json", "--cache-control", "no-store"],
                       input=data, check=True)
    for delay in [0, 1, 2, 4, 8]:
        time.sleep(delay)
        if remote(name, method) == data:
            return
    raise RuntimeError(f"Media host did not serve the expected release for {name}")


def main():
    tiers = json.loads((ROOT / "data/component-tiers.json").read_bytes())
    index = (OUTPUT / INDEX).read_bytes()
    current = registry_ids(json.loads(index))
    previous = remote(INDEX)
    old = registry_ids(json.loads(previous)) if previous is not None else set()
    # The tier snapshot retains historical IDs, including items from interrupted publishes.
    known = old | set(tiers) | set(json.loads((ROOT / "data/component-archive.json").read_bytes()))
    if any(not re.fullmatch(r"[a-z0-9-]+", slug) or slug == "registry" for slug in known | current):
        raise ValueError("Unexpected component name")
    if any(tiers.get(slug) != "free" for slug in current):
        raise ValueError("Public installers must all be Free in this release")
    items = {}
    for slug in sorted(current):
        name = slug + ".json"
        data = (OUTPUT / name).read_bytes()
        if json.loads(data)["name"] != slug:
            raise ValueError(f"Incorrect installer at {name}")
        items[name] = data
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(lambda slug: publish(slug + ".json", None), sorted(known - current)))
        list(pool.map(publish, items, items.values()))
    publish(INDEX, index)
    print(f"Verified {len(items)} Free installers and {INDEX} at {ORIGIN}")


if __name__ == "__main__":
    main()

"""Verify the reviewed index against pinned GitHub archives. No extraction or execution.
Usage: python scripts/check-atlas.py [directory containing OWNER_REPO.tgz files]
"""
import hashlib
import json
from pathlib import Path
import re
import sys
import tarfile
import tempfile
from urllib.request import urlopen
from urllib.parse import quote

snapshot = json.loads((Path(__file__).resolve().parents[1] / "docs/data/atlas.json").read_text(encoding="utf8"))
def read_url(url, limit):
    with urlopen(url, timeout=120) as response:
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError("File too large")
    return data

def check(ref, folder, collected):
    repo, sha = ref["repo"], ref["sha"]
    if not re.fullmatch(r"[-.\w]+/[-.\w]+", repo) or not re.fullmatch("[a-f0-9]{40}", sha):
        raise ValueError("Bad pin")
    path = folder / (repo.replace("/", "_") + ".tgz")
    if not path.exists():
        path.write_bytes(read_url(f"https://codeload.github.com/{repo}/tar.gz/{sha}", 155_000_000))
    pending = {x[3]: x for x in collected}
    with tarfile.open(path, "r|gz") as archive:
        for entry in archive:
            root, _, name = entry.name.partition("/")
            if name not in pending:
                continue
            if not root.endswith("-"+sha) or not entry.isfile() or entry.size > 80000:
                raise ValueError(name)
            text = archive.extractfile(entry).read().decode("utf-8-sig").replace("\r\n","\n")
            skill, _, _, _, headings, steps, chars, digest = pending.pop(name)
            body = re.split(r"^---\s*\n", text, flags=re.M, maxsplit=2)[2]
            norm = re.sub(r"\s+", " ", body.lower().replace(skill, "")).strip()
            actual = hashlib.sha256(norm.encode()).hexdigest()[:24]
            if actual != digest or len(body) != chars or len(re.findall(r"^#{1,4}\s+\S",body,re.M)) != headings or len(re.findall(r"^(?:\d+[.)] |\x60{3}|[-*] |\|[^|]+\|)",body,re.M)) != steps:
                raise ValueError("Content mismatch " + name)
    if pending:
        raise ValueError(list(pending)[:5])
    print(repo, len(collected))

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(sys.argv[1]) if len(sys.argv)>1 else Path(tmp)
    for k, ref in enumerate(snapshot["refs"]):
        items = [x for x in snapshot["items"] if x[2]==k]
        if items:
            check(ref, folder, items)
    local = folder / "HowToCook.json"
    cache = json.loads(local.read_text(encoding="utf8")) if local.is_file() else None
    for en, zh, k, path in snapshot["cooking"]:
        ref = snapshot["refs"][k]
        if ref["repo"]!="Anduin2017/HowToCook" or not path.startswith("dishes/"):
            raise ValueError("Invalid recipe")
        if cache and cache[0]["sha"]==ref["sha"]:
            text = cache[1][path]
        else:
            url = "https://raw.githubusercontent.com/"+ref["repo"]+"/"+ref["sha"]+"/"+quote(path)
            text = read_url(url, 33000).decode("utf-8-sig")
        if '## 操作' not in text or '## 计算' not in text or len(text)<350 or Path(path).stem!=zh:
            raise ValueError(zh)
    print(len(snapshot["items"]), "skill documents verified,", len(snapshot["cooking"]), "recipe documents verified")

"""Verify the catalog and print the exact subjects to sign."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
MANIFEST = DOCS / "assets/spartan/procedencia.json"


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest["schema_version"] != 1 or manifest["project"] != "Spartan Suite":
        raise SystemExit("Unexpected project or schema")
    if manifest["issuer_repository"] != "luisrc722/luisrc722.github.io":
        raise SystemExit("Unexpected issuer repository")

    expected = {
        path.relative_to(DOCS).as_posix()
        for path in (DOCS / "assets/spartan").glob("*.webp")
    } | {"assets/spartan-hud.png", "assets/spartan-workshop.png"}
    paths = [image["path"] for image in manifest["images"]]
    if set(paths) != expected or len(paths) != len(expected):
        raise SystemExit("The manifest must cover each catalog image exactly once")

    for image in manifest["images"]:
        file = DOCS / image["path"]
        if file.is_symlink() or not file.is_file() or sha256(file) != image["sha256"]:
            raise SystemExit(f"Image digest mismatch: {image['path']}")
        print(f"{image['sha256']}  {file.relative_to(ROOT).as_posix()}")
    print(f"{sha256(MANIFEST)}  {MANIFEST.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()

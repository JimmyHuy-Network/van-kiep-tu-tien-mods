"""Validate the committed V8 build and both Build ZIPs without modifying the checkout."""

import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
MOD = "ho_tro_tan_thu_tm_v8"
MOD_DIR = Path("mods") / MOD


def field(manifest, key):
    match = re.search(rf"^{re.escape(key)}:[ \t]*([^\r\n]+)$", manifest, re.MULTILINE)
    if not match:
        raise SystemExit(f"FAIL: mod.yaml thiếu {key}")
    return match.group(1).strip().strip("\"'")



def check_zip(mod_id):
    mod_dir = ROOT / "mods" / mod_id
    artifact = json.loads((ROOT / "versions.json").read_text(encoding="utf-8"))["mods"][mod_id]
    with zipfile.ZipFile(ROOT / artifact["zip"]) as archive:
        names = archive.namelist()
        if sorted(names) != sorted(artifact["files"]):
            raise SystemExit(f"FAIL: nội dung ZIP {mod_id} không khớp metadata")
        for name in names:
            entry = archive.read(name)
            if hashlib.sha256(entry).hexdigest() != artifact["files"][name]:
                raise SystemExit(f"FAIL: SHA-256 sai trong ZIP {mod_id}: {name}")
            if entry != (mod_dir / name).read_bytes():
                raise SystemExit(f"FAIL: ZIP {mod_id} không khớp mã đã commit: {name}")

def main():
    # The release check is read-only; do not invoke the packager without --kiem.
    subprocess.run([sys.executable, "tools/phat_hanh.py", "--kiem"], cwd=ROOT, check=True)
    source = ROOT / MOD_DIR / "main.js"
    manifest = (ROOT / MOD_DIR / "mod.yaml").read_text(encoding="utf-8")
    version = field(manifest, "version")
    game = field(manifest, "game_version")
    if field(manifest, "id") != MOD or field(manifest, "script") != "main.js":
        raise SystemExit("FAIL: manifest V8 có id hoặc script không đúng")
    artifact = json.loads((ROOT / "versions.json").read_text(encoding="utf-8"))["mods"][MOD]
    if artifact["version"] != version or artifact["zip"] != f"dist/{MOD}.zip":
        raise SystemExit("FAIL: manifest V8 không khớp metadata trong versions.json")

    with tempfile.TemporaryDirectory(prefix="v8-build-check-") as directory:
        disposable = Path(directory)
        shutil.copytree(ROOT / "tools/htt_v8", disposable / "tools/htt_v8")
        shutil.copytree(ROOT / MOD_DIR, disposable / MOD_DIR)
        (disposable / "shared").mkdir()
        shutil.copy(ROOT / "shared/build-ownership.js", disposable / "shared")
        (disposable / "data").mkdir()
        shutil.copy(ROOT / "data/build-mauV2.json", disposable / "data")
        generated = disposable / MOD_DIR / "main.js"
        subprocess.run([sys.executable, "tools/htt_v8/dung.py"], cwd=disposable, check=True)
        if generated.read_bytes() != source.read_bytes():
            raise SystemExit("FAIL: dựng lại V8 không khớp main.js đã commit")
        subprocess.run(["node", "--check", str(generated)], check=True)

    for mod_id in (MOD, "ho_dao_build"):
        check_zip(mod_id)
    print(f"PASS: dựng lại xác định, cú pháp và ZIP V8 {version} (game khai báo: {game})")


if __name__ == "__main__":
    main()

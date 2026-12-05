#!/usr/bin/env python3
"""Renames the Android package com.hunter.arisesolo -> com.couchlabs.grolo
in every place it is used. Keeps Windows (CRLF) line endings. Backs up first."""
import os, shutil

PAIRS = [
    (b"com.hunter.arisesolo", b"com.couchlabs.grolo"),   # package / class names
    (b"com/hunter/arisesolo", b"com/couchlabs/grolo"),   # java folder paths
]
FILES = [".github/workflows/build.yml", "www/app.js", "capacitor.config.json"]
EXPECTED = {".github/workflows/build.yml": 81, "www/app.js": 6, "capacitor.config.json": 1}

missing = [f for f in FILES if not os.path.isfile(f)]
if missing:
    raise SystemExit("Run this from the project root. Missing: " + ", ".join(missing))

new_data, total = {}, 0
for f in FILES:
    data = open(f, "rb").read()
    n = sum(data.count(old) for old, _ in PAIRS)
    for old, new in PAIRS:
        data = data.replace(old, new)
    left = b"hunter.arisesolo" in data or b"hunter/arisesolo" in data
    print(f"{f}: {n} replaced (expected {EXPECTED[f]})" + ("  LEFTOVERS!" if left else ""))
    if left:
        raise SystemExit("Some old names are still present. Nothing was changed.")
    new_data[f] = data
    total += n

bk = os.path.join(".edit_backups", "rename_package")
for f in FILES:
    os.makedirs(os.path.join(bk, os.path.dirname(f)), exist_ok=True)
    shutil.copy2(f, os.path.join(bk, f))
for f, data in new_data.items():
    open(f, "wb").write(data)

print(f"\nDone: {total} replacements. Backup of the originals is in {bk}")
print("Next: push.bat, wait for the build, then install the new app.")
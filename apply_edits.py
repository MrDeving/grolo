#!/usr/bin/env python3
"""
apply_edits.py - applies SEARCH/REPLACE edit blocks to your project files.

USAGE (run from the project root, next to www/ and .github/)
  python apply_edits.py            read the edits from your clipboard
                                   (falls back to edits.txt next to this script)
  python apply_edits.py file.txt   read the edits from a file
  python apply_edits.py --yes      skip the confirmation question
  python apply_edits.py --dry      only check the edits, change nothing
  python apply_edits.py --undo     restore the files from the last backup
  python apply_edits.py --once     apply one block and close (no "next edit" prompt)

FORMAT
  === FILE: www/app.js
  <<<<<<< SEARCH
  old code (must match exactly ONE place in the file)
  =======
  new code
  >>>>>>> REPLACE

  Empty SEARCH + file doesn't exist yet -> the file is created.
  Empty REPLACE                          -> the searched code is deleted.

SAFETY
  Nothing is written unless EVERY edit matches exactly once.
  Originals are backed up to .edit_backups/<timestamp>/ first (use --undo).
  Windows (CRLF) / Unix (LF) line endings are preserved.
"""
import os, re, sys, shutil, difflib, datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
BK = os.path.join(ROOT, ".edit_backups")

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
if os.name == "nt":
    os.system("")  # turns on ANSI colors in the Windows console
USE_COLOR = sys.stdout.isatty()


def c(code, s):
    return "\033[%sm%s\033[0m" % (code, s) if USE_COLOR else s


OK, BAD, DIM, BOLD = (lambda s: c("32", s)), (lambda s: c("31;1", s)), (lambda s: c("90", s)), (lambda s: c("1", s))
WARN = lambda s: c("33", s)


def finish(code=0):
    if sys.stdin and sys.stdin.isatty():
        try:
            input("\nPress Enter to close...")
        except Exception:
            pass
    sys.exit(code)


class Stop(Exception):
    pass


STATE = {"loop": False}


def die(msg):
    print(BAD("\n" + msg))
    raise Stop()


def get_clipboard():
    try:
        import tkinter
        r = tkinter.Tk()
        r.withdraw()
        try:
            return r.clipboard_get()
        finally:
            r.destroy()
    except Exception:
        return ""


def load_input(args):
    if args:
        with open(args[0], "r", encoding="utf-8") as f:
            return f.read(), args[0]
    clip = get_clipboard()
    if "=== FILE:" in clip:
        return clip, "clipboard"
    p = os.path.join(ROOT, "edits.txt")
    if os.path.exists(p) and not STATE["loop"]:
        with open(p, "r", encoding="utf-8") as f:
            return f.read(), "edits.txt"
    return "", ""


def parse(text):
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    edits, cur_file, mode, search, repl = [], None, None, [], []
    for n, line in enumerate(text.split("\n"), 1):
        s = line.strip()
        if mode is None:
            m = re.match(r"^===\s*FILE:\s*(.+?)\s*$", s)
            if m:
                cur_file = m.group(1).strip().strip("`'\"")
            elif s.startswith("<<<<<<< SEARCH"):
                if not cur_file:
                    die("Line %d: SEARCH block before any '=== FILE:' line." % n)
                mode, search, repl = "S", [], []
        elif mode == "S":
            if s == "=======":
                mode = "R"
            else:
                search.append(line)
        elif mode == "R":
            if s.startswith(">>>>>>> REPLACE") or s == "REPLACE":
                edits.append((cur_file, "\n".join(search), "\n".join(repl)))
                mode = None
            else:
                repl.append(line)
    if mode is not None:
        die("The copied text ends in the middle of an edit block (copy got cut off?).")
    return edits


def find_unique(content, search):
    """-> (start, end) or an error string"""
    n = content.count(search)
    if n == 1:
        i = content.index(search)
        return (i, i + len(search))
    if n > 1:
        return "matches %d places - it must be unique (needs more surrounding lines)" % n
    c_lines = content.split("\n")
    s_lines = [l.rstrip() for l in search.split("\n")]
    k = len(s_lines)
    hits = [i for i in range(len(c_lines) - k + 1) if [l.rstrip() for l in c_lines[i:i + k]] == s_lines]
    if len(hits) == 1:
        i = hits[0]
        start = sum(len(l) + 1 for l in c_lines[:i])
        end = start + sum(len(l) + 1 for l in c_lines[i:i + k]) - 1
        return (start, end)
    if len(hits) > 1:
        return "matches %d places (ignoring trailing spaces) - it must be unique" % len(hits)
    return "code not found in the file"


def hint(content, search):
    first = next((l.strip() for l in search.split("\n") if l.strip()), "")
    if not first:
        return ""
    lines = {l.strip(): i + 1 for i, l in enumerate(content.split("\n")) if l.strip()}
    close = difflib.get_close_matches(first, list(lines.keys()), n=1, cutoff=0.6)
    if close:
        return "closest line in file (line %d): %s" % (lines[close[0]], close[0][:100])
    return "no similar line found - the file may have changed, or you're running this in the wrong folder"


def undo():
    if not os.path.isdir(BK) or not os.listdir(BK):
        die("No backups found (.edit_backups is empty).")
    last = sorted(os.listdir(BK))[-1]
    bdir = os.path.join(BK, last)
    restored, removed = [], []
    for dp, _, fns in os.walk(bdir):
        for fn in fns:
            if fn == "_created.txt":
                continue
            src = os.path.join(dp, fn)
            rel = os.path.relpath(src, bdir)
            shutil.copy2(src, os.path.join(ROOT, rel))
            restored.append(rel)
    cr = os.path.join(bdir, "_created.txt")
    if os.path.exists(cr):
        for rel in open(cr, encoding="utf-8").read().split("\n"):
            p = os.path.join(ROOT, rel)
            if rel and os.path.exists(p):
                os.remove(p)
                removed.append(rel)
    shutil.rmtree(bdir)
    print(BOLD("Undid the edits from backup %s" % last))
    for r in restored:
        print(OK("  [RESTORED] ") + r)
    for r in removed:
        print(OK("  [REMOVED]  ") + r + DIM(" (file the edit had created)"))


def process(args, flags):
    text, source = load_input(args)
    if not text.strip():
        die("No edits found.\nCopy the edit block first (or put it in edits.txt) and run again.")
    edits = parse(text)
    if not edits:
        die("Found no SEARCH/REPLACE blocks in the %s." % source)
    print(BOLD("Read %d edit(s) from %s\n" % (len(edits), source)))

    state, errors, report = {}, [], []
    for idx, (rel, search, repl) in enumerate(edits, 1):
        path = os.path.normpath(os.path.join(ROOT, rel))
        tag = "#%d %s" % (idx, rel)
        if not path.startswith(ROOT):
            errors.append(tag); print(BAD("  [FAIL] ") + tag + " - path is outside the project folder"); continue
        if path not in state:
            if os.path.exists(path):
                with open(path, "r", encoding="utf-8", newline="") as f:
                    raw = f.read()
                state[path] = {"rel": rel, "text": raw.replace("\r\n", "\n"), "eol": "\r\n" if "\r\n" in raw else "\n", "existed": True}
            else:
                state[path] = {"rel": rel, "text": None, "eol": "\n", "existed": False}
        st = state[path]
        if not search.strip():
            if st["text"] is None or st["text"] == "":
                st["text"] = repl
                print(OK("  [NEW]  ") + tag + DIM("  (%d lines)" % (repl.count("\n") + 1)))
            else:
                errors.append(tag); print(BAD("  [FAIL] ") + tag + " - empty SEARCH only works for new files")
            continue
        if st["text"] is None:
            errors.append(tag); print(BAD("  [FAIL] ") + tag + " - file does not exist"); continue
        r = find_unique(st["text"], search)
        if isinstance(r, str):
            errors.append(tag)
            print(BAD("  [FAIL] ") + tag + " - " + r)
            print(DIM("         searching for: " + (next((l.strip() for l in search.split("\n") if l.strip()), "")[:100])))
            if r.startswith("code not found"):
                print(WARN("         " + hint(st["text"], search)))
            continue
        line_no = st["text"].count("\n", 0, r[0]) + 1
        removed, added = search.count("\n") + 1, (repl.count("\n") + 1) if repl != "" else 0
        st["text"] = st["text"][:r[0]] + repl + st["text"][r[1]:]
        print(OK("  [OK]   ") + tag + DIM("  line %d  (-%d / +%d lines)" % (line_no, removed, added)))

    ok_n = len(edits) - len(errors)
    print()
    if errors:
        print(BAD("RESULT: %d of %d edit(s) FAILED - nothing was changed." % (len(errors), len(edits))))
        print("Copy the red lines above to the AI and ask for a corrected block")
        print("(the whole block is all-or-nothing, so it's safe to re-run).")
        return

    print(OK("All %d edit(s) check out." % ok_n) + " Files that will change: " + ", ".join(s["rel"] for s in state.values()))
    if "--dry" in flags:
        print(WARN("Dry run - nothing written."))
        return
    if "--yes" not in flags and sys.stdin and sys.stdin.isatty():
        try:
            if input("Apply them now? [Y/n] ").strip().lower() in ("n", "no"):
                print("Cancelled - nothing changed.")
                return
        except Exception:
            pass

    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    bdir = os.path.join(BK, stamp)
    created = []
    for path, st in state.items():
        if st["existed"]:
            dst = os.path.join(bdir, os.path.relpath(path, ROOT))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(path, dst)
        else:
            created.append(st["rel"])
    if created:
        os.makedirs(bdir, exist_ok=True)
        with open(os.path.join(bdir, "_created.txt"), "w", encoding="utf-8") as f:
            f.write("\n".join(created))
    for path, st in state.items():
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(st["text"].replace("\n", st["eol"]))
        print(OK("  [SAVED] ") + st["rel"])
    print(OK(BOLD("\nDONE - %d edit(s) applied to %d file(s)." % (ok_n, len(state)))))
    print(DIM("Backup: .edit_backups/%s   (python apply_edits.py --undo to revert)" % stamp))
    rnd = {}
    for rel, _s, _r in edits:
        key = rel.replace("\\", "/")
        rnd[key] = rnd.get(key, 0) + 1
        TOTALS[key] = TOTALS.get(key, 0) + 1
    HISTORY.append(rnd)


TOTALS = {}    # file -> number of edits applied this session
HISTORY = []   # one entry per applied block, so undo can subtract it


def print_summary():
    items = [(k, v) for k, v in TOTALS.items() if v > 0]
    if not items:
        return
    items.sort(key=lambda kv: (-kv[1], kv[0]))
    total = sum(v for _, v in items)
    width = max(len(k) for k, _ in items)
    print(BOLD("Updated this session: %d change%s in %d file%s" % (total, "" if total == 1 else "s", len(items), "" if len(items) == 1 else "s")))
    for k, v in items:
        print("  " + OK(k.ljust(width)) + DIM("  (%d change%s)" % (v, "" if v == 1 else "s")))


def run_round(args, flags):
    try:
        process(args, flags)
    except Stop:
        pass
    except Exception as e:
        print(BAD("\nUnexpected error: %s" % e))


def run_undo():
    try:
        undo()
        if HISTORY:
            for k, v in HISTORY.pop().items():
                TOTALS[k] = TOTALS.get(k, 0) - v
    except Stop:
        pass


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if "--undo" in flags:
        run_undo()
        finish(0)

    run_round(args, flags)

    # Stay open so you can keep applying changes without restarting the script
    if "--once" in flags or not (sys.stdin and sys.stdin.isatty()):
        finish(0)
    STATE["loop"] = True
    while True:
        print(DIM("\n" + "-" * 60))
        print_summary()
        try:
            ans = input("Copy the next edit block, then press Enter to apply it  (u = undo last, q = quit): ").strip().lower()
        except (EOFError, KeyboardInterrupt):
            break
        if ans in ("q", "quit", "exit"):
            break
        if ans in ("u", "undo"):
            run_undo()
            continue
        print()
        run_round([], flags)
    sys.exit(0)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Scanning and optionally renaming extensionless HTML files to .htm
and updating links across the repo.

This script does a dry-run by default. Use the --apply flag to actually
rename files and do replacements.

Usage examples:
  # dry-run only
  python3 tools/rename-html-files.py

  # apply changes (be sure to commit or back up first)
  python3 tools/rename-html-files.py --apply
"""
import argparse
from pathlib import Path
import re
import sys
from typing import List


def is_html_file(path: Path) -> bool:
    try:
        with path.open('rb') as f:
            start = f.read(4096).lower()
            return b'<!doctype html' in start or b'<html' in start
    except Exception:
        return False


def find_extensionless_html(root: Path) -> List[Path]:
    result = []
    for p in root.rglob('*'):
        if p.is_file():
            if '.' not in p.name:  # no extension
                if is_html_file(p):
                    result.append(p)
    return result


def rename_and_replace(root: Path, files: List[Path], dry_run=True):
    renames = []
    for f in files:
        new = f.with_name(f.name + '.htm')
        renames.append((f, new))

    if dry_run:
        print('Dry-run: files to rename (no changes made):')
        for old, new in renames:
            print(f'  {old} -> {new}')
        print('\nNow scanning for occurrences to update in other files...')
        # find references and summarize
        repo_files = list(root.rglob('**/*'))
        for old, new in renames:
            old_rel = str(old.relative_to(root)).replace('\\', '/')
            new_rel = str(new.relative_to(root)).replace('\\', '/')
            count = 0
            for rf in repo_files:
                if rf.is_file() and rf.suffix.lower() in ['.htm', '.html', '.js', '.json', '.css', '']:
                    try:
                        txt = rf.read_text(errors='ignore')
                        if old_rel in txt:
                            count += 1
                    except Exception:
                        pass
            print(f'  Occurrences of "{old_rel}" referenced in repo: {count}')
        return

    # Apply: rename then replace references
    # 1) Rename files
    for old, new in renames:
        print(f'Renaming {old} -> {new}')
        old.rename(new)
    # 2) Replace references in files
    repo_files = [p for p in root.rglob('**/*') if p.is_file()]
    for rf in repo_files:
        changed = False
        try:
            txt = rf.read_text(errors='ignore')
        except Exception:
            continue
        for old, new in renames:
            old_rel = str(old.relative_to(root)).replace('\\', '/')
            new_rel = str(new.relative_to(root)).replace('\\', '/')
            if old_rel in txt:
                txt = txt.replace(old_rel, new_rel)
                changed = True
        if changed:
            rf.write_text(txt)
            print(f'Updated references in {rf}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--apply', action='store_true', help='Apply changes')
    parser.add_argument('--root', default='.', help='Repo root (default: current dir)')
    args = parser.parse_args()
    root = Path(args.root).resolve()
    print(f'Scanning repo root: {root} (this may take a while)')
    files = find_extensionless_html(root)
    if not files:
        print('No extensionless HTML files detected')
        sys.exit(0)
    print(f'Found {len(files)} extensionless HTML file(s) that appear to contain HTML:')
    for p in files:
        print('  - ' + str(p))
    if not args.apply:
        print('\nDry-run: no files will be renamed. Re-run with --apply to execute changes.')
        rename_and_replace(root, files, dry_run=True)
    else:
        confirm = input('Are you sure you want to rename these files and update references? (yes/no) ')
        if confirm.lower() in ('y','yes'):
            rename_and_replace(root, files, dry_run=False)
            print('\nDone. Please review and commit the changes')
        else:
            print('Cancelled')

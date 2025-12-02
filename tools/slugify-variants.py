#!/usr/bin/env python3
"""
Slugify variant filenames under https@www.chiltonlibrary.com/lh/

This script will:
- Find files whose filenames include characters likely to break hosting: '@', '&', '=', '?', '#', spaces, etc.
- Propose a slugified target name for each file.
- Optionally copy/rename files to slug names and update references across the repo.

Usage:
  # Dry-run only; prints mapping and number of references
  python3 tools/slugify-variants.py --root . --dry-run

  # Apply changes
  python3 tools/slugify-variants.py --root . --apply

Notes:
- This script operates reasonably safely: will not overwrite existing files unless it is the same mapping.
- It updates references in text files.
- Always commit a backup/branch before applying.
"""
from pathlib import Path
import argparse
import re
import shutil
import sys
import json

# Characters to replace: @ & ? # = space
# Mapping rules: @ -> __, & -> __, ? -> __, = -> _ , # removed in name (fragment will be appended in hrefs as #frag)

REPLACE_MAP = {
    '@': '__',
    '&': '__',
    '?': '__',
    '=': '_',
    ' ': '_',
    '#': '__',
    ',': '_',
}

SAFE_CHARS_RE = re.compile(r'[^A-Za-z0-9_\-\.]+')


def slugify_filename(name: str) -> str:
    # name is the filename part, but may include query-like @, = and & and fragments #
    # handle fragment
    frag = ''
    if '#' in name:
        name, frag = name.split('#', 1)
    slug = name
    for k, v in REPLACE_MAP.items():
        slug = slug.replace(k, v)
    # catch any leftover non-safe char
    slug = SAFE_CHARS_RE.sub('_', slug)
    # reduce repeated underscores
    slug = re.sub(r'__+', '__', slug)
    slug = slug.strip('_')
    # append .htm
    if not slug.lower().endswith('.htm') and not slug.lower().endswith('.html'):
        slug = slug + '.htm'
    return slug, frag


def find_variant_files(root: Path, target_dir: str = 'https@www.chiltonlibrary.com/lh'):
    folder = root.joinpath(target_dir)
    if not folder.exists():
        print(f"Target folder {folder} does not exist; exiting.")
        return []
    files = []
    for p in folder.rglob('*'):
        if p.is_file():
            # check if filename has one of the problematic chars
            if any(x in p.name for x in ['@', '&', '?', '#']) or ' ' in p.name or p.suffix == '':
                files.append(p)
    return files


def build_mapping(files, root: Path):
    mapping = []
    for p in files:
        rel = p.relative_to(root)
        # path parts include directories - slug only the filename
        parent = p.parent
        slugname, frag = slugify_filename(p.name)
        newp = parent.joinpath(slugname)
        mapping.append((p, newp, frag))
    return mapping


def count_references(root: Path, mapping):
    repo_files = [f for f in root.rglob('**/*') if f.is_file()]
    counts = {}
    for old, new, frag in mapping:
        old_rel = str(old.relative_to(root)).replace('\\', '/')
        new_rel = str(new.relative_to(root)).replace('\\', '/')
        counts[old_rel] = 0
        for rf in repo_files:
            if rf.suffix.lower() in ['.htm', '.html', '.js', '.css', '.json', '.md', '.txt']:
                try:
                    t = rf.read_text(errors='ignore')
                    if old_rel in t:
                        counts[old_rel] += 1
                except Exception:
                    pass
    return counts


def apply_mapping(root: Path, mapping):
    # ensure no collisions
    new_names = {str(new) for _, new, _ in mapping}
    if len(new_names) != len(mapping):
        # collision, abort
        print('Collision detected in new filenames; aborting.')
        return False
    # perform renames (copy then remove original)
    for old, new, frag in mapping:
        if old.name == new.name and old.parent == new.parent:
            print(f'Skipping: same name: {old}')
            continue
        if new.exists():
            print(f'Existing target file {new}, skipping rename of {old} to avoid overwrite')
            continue
        try:
            print(f'Copying: {old} -> {new}')
            shutil.copy2(old, new)
        except Exception as e:
            print(f'Failed to copy {old} -> {new}: {e}')
            return False
    # update references
    repo_files = [f for f in root.rglob('**/*') if f.is_file()]
    replacements = 0
    for rf in repo_files:
        if rf.suffix.lower() not in ['.htm', '.html', '.js', '.css', '.json', '.md', '.txt']:
            continue
        try:
            txt = rf.read_text(errors='ignore')
        except Exception:
            continue
        orig_txt = txt
        for old, new, frag in mapping:
            old_rel = str(old.relative_to(root)).replace('\\', '/')
            new_rel = str(new.relative_to(root)).replace('\\', '/')
            # replace mentions of file name without / prefix
            txt = txt.replace(old_rel, new_rel)
            # Also replace occurrences that point only to the filename (no folder)
            txt = txt.replace(old.name, new.name)
        if txt != orig_txt:
            rf.write_text(txt)
            replacements += 1
    print(f'Updated references in {replacements} files')
    return True


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', default='.', help='Repo root')
    parser.add_argument('--target-dir', default='https@www.chiltonlibrary.com/lh', help='Folder to normalize')
    parser.add_argument('--dry-run', action='store_true', help='Do not apply changes')
    parser.add_argument('--apply', action='store_true', help='Apply changes')
    parser.add_argument('--report', action='store_true', help='Produce JSON mapping report')
    parser.add_argument('--scan-root', default=None, help='Directory to scan for references (default: repo root)')
    args = parser.parse_args()
    root = Path(args.root).resolve()
    files = find_variant_files(root, args.target_dir)
    if not files:
        print('No variant files found.')
        sys.exit(0)
    mapping = build_mapping(files, root)
    # If scan-root is specified, only scan that subtree for references (faster)
    scan_root = root
    if args.scan_root:
        scan_root = root.joinpath(args.scan_root)
    counts = count_references(scan_root, mapping)
    print('Found candidate files:')
    for old, new, frag in mapping:
        old_rel = str(old.relative_to(root)).replace('\\', '/')
        new_rel = str(new.relative_to(root)).replace('\\', '/')
        count = counts.get(old_rel, 0)
        print(f'  {old_rel} -> {new_rel} (fragment: {frag}) ; occurrences: {count}')
    if args.report:
        out = [{
            'old': str(old.relative_to(root)).replace('\\', '/'),
            'new': str(new.relative_to(root)).replace('\\', '/'),
            'fragment': frag,
            'occurrences': counts.get(str(old.relative_to(root)).replace('\\', '/'), 0)
        } for old, new, frag in mapping]
        print('\nJSON Report:\n')
        print(json.dumps(out, indent=2))
    if args.apply:
        confirm = input('Apply these changes? Type yes to confirm: ')
        if confirm.strip().lower() != 'yes':
            print('Cancelled.')
            sys.exit(0)
        ok = apply_mapping(root, mapping)
        if ok:
            print('Apply complete. Please review created files and commit changes.')
        else:
            print('Apply failed. Please inspect output and fix issues.')
    else:
        print('\nDry-run complete. Rerun with --apply to apply changes.')

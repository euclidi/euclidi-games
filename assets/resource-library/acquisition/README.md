# Asset acquisition intake

This directory records source lists supplied on 2026-11-27 and 2026-11-28 and separates source leads from verified, redistributable files. Original text lists are retained in [`source-lists/`](source-lists/), including the revision 2 execution directive. The searchable [`sources.json`](sources.json) contains 419 namespaced records spanning the original, Kinetic∆, billiards, v2, mining coverage, and D:\Assets imports. The [`d-assets-import.json`](d-assets-import.json) catalog indexes all 886 entries from the user's `D:\Assets` library and distinguishes copied packs, exact duplicates, license restrictions, oversize files and unverified items. It is outside every game's deployed bundle. Raw archives and curated complete-format subsets remain grouped by publisher and pack.

## Commands

Run from the `euclidi-games` repository root:

```powershell
python tools/asset_acquisition.py import-list assets/resource-library/acquisition/source-list-original.txt assets/resource-library/acquisition/source-lists/euclidi-games-asset-acquisition-manifest.txt assets/resource-library/acquisition/source-lists/euclidi-billiards-free-asset-manifest.txt
python tools/asset_acquisition.py audit --output assets/resource-library/acquisition/asset-manifest.json
python tools/asset_acquisition.py inspect-zips --output assets/resource-library/acquisition/archive-audit.json
python tools/asset_acquisition.py checksums
python tools/asset_acquisition.py acquire D03 --extract
```

`acquire` accepts only records with an explicit verified license, `redistribution_allowed: true`, and an approved status. It writes only under `assets/resource-library/`, resumes HTTP range transfers through `.part` files, records source validators, verifies SHA-256 when provided, checks ZIP CRC/path/symlink safety, and can extract ZIP files without running their contents. On Windows only, Python certificate-verification errors may fall back to `curl.exe` using the OS trust store; TLS verification remains on, byte-range resume is retained, and files are still checksum-validated. The updater skips unchanged files when upstream ETag/Last-Modified/length metadata and the local checksum match. Review any executable entries before extraction or use.

## Intake status (2026-11-28)

The source catalog currently records 273 acquired sources; 110 unverified candidates, 14 held/index-only leads, and license/access-restricted or inaccessible sources remain clearly labeled. The D:\Assets ledger contains 50 copied complete packs or curated subsets totaling 582,228,414 bytes, 70 exact-hash duplicates already represented in the repo, 60 files above GitHub's ordinary single-file limit, six explicitly restricted packs, five held for license review, and 695 entries that remain unverified/index-only. Exact source URLs, format lists, license identifiers, attribution, local paths, file sizes and SHA-256 values are recorded where verified. The full D:\Assets library is not mirrored wholesale: unknown or restricted rights remain index-only, and source files larger than 100 MiB are represented by dependency-complete extracted formats when selected.

Revision 2's fast lane has been executed through official Kenney, ambientCG, Poly Haven and Quaternius sources, and the billiards binaries already present have been reconciled to their actual filenames and checksums. Some Freesound files are excluded because their terms prohibit raw redistribution; the SFXMint CC0 sound download returned HTTP 429 and requires its API-key process. The Kenney Foley Sounds page returned HTTP 404. See [`evidence/source-review.md`](evidence/source-review.md) for exact decisions and errors.

The mining coverage pass now has 185 acquired source records across CC0 and CC BY 4.0: complete underground kits, 119 industrial mine/processing GLBs, 12 attributed rubble GLBs, mineral and pickaxe icon alternatives, a 25-subject crystal/ore set, three independent dust/rubble VFX collections, 24 mining WAV effects, and authored collision/break-state examples. The cross-dimensional inventory, source licenses, attribution, and the boundary between downloaded assets and runtime physics are documented in [`../mining/README.md`](../mining/README.md).

See the [visual acquisition report](evidence/asset-library-report.svg) for before/after library size, mining coverage, license counts, source statuses, and remaining gaps.

GitHub's current repository guidance recommends keeping the on-disk `.git` directory at or below 10 GB. Regular Git rejects an individual file over 100 MiB and warns on files over 50 MiB. Check the current [GitHub repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits#repository-size) before adding large packs. Git LFS remains disabled because asset consumers and deployment paths have not been confirmed.

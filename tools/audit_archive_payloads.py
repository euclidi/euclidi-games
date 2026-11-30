#!/usr/bin/env python3
"""Read-only archive/extracted payload audit. No archive is deleted here."""
import collections, hashlib, json, subprocess, zipfile
from pathlib import Path
paths=[Path(p.decode()) for p in subprocess.check_output(["git","ls-files","-z"]).split(b"\0") if p]
index=collections.defaultdict(list)
def digest(fp):
    h=hashlib.sha256()
    for c in iter(lambda:fp.read(1048576),b""):h.update(c)
    return h.hexdigest()
for p in paths:
    if p.is_file() and p.suffix.lower()!=".zip":
        with p.open("rb") as fp:index[digest(fp)].append(str(p))
records=[]
for p in paths:
    if p.suffix.lower()!=".zip" or not p.is_file():continue
    try:
        with zipfile.ZipFile(p) as z:
            entries=[i for i in z.infolist() if not i.is_dir()]
            matched=0; shared=0; total=0
            for i in entries:
                total+=i.file_size
                with z.open(i) as fp:key=digest(fp)
                if key in index:matched+=1;shared+=i.file_size
            records.append(dict(path=str(p),archive_bytes=p.stat().st_size,entries=len(entries),matched_entries=matched,uncompressed_bytes=total,matched_bytes=shared,fully_represented=bool(entries) and matched==len(entries)))
    except (zipfile.BadZipFile,RuntimeError,NotImplementedError,OSError) as e:
        records.append(dict(path=str(p),error=str(e),archive_bytes=p.stat().st_size))
print(json.dumps(dict(archives=len(records),archive_bytes=sum(r["archive_bytes"] for r in records),fully_represented_count=sum(r.get("fully_represented",False) for r in records),fully_represented_archive_bytes=sum(r["archive_bytes"] for r in records if r.get("fully_represented")),matched_member_bytes=sum(r.get("matched_bytes",0) for r in records),records=records),indent=2))

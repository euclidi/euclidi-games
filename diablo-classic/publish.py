"""Guarded static publication. No original archive, cover or game capture is published."""
import pathlib,sys,json,shutil,re,hashlib
root=pathlib.Path(__file__).resolve().parent
dist,ev=map(pathlib.Path,sys.argv[1:3]);source,run=sys.argv[3:5]
assert re.fullmatch(r'[0-9a-f]{40}',source) and run.isdigit()
reports=list(ev.rglob('report.json'))
reports=[p for p in reports if json.loads(p.read_text()).get('fixture','').startswith('DevilutionX')]
assert len(reports)==1,'Missing or ambiguous gameplay evidence'
report=json.loads(reports[0].read_text())
assert report['revision']==source and report['status']=='passed','Gameplay gate failed or revision mismatch'
steps={x['name'] for x in report['steps']}
assert {'world-saved','world-save-restored','11-restored-town'}<=steps,'Save restoration evidence absent'
assert not report.get('errors')
needed=['index.html','devilutionx.js','devilutionx.wasm','devilutionx.data','LICENSE.md','BUILD.txt','bootstrap.mjs','core.mjs','coi-sw.js']
for name in needed: assert (dist/name).is_file() and (dist/name).stat().st_size>0,name
assert (dist/'devilutionx.wasm').read_bytes()[:4]==b'\0asm'
assert 'Sustainable Use License' in (dist/'LICENSE.md').read_text()
assert 'data-catalog-return' in (dist/'index.html').read_text()
assert (dist/'NOTICES').is_dir()
assert (root/'upstream.lock').read_text().strip() in (dist/'BUILD.txt').read_text()
assert not any(p.suffix.lower() in ('.mpq','.sv','.hsv') for p in dist.rglob('*') if p.is_file())
assert all((dist/f).read_bytes()==(root/f).read_bytes() for f in ('bootstrap.mjs','core.mjs','coi-sw.js'))
for name in ('index.html','devilutionx.js','devilutionx.wasm','devilutionx.data','LICENSE.md','BUILD.txt'):
    shutil.copyfile(dist/name,root/name)
shutil.copytree(dist/'NOTICES',root/'NOTICES',dirs_exist_ok=True)
manifest={'source':source,'ci_run':run,'upstream':(root/'upstream.lock').read_text().strip(),'files':{name:{'bytes':(root/name).stat().st_size,'sha256':hashlib.sha256((root/name).read_bytes()).hexdigest()} for name in needed},'catalog':'not listed; cover rights pending','data':'player-provided; none distributed'}
(root/'RELEASE.json').write_text(json.dumps(manifest,indent=2)+'\n')
with (root/'STATUS.md').open('a') as f:
    f.write(f'\n## Tested direct-route release\nSource {source}; CI run {run} passed launcher, engine build, shared launcher profile, and shareware create/save/reload checks. Release files committed for Pages rebuild; live route must be verified separately. No original archive or capture published. Catalog listing pending eligible cover.\n')
print('Prepared tested static release, source',source)

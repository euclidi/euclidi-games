"""Select reusable CC0 source recordings from pinned local library archives."""
from pathlib import Path
from zipfile import ZipFile
import json
root=Path(__file__).resolve().parents[2]
source=root/'assets/resource-library/foundations-audio/kenney'
dest=root/'meeting-seam/audio'
dest.mkdir(exist_ok=True)
manifest={}
mapping={
 'pick':('impact-sounds','impactMining_'),
 'step':('impact-sounds','footstep_concrete_'),
 'stone':('impact-sounds','impactGeneric_light_'),
 'rail':('impact-sounds','impactMetal_light_'),
 'cart':('impact-sounds','impactTin_medium_'),
 'wood':('impact-sounds','impactWood_medium_'),
 'lamp':('rpg-audio','metalClick'),
 'load':('impact-sounds','impactMining_'),
 'fall':('impact-sounds','impactWood_heavy_'),
}
for key,(pack,prefix) in mapping.items():
    with ZipFile(source/(pack+'.zip')) as z:
        names=sorted(n for n in z.namelist() if Path(n).name.startswith(prefix) and n.endswith('.ogg'))
        assert names,(key,pack,prefix)
        manifest[key]=[]
        for n in names:
            target=pack+'-'+Path(n).name
            (dest/target).write_bytes(z.read(n))
            manifest[key].append(target)
        license=next(n for n in z.namelist() if Path(n).name.lower()=='license.txt')
        (dest/(pack+'-LICENSE.txt')).write_bytes(z.read(license))
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Selected',len(set(n for v in manifest.values() for n in v)),'unique Ogg recordings')

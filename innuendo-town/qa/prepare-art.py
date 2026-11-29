"""Extract only verified local GLB sources into an ephemeral bake directory."""
import hashlib,json,zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[2]
base=root/'assets/resource-library/foundations-3d/kenney-full'
target=root/'innuendo-town/qa/bake-input'
packs=['city-kit-commercial','city-kit-roads','city-kit-suburban','car-kit','furniture-kit','nature-kit','food-kit','mini-characters']
manifest=json.loads((base/'manifest.json').read_text())
for key in packs:
    m=next(p for p in manifest['packs'] if p['pack']==key)
    z=base/'packs'/m['archive']
    assert hashlib.sha256(z.read_bytes()).hexdigest()==m['sha256'],key
    with zipfile.ZipFile(z) as f:
        assert f.testzip() is None
        models=[n for n in f.namelist() if n.endswith('.glb')]
        assert len(models)==m['models'],key
        for name in models:
            p=Path(name)
            assert not p.is_absolute() and '..' not in p.parts
            out=target/key/p.name
            out.parent.mkdir(parents=True,exist_ok=True)
            out.write_bytes(f.read(name))
print('Eight verified local CC0 model packs extracted for offline bitmap rendering.')

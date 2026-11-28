"""Create visible MakeHuman body shape-key studies in Blender; source only.
Usage: blender -b -t 2 --python build_expression_study.py -- ART_SRC OUTPUT
"""
import bpy, json, sys
from pathlib import Path
from math import isfinite

def build(src, name):
    verts, uvs, faces, face_uvs = [], [], [], []
    group = ""
    for line in (src / "characters" / (name + ".obj")).read_text().splitlines():
        a = line.split()
        if not a:
            continue
        if a[0] == "v":
            verts.append(tuple(map(float, a[1:4])))
        elif a[0] == "vt":
            uvs.append(tuple(map(float, a[1:3])))
        elif a[0] == "g":
            group = a[1] if len(a) > 1 else ""
        elif a[0] == "f" and group == "body":
            fields = [t.split("/") for t in a[1:]]
            faces.append([int(t[0])-1 for t in fields])
            face_uvs.append([int(t[1])-1 if len(t)>1 and t[1] else None for t in fields])
    assert len(verts) == 19158 and faces
    used = sorted({v for f in faces for v in f})
    remap = {v: i for i,v in enumerate(used)}
    mesh = bpy.data.meshes.new(name + "_anatomy")
    mesh.from_pydata([verts[v] for v in used], [], [[remap[v] for v in f] for f in faces])
    mesh.update()
    obj = bpy.data.objects.new(name.title() + " - expression study", mesh)
    bpy.context.collection.objects.link(obj)
    uv = mesh.uv_layers.new(name="SourceUV")
    for poly, ids in zip(mesh.polygons, face_uvs):
        for loop, i in zip(poly.loop_indices, ids):
            if i is not None:
                uv.data[loop].uv = uvs[i]
    basis = obj.shape_key_add(name="Basis", from_mix=False)
    for file in ("face-upper.json","face-mouth.json"):
        pack = json.loads((src / "makehuman" / file).read_text())
        for label, record in pack["targets"].items():
            key = obj.shape_key_add(name=label, from_mix=False)
            for line in record["text"].splitlines():
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                i, x, y, z = line.split()
                i = int(i)
                delta = tuple(map(float,(x,y,z)))
                assert all(isfinite(v) for v in delta)
                if i in remap:
                    j = remap[i]
                    key.data[j].co = tuple(basis.data[j].co[k]+delta[k] for k in range(3))
            key.slider_min, key.slider_max = 0.0, 1.0
    assert len(obj.data.shape_keys.key_blocks) == 17
    obj["production_status"] = "unrigged source anatomy and expression study; not final"
    return obj

def main():
    args = sys.argv[sys.argv.index("--")+1:]
    if len(args) != 2:
        raise SystemExit("Pass ART_SRC OUTPUT after --")
    src, out = map(Path,args)
    out.mkdir(parents=True, exist_ok=True)
    for name in ("margaret","arthur"):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        obj = build(src,name)
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.wm.save_as_mainfile(filepath=str((out/(name+"_expression_study.blend")).resolve()))
if __name__ == "__main__":
    main()

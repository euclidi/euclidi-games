"""Acquire public data and explicitly licensed runtime meshes. Never fabricate geography."""
import json, pathlib, urllib.request, urllib.parse, hashlib, time
P=pathlib.Path(__file__).resolve().parent
D=P/'data'; D.mkdir(exist_ok=True)
A=P/'assets'; A.mkdir(exist_ok=True)
BBOX=(40.7475,-73.994,40.7605,-73.974)
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':'AboveTheAvenue-development/0.1 (GIS research; euclidi/euclidi-games)'})
    with urllib.request.urlopen(req,timeout=180) as r:return r.read()
def save(path,data):path.write_bytes(data)
s,w,n,e=BBOX
params={'$where':f'within_box(the_geom,{n},{w},{s},{e})','$limit':50000,'$select':'the_geom,height_roof,bin'}
url='https://data.cityofnewyork.us/resource/5zhs-2jue.geojson?'+urllib.parse.urlencode(params)
buildings=get(url); j=json.loads(buildings); assert j['type']=='FeatureCollection' and len(j['features'])>100
save(D/'buildings.geojson',buildings)
query='[out:json][timeout:90];(way["highway"]('+','.join(map(str,BBOX))+');node["highway"="traffic_signals"]('+','.join(map(str,BBOX))+');way["leisure"="park"]('+','.join(map(str,BBOX))+'););out geom;'
roads=get('https://overpass.private.coffee/api/interpreter?'+urllib.parse.urlencode({'data':query})); assert len(json.loads(roads)['elements'])>100
save(D/'osm.json',roads)
# Explicit CC0 fallback catalog; private Drive packs are not redistributed without verified licenses.
base='https://raw.githubusercontent.com/Hidencod/tge-assets/main/'
catalog=json.loads(get(base+'catalog.json'))
wanted={'car-kit':['sedan','taxi','van','truck','bus','suv'],'furniture-kit':['sofa','chair','bed','table','plant','lamp','kitchen','television'],'city-kit-roads':['traffic-light','streetlight','sign'],'nature-kit':['tree'],'mini-characters':['character']}
manifest=[]
for pack in catalog['packs']:
    names=wanted.get(pack['id'],[])
    if not names:continue
    assert pack['license']=='CC0-1.0'
    for name in names:
        model=next((x for x in pack['models'] if x['id'].split('/')[-1]==name),None) or next((x for x in pack['models'] if name in x['id'].split('/')[-1]),None)
        if not model:continue
        data=get(base+model['file']); assert data[:4]==b'glTF' and len(data)==model['size']
        dest=pack['id']+'-'+name+'.glb';save(A/dest,data)
        manifest.append({'role':name,'file':dest,'source':base+model['file'],'author':'Kenney','license':'CC0-1.0','sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)})
assert any(x['role']=='sedan' for x in manifest), 'No licensed sedan mesh acquired'
save(A/'manifest.json',json.dumps(manifest,indent=2).encode())
save(D/'provenance.json',json.dumps({'buildings':{'url':url,'count':len(j['features']),'sha256':hashlib.sha256(buildings).hexdigest()},'roads':{'source':'OpenStreetMap via Overpass','license':'ODbL','sha256':hashlib.sha256(roads).hexdigest()},'bbox':BBOX},indent=2).encode())
print('Acquired',len(j['features']),'buildings;',len(json.loads(roads)['elements']),'OSM elements;',len(manifest),'CC0 meshes')

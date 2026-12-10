from pathlib import Path
from PIL import Image, ImageDraw
import random, struct, base64, sys, hashlib, json
root=Path(sys.argv[1]);root.mkdir(parents=True,exist_ok=True)
random.seed(120)
im=Image.new("RGBA",(32*22,32));d=ImageDraw.Draw(im)
colors=["#575e5e","#655144","#72776b","#343f44","#737e79","#876c51","#536d71","#777f7c","#a2a09b","#4b5658","#3d494d","#888d82"]
for i,c in enumerate(colors):
 x=i*32;d.rectangle((x,0,x+31,31),fill=c)
 for j in range(12):
  a=random.randrange(1,31);b=random.randrange(1,31);d.point((x+a,b),fill=(65,69,66,255))
 d.line((x,31,x+31,31),fill="#343a3b");d.line((x,0,x,31),fill="#434849")
 if i==1:
  for y in [7,15,23]:d.line((x,y,x+31,y),fill="#483b34")
 if i==3:
  d.rectangle((x,0,x+31,7),fill="#9ba29c");d.rectangle((x,26,x+31,31),fill="#232b2e")
 if i==4:
  d.rectangle((x+2,2,x+29,29),fill="#303a3c");d.rectangle((x+5,4,x+26,27),fill="#7e9597");d.rectangle((x+6,5,x+25,11),fill="#d7d7c5")
 if i==5:
  d.rectangle((x+2,2,x+29,23),fill="#70513c");d.rectangle((x+3,3,x+28,19),fill="#b28b61");d.line((x+3,19,x+28,19),fill="#46362f",width=3)
 if i==6:
  d.rectangle((x+3,2,x+28,28),fill="#343f41");d.ellipse((x+7,6,x+24,24),fill="#a6b1ae",outline="#24373e",width=3);d.ellipse((x+11,10,x+20,19),fill="#58717a")
 if i==7:
  d.rectangle((x+3,4,x+28,27),fill="#3d494b");d.rectangle((x+5,5,x+26,23),fill="#b8bdb2")
 if i==8:
  d.rectangle((x+4,4,x+27,27),fill="#676f6c");d.ellipse((x+8,7,x+23,22),fill="#cbd0c5",outline="#454f51",width=2)
 if i==9:
  for a in range(2,32,6):d.rectangle((x+a,0,x+a+1,31),fill="#a1aaa4")
 if i==10:
  d.rectangle((x+3,6,x+28,24),fill="#20292e");d.rectangle((x+6,8,x+25,21),fill="#80928c")
 if i==11:
  d.rectangle((x+2,2,x+29,30),fill="#aaa99d");d.rectangle((x+5,6,x+26,12),fill="#3e4949");d.rectangle((x+6,16,x+25,26),fill="#555e5e")
# Atlas prepared from the owner's original Antea archive, with attribution.
furniture=Path(sys.argv[2])
assert hashlib.sha256(furniture.read_bytes()).hexdigest()=="3eca7889faf4b194eb3b638c8955548b924df2ce53fd2be33b1f14f7d36121be"
with Image.open(furniture) as art:
 assert art.size==(192,32)
 for j in range(6):
  original=art.crop((j*32,0,(j+1)*32,32)).convert("RGBA")
  tile=im.crop((0,0,32,32))
  tile.alpha_composite(original)
  im.paste(tile,((12+j)*32,0))
# Four noncolliding floor details: aggregate, scuffed tile, timber, worn yard.
for k,src in enumerate((0,0,1,2),18):
 tile=im.crop((src*32,0,(src+1)*32,32));pix=ImageDraw.Draw(tile)
 for j in range(18):
  xx=random.randrange(2,30);yy=random.randrange(2,30)
  pix.point((xx,yy),fill=("#69716e" if src==0 else "#7a6751" if src==1 else "#828578"))
 if k==19:
  pix.line((5,20,15,22,22,19),fill="#485152")
 im.paste(tile,(k*32,0))
# opaque RGB texture
im.convert("RGB").save(root/"institution.png")
props=''.join(f'<tile id="{i}"><properties><property name="collision" type="bool" value="true"/></properties></tile>' for i in range(3,18))
(root/"institution.tsx").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<tileset version="1.9" tiledversion="1.9.2" name="institution" tilewidth="32" tileheight="32" tilecount="22" columns="22"><image source="institution.png" width="704" height="32"/>{props}</tileset>')
rooms=["intake","court","cell","block","mess","yard","laundry","commissary"]
geometry={}
for room in rooms:
 floor=2 if room=="court" else 3 if room=="yard" else 1
 a=[[floor]*25 for _ in range(20)]
 def fill(x,y,w,h,t):
  for yy in range(y,y+h):
   for xx in range(x,x+w):a[yy][xx]=t
 fill(0,0,25,3,4);fill(0,3,1,17,4);fill(24,3,1,17,4);fill(1,19,23,1,4)
 if room=="court":
  fill(8,4,9,1,6);fill(11,4,3,1,13);fill(5,7,4,1,6);fill(16,7,4,1,6)
  for y in [13,15,17]:fill(3,y,6,1,6);fill(16,y,6,1,6)
 elif room=="cell":
  fill(3,4,2,3,5);fill(3,9,2,3,5);fill(19,4,1,1,14);fill(20,4,1,1,15);fill(19,6,2,1,17);fill(5,2,5,1,10)
 elif room=="block":
  for x in [2,7,13,18]:fill(x,4,4,2,10)
 elif room=="mess":
  fill(5,4,15,1,8)
  for y in [9,14]:fill(3,y,5,1,8);fill(17,y,5,1,8)
 elif room=="yard":
  fill(3,3,19,1,10);fill(17,8,4,1,11)
 elif room=="laundry":
  for x in [3,7,11,15,19]:fill(x,4,2,2,7)
  fill(3,10,4,2,8);fill(18,10,4,2,8)
 elif room=="commissary":fill(5,4,15,2,12);fill(4,10,3,2,8);fill(21,7,1,1,16)
 else:fill(5,4,6,2,8);fill(18,4,3,2,17);fill(6,6,1,1,18);fill(8,6,1,1,18);fill(19,8,1,1,16)
 # Vary floor pixels without changing collision; preserve the shared pixel grid.
 for yy,row in enumerate(a):
  for xx,v in enumerate(row):
   if v==floor and (xx*7+yy*11+xx*yy)%13<4:
    row[xx]=21 if floor==2 else 22 if floor==3 else 19+(xx+yy)%2
 geometry[room]=[[x*32,y*32,32,32] for y,row in enumerate(a) for x,v in enumerate(row) if 4<=v<=18]
 data=base64.b64encode(struct.pack("<"+"I"*500,*[n for row in a for n in row])).decode()
 (root/(room+".tmx")).write_text(f'<?xml version="1.0" encoding="UTF-8"?><map version="1.9" tiledversion="1.9.2" orientation="orthogonal" renderorder="right-down" width="25" height="20" tilewidth="32" tileheight="32" infinite="0" nextlayerid="4" nextobjectid="2"><tileset firstgid="1" source="institution.tsx"/><layer id="1" name="Ground" width="25" height="20"><data encoding="base64">{data}</data></layer><objectgroup id="2" name="Object Layer"><object id="1" name="start" class="start" x="384" y="352"><point/></object></objectgroup><layer id="3" name="Above characters" width="25" height="20"><data encoding="base64">{base64.b64encode(bytes(2000)).decode()}</data></layer></map>')

Path(sys.argv[3]).write_text(json.dumps(geometry,separators=(",",":")))

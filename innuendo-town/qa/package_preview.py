"""Package only Innuendo Town, using the actual successful browser capture."""
import json, hashlib, os
from pathlib import Path
from PIL import Image, ImageStat

root=Path(__file__).resolve().parents[2]
im=Image.open(root/'town-cover.png').convert('RGB')
assert im.width>=320 and im.height>=180
assert max(ImageStat.Stat(im).stddev)>=8 and im.entropy()>=2
original=list(im.size)
im.thumbnail((800,500),Image.Resampling.LANCZOS)
out=Image.new('RGB',(800,500),(17,17,17))
out.paste(im,((800-im.width)//2,(500-im.height)//2))
dst=root/'covers/innuendo-town-gameplay.webp'
out.save(dst,'WEBP',quality=88,method=6)
route='./innuendo-town/'
manifest=root/'covers/manifest.json'
m=json.loads(manifest.read_text())
m['innuendo town']={'kind':'gameplay','file':'covers/innuendo-town-gameplay.webp','route':route,'source':os.environ['GITHUB_SHA'],'selector':'#canvas canvas','viewport':[1280,800],'original_size':original,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest()}
manifest.write_text(json.dumps(m,indent=2,sort_keys=True)+'\n')
index=root/'index.html'
s=index.read_text()
card='<article class="game" data-category="Simulation" data-name="innuendo town" style="--ink:#e4c68d;--cover:#29282a"><a class="cover" href="./innuendo-town/" aria-label="Open Innuendo Town" data-cover-kind="gameplay"><img src="./covers/innuendo-town-gameplay.webp" alt="Innuendo Town gameplay screenshot" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Simulation</span><span>V0.5 · Playtest build</span></div><h2>Innuendo Town</h2><p>Explore an eccentric town, work at ridiculous businesses and navigate misunderstandings, gossip and social consequences.</p><div class="actions"><a class="play" href="./innuendo-town/" aria-label="Play Innuendo Town">Play <span aria-hidden="true">▶</span></a></div></div><nav class="project-docs" aria-label="Innuendo Town documentation"><a href="https://github.com/euclidi/euclidi-games/blob/main/innuendo-town/README.md">About</a><a href="https://github.com/euclidi/euclidi-games/blob/main/innuendo-town/SPEC.md">Spec</a><a href="https://github.com/euclidi/euclidi-games/blob/main/innuendo-town/ROADMAP.md">Roadmap</a><a href="https://github.com/euclidi/euclidi-games/blob/main/innuendo-town/STATUS.md">Status</a></nav></article>'
import re
marker='</div><p id="empty" hidden>'
assert s.count(marker)==1
if 'data-name="innuendo town"' not in s: index.write_text(s.replace(marker,card+marker))
else:
    assert 'V0.9 · Playtest build' in s
    print('Existing game card retained; refreshing gameplay cover only.')
print('Packaged actual gameplay cover and one catalog card.')


from PIL import ImageDraw,ImageFont
import math
qa=root/'innuendo-town/qa'
evidence=Image.new('RGB',(1440,1800),(28,28,27))
d=ImageDraw.Draw(evidence)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
def place(file,x,y,w,h,label,nearest=False):
    im=Image.open(root/file).convert('RGBA')
    if nearest:
        k=min(w/im.width,h/im.height); k=max(1,math.floor(k)) if k>=1 else k; im=im.resize((round(im.width*k),round(im.height*k)),Image.Resampling.NEAREST)
    else: im.thumbnail((w,h),Image.Resampling.LANCZOS)
    d.text((x,y-21),label,font=font,fill=(230,218,190))
    evidence.paste(im,(x,y),im)
place('town-desktop.png',12,35,910,570,'ACTUAL DESKTOP / v0.9')
place('town-mobile.png',944,35,470,565,'ACTUAL PORTRAIT')
place('town-landscape.png',12,635,900,380,'ACTUAL LANDSCAPE')
place('town-art-player.png',940,635,480,320,'ANIMATED SOURCE PLAYER',True)
place('town-art-traffic.png',12,1045,900,180,'SOURCE VEHICLE ATLAS',True)
place('town-art-resident-11.png',940,1045,480,320,'ANIMATED RESIDENT',True)
place('town-dialogue.png',12,1280,900,505,'ACTUAL DIALOGUE')
evidence.save(qa/'evidence-v090.webp','WEBP',quality=89,method=6)
rooms=Image.new('RGB',(1440,1440),(28,28,27));d=ImageDraw.Draw(rooms)
for i in range(8):
    x=12+(i%2)*720;y=32+(i//2)*350
    im=Image.open(root/f'town-room-{i}.png').convert('RGB');im.thumbnail((696,320),Image.Resampling.LANCZOS)
    d.text((x,y-22),['Meat Market','Stiff Competition','Happy Endings','Deep & Tight','Morning Wood','Wet Spot','Well Hung','Thirst Trap'][i],font=font,fill=(230,218,190));rooms.paste(im,(x,y))
rooms.save(qa/'evidence-v090-rooms.webp','WEBP',quality=88,method=6)
(qa/'results-v090.json').write_text((root/'town-all-rooms.json').read_text())

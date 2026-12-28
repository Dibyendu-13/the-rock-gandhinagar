import sys,time,os
from lib import *; import hall,rock
s=reset(); hall.build(True)
rm=rock.rockmat(); L=rock.slab(-1,rm); Rr=rock.slab(1,rm)
area((-11,-6.5,10),(0,-1,3),1.6,3300,(1,.86,.70)); area((9,-9,1),(2,-1,3),5,300,(.5,.68,1))
area((0,2.2,3.5),(0,-3,2.5),1.2,330,(1,.50,.18),6)
c=cam((0,-11,2.4),(0,0,2.9),30)
def ss(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def pose(t,portrait):
    o=.012+4.6*ss((t-.04)/.80)**1.25
    L.location.x=-o; Rr.location.x=o
    L.rotation_euler.z=-.10*ss(t); Rr.rotation_euler.z=.10*ss(t)
    y=-8.2+ (9.6 if not portrait else 9.2)*ss((t-.10)/.90)
    look(c,(0,y,2.9-1.0*ss(t)),(0,y+11,3.2-.65*ss(t)))
    c.data.sensor_fit='VERTICAL'; c.data.sensor_height=24; c.data.lens=(22 if not portrait else 25)-3*ss(t)
mode=sys.argv[1]
if mode=='test':
    for t in [float(x) for x in sys.argv[2].split(',')]:
        a=time.time(); pose(t,False); render(f'/home/claude/render/out/t_{t}.jpg',1280,720,16); print('T',t,time.time()-a,flush=True)
else:
    por=mode=='m'; n=int(sys.argv[2]); w,h=(720,1280) if por else (1600,900)
    if len(sys.argv)>4: w,h=int(sys.argv[4]),int(sys.argv[5])
    d=f'/home/claude/render/seq_{mode}'; os.makedirs(d,exist_ok=True)
    for i in range(n):
        p=f'{d}/{i:03d}.jpg'
        if os.path.exists(p): continue
        a=time.time(); pose(i/(n-1),por); render(p,w,h,int(sys.argv[3])); print(i,time.time()-a,flush=True)

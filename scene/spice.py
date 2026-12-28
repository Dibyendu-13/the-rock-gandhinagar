import sys
from lib import *
W,H,SP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
s=reset(); world((.08,.10,.12),.22)
st=mat('slab',(.05,.05,.046),.72,bump=.7,bscale=3.2,col2=(.125,.112,.092),cscale=.8)
base=lambda x,y: .22*fbm(x*.5,y*.5,7,3)+.10*fbm(x*2,y*4,4,8)
def grid(fn,x0,x1,y0,y1,n,m,cut=None):
    X,Y=np.meshgrid(np.linspace(x0,x1,n),np.linspace(y0,y1,n)); Z=fn(X,Y); v=np.stack([X,Y,Z],-1).reshape(-1,3);i=np.arange(n*n).reshape(n,n)
    f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    return obj(mesh('g',v.tolist(),f.tolist(),m,True))
grid(base,-6,6,-4,8,520,st)
def powder(cx,cy,r,h,col,col2,seed):
    m=mat('pw',col,1,bump=.7,bscale=38,col2=col2,cscale=11)
    def fn(X,Y):
        d=np.hypot((X-cx)*(1+.25*fbm(X*2,Y*2,3,seed)),(Y-cy)*1.05)/r; d=d*(1+.28*fbm((X-cx)*2.4,(Y-cy)*2.4,4,seed))
        z=np.where(d<1,h*(1-d)**1.05+.05*np.sqrt(np.clip(1-d,0,1)),-.12*(d-1)*6)
        return base(X,Y)+z+.035*fbm(X*9,Y*9,4,seed+3)*(d<1.05)-.004
    grid(fn,cx-r*1.4,cx+r*1.4,cy-r*1.4,cy+r*1.4,300,m)
    pts=[]
    for i in range(420):
        a=R.random()*6.28;q=r*(.92+abs(R.gauss(0,.22))); x,y=cx+q*math.cos(a),cy+q*math.sin(a); pts.append((x,y,float(base(np.array(x),np.array(y)))+.004,R.uniform(.004,.013)))
    v=[];f=[]
    for x,y,z,k in pts:
        o=len(v); v+=[(x+k,y,z),(x-k,y,z),(x,y+k,z),(x,y-k,z),(x,y,z+k),(x,y,z-k)]; f+=[(o,o+2,o+4),(o+2,o+1,o+4),(o+1,o+3,o+4),(o+3,o,o+4)]
    obj(mesh('gr',v,f,m))
powder(-1.55,.45,1.25,.80,(.78,.36,.012),(.88,.46,.03),1)
powder(1.05,1.0,1.05,.66,(.36,.026,.008),(.47,.05,.012),2)
powder(.35,-1.15,.72,.36,(.17,.085,.035),(.25,.14,.06),3)
B=lambda x,y: float(base(np.array(x),np.array(y)))
chi=mat('chi',(.26,.012,.006),.20,bump=.35,bscale=7,col2=(.40,.03,.01),cscale=4); stem=mat('stem',(.20,.17,.06),.7)
def chilli(x,y,a,L=1.0):
    n=22;P=[];k=R.uniform(-.5,.5);v=[];f=[];m=12
    for i in range(n):
        t=i/(n-1); ang=a+k*(t-.5)*1.6; 
        if i: x+=L/n*math.cos(ang);y+=L/n*math.sin(ang)
        r=.085*L*(math.sin(math.pi*min(1,.18+t*.82))**.7+.02)*(1+.16*math.sin(t*19)); z=B(x,y)+.075
        for j in range(m):
            q=2*math.pi*j/m; w=1+.22*math.sin(3*q+t*7); v.append((x-math.sin(ang)*r*w*math.cos(q),y+math.cos(ang)*r*w*math.cos(q),z+r*.72*w*math.sin(q)))
        P.append((x,y,z))
    for i in range(n-1):
        for j in range(m): f.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    obj(mesh('ch',v,f,chi,True)); p=P[0]; obj(curve([[p,(p[0]-.14*L*math.cos(a),p[1]-.14*L*math.sin(a),p[2]+.05),(p[0]-.26*L*math.cos(a+.3),p[1]-.26*L*math.sin(a+.3),p[2]+.10)]],.016,stem))
for x,y,a,l in((1.15,-1.0,.5,1.15),(1.2,-1.5,.1,1.0),(1.55,-.35,.25,1.05),(-.75,-1.75,3.5,.95)): chilli(x,y,a,l)
def scatter(m,n,cx,cy,sd,sc,j=.12):
    for i in range(n):
        x,y=R.gauss(cx,sd),R.gauss(cy,sd*.7); k=R.uniform(.8,1.2)
        v=[];f=[];q=12
        for a in range(7):
            for b in range(q):
                th=math.pi*a/6;ph=2*math.pi*b/q; w=1+j*math.sin(5*ph+a)*math.sin(th); v.append((math.sin(th)*math.cos(ph)*w,math.sin(th)*math.sin(ph)*w,math.cos(th)))
        for a in range(6):
            for b in range(q): f.append((a*q+b,(a+1)*q+b,(a+1)*q+(b+1)%q,a*q+(b+1)%q))
        obj(mesh('p',v,f,m,True),(x,y,B(x,y)+sc[2]*k*.8),(R.random()*.6,R.random()*.6,R.random()*6),tuple(c*k for c in sc))
scatter(mat('pep',(.018,.013,.010),.6,bump=1,bscale=30),95,-.55,-1.0,.55,(.045,.045,.045))
scatter(mat('cor',(.36,.24,.10),.7,bump=.5,bscale=30),70,.1,.35,.45,(.055,.055,.055),.05)
scatter(mat('car',(.16,.22,.07),.55,bump=.5,bscale=10),16,-2.6,-1.0,.40,(.13,.06,.055),.08)
# star anise
an=mat('an',(.10,.035,.014),.45,bump=.6,bscale=12)
for x,y in((-1.9,-1.35),(-1.35,-1.75),(.0,1.9)):
    a0=R.random()*6; z=B(x,y)+.06
    for k in range(8):
        a=a0+k*math.pi/4; v=[(0,0,0),(.12,.055,.03),(.27,0,.05),(.12,-.055,.03),(.12,0,-.04)]
        obj(mesh('an',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],an,True),(x,y,z),(0,0,a)).modifiers.new('s','SUBSURF').render_levels=2
        obj(bpy.data.meshes['p'],(x+.13*math.cos(a),y+.13*math.sin(a),z+.022),(0,0,a),(.045,.026,.022))
c=cam((-.2,-5.6,3.5),(0,-.05,.2),52,6.3,2.2)
area((-5,3.4,2.7),(0,0,.2),1.0,520,(1,.80,.58)); area((5,2,2),(0,0,0),3,130,(.5,.68,1))
render('/home/claude/render/out/spice.jpg',W,H,SP)

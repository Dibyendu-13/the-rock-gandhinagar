from lib import *
def lantern_mesh(cane,r=.42,h=1.7,n=34):
    ribs=[]
    for i in range(n):
        a=2*math.pi*i/n
        ribs.append([(r*(1-.10*abs(2*t-1)**3)*math.cos(a),r*(1-.10*abs(2*t-1)**3)*math.sin(a),h*(t-.5)) for t in [k/10 for k in range(11)]])
    c=curve(ribs,.011,cane,'lan',1)
    for z in(-.5,-.30,0,.30,.5):
        rr=r*(1-.10*abs(2*z)**3); s=c.splines.new('POLY'); s.points.add(35)
        for i in range(36): s.points[i].co=(rr*math.cos(i*math.pi/18),rr*math.sin(i*math.pi/18),z*h,1)
        s.use_cyclic_u=True
    return c
def chair_mesh(M):
    # curved cane back + seat + legs, as a curve + a lathe seat
    p=[]
    for i in range(15):
        a=math.radians(-105+15*i); x=.27*math.sin(a);y=.25*math.cos(a)
        p.append([(x*.86,y*.86,.44),(x*1.05,y*1.05,.80)])
    c=curve(p,.007,M['cane'],'chair',1)
    for z,k,b in((.80,1.05,1),(.62,.95,1),(.45,.88,1)):
        s=c.splines.new('POLY'); s.points.add(20)
        for i in range(21):
            a=math.radians(-105+10.5*i); s.points[i].co=(.27*k*math.sin(a),.25*k*math.cos(a),z,1)
    seat=lathe([(0,.40),(.235,.40),(.25,.42),(.25,.45),(.22,.475),(0,.48)],M['fabric'],28,'seat')
    legs=curve([[(sx*.17,sy*.17,.42),(sx*.22,sy*.22,0)] for sx in(-1,1) for sy in(-1,1)],.014,M['steel'],'legs',2)
    return c,seat,legs
def build(night=True,banquet=False):
    M={}
    M['steel']=mat('steel',(.018,.017,.016),.42,.6)
    M['cane']=mat('cane',(.42,.22,.085),.5)
    M['wood']=mat('wood',(.10,.045,.02),.32,bump=.15,bscale=5,col2=(.19,.09,.04),cscale=3,stretch=(1,9,1))
    M['slat']=mat('slat',(.11,.055,.026),.55,col2=(.17,.09,.045),cscale=2,stretch=(6,.4,1))
    M['fabric']=mat('fab',(.16,.17,.14),.9)
    M['floor']=mat('floor',(.045,.047,.045),.22,bump=.12,bscale=3,col2=(.085,.085,.078),cscale=.9)
    M['stone']=mat('stone',(.20,.17,.135),.85,bump=.6,bscale=5,col2=(.33,.28,.21),cscale=1.4)
    M['china']=mat('china',(.55,.52,.46),.3,bump=.1,bscale=20)
    M['slate']=mat('slatep',(.05,.052,.05),.5)
    M['glass']=mat('glass',(1,1,1),.0,trans=1,ior=1.45)
    M['core']=mat('core',(1,.8,.5),.8,emit=(1,.47,.14),es=3.0 if night else 2.0)
    M['flame']=mat('fl',(1,.8,.5),.8,emit=(1,.5,.16),es=40)
    M['leaf']=mat('leaf',(.02,.055,.018),.5,col2=(.05,.11,.03),cscale=1)
    M['trunk']=mat('trunk',(.06,.045,.03),.9)
    M['napkin']=mat('nap',(.62,.33,.07),.9)
    W,D,H=7.0,24.0,7.6
    # floor slabs
    for i in range(-8,7):
        for j in range(-4,14):
            box(i*1.5+.75+.006,i*1.5+.75+1.494,-3+j*2+.006,-3+j*2+1.994,-.1,R.uniform(-.003,0),M['floor'])
    box(-14,14,-14,26,-.2,-.09,M['steel'])
    # right wall: ashlar of rough stone with varying projection
    z=0
    while z<H:
        hh=R.choice([.32,.42,.55]); y=2.0+R.uniform(0,.5)
        while y<D:
            L=R.uniform(.7,1.9); p=R.uniform(0,.13)
            box(W-p,W+.4,y+.008,y+L-.008,z+.008,z+hh-.008,M['stone'],bev=.018); y+=L
        z+=hh
    # glazing: left wall and back wall
    for y in np.arange(0,D+.1,2.0): box(-W-.07,-W+.07,y-.035,y+.035,0,H,M['steel'])
    for z in(0.05,1.3,2.55,3.8,5.05,6.3,H): box(-W-.05,-W+.05,-2,D,z-.03,z+.03,M['steel'])
    for x in np.arange(-W,W+.1,1.75): box(x-.04,x+.04,D-.08,D+.08,0,H,M['steel'])
    for z in(0.05,1.3,2.55,3.8,5.05,6.3,H): box(-W,W,D-.05,D+.05,z-.03,z+.03,M['steel'])
    # ceiling slats and beams
    for x in np.arange(-W,W,.24): box(x,x+.09,-2,D,H,H+.22,M['slat'])
    box(-W,W,-2,D,H+.3,H+.35,M['steel'])
    for y in range(2,24,4): box(-W,W,y-.14,y+.14,H-.42,H-.02,M['steel'])
    # lanterns
    lm=lantern_mesh(M['cane']); core=lathe([(0,-.60),(.15,-.60),(.17,0),(.15,.60),(0,.60)],M['core'],20,'core')
    cords=[]
    spots=[]
    for j,y in enumerate(np.arange(3,23,2.6)):
        for x in((-3.6,0.1,3.7) if j%2==0 else (-1.9,1.9)):
            spots.append((x+R.uniform(-.35,.35),y+R.uniform(-.4,.4),R.uniform(3.7,5.6),R.uniform(.8,1.15)))
    for x,y,z,s in spots:
        obj(lm,(x,y,z),(0,0,R.random()*6),(s,s,s)); obj(core,(x,y,z),(0,0,0),(s,s,s)); cords.append([(x,y,z+.85*s),(x,y,H)])
    obj(curve(cords,.007,M['steel'],'cords',1))
    # furniture
    top=lathe([(0,.70),(.56,.70),(.60,.72),(.60,.75),(.58,.765),(0,.765)],M['wood'],56,'top')
    ped=lathe([(.30,0),(.30,.02),(.05,.05),(.04,.68),(.16,.70)],M['steel'],28,'ped')
    plate=lathe([(0,0),(.08,0),(.135,.018),(.14,.022),(.08,.008),(0,.008)],M['china'],36,'plate')
    gl=lathe([(.028,0),(.034,.05),(.036,.11),(.034,.11),(.032,.05),(.026,.006),(0,.006)],M['glass'],20,'gl')
    cup=lathe([(.035,0),(.04,.03),(.04,.06),(.034,.06),(.034,.015),(0,.015)],M['slate'],20,'cup'); fl=lathe([(0,.03),(.008,.04),(.006,.055),(0,.075)],M['flame'],10,'fl')
    nap=mesh('nap',*(lambda b:(b,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]))([(-.03,-.09,0),(.03,-.09,0),(.03,.09,0),(-.03,.09,0),(-.03,-.09,.012),(.03,-.09,.012),(.03,.09,.012),(-.03,.09,.012)]),M['napkin'])
    ch=chair_mesh(M)
    def chair(x,y,a):
        for m in ch: obj(m,(x,y,0),(0,0,a))
    def setting(x,y,z,a):
        obj(plate,(x,y,z)); obj(nap,(x,y,z+.02),(0,0,a)); 
        obj(gl,(x+.2*math.cos(a+.8),y+.2*math.sin(a+.8),z))
    def candle(x,y,z): obj(cup,(x,y,z)); obj(fl,(x,y,z))
    if not banquet:
        for j,y in enumerate(np.arange(2.6,22,2.45)):
            for x in((-5.0,-2.2,2.3,5.1) if j%2 else (-3.9,3.8,)):
                x+=R.uniform(-.12,.12); obj(top,(x,y,0)); obj(ped,(x,y,0)); candle(x,y,.766); a0=R.random()*.6+.4
                for k in range(4):
                    a=a0+k*math.pi/2; dx,dy=math.cos(a),math.sin(a)
                    chair(x+dx*.86,y+dy*.86,a-math.pi/2); setting(x+dx*.38,y+dy*.38,.766,a+math.pi/2)
    else:
        for x in(-4.4,0,4.4):
            box(x-.5,x+.5,2.5,20.5,.70,.76,M['wood'],bev=.01)
            for y in np.arange(3,20.5,2.9): box(x-.3,x+.3,y-.03,y+.03,0,.7,M['steel'])
            for y in np.arange(2.95,20.4,.72):
                for sx in(-1,1):
                    chair(x+sx*.80,y,-sx*math.pi/2); setting(x+sx*.30,y,.762,0 if sx>0 else math.pi)
                if int(y*10)%3: candle(x+R.uniform(-.05,.05),y+.36,.762)
    # palms & planting
    def frond(L):
        ps=[]
        v=[];f=[]
        for i in range(26):
            t=i/25; px=L*t; pz=L*(.55*t-.62*t*t); ll=.42*L*math.sin(math.pi*min(1,t*.9+.1))**.8*.55
            for sg in(-1,1):
                k=len(v); v+=[(px,0,pz),(px+.03*L,sg*.012,pz+.01),(px+ll*.75,sg*ll,pz-ll*.45)]; f.append((k,k+1,k+2))
        return mesh('frond',v,f,M['leaf'])
    fr=[frond(l) for l in(1.1,1.5,1.9)]
    def palm(x,y,z0,h,s=1,n=16):
        obj(curve([[(x,y,z0),(x+R.uniform(-.1,.1),y,z0+h*.5),(x,y,z0+h)]],.05*s,M['trunk'],'tr',2))
        for i in range(n): obj(R.choice(fr),(x,y,z0+h),(R.uniform(-.2,.2),R.uniform(-1.0,.35),i*2.4),(s,s,s))
    pot=lathe([(0,0),(.26,0),(.34,.5),(.36,.55),(.32,.55),(.30,.45),(0,.45)],M['slate'],36,'pot')
    for y in(1.6,7.5,13.3,19.2): obj(pot,(-6.35,y,0)); palm(-6.35,y,.4,1.3,.75,15)
    for y in(4.4,16): obj(pot,(6.3,y,0)); palm(6.3,y,.4,1.0,.65,13)
    # garden outside
    for i in range(26): palm(R.uniform(-16,-8.6),R.uniform(-1,27),0,R.uniform(1.5,6),R.uniform(1.2,2.1),18)
    for i in range(22): palm(R.uniform(-9,9),R.uniform(25.6,31),0,R.uniform(1.0,6),R.uniform(1.2,2.0),18)
    box(-40,40,-10,60,-.4,-.21,M['steel'])
    if night: world((.05,.10,.14),.55); area((-14,12,14),(-10,12,0),14,420,(.45,.66,1)); area((0,31,12),(0,27,2),12,420,(.45,.66,1))
    else: world((.62,.75,.85),1.1)
    # warm fill hidden from camera
    area((0,9,7.0),(0,9,0),9,620 if night else 150,(1,.66,.36),14)
    area((5.0,10,7.2),(7,10,2),.5,240,(1,.62,.30),20)
    return M

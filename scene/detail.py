import sys
from lib import *; import hall
q=float(sys.argv[1]);SP=int(sys.argv[2]); s=reset(); hall.build(True,True); s.view_settings.exposure=.55
c=cam((.62,2.15,1.22),(-.10,4.3,.70),40,2.0,1.8)
area((-1.6,4.6,2.4),(0,4,.76),.5,42,(1,.68,.38)); area((1.8,2.2,2.2),(0,3.6,.76),.8,9,(.6,.75,1))
render('/home/claude/render/out/setting.jpg',int(1600*q),int(1200*q),SP)

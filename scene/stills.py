import sys
from lib import *; import hall
k=sys.argv[1]; q=float(sys.argv[2]); SP=int(sys.argv[3]); o='/home/claude/render/out/'
s=reset(); hall.build(k!='day',k=='banquet')
def r(n,w,h): render(o+n+'.jpg',int(w*q),int(h*q),SP)
if k=='day':
    c=cam((0,1.4,1.9),(0,12.4,2.55),20); c.data.sensor_fit='VERTICAL';c.data.lens=19; l=bpy.data.lights.new('sun','SUN'); l.energy=3.2;l.angle=.02;l.color=(1,.86,.68); so=bpy.data.objects.new('sun',l);so.rotation_euler=(Vector((1,.35,-.72))).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(so)
    s.view_settings.exposure=.35; r('day',1800,1012)
elif k=='night':
    c=cam((0,1.4,1.9),(0,12.4,2.55),20); c.data.sensor_fit='VERTICAL';c.data.lens=19; r('night',1800,1012)
    c.data.sensor_fit='AUTO'; look(c,(-1.0,4.2,1.0),(1.2,11,6.6)); c.data.lens=30; r('lanterns',1200,1500)
    # table detail
    look(c,(-3.0,1.45,1.34),(-3.95,2.75,.74)); c.data.lens=42;c.data.dof.use_dof=True;c.data.dof.focus_distance=1.55;c.data.dof.aperture_fstop=1.6
    area((-5.2,4.2,2.3),(-3.9,2.6,.8),.5,34,(1,.7,.42)); r('table',1200,1500)
else:
    s.view_settings.exposure=.45
    c=cam((-2.2,.4,2.0),(1.2,12,2.0),24); r('banquet',1800,1012)

import bpy, math, random, numpy as np
from mathutils import Vector, Matrix
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=6
    c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4; c.sample_clamp_direct=0
    c.use_adaptive_sampling=True; c.adaptive_threshold=.04
    s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    s.render.image_settings.file_format='JPEG'; s.render.image_settings.quality=93
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(col,st):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'][0]
    b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
def mat(name,col,rough=.5,metal=0,emit=None,es=0,trans=0,bump=0,bscale=8,col2=None,cscale=3,ior=1.5,sheen=0,sss=0,stretch=(1,1,1),wear=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; I=p.inputs
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['IOR'].default_value=ior
    I['Transmission Weight'].default_value=trans
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.02,.01,.005); I['Subsurface Scale'].default_value=1
    if emit: I['Emission Color'].default_value=(*emit,1); I['Emission Strength'].default_value=es
    if bump or col2:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
        nt.links.new(tc.outputs['Object'],mp.inputs[0])
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.65
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.03
        nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],I['Normal'])
    if col2:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=cscale; n.inputs['Detail'].default_value=6
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66
        r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*col2,1)
        nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],I['Base Color'])
    return m
def mesh(name,v,f,m=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v],[],[tuple(x) for x in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if m: me.materials.append(m)
    return me
def obj(me,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),parent=None):
    o=bpy.data.objects.new(me.name,me); o.location=loc;o.rotation_euler=rot;o.scale=sc
    bpy.context.scene.collection.objects.link(o)
    if parent:o.parent=parent
    return o
def box(x0,x1,y0,y1,z0,z1,m,name='box',bev=0):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj(mesh(name,v,f,m))
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o
def lathe(prof,m,n=48,name='lathe',smooth=True):
    v=[];f=[]
    for r,z in prof:
        for i in range(n):
            a=2*math.pi*i/n; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return mesh(name,v,f,m,smooth)
def curve(paths,rad,m,name='curve',res=3,cyc=False):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=rad; c.bevel_resolution=res; c.use_fill_caps=True
    for p in paths:
        s=c.splines.new('POLY'); s.points.add(len(p)-1); s.points.foreach_set('co',[k for q in p for k in(*q,1)]); s.use_cyclic_u=cyc; s.use_smooth=True
    c.materials.append(m); return c
def join(meshes_objs):
    pass
def area(loc,target,size,power,col,sy=None,vis=False):
    l=bpy.data.lights.new('a','AREA'); l.energy=power;l.color=col;l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.collection.objects.link(o); o.visible_camera=vis; return o
def cam(loc,tgt,lens=30,dof=None,f=2.8):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o)
    s.camera=o; c.lens=lens; c.clip_start=.02; look(o,loc,tgt)
    if dof: c.dof.use_dof=True;c.dof.focus_distance=dof;c.dof.aperture_fstop=f
    return o
def look(o,loc,tgt):
    o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def render(path,w,h,spp):
    s=bpy.context.scene; s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=spp;s.render.filepath=path
    bpy.ops.render.render(write_still=True)
# numpy noise
def vnoise(x,y,seed=0):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);xf=x-xi;yf=y-yi
    def h(a,b):
        n=np.sin(a*127.1+b*311.7+seed*74.7)*43758.5453; return n-np.floor(n)
    u=xf*xf*(3-2*xf);v=yf*yf*(3-2*yf)
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v
def fbm(x,y,o=5,seed=0):
    t=0;a=.5
    for i in range(o): t=t+a*(vnoise(x,y,seed+i)-.5); x=x*2.03;y=y*2.03;a*=.5
    return t
def facets(x,z,n,ext,seed,amp):
    r=np.random.default_rng(seed); cx=r.uniform(-ext[0],ext[0],n);cz=r.uniform(ext[1],ext[2],n)
    wx=x+fbm(x*1.2,z*1.2,4,3)*.7; wz=z+fbm(x*1.2,z*1.2,4,9)*.7
    best=np.full(x.shape,1e9,'f'); k=np.zeros(x.shape,'i')
    for i in range(n):
        d=((wx-cx[i])**2+((wz-cz[i])*1.35)**2).astype('f'); m=d<best; best[m]=d[m]; k[m]=i
    gx=r.uniform(-.55,.55,n);gz=r.uniform(-.55,.55,n);c0=r.uniform(-.5,.5,n)
    return amp*(c0[k]+gx[k]*(wx-cx[k])+gz[k]*(wz-cz[k]))

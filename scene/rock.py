from lib import *
def seam(z): return .20*fbm(z*1.1,z*0+3.3,4,21)*3.2+.16*np.sin(z*1.1+.6)
def slab(side,m,N=760,Hz=13.0):
    nu=N;nz=N
    u=np.linspace(0,1,nu)**1.35; z=np.linspace(-2.5,Hz-2.5,nz)
    U,Z=np.meshgrid(u,z); S=seam(Z); X=S+side*U*11
    hh=facets(X,Z,150,(12,-3,11),5,.95)+facets(X,Z,900,(12,-3,11),11,.16)+fbm(X*.35,Z*.35,3,1)*1.2+fbm(X*3,Z*5,5,2)*.10+fbm(X*14,Z*20,3,6)*.018
    hh+= -.10*np.abs(np.sin(Z*2.3+fbm(X*.5,Z*.5,3,8)*5))**8   # bedding lines
    edge=np.clip(U*11/.22,0,1); hh=hh-(1-edge)**2*.16
    Y=-1.6-hh
    v=np.stack([X,Y,Z],-1).reshape(-1,3); idx=np.arange(nu*nz).reshape(nz,nu)
    q=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4)
    # inner wall along the seam
    nd=70; t=np.linspace(0,1,nd)[1:]; base=Y[:,0]
    T,ZZ=np.meshgrid(t,z); YY=base[:,None]+T*(1.0-base[:,None])
    XX=S[:,0][:,None]+side*(np.clip(T*3,0,1)*(.10+facets(YY*3,ZZ,160,(6,-3,11),31,.10)+np.abs(fbm(YY*3,ZZ*3,5,4))*.25))
    v2=np.stack([XX,YY,ZZ],-1).reshape(-1,3); o=len(v); i2=np.concatenate([idx[:,:1],(np.arange(nz*(nd-1)).reshape(nz,nd-1)+o)],1)
    q2=np.stack([i2[:-1,1:],i2[:-1,:-1],i2[1:,:-1],i2[1:,1:]],-1).reshape(-1,4)
    V=np.concatenate([v,v2]);Q=np.concatenate([q,q2])
    if side<0: Q=Q[:,::-1]
    me=bpy.data.meshes.new('slab'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel())
    me.loops.add(Q.size); me.loops.foreach_set('vertex_index',Q.astype('i').ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start',np.arange(0,Q.size,4,dtype='i')); me.update(calc_edges=True); me.validate()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.materials.append(m); return obj(me)
def rockmat(): return mat('rock',(.105,.095,.082),.82,bump=.55,bscale=9,col2=(.215,.185,.145),cscale=.8,stretch=(1,1,2.2))

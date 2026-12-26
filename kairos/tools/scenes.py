import bpy,sys,math,random,os
from mathutils import Vector
name=sys.argv[1]; W,H,SPP=map(int,sys.argv[2:5]); out=sys.argv[5]; opt=sys.argv[6] if len(sys.argv)>6 else ''
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles
c.samples=SPP; c.use_denoising=True; c.max_bounces=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.07; c.adaptive_min_samples=8; c.device='CPU'
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.threads_mode='AUTO'
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - High Contrast'
except Exception as e: print(e)
random.seed(4)
def world(v):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(1,1,1,1); b.inputs[1].default_value=v
def concrete(base=.32,scale=1.,joints=None,holes=False,rough=.85):
    """board-formed concrete; joints=(w,h) panel size in metres"""
    m=bpy.data.materials.new('c'); m.use_nodes=True; t=m.node_tree; n=t.nodes; l=t.links
    p=n.get('Principled BSDF'); p.inputs['Roughness'].default_value=rough
    co=n.new('ShaderNodeTexCoord'); g=n.new('ShaderNodeNewGeometry')
    def noise(s,d,r=.6):
        x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=s*scale; x.inputs['Detail'].default_value=d; x.inputs['Roughness'].default_value=r
        l.new(g.outputs['Position'],x.inputs['Vector']); return x.outputs[0]
    def math_(op,a,b):
        x=n.new('ShaderNodeMath'); x.operation=op
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: l.new(v,x.inputs[i])
        return x.outputs[0]
    big=noise(.55,8,.62); mid=noise(5,8,.7); fine=noise(70,4,.7)
    v=math_('ADD',math_('MULTIPLY',big,.75),math_('ADD',math_('MULTIPLY',mid,.35),math_('MULTIPLY',fine,.25)))
    v=math_('MULTIPLY',math_('POWER',v,1.7),base*2.1)
    # pits
    vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=16*scale; l.new(g.outputs['Position'],vo.inputs['Vector'])
    pit=math_('LESS_THAN',vo.outputs['Distance'],math_('MULTIPLY',math_('SUBTRACT',mid,.52),.55))
    v=math_('MULTIPLY',v,math_('SUBTRACT',1,math_('MULTIPLY',pit,.55)))
    cb=n.new('ShaderNodeCombineColor'); [l.new(v,cb.inputs[i]) for i in range(3)]
    l.new(cb.outputs[0],p.inputs['Base Color'])
    h=math_('ADD',math_('MULTIPLY',fine,.25),math_('SUBTRACT',math_('MULTIPLY',mid,.6),math_('MULTIPLY',pit,.8)))
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.8; b.inputs['Distance'].default_value=.02; l.new(h,b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m
def plain(v,rough=.5,emit=0,metal=0):
    m=bpy.data.materials.new('p'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(v,v,v,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=emit
    return m
def box(x,y,z,sx,sy,sz,m,rot=(0,0,0),bev=.012):
    me=bpy.data.meshes.new('b'); a,b_,c_=sx/2,sy/2,sz/2
    me.from_pydata([(-a,-b_,-c_),(a,-b_,-c_),(a,b_,-c_),(-a,b_,-c_),(-a,-b_,c_),(a,-b_,c_),(a,b_,c_),(-a,b_,c_)],[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    o=bpy.data.objects.new('b',me); sc.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    o.data.materials.append(m); return o
def cam(loc,tgt,lens=35,fstop=None,focus=None,roll=0,shift=(0,0)):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); d.lens=lens; d.shift_x,d.shift_y=shift
    if H>W: d.sensor_fit='VERTICAL'; 
    if fstop: d.dof.use_dof=True; d.dof.aperture_fstop=fstop; d.dof.focus_distance=focus
    sc.camera=o
def sun(direction,e,ang=.5):
    d=bpy.data.lights.new('s','SUN'); d.energy=e; d.angle=math.radians(ang); o=bpy.data.objects.new('s',d); sc.collection.objects.link(o)
    o.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler(); return o
def area(loc,tgt,e,size):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=size; o=bpy.data.objects.new('a',d); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def figure(x,y,face=0,stride=.28,reach=0,h=1.75):
    """standing person from a skinned stick skeleton; only ever used for silhouettes/shadows"""
    s=h/1.75
    V=[(0,0,.95),(0,0,1.2),(0,0,1.42),(0,.02,1.53),(0,.03,1.66), # pelvis chest neck headbase head
       (.1,0,.9),(.12,stride*.5,.5),(.12,stride*.7,.06),(.12,stride*.7+.17,.03),
       (-.1,0,.9),(-.12,-stride*.2,.5),(-.12,-stride,.08),(-.12,-stride+.17,.03),
       (.165,0,1.40),((.215,-.03,1.14) if not reach else (.2,.2,1.18)),((.21,.05,.88) if not reach else (.1,reach,1.12)),
       (-.165,0,1.40),(-.215,.02,1.14),(-.205,.10,.9)]
    R=[.15,.155,.085,.06,.105,.1,.07,.05,.04,.1,.07,.05,.04,.07,.052,.036,.07,.052,.036]
    E=[(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8),(0,9),(9,10),(10,11),(11,12),(2,13),(13,14),(14,15),(2,16),(16,17),(17,18)]
    me=bpy.data.meshes.new('f'); me.from_pydata([tuple(q*s for q in v) for v in V],E,[]); o=bpy.data.objects.new('f',me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    o.modifiers.new('s','SKIN')
    for i,r in enumerate(R): me.skin_vertices[0].data[i].radius=(r*s,r*s*(.72 if i<2 else 1))
    me.skin_vertices[0].data[0].use_root=True
    u=o.modifiers.new('u','SUBSURF'); u.levels=u.render_levels=2
    # long coat
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.235*s,radius2=.185*s,depth=.86*s,location=(x,y,.93*s)); k=bpy.context.object; k.scale=(1,.75,1); k.rotation_euler[2]=face
    o.location=(x,y,0); o.rotation_euler[2]=face
    from mathutils import Matrix
    hp=[]
    for (hx,hy,hz,rx,ry,rz) in((0,.03,1.625,.078,.098,.118),(0,0,1.50,.055,.055,.09)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=1); q=bpy.context.object; q.scale=(rx*s,ry*s,rz*s)
        v=Matrix.Rotation(face,3,'Z')@Vector((hx,hy,hz*s)); q.location=(x+v.x,y+v.y,v.z); q.rotation_euler[2]=face; hp.append(q)
    dk=plain(.02,.8); o.data.materials.append(dk); k.data.materials.append(dk); 
    for q in hp: q.data.materials.append(dk)

if name=='hero':
    # frontal wall, tie holes, slats off-screen throw the diagonal light; dark street on the right
    world(.012); M=concrete(.30)
    pw,ph=1.8,1.2
    for i in range(-6,1):
        for j in range(0,6):
            o=box(i*pw+pw/2,0,j*ph+ph/2,pw-.012,.3,ph-.012,M,bev=.006)
            for dx in(-.62,.62):
                for dz in (-.36,.36):
                    bpy.ops.mesh.primitive_cylinder_add(radius=.028,depth=.12,location=(i*pw+pw/2+dx,-.15,j*ph+ph/2+dz),rotation=(math.pi/2,0,0)); q=bpy.context.object; q.hide_render=True
                    b=o.modifiers.new('h','BOOLEAN'); b.object=q; b.operation='DIFFERENCE'; b.solver='EXACT'
    dark=plain(.02,.35); box(1.75+.35,.6,3.6,.7,1.6,7.4,dark)
    box(0,-3,-.05,40,12,.1,plain(.03,.18),bev=0)
    a=0; MM=[]
    d=Vector((.60+.10*a,.62,-.55+.04*a)); sun(d,2.5,2.6)
    # gobo: a few unequal openings, everything to the right stays dark
    piv=bpy.data.objects.new('piv',None); sc.collection.objects.link(piv)
    # work in wall space: point P on wall is lit through P-7*d
    n=Vector((math.sin(math.radians(34)),0,math.cos(math.radians(34)))) # normal of the diagonal stripes
    al=Vector((math.cos(math.radians(34)),0,-math.sin(math.radians(34))))
    ce=Vector((-2.0,0,3.0)); T=4.0
    bars=[(1.62,12),(-.55,.62),(-2.35,.95),(-4.6,1.2),(-7.5,2.0)]
    for (off,wd) in bars:
        c0=ce+n*(off+(wd/2 if off>0 else 0)); p=c0-d*T/d.y
        q=box(p.x,p.y,p.z,40,.02,wd,plain(.01),rot=(0,math.radians(34),0),bev=0); q.visible_camera=False; q.parent=piv
    rp=Vector((1.2+6,0,3))-d*T/d.y; q=box(rp.x,rp.y,rp.z,12,.02,20,plain(.01),bev=0); q.visible_camera=False
    # city behind
    R=random.Random(9)
    for i in range(46): box(R.uniform(4,17),R.uniform(12,24),R.uniform(-1,10),R.uniform(.05,.4),.05,R.uniform(.08,.8),plain(.8,.5,R.uniform(.6,5)),bev=0)
    for i in range(8): box(3.6+i*1.5,3+i*1.4,4,.22,.22,12,dark,bev=0)
    if H>W: cam((-1.3,-9.0,2.9),(-1.3,0,2.9),45,.2,8.85)
    else: cam((.35,-9.0,2.9),(.35,0,2.9),36,.16,8.85)
    if opt.startswith('anim'):
        N=int(opt[4:]); sc.render.image_settings.file_format='PNG'
        for f in range(N):
            u=-math.cos(math.pi*f/(N-1)); piv.location=n*(.34*u); sc.render.filepath=f'{out}/{f:03d}.png'
            bpy.ops.render.render(write_still=True)
        sys.exit()
elif name=='meeting':
    # two shafts of light meet on the wall and form the logo's "A" (Λ)
    world(.016); M=concrete(.34)
    for i in range(-5,6):
        for j in range(-1,6):
            o=box(i*1.8,0,j*1.2+.6,1.788,.3,1.188,M,bev=.006)
            for dx in(-.62,.62):
                for dz in(-.36,.36):
                    q=box(i*1.8+dx,-.151,j*1.2+.6+dz,.045,.006,.045,plain(.004,.9),bev=0)
    d=Vector((.38,.72,-.40)); sun(d,2.7,2.0); T=4.5; sh=d*T/d.y
    cu=bpy.data.curves.new('g','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    A=[(-4.75,-2.2),(.35,4.55),(5.45,-2.2),(3.75,-2.2),(.35,2.35),(-3.05,-2.2)]
    for pts in([(-30,-30),(30,-30),(30,30),(-30,30)],A):
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=True
        for p,(x,z) in zip(sp.points,pts): p.co=(x,z,0,1)
    g=bpy.data.objects.new('g',cu); sc.collection.objects.link(g); g.rotation_euler=(math.pi/2,0,0); g.location=(-sh.x,-sh.y,-sh.z); g.visible_camera=False; cu.materials.append(plain(.01))
    cam((-2.4,-8.2,1.5),(.15,0,2.45),36)
elif name=='towers':
    world(.055); M=concrete(.36,.5); g=plain(.015,.12)
    def tower(x,y,rz,floors,w):
        for f in range(floors):
            z=f*3.4; R=random.Random(f*7+int(x*3))
            for (dx,dy,sx,sy) in((0,-w/2,w,1.2),(0,w/2,w,1.2),(-w/2,0,1.2,w),(w/2,0,1.2,w)):
                v=Vector((dx,dy,0)); v.rotate(__import__('mathutils').Euler((0,0,rz)))
                box(x+v.x,y+v.y,z,sx+1.0,sy+.3,1.15,M,rot=(0,0,rz),bev=.03)
        box(x,y,floors*1.7,w-.6,w-.6,floors*3.4,g,rot=(0,0,rz),bev=0)
        for s in(-1,-.5,0,.5,1):
            v=Vector((s*w/2.1,-w/2-.5,0)); v.rotate(__import__('mathutils').Euler((0,0,rz))); box(x+v.x,y+v.y,floors*1.7,.42,1.5,floors*3.4,M,rot=(0,0,rz),bev=.03)
    tower(-11,14,.3,22,13); tower(12,17,-.35,26,14); tower(2,44,.1,30,15)
    sun((.75,.45,-.55),5.5,.4); cam((1,-14,1.5),(1.2,18,21),21)
elif name=='fabric':
    world(.02); M=concrete(.27)
    for i in range(-4,5):
        for j in range(4): box(i*1.8,2.6,j*1.2+.6,1.79,.2,1.19,M,bev=.006)
    box(0,0,-.05,20,12,.1,concrete(.2),bev=0)
    box(0,.6,3.62,6,.04,.04,plain(.5,.25,metal=1))
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=150,y_subdivisions=190,size=1,location=(0,.6,1.95),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(2.9,3.3,1)
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    for v in o.data.vertices:
        u=(v.co.x/2.9+.5); w=.5-v.co.z/3.3
        ph=u*46+math.sin(u*9)*2.2+w*1.6*math.sin(u*5+1)
        v.co.y+=.085*(1+.9*w)*math.sin(ph)+.05*math.sin(u*71+w*3)*(.3+w)+.28*w*w*math.sin(u*4+.6)+.05*math.sin(w*9+u*12)
        v.co.x*=(1-.18*math.sin(w*2.6)); v.co.x+=.35*w*w; v.co.z+=.10*w*math.sin(u*7)
    m=plain(.022,.46); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Sheen Weight'].default_value=.3; p.inputs['Specular IOR Level'].default_value=.45
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sun((.72,.55,-.52),2.6,.6); 
    q=box(-5.2,-3,2.6,.1,5,8,plain(.01),bev=0); q.visible_camera=False
    q.location=(-6.0,-3.6,1.0); area((4,-3,3.5),(0,.6,1.8),160,1.2); area((-3.2,-1.2,3),(0,.6,1.6),60,.5)
    cam((-.9,-6.3,1.55),(.25,.6,1.95),44,2.8,6.9)
elif name=='city':
    world(.004); R=random.Random(12); 
    road=plain(.03,.3); box(0,0,-.05,900,900,.1,road,bev=0)
    def win():
        m=bpy.data.materials.new('w'); m.use_nodes=True; t=m.node_tree; n=t.nodes; l=t.links; p=n['Principled BSDF']; p.inputs['Base Color'].default_value=(.035,.035,.035,1); p.inputs['Roughness'].default_value=.35
        g=n.new('ShaderNodeNewGeometry'); s=n.new('ShaderNodeVectorMath'); s.operation='DIVIDE'; s.inputs[1].default_value=(2.2,2.2,3.3); l.new(g.outputs['Position'],s.inputs[0])
        f=n.new('ShaderNodeVectorMath'); f.operation='FLOOR'; l.new(s.outputs[0],f.inputs[0]); wn=n.new('ShaderNodeTexWhiteNoise'); l.new(f.outputs[0],wn.inputs[0])
        fr=n.new('ShaderNodeVectorMath'); fr.operation='FRACTION'; l.new(s.outputs[0],fr.inputs[0]); sx=n.new('ShaderNodeSeparateXYZ'); l.new(fr.outputs[0],sx.inputs[0])
        def M(op,a,b):
            x=n.new('ShaderNodeMath'); x.operation=op
            for i,v in enumerate((a,b)):
                if isinstance(v,(int,float)): x.inputs[i].default_value=v
                else: l.new(v,x.inputs[i])
            return x.outputs[0]
        nz=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'],nz.inputs[0])
        lit=M('GREATER_THAN',wn.outputs['Value'],.85); z=M('MULTIPLY',M('GREATER_THAN',sx.outputs[2],.35),M('LESS_THAN',sx.outputs[2],.8)); up=M('LESS_THAN',M('ABSOLUTE',nz.outputs[2],0),.5)
        c2=M('POWER',wn.outputs['Value'],9); e=M('MULTIPLY',M('MULTIPLY',lit,z),M('MULTIPLY',up,M('MULTIPLY',c2,2.6))); p.inputs['Emission Color'].default_value=(1,1,1,1); l.new(e,p.inputs['Emission Strength']); return m
    wm=win(); lamp=plain(1,.5,14); car=plain(1,.5,30)
    for i in range(-13,14):
        for j in range(-3,26):
            cx,cy=i*44,j*44
            for a in(-1,1):
                for b in(-1,1):
                    if R.random()<.06: continue
                    h=R.choice([18,24,30,36,50,70])*R.uniform(.8,1.3)*(1.6 if (abs(i)<4 and 5<j<14 and R.random()<.4) else 1)
                    w,d=R.uniform(12,16.5),R.uniform(12,16.5); box(cx+a*8.6,cy+b*8.6,h/2,w,d,h,wm,bev=0)
                    if R.random()<.6: box(cx+a*8.6+R.uniform(-3,3),cy+b*8.6,h+1.5,4,4,3,plain(.04),bev=0)
    for i in range(-13,14):
        for k in range(0,150):
            y=-120+k*8.3+R.uniform(-3,3)
            if R.random()<.75: box(i*44+22+R.choice([-3,3]),y,.8,.9,2.2,.5,car if R.random()<.6 else lamp,bev=0)
    for j in range(-3,26):
        for k in range(0,110):
            if R.random()<.5: box(-500+k*9+R.uniform(-3,3),j*44+22+R.choice([-3,3]),.8,2.2,.9,.5,lamp,bev=0)
    sun((.5,.6,-.5),0.4,8); cam((22,-150,150),(30,190,0),34)
elif name=='screen':
    world(.004); M=concrete(.3)
    for s in(-1,1):
        for j in range(12): box(s*6.2,j*2.4-4,2.6,.3,2.39,5.2,M,bev=.01)
        for j in range(6): box(s*5.3,j*4.8-3,2.6,.7,.7,5.2,M,bev=.02)
    box(0,8,-.05,13,30,.1,plain(.05,.16),bev=0); box(0,8,5.3,13,30,.2,M,bev=0)
    for j in range(8): box(0,j*3-4,5.0,12.4,.35,.5,M,bev=.01)
    box(0,20,2.6,13,.3,5.4,M); box(0,17,2.45,7.4,.08,3.15,plain(1,.5,7),bev=0)
    figure(1.35,9.2,face=0,stride=.12); 
    cam((-1.0,-4.6,1.25),(.1,17,2.35),36)
elif name=='slot':
    world(.02); M=concrete(.33,.7)
    for s in(-1,1):
        for j in range(5): box(s*(3.05+.0),6,j*1.8+.9,5.7,1.2,1.785,M,bev=.01)
    for s in(-1,1):
        for j in range(8): box(s*5.9,j*2-6,4,.3,1.99,9,M,bev=.01)
    box(0,0,-.05,14,16,.1,concrete(.22,.8,rough=.45),bev=0); box(0,-1.4,9,14,14.8,.2,M,bev=0)
    box(0,14,4,9,.1,14,plain(1,.5,9),bev=0); sun((-.10,-.8,-.42),14,.3); area((-3,-5,7),(0,6,2),260,3); area((4,-6,5),(3,6,4),90,2)
    cam((-2.2,-5.6,1.2),(-.1,6,3.4),24)
elif name=='chair':
    world(.02); M=concrete(.34)
    for i in range(-5,6):
        for j in range(5): box(i*1.8,2.4,j*1.2+.6,1.79,.2,1.19,M,bev=.006)
    box(0,-1,-.05,22,12,.1,concrete(.24,.8,rough=.5),bev=0)
    k=plain(.012,.35); st=plain(.5,.2,metal=1); cx,cy=.35,.6; 
    box(cx,cy,.46,.5,.48,.07,k,bev=.03); box(cx+.0,cy+.26,.80,.5,.05,.34,k,rot=(.16,0,0),bev=.02)
    for a in(-1,1):
        box(cx+a*.23,cy-.2,.23,.022,.022,.46,st,bev=0); box(cx+a*.23,cy+.23,.46,.022,.022,.92,st,rot=(.03,0,0),bev=0)
    sun((.62,.55,-.52),8,.5)
    # window mask
    for (x,z,sx,sz) in((-9.4,3,6,14),(1.0,3,8,14),(-4.7,12.5,14,8.2),(-4.7,2.3,14,3.2),(-4.75,5.5,.3,14)):
        q=box(x,-4.6,z,sx,.05,sz,k,bev=0); q.visible_camera=False
    cam((.15,-6.4,1.35),(.15,2,1.75),40)
elif name=='door':
    world(.006); M=concrete(.32)
    for s in(-1,1):
        for j in range(14): box(s*2.0,j*2-6,2.2,.3,1.99,4.4,M,bev=.01)
    box(0,6,-.05,5,30,.1,plain(.05,.2),bev=0); 
    for j in range(14):
        if j%3!=1: box(0,j*2-6,4.45,4.4,1.99,.2,M,bev=.01)
    box(-1.45,20,2.2,1.2,.3,4.4,M); box(1.45,20,2.2,1.2,.3,4.4,M); box(0,20,3.9,2,.3,1.2,M); box(0,24,2,8,.1,9,plain(1,.5,11),bev=0)
    sun((.35,.12,-1),3.5,.6); cam((.55,-5.2,1.45),(.0,20,1.9),30)
sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)

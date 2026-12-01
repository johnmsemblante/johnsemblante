"""Bounded wavy locks and strand-grain PBR maps, authored on the fitted scalp."""
import math,json
import bpy
import numpy as np

def image(name,rgba,out,normal=False):
    h,w=rgba.shape[:2]
    im=bpy.data.images.new(name,width=w,height=h,alpha=True)
    if normal:im.colorspace_settings.name='Non-Color'
    im.pixels[:]=rgba.astype(np.float32).ravel()
    im.filepath_raw=str(out/(name+'.png'));im.file_format='PNG';im.save();im.pack()
    return im

def material(name,color,normal=None):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    nodes=mat.node_tree.nodes;links=mat.node_tree.links;bs=nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.82
    bs.inputs['Specular IOR Level'].default_value=.18
    tex=nodes.new('ShaderNodeTexImage');tex.image=color
    links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if normal:
        tex=nodes.new('ShaderNodeTexImage');tex.image=normal
        bump=nodes.new('ShaderNodeNormalMap');bump.inputs['Strength'].default_value=.24
        links.new(tex.outputs['Color'],bump.inputs['Color']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return mat

def maps(cap,face_data,out):
    source=face_data['photo'];w,h=source.size
    photo=np.array(source.pixels[:],dtype=np.float32).reshape(h,w,4)
    size=1024
    u,v=np.meshgrid(np.linspace(0,1,size,endpoint=False),np.linspace(0,1,size))
    # Bake the reference's actual strand detail onto the scalp unwrap. Front
    # uses the reference's hair region; unseen rear uses dense crown samples.
    grid=np.array([p.co[:] for p in cap.data.vertices]).reshape(25,96,3)
    grid=np.concatenate([grid,grid[:,:1]],axis=1)
    ring=(1-v)*24;column=u*96
    r0=np.minimum(ring.astype(int),23);c0=column.astype(int)
    fr=(ring-r0)[:,:,None];fc=(column-c0)[:,:,None]
    coords=(grid[r0,c0]*(1-fc)+grid[r0,c0+1]*fc)*(1-fr)+(grid[r0+1,c0]*(1-fc)+grid[r0+1,c0+1]*fc)*fr
    root=grid[24,72,2];top=float(grid[:,:,2].max());extent=float(np.abs(grid[:,:,0]).max())
    pu=.5+coords[:,:,0]/extent*.385
    py=.2424-(coords[:,:,2]-root)/max(.01,top-root)*.2104
    def sample(x,y):
        x=np.clip(x,0,1)*(w-1);y=(1-np.clip(y,0,1))*(h-1)
        ix=x.astype(int);iy=y.astype(int);fx=(x-ix)[:,:,None];fy=(y-iy)[:,:,None]
        return (photo[iy,ix,:3]*(1-fx)+photo[iy,np.minimum(ix+1,w-1),:3]*fx)*(1-fy)+(photo[np.minimum(iy+1,h-1),ix,:3]*(1-fx)+photo[np.minimum(iy+1,h-1),np.minimum(ix+1,w-1),:3]*fx)*fy
    front=sample(pu,py)
    # Periodic crown sampling joins the left/right UV seam continuously.
    tile=sample(.30+(.5-.5*np.cos(u*math.tau))*.40,.08+v*.12)
    valid=(front.mean(axis=2)<.30)&(front[:,:,0]<front[:,:,1]*1.32+.008)&(py>.015)&(py<.60)&((py<.33)|(np.abs(pu-.5)>.26))
    frontal=np.clip((-np.sin(u*math.tau)-.10)/.45,0,1)*valid
    rgb=(front*frontal[:,:,None]+tile*(1-frontal[:,:,None]))*.94
    rgba=np.ones((size,size,4),dtype=np.float32);rgba[:,:,:3]=rgb
    color=image('Wavy-hair-reference-grain-v5',rgba,out)
    dy,dx=np.gradient(rgb.mean(axis=2))
    normal=np.stack([-dx*5,-dy*5,np.ones_like(dx)],axis=2)
    normal/=np.linalg.norm(normal,axis=2)[:,:,None];rgba[:,:,:3]=normal*.5+.5
    bump=image('Wavy-hair-fiber-normal-v5',rgba,out,True)
    fibers=bpy.data.materials.new('Wavy-grain-fibers-v5');fibers.use_nodes=True
    bs=fibers.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(.008,.006,.0048,1)
    bs.inputs['Roughness'].default_value=.63;bs.inputs['Specular IOR Level'].default_value=.26
    return material('Wavy-fiber-base-v5',color,bump),fibers,np.median(rgb.reshape(-1,3),axis=0)

def build(cap,face_data,center,scalp,hairline,bind,out):
    base,locks,tone=maps(cap,face_data,out)
    cap.data.materials.clear();cap.data.materials.append(base)
    uv=cap.data.uv_layers.new(name='UVMap')
    # Unwrap by the authored scalp grid. Correct the seam per face instead of
    # interpolating the last segment across the entire fiber atlas.
    for poly in cap.data.polygons:
        seam=any(cap.data.loops[i].vertex_index%96==95 for i in poly.loop_indices)
        for i in poly.loop_indices:
            idx=cap.data.loops[i].vertex_index;ring,k=divmod(idx,96)
            u=k/96
            if seam and k==0:u=1
            uv.data[i].uv=(u,1-ring/24)
    vertices=[];faces=[]
    rng=np.random.default_rng(8719)
    for index in range(120):
        # Broad coverage with extra staggered locks along the frontal edge.
        theta=float(rng.uniform(-math.pi,math.pi))
        limit=hairline(theta)
        end=limit+float(rng.uniform(-.025,.012)) if index<44 else float(rng.uniform(.35,limit-.02))
        length=float(rng.uniform(.28,.57));start=max(.035,end-length)
        phase=float(rng.uniform(0,math.tau));amplitude=float(rng.uniform(.025,.055))
        lift=float(rng.uniform(.001,.0032));segments=11
        for strand in range(4):
            points=[];normals=[];start_vertex=len(vertices)
            radius=float(rng.uniform(.00011,.00019))
            phase_shift=float(rng.uniform(-.10,.10));tip_shift=float(rng.uniform(-.018,.012))
            for j in range(segments+1):
                t=j/segments;phi=start+(end-start+tip_shift)*t
                angle=theta+amplitude*math.sin(phase+phase_shift+t*math.pi*1.5)+(strand-1.5)*.0065+.001*math.sin(t*9+strand)
                phi=min(phi,hairline(angle)+.014)
                p,n=scalp(angle,phi)
                p+=n*(.00035+lift*math.sin(math.pi*t)**.8+strand*.00013)
                points.append(p);normals.append(n)
            for j,p in enumerate(points):
                tangent=(points[min(j+1,segments)]-points[max(0,j-1)]).normalized()
                across=tangent.cross(normals[j]).normalized();up=tangent.cross(across).normalized()
                taper=.12+.88*math.sin(math.pi*j/segments)**.35
                for k in range(3):
                    a=k*math.tau/3
                    vertices.append(p+(across*math.cos(a)+up*math.sin(a))*radius*taper)
                if j:
                    for k in range(3):
                        a=start_vertex+(j-1)*3+k;b=start_vertex+(j-1)*3+(k+1)%3
                        c=start_vertex+j*3+(k+1)%3;d=start_vertex+j*3+k
                        faces.append((a,b,c,d))
    mesh=bpy.data.meshes.new('Grouped-wavy-hair-grain');mesh.from_pydata(vertices,[],faces);mesh.update()
    obj=bpy.data.objects.new('Grouped-wavy-hair-grain',mesh);bpy.context.collection.objects.link(obj)
    mesh.materials.append(locks);bind(obj,'head')
    report={'waveGroups':120,'fineGeometryStrands':480,'strandTriangles':len(faces)*2,'palette':tone.tolist(),'baseAtlas':[1024,1024]}
    (out/'hair-groom-v5.json').write_text(json.dumps(report,indent=2));print('HAIR_GROOM',json.dumps(report))

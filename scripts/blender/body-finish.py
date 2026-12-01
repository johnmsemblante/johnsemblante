"""Seated garment tailoring, anatomical hands and close-fitting resting headphones.

Authored after the seated bind pose: sleeve bends are fitted in that pose rather
than inflated by a standing garment's elbow weights. No runtime modifiers.
"""
import bpy, bmesh, math, json
import numpy as np
from mathutils import Vector, Quaternion

def pose_fingers(rig):
    # Each joint has its own flexion. Retain the existing arm/wrist placement.
    left={'index':(.36,.80,.45),'middle':(.44,.92,.55),'ring':(.50,1.0,.60),'pinky':(.56,1.04,.62),'thumb':(.18,.42,.28)}
    right={'index':(.12,.32,.18),'middle':(.16,.36,.20),'ring':(.20,.40,.23),'pinky':(.24,.44,.26),'thumb':(.10,.22,.14)}
    for side,angles in [('l',left),('r',right)]:
        for finger,values in angles.items():
            for joint,angle in enumerate(values,1):
                bone=rig.pose.bones[f'{finger}_{joint:02}_{side}']
                bone.rotation_quaternion=bone.rotation_quaternion@Quaternion((1,0,0),angle)
    bpy.context.view_layer.update()

def mesh(name,verts,faces,uvs,mat,bind,bone='spine_03'):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    data.materials.append(mat);layer=data.uv_layers.new(name='Tailored-UV')
    for loop in data.loops:layer.data[loop.index].uv=uvs[loop.vertex_index]
    bind(obj,bone)
    return obj

def grid(name,rows,mat,bind,bone='spine_03',u_repeat=1.,v_repeat=1.):
    count=len(rows[0]);verts=[p for row in rows for p in row]
    faces=[(i*count+j,i*count+j+1,(i+1)*count+j+1,(i+1)*count+j) for i in range(len(rows)-1) for j in range(count-1)]
    uv=[(j/(count-1)*u_repeat,i/(len(rows)-1)*v_repeat) for i in range(len(rows)) for j in range(count)]
    return mesh(name,verts,faces,uv,mat,bind,bone)

def knit(mat,out):
    # Seamless fine cotton relief; no misplaced seams from a garment UV atlas.
    size=512;y,x=np.mgrid[:size,:size]/size
    height=.28*np.sin(x*math.tau*64+.65*np.sin(y*math.tau*64))+.12*np.cos(y*math.tau*128)
    dx=(np.roll(height,-1,1)-np.roll(height,1,1))*.13
    dy=(np.roll(height,-1,0)-np.roll(height,1,0))*.13
    normal=np.stack([-dx,-dy,np.ones_like(dx)],axis=-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    pixels=np.concatenate([normal*.5+.5,np.ones((size,size,1))],axis=-1)
    image=bpy.data.images.new('Tailored-cotton-normal-v7',width=size,height=size,alpha=False)
    image.colorspace_settings.name='Non-Color';image.pixels[:]=pixels.astype(np.float32).ravel()
    image.filepath_raw=str(out/'tailored-cotton-normal-v7.png');image.file_format='PNG';image.save();image.pack()
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.012,.014,.018,1)
    bs.inputs['Roughness'].default_value=.88;bs.inputs['Specular IOR Level'].default_value=.24
    for node in mat.node_tree.nodes:
        if node.type=='TEX_IMAGE':node.image=image
        if node.type=='NORMAL_MAP':node.inputs['Strength'].default_value=.24

def clothes(rig,hood,tee,hoodmat,cloth,trim,metal,bind,curves,box,out):
    for name in ['Black-hooded-jacket','Black-crew-neck-Tshirt','Crew-neck-rib','Jacket-zipper-rail','Jacket-zipper-rail.001','Hood-drawcord','Hood-drawcord.001','Drawcord-metal-tip','Drawcord-metal-tip.001']:
        obj=bpy.data.objects.get(name)
        if obj:bpy.data.objects.remove(obj,do_unlink=True)
    knit(hoodmat,out)
    trim.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.009,.011,.014,1)
    # Hem, waist, chest, shoulder and collar sections: continuous front edges.
    sections=[(.525,.150,.098,.016),(.57,.149,.099,.014),(.64,.143,.096,.011),(.72,.149,.101,.008),(.80,.161,.103,.005),(.865,.174,.103,.001),(.905,.179,.098,-.003),(.932,.171,.093,-.007),(.950,.153,.085,-.010),(.967,.129,.076,-.012),(.982,.088,.064,-.015),(.994,.057,.056,-.016)]
    def sample(t,inner=False):
        at=t*(len(sections)-1);i=min(int(at),len(sections)-2);f=at-i
        p0=sections[max(0,i-1)];p1=sections[i];p2=sections[i+1];p3=sections[min(len(sections)-1,i+2)]
        z,rx,ry,cy=[.5*((2*p1[k])+(-p0[k]+p2[k])*f+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*f*f+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*f*f*f) for k in range(4)]
        if inner:rx-=.007;ry-=.007
        return z,rx,ry,cy
    rows=[];edges=[[],[]]
    for i in range(41):
        t=i/40;z,rx,ry,cy=sample(t);gap=.007+.044*min(1,max(0,(z-.56)/.40))
        opening=math.asin(min(.90,gap/rx));row=[]
        for j in range(65):
            a=opening+(math.tau-2*opening)*j/64
            relief=.0008*math.sin(3*a+z*72)+.0013*math.sin(z*113+a*4)*math.exp(-((z-.64)/.09)**2)
            row.append(Vector((math.sin(a)*(rx+relief),cy-math.cos(a)*(ry+relief),z)))
        rows.append(row);edges[0].append(row[0]);edges[1].append(row[-1])
    grid('Tailored-open-hoodie-torso',rows,hoodmat,bind,u_repeat=4,v_repeat=4)
    # Smooth undershirt covers the front and ends in a real rounded crew collar.
    tshirt=[]
    for i in range(25):
        z=.53+i/24*.450
        # Invert the nonuniform section heights rather than stretching a grid.
        k=next((k for k in range(len(sections)-1) if sections[k][0]<=z<=sections[k+1][0]),len(sections)-2)
        f=max(0,min(1,(z-sections[k][0])/(sections[k+1][0]-sections[k][0])))
        rx=(sections[k][1]*(1-f)+sections[k+1][1]*f)-.009;ry=(sections[k][2]*(1-f)+sections[k+1][2]*f)-.008;cy=sections[k][3]*(1-f)+sections[k+1][3]*f
        tshirt.append([Vector((math.sin(a)*rx,cy-math.cos(a)*ry,z)) for a in [j*math.tau/48 for j in range(49)]])
    grid('Fitted-cotton-undershirt',tshirt,cloth,bind,u_repeat=3,v_repeat=3)
    curves('Soft-crew-neck-binding',[[Vector((math.sin(a)*.067,-.015-math.cos(a)*.055,.973)) for a in [j*math.tau/64 for j in range(65)]]],.0020,trim,'spine_03',2)
    # Drape the collapsed hood behind the neck, with a rounded bound edge.
    hoodrows=[]
    for i in range(13):
        t=i/12;row=[]
        for j in range(49):
            a=-.25+(math.pi+.50)*j/48
            rx=.061+.032*math.sin(t*math.pi*.80);ry=.057+.039*math.sin(t*math.pi*.72)
            z=.986-.066*t+.005*math.sin(a)-.004*math.sin(a*3)*math.sin(t*math.pi)
            row.append(Vector((rx*math.cos(a),-.012+ry*math.sin(a),z)))
        hoodrows.append(row)
    grid('Draped-folded-hood',hoodrows,hoodmat,bind,u_repeat=3,v_repeat=2)
    curves('Soft-hood-binding',[hoodrows[0]],.0022,trim,'spine_03',2)
    for side in ['l','r']:
        shoulder=rig.data.bones['upperarm_'+side].head_local.copy();elbow=rig.data.bones['lowerarm_'+side].head_local.copy();wrist=rig.data.bones['hand_'+side].head_local.copy()
        upper=(elbow-shoulder).normalized();fore=(wrist-elbow).normalized()
        p1=elbow-upper*.040;p2=elbow+fore*.040;end=wrist-fore*.017
        centers=[]
        for i in range(33):
            t=i/32
            if t<.40:p=shoulder.lerp(p1,t/.40)
            elif t<.62:
                f=(t-.40)/.22;p=p1*(1-f)**2+elbow*(2*f*(1-f))+p2*f*f
            else:p=p2.lerp(end,(t-.62)/.38)
            centers.append(p)
        sleeve=[];u=Vector((0,1,0))
        for i,center in enumerate(centers):
            t=i/32;tangent=(centers[min(i+1,32)]-centers[max(i-1,0)]).normalized()
            u=(u-tangent*u.dot(tangent)).normalized();v=tangent.cross(u).normalized()
            radius=.043*(1-t)+.027*t+.0020*math.sin(t*math.pi)
            sleeve.append([center+(u*math.cos(a)+v*math.sin(a)*.96)*(radius+.0012*math.sin(t*49+a*2)*math.exp(-((t-.52)/.18)**2)) for a in [j*math.tau/40 for j in range(41)]])
        # Round the sleeve head into the shoulder; an open starting ring reads
        # like a cut plastic panel when viewed above the armhole.
        first_tangent=(centers[1]-centers[0]).normalized()
        first_u=(Vector((0,1,0))-first_tangent*first_tangent.y).normalized();first_v=first_tangent.cross(first_u).normalized()
        cap=[]
        for along,radius in [(-.038,.001),(-.032,.026),(-.019,.038)]:
            cap.append([shoulder+upper*along+(first_u*math.cos(a)+first_v*math.sin(a)*.96)*radius for a in [j*math.tau/40 for j in range(41)]])
        sleeve=cap+sleeve
        obj=grid('Tailored-sleeve-'+side,sleeve,hoodmat,bind,'upperarm_'+side,u_repeat=2,v_repeat=4)
        # Blend at the bend, keeping the cuff attached to the forearm.
        obj.vertex_groups['upperarm_'+side].remove(list(range(len(obj.data.vertices))))
        groups=[obj.vertex_groups.get(n) or obj.vertex_groups.new(name=n) for n in ['upperarm_'+side,'lowerarm_'+side]]
        for i in range(len(sleeve)):
            f=max(0,min(1,(max(0,i-3)/32-.36)/.28));f=f*f*(3-2*f);ids=list(range(i*41,(i+1)*41))
            if f<1:groups[0].add(ids,1-f,'REPLACE')
            if f>0:groups[1].add(ids,f,'REPLACE')
        cuff=[]
        for i in range(7):
            t=i/6;radius=.026*(1-t)+.0218*t+.0008*math.sin(t*math.pi)
            cuff.append([wrist+fore*(-.023+t*.020)+(u*math.cos(a)+v*math.sin(a))*(radius+.00035*math.cos(a*32)) for a in [j*math.tau/64 for j in range(65)]])
        # Return inside the cuff to give the knitted edge actual thickness.
        cuff += [[p-(p-(wrist+fore*(-.023+(6-i)/6*.020))).normalized()*.0018 for p in row] for i,row in enumerate(list(reversed(cuff)))]
        cuff.append(cuff[0])
        grid('Rib-knit-cuff-'+side,cuff,trim,bind,'lowerarm_'+side,u_repeat=2,v_repeat=1)
    # Keep surface curvature, using fewer triangles across broad cloth panels.
    for obj in list(bpy.data.objects):
        if not obj.name.startswith(('Tailored-open-hoodie','Tailored-sleeve','Draped-folded-hood')):continue
        bpy.context.view_layer.objects.active=obj
        dec=obj.modifiers.new('Adaptive-tailored-cloth','DECIMATE');dec.ratio=.72
        bpy.ops.object.modifier_apply(modifier=dec.name)
    hem=[]
    for i in range(5):
        z=.525+i/4*.022;opening=math.asin(.007/.150)
        hem.append([Vector((math.sin(a)*(.151+.0002*math.cos(a*64)),.015-math.cos(a)*.100,z)) for a in [opening+(math.tau-2*opening)*j/48 for j in range(49)]])
    grid('Rib-knit-hem',hem,trim,bind,u_repeat=4)
    for side in [-1,1]:
        pocket=[]
        for i in range(13):
            t=i/12;x=side*(.076+.045*t);z=.653+.092*t;rx=.145+.009*t;ry=.097+.005*t;cy=.010-.005*t
            pocket.append(Vector((x,cy-ry*math.sqrt(max(0,1-(x/rx)**2))-.002,z)))
        curves('Inset-pocket-opening',[pocket],.0015,cloth,'spine_03',2)
        curves('Soft-pocket-welt',[[p+Vector((0,-.0008,-.0025)) for p in pocket]],.0010,trim,'spine_03',2)
    for edge in edges:
        curves('Continuous-zipper-chain',[edge],.00065,metal,'spine_03',2)
        curves('Soft-front-placket',[[p+Vector((0,-.001,0)) for p in edge]],.0014,trim,'spine_03',2)
    box('Zipper-slider',(0,-.086,.542),(.010,.004,.008),metal,'spine_03',.0015)
    curves('Zipper-pull-loop',[[(-.003,-.090,.542),(-.003,-.091,.528),(.003,-.091,.528),(.003,-.090,.542)]],.0008,metal,'spine_03',2)
    for side in [-1,1]:
        points=[(side*.059,-.070,.980),(side*.061,-.092,.937),(side*.060,-.102,.891),(side*.063,-.102,.858)]
        curves('Cotton-drawcord',[points],.00135,trim,'spine_03',2)
        box('Drawcord-aglet',(side*.063,-.102,.854),(.003,.003,.010),metal,'spine_03',.0008)

def headphones(black,pad,metal,bind,box,curves):
    # Remove the previous oversized resting headset if rebuilding old sources.
    for obj in list(bpy.data.objects):
        if obj.name.startswith(('Padded-rear-nape-headband','Leather-earpad','Oval-earcup-shell','Metal-earcup-inlay','Earcup-violet-edge','Headphone-yoke')):bpy.data.objects.remove(obj,do_unlink=True)
    rows=[]
    # A flat padded band, close behind the neck; no floating rear hoop.
    profile=[(-.005,-.0015),(-.004,-.003),(.004,-.003),(.005,-.0015),(.005,.0015),(.004,.003),(-.004,.003),(-.005,.0015),(-.005,-.0015)]
    for i in range(49):
        a=-.35+(math.pi+.70)*i/48;radial=Vector((math.cos(a),math.sin(a),0))
        center=Vector((.075*math.cos(a),-.015+.071*math.sin(a),.987+.012*math.sin(a)))
        rows.append([center+radial*depth+Vector((0,0,width)) for width,depth in profile])
    grid('Slim-padded-nape-band',rows,black,bind)
    for side in [-1,1]:
        at=Vector((side*.079,-.070,.965));created=[]
        created.append(box('Rounded-headphone-shell',at,(.015,.049,.065),black,'spine_03',.006))
        created.append(box('Satin-headphone-cap',at+Vector((side*.008,0,0)),(.002,.037,.052),metal,'spine_03',.0009))
        # Rounded cushion ring with a recessed inner opening, rather than a ball.
        cushion=[]
        for i in range(9):
            p=i*math.tau/8;rx=.0185+.0050*math.cos(p);rz=.0250+.0050*math.cos(p);x=side*(.069-.0030*math.sin(p))
            row=[]
            for j in range(49):
                a=j*math.tau/48;c=math.cos(a);s=math.sin(a)
                row.append(Vector((x,-.070+math.copysign(abs(c)**.72,c)*rx,.965+math.copysign(abs(s)**.72,s)*rz)))
            cushion.append(row)
        created.append(grid('Soft-memory-foam-cushion',cushion,pad,bind))
        created.append(box('Recessed-earcup-interior',(side*.072,-.070,.965),(.002,.027,.039),black,'spine_03',.0009))
        q=Quaternion((0,0,1),side*.20)
        for obj in created:
            for vertex in obj.data.vertices:vertex.co=at+q@(vertex.co-at)
        curves('Compact-headphone-hinge',[[(side*.071,-.039,.983),(side*.077,-.051,.987),(side*.080,-.063,.987)]],.0021,metal,'spine_03',2)

def hands(human,rig,out):
    selected=[]
    hand_names=[g.name for g in human.vertex_groups if g.name.startswith(('hand_','index_','middle_','ring_','pinky_','thumb_'))]
    hand_ids={human.vertex_groups[n].index for n in hand_names}
    lower_ids={human.vertex_groups['lowerarm_'+s].index:s for s in ['l','r']}
    wrists={s:rig.data.bones['hand_'+s].head_local.copy() for s in ['l','r']}
    axes={s:rig.data.bones['lowerarm_'+s].vector.normalized() for s in ['l','r']}
    def is_hand(v):
        if sum(g.weight for g in v.groups if g.group in hand_ids)>.25:return True
        return any(g.weight>.20 and (v.co-wrists[lower_ids[g.group]]).dot(axes[lower_ids[g.group]])>-.026 for g in v.groups if g.group in lower_ids)
    selected={p.index for p in human.data.polygons if all(is_hand(human.data.vertices[i]) for i in p.vertices)}
    obj=human.copy();obj.data=human.data.copy();obj.name='Anatomical-refined-hands';bpy.context.collection.objects.link(obj)
    for target,keep in [(obj,True),(human,False)]:
        bm=bmesh.new();bm.from_mesh(target.data);bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm,geom=[p for p in bm.faces if (p.index in selected)!=keep],context='FACES')
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
        bm.to_mesh(target.data);bm.free();target.data.update()
    bpy.context.view_layer.objects.active=obj
    # A second subdivision only on hands, retaining the established face mesh.
    sub=obj.modifiers.new('Anatomical-hand-contours','SUBSURF');sub.levels=sub.render_levels=1
    bpy.ops.object.modifier_apply(modifier=sub.name)
    for p in obj.data.polygons:p.use_smooth=True
    bodymat=next(m for m in obj.data.materials if m.name.endswith('.body') and 'face' not in m.name)
    mat=bodymat.copy();mat.name='Refined-hand-skin-v7.body'
    tex=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image)
    source=tex.image;w,h=source.size;pixels=np.array(source.pixels[:]).reshape(h,w,4)
    uv=obj.data.uv_layers.active.data
    halves={s:[] for s in ['l','r']}
    for p in obj.data.polygons:
        center=sum((obj.data.vertices[i].co for i in p.vertices),Vector())/len(p.vertices)
        side=min(wrists,key=lambda s:(center-wrists[s]).length)
        halves[side].extend(p.loop_indices)
    atlas=np.ones((1024,1024,4),dtype=np.float32)
    for part,(side,loops) in enumerate(halves.items()):
        coords=np.array([uv[i].uv[:] for i in loops]);lo=coords.min(0)-.002;hi=coords.max(0)+.002
        yy,xx=np.mgrid[:1024,:512];st=np.stack([lo[0]+xx/511*(hi[0]-lo[0]),lo[1]+yy/1023*(hi[1]-lo[1])],axis=-1)
        sx=np.clip(st[:,:,0]*(w-1),0,w-2);sy=np.clip(st[:,:,1]*(h-1),0,h-2);ix=sx.astype(int);iy=sy.astype(int);fx=(sx-ix)[...,None];fy=(sy-iy)[...,None]
        atlas[:,part*512:(part+1)*512]=(pixels[iy,ix]*(1-fx)+pixels[iy,ix+1]*fx)*(1-fy)+(pixels[iy+1,ix]*(1-fx)+pixels[iy+1,ix+1]*fx)*fy
        for i in loops:
            local=(np.array(uv[i].uv[:])-lo)/(hi-lo);uv[i].uv=((part+local[0])*.5,local[1])
    image=bpy.data.images.new('Anatomical-hand-skin-v7',width=1024,height=1024,alpha=False)
    image.pixels[:]=atlas.ravel();image.filepath_raw=str(out/'hand-skin-v7.png');image.file_format='PNG';image.save();image.pack();tex.image=image
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.68;bs.inputs['Specular IOR Level'].default_value=.28;bs.inputs['Coat Weight'].default_value=0
    # Existing anatomical nail faces get a softer sheen using the same atlas.
    nail=mat.copy();nail.name='Natural-nail-finish-v7.body';nbs=nail.node_tree.nodes.get('Principled BSDF');nbs.inputs['Roughness'].default_value=.42;nbs.inputs['Coat Weight'].default_value=.05;nbs.inputs['Coat Roughness'].default_value=.30
    obj.data.materials.clear();obj.data.materials.append(mat);obj.data.materials.append(nail)
    group=obj.vertex_groups.get('fingernails')
    for p in obj.data.polygons:
        nail_weight=sum(sum(g.weight for g in obj.data.vertices[i].groups if group and g.group==group.index) for i in p.vertices)/len(p.vertices)
        p.material_index=1 if nail_weight>.45 else 0
    # Keep the subdivided silhouette, then spend triangles on curved joints
    # instead of retaining a uniform fourfold tessellation over the palms.
    dec=obj.modifiers.new('Adaptive-hand-topology','DECIMATE');dec.ratio=.27
    bpy.ops.object.modifier_apply(modifier=dec.name)
    return {'vertices':len(obj.data.vertices),'triangles':sum(len(p.vertices)-2 for p in obj.data.polygons),'atlas':[1024,1024]}

def refine(rig,human,hood,tee,hoodmat,cloth,trim,black,pad,metal,bind,curves,box,out):
    hand_report=hands(human,rig,out)
    # The previous jacket supplied a different visibility mask. Remove its
    # covered body/wrist remnants after separating the new complete hands.
    bm=bmesh.new();bm.from_mesh(human.data)
    bmesh.ops.delete(bm,geom=[p for p in bm.faces if max(v.co.z for v in p.verts)<.980],context='FACES')
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bm.to_mesh(human.data);bm.free();human.data.update()
    # Relax the low-poly trouser folds without uniformly quadrupling the mesh.
    pants=bpy.data.objects['Black-jeans-and-undershirt'];bpy.context.view_layer.objects.active=pants
    sub=pants.modifiers.new('Soft-seated-trouser-contours','SUBSURF');sub.levels=sub.render_levels=1;bpy.ops.object.modifier_apply(modifier=sub.name)
    dec=pants.modifiers.new('Adaptive-trouser-topology','DECIMATE');dec.ratio=.45;bpy.ops.object.modifier_apply(modifier=dec.name)
    clothes(rig,hood,tee,hoodmat,cloth,trim,metal,bind,curves,box,out)
    headphones(black,pad,metal,bind,box,curves)
    report={'hands':hand_report,'headphones':{'bandRearY':.056,'bandRearZ':.999,'shellSize':[.015,.049,.065]},'garment':'pose-fitted torso, sleeves, cuffs and collapsed hood','faceAndHair':'no geometry, UV or texture edits'}
    (out/'body-finish-v7.json').write_text(json.dumps(report,indent=2));print('BODY_FINISH',json.dumps(report))

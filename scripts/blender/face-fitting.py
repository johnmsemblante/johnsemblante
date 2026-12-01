"""Local landmark-guided geometry fitting and a dedicated HD head UV atlas.

The real owner photograph controls facial proportions. The generated HD source
supplies texture detail; neither a 2D billboard nor an identity recognition API.
"""
import json, math, sys, importlib
import bpy
import numpy as np

class RBF:
    def __init__(self, points, values, smoothing=0.0002):
        self.origin=np.mean(points,axis=0);self.scale=.10
        self.p=(np.asarray(points)-self.origin)/self.scale
        d=self.p[:,None,:]-self.p[None,:,:];r2=(d*d).sum(axis=2)
        k=r2*np.log(np.maximum(r2,1e-12));p=np.c_[np.ones(len(points)),self.p]
        matrix=np.block([[k+np.eye(len(points))*smoothing,p],[p.T,np.zeros((3,3))]])
        self.c=np.linalg.solve(matrix,np.r_[values,np.zeros((3,values.shape[1]))])
    def __call__(self,points):
        q=(np.asarray(points)-self.origin)/self.scale
        d=q[:,None,:]-self.p[None,:,:];r2=(d*d).sum(axis=2)
        return np.c_[r2*np.log(np.maximum(r2,1e-12)),np.ones(len(q)),q]@self.c

def smooth(a):
    a=np.clip(a,0,1);return a*a*(3-2*a)

def fit_and_texture(human,objects,material,landmark_path,photo_path,out):
    data=json.loads(landmark_path.read_text())
    calibration=np.array([[p['x'],p['y'],p['z']] for p in data['calibration']['landmarks']])
    source=np.c_[(calibration[:468,0]-.5)*.24,1.335+(.5-calibration[:468,1])*.30]
    real=data['real'];r=np.array([[p['x'],p['y']*real['height']/real['width']] for p in real['landmarks']])
    eye=(r[468]+r[473])/2;axis=r[473]-r[468];angle=math.atan2(axis[1],axis[0])
    # MediaPipe's eye ordering can point left; keep the camera-facing orientation.
    if axis[0]<0:angle-=math.pi
    rotation=np.array([[math.cos(angle),-math.sin(angle)],[math.sin(angle),math.cos(angle)]])
    aligned=(r-eye)@rotation
    unit=.062/np.linalg.norm(axis)
    eye_z=np.mean(1.335+(.5-calibration[[468,473],1])*.30)
    target=np.c_[aligned[:468,0]*unit,eye_z-aligned[:468,1]*unit]
    warp=RBF(source,target-source)
    delta_limit=np.array([.027,.027])
    for obj in objects:
        if obj.type!='MESH':continue
        coords=np.array([v.co[:] for v in obj.data.vertices])
        chosen=np.where((coords[:,2]>1.19)&(np.abs(coords[:,0])<.16))[0]
        if not len(chosen):continue
        points=coords[chosen]
        front=smooth((.045-points[:,1])/.10)
        neck=smooth((points[:,2]-1.19)/.055)
        crown=smooth((1.50-points[:,2])/.085)
        blend=front*neck*crown
        change=np.clip(warp(points[:,[0,2]]),-delta_limit,delta_limit)*blend[:,None]
        for i,d in zip(chosen,change):
            obj.data.vertices[i].co.x+=d[0];obj.data.vertices[i].co.z+=d[1]
        obj.data.update()
    (out/'face-fit-metrics.json').write_text(json.dumps({'method':'landmark-guided 2D proportions on anatomical mesh','reference':'real owner photo','eyeDistance':.062,'maxControlDisplacement':np.max(np.abs(target-source),axis=0).tolist()}))

    proportions=importlib.import_module('head-proportions').HeadProportions('--baseline-proportions' not in sys.argv)
    proportions.apply(human,objects,out)

    # Map the fitted head to the HD source through matching facial landmarks.
    reference=np.array([[p['x'],p['y']] for p in data['reference']['landmarks'][:468]])
    reference_projection=RBF(target,reference,smoothing=.0003)
    # Inverse projection keeps the established HD features attached to the
    # refined anatomy without independently stretching eyes/nose/mouth pixels.
    to_photo=lambda points:reference_projection(proportions.inverse(points))
    coords=np.array([v.co[:] for v in human.data.vertices])
    projected=to_photo(coords[:,[0,2]])
    tree=material.node_tree;bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    old=bs.inputs['Base Color'].links[0].from_node.image
    bw,bh=old.size;base=np.array(old.pixels[:],dtype=np.float32).reshape(bh,bw,4)
    photo=bpy.data.images.load(str(photo_path),check_existing=True)
    pw,ph=photo.size;pixels=np.array(photo.pixels[:],dtype=np.float32).reshape(ph,pw,4)[::-1]
    # Match neck/hands to the diffuse cheek color, retaining the original skin detail.
    cheek=np.median(pixels[int(ph*.57):int(ph*.64),int(pw*.29):int(pw*.36),:3],axis=(0,1))
    valid=(base[:,:,0]>.28)&(base[:,:,0]>base[:,:,1]*1.1)&(base[:,:,2]>.10)
    original=np.median(base[:,:,:3][valid],axis=0)
    correction=np.clip(cheek/original,.55,1.15)
    base[:,:,:3]=np.clip(base[:,:,:3]*correction,0,1)
    old.pixels[:]=base.ravel();old.filepath_raw=str(out/'john-body-skin.png');old.file_format='PNG';old.save();old.pack()

    mesh=human.data;uv=mesh.uv_layers.active.data
    head_faces=[p for p in mesh.polygons if max(coords[i,2] for i in p.vertices)>1.205]
    all_uv=np.array([uv[i].uv[:] for p in head_faces for i in p.loop_indices])
    low=all_uv.min(axis=0);high=all_uv.max(axis=0);extent=high-low
    atlas_size=2048
    yy,xx=np.mgrid[0:atlas_size,0:atlas_size]
    old_u=low[0]+xx/(atlas_size-1)*extent[0];old_v=low[1]+yy/(atlas_size-1)*extent[1]
    bx=np.clip((old_u*(bw-1)).astype(int),0,bw-1);by=np.clip((old_v*(bh-1)).astype(int),0,bh-1)
    atlas=base[by,bx].copy()
    head_ids={p.index for p in head_faces}
    for p in head_faces:
        for i in p.loop_indices:uv[i].uv=(np.array(uv[i].uv[:])-low)/extent
    mesh.calc_loop_triangles()
    oval=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
    boundary=reference[oval]
    for tri in mesh.loop_triangles:
        if tri.polygon_index not in head_ids or tri.normal.y>-.08:continue
        xyz=coords[list(tri.vertices)];tuv=np.array([uv[i].uv[:] for i in tri.loops])*(atlas_size-1)
        lo=np.maximum(np.floor(tuv.min(axis=0)).astype(int),0);hi=np.minimum(np.ceil(tuv.max(axis=0)).astype(int),atlas_size-1)
        if np.any(hi<lo):continue
        xx,yy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));a,b,c=tuv
        den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-7:continue
        u=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/den
        v=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/den
        inside=(u>=-.001)&(v>=-.001)&(u+v<=1.001)
        st=u[...,None]*projected[tri.vertices[0]]+v[...,None]*projected[tri.vertices[1]]+(1-u-v)[...,None]*projected[tri.vertices[2]]
        # Signed distance to the face oval feathers the actual photograph edge.
        px=st[...,0];py=st[...,1];within=np.zeros(px.shape,dtype=bool);distance=np.full(px.shape,10.)
        for k in range(len(boundary)):
            aa=boundary[k-1];bb=boundary[k];d=bb-aa
            t=np.clip(((px-aa[0])*d[0]+(py-aa[1])*d[1])/(d@d+1e-12),0,1)
            distance=np.minimum(distance,np.sqrt((px-aa[0]-t*d[0])**2+(py-aa[1]-t*d[1])**2))
            within^=((aa[1]>py)!=(bb[1]>py))&(px<(bb[0]-aa[0])*(py-aa[1])/(bb[1]-aa[1]+1e-12)+aa[0])
        beard=((px-.5)/.13)**2+((py-.835)/.070)**2
        alpha=np.maximum(smooth(distance/.018)*within,smooth((1-beard)/.35))*inside
        for eye_id in [468,473]:
            eye_ref=data['reference']['landmarks'][eye_id]
            eye_distance=((px-eye_ref['x'])/.018)**2+((py-eye_ref['y'])/.0075)**2
            alpha*=smooth((eye_distance-.4)/.6)
        # Separate eyeballs supply the pupils; leave the anatomical eye openings.
        front=smooth((-tri.normal.y-.10)/.50);alpha*=front
        sx=np.clip(px*(pw-1),0,pw-2);sy=np.clip(py*(ph-1),0,ph-2);ix=sx.astype(int);iy=sy.astype(int)
        fx=(sx-ix)[...,None];fy=(sy-iy)[...,None]
        rgb=(pixels[iy,ix]*(1-fx)+pixels[iy,ix+1]*fx)*(1-fy)+(pixels[iy+1,ix]*(1-fx)+pixels[iy+1,ix+1]*fx)*fy
        patch=atlas[lo[1]:hi[1]+1,lo[0]:hi[0]+1];patch[:,:,:3]=patch[:,:,:3]*(1-alpha[...,None])+rgb[:,:,:3]*alpha[...,None]
    image=bpy.data.images.new('John-HD-head-portrait-v2',width=atlas_size,height=atlas_size,alpha=False)
    image.colorspace_settings.name='sRGB';image.pixels[:]=np.clip(atlas,0,1).ravel()
    image.filepath_raw=str(out/'john-head-v2.png');image.file_format='PNG';image.save();image.pack()
    headmat=material.copy();headmat.name='John-HD-face-v2.body'
    hbs=next(n for n in headmat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    hbs.inputs['Base Color'].links[0].from_node.image=image
    hbs.inputs['Roughness'].default_value=.67
    human.data.materials.append(headmat)
    for p in head_faces:p.material_index=len(human.data.materials)-1
    print('FACE_FIT',json.dumps({'headAtlas':[2048,2048],'nativeReference':[pw,ph],'geometryAuthority':'real photograph','headUVBounds':[low.tolist(),high.tolist()]}))
    pupils=proportions.forward(np.c_[aligned[[468,473],0]*unit,eye_z-aligned[[468,473],1]*unit])
    return {'projection':to_photo,'photo':photo,'pupils':pupils,'chin':proportions.forward(target[[152]])[0]}

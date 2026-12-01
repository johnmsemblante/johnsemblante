"""Offline authoring: Blender 4.5 + MPFB 2.0.18. See docs/digital-hq-character.md."""
import sys, os, json, math, random
sys.dont_write_bytecode=True
from pathlib import Path
import bpy, addon_utils, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

REPO = Path(__file__).resolve().parents[2]
TOOLS = REPO / 'tmp/blender-character'
ASSETS = TOOLS / 'assets'
OUT = TOOLS / 'output'
OUT.mkdir(exist_ok=True)
source=next((TOOLS/'mpfb-source').glob('mpfb2-*/src'))
sys.path.insert(0, str(source))
bpy.utils.extension_path_user = lambda package, **kwargs: str(TOOLS / 'mpfb-user')
addon_utils.enable('mpfb', default_set=True, persistent=False)
import mpfb
mpfb.set_preference('mpfb_second_root', str(ASSETS))
from mpfb.services.locationservice import LocationService
from mpfb.services.humanservice import HumanService
from mpfb.services.targetservice import TargetService
from mpfb.services.exportservice import ExportService
LocationService.update_second_root()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
random.seed(371)

macro = TargetService.get_default_macro_info_dict()
macro.update(gender=1., age=.30, weight=.51, muscle=.4, height=.5, proportions=.5)
# Shape controls are artist choices against the supplied portrait, not inferred ethnicity.
macro['race'] = {'asian': .85, 'caucasian': .15, 'african': 0.}
human = HumanService.create_human(macro_detail_dict=macro)
human.name = 'John-anatomical-base'
for name, weight in {
    'head/head-round': .36, 'head/head-scale-horiz-incr': .16,
    'head/head-scale-vert-decr': .12, 'cheek/l-cheek-volume-incr': .17,
    'cheek/r-cheek-volume-incr': .17, 'chin/chin-width-incr': .12,
    'nose/nose-scale-horiz-incr': .18, 'nose/nose-point-width-incr': .12,
    'nose/nose-scale-depth-incr': .12, 'mouth/mouth-scale-horiz-incr': .1,
    'mouth/mouth-lowerlip-volume-incr': .12,
}.items():
    TargetService.load_target(human, str(Path(LocationService.get_mpfb_data('targets')) / (name + '.target.gz')), weight=weight)
HumanService.set_character_skin(str(ASSETS / 'skins/young_asian_male/young_asian_male.mhmat'), human, skin_type='GAMEENGINE')
rig = HumanService.add_builtin_rig(human, 'game_engine')
rig.name = 'John-seated-rig'
bodymat = human.data.materials[0]
bodybsdf = next(n for n in bodymat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
bodybsdf.inputs['Roughness'].default_value = .58
bodybsdf.inputs['Subsurface Weight'].default_value = .055
bodybsdf.inputs['Subsurface Radius'].default_value = (1., .45, .24)
for link in list(bodybsdf.inputs['Alpha'].links):bodymat.node_tree.links.remove(link)
bodybsdf.inputs['Alpha'].default_value=1.

def material(name, color, roughness=.75, metal=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_fake_user = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*color, 1)
    bs.inputs['Roughness'].default_value = roughness
    bs.inputs['Metallic'].default_value = metal
    return m

cloth = material('Black-cotton-hoodie', (.006, .007, .009), .94)
trim = material('Ribbed-cuffs-and-seams', (.026, .028, .032), .95)
black = material('Soft-black-headphone-polymer', (.006, .007, .009), .56)
pad = material('Headphone-memory-foam', (.008, .009, .011), .88)
metal = material('Brushed-dark-aluminium', (.075, .085, .10), .3, .8)
accent = material('Subtle-violet-headphone-inlay', (.22, .14, .32), .32, .4)
hairmat = material('Natural-black-hair', (.006, .0045, .004), .88)
hairmat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.24
hairlight = material('Fine-hair-variation', (.025, .018, .013), .68)

def asset(name, kind):
    return HumanService.add_mhclo_asset(str(ASSETS/name), human, asset_type=kind, material_type='GAMEENGINE', subdiv_levels=0 if kind=='Clothes' else 1)

suit = asset('clothes/male_casualsuit03/male_casualsuit03.mhclo','Clothes')
suit.name = 'Black-jeans-and-undershirt'
# Replace the patterned shirt/blue jeans with neutral black fabric; retain fitted folds.
suit.data.materials.clear(); suit.data.materials.append(cloth)
hood = asset('clothes/elvs_hooded_sweat_jacket1/elvs_hooded_sweat_jacket1.mhclo','Clothes')
hood.name = 'Black-hooded-jacket'
hood.data.materials.clear(); hood.data.materials.append(cloth)
for vertex in hood.data.vertices:
    if vertex.co.z>1.12 and vertex.co.y>-.04:
        vertex.co.x*=.77
shoes = asset('clothes/shoes01/shoes01.mhclo','Clothes')
shoes.name = 'Black-casual-shoes'
shoes.data.materials.clear(); shoes.data.materials.append(black)
eyes = asset('eyes/low-poly/low-poly.mhclo','Eyes')
HumanService.set_character_skin(str(ASSETS/'eyes/materials/brown.mhmat'), eyes, skin_type='GAMEENGINE')
eyemat=eyes.data.materials[0];eyebs=next(n for n in eyemat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
for link in list(eyebs.inputs['Alpha'].links):eyemat.node_tree.links.remove(link)
eyebs.inputs['Alpha'].default_value=1.
import numpy as np
eyeimage=next(n.image for n in eyemat.node_tree.nodes if n.type=='TEX_IMAGE').copy()
ew,eh=eyeimage.size;ep=np.array(eyeimage.pixels[:],dtype=np.float32).reshape(eh,ew,4)
yy,xx=np.mgrid[0:eh,0:ew];xx=xx/ew;yy=yy/eh
# The low-poly eye UV layout otherwise makes the iris fill the eyelid opening.
# Reduce it within the existing sclera atlas, preserving the veins and pupil.
original_eye=ep.copy()
for cx,cy in [(.293,.293),(.707,.707)]:
    dist=np.sqrt((xx-cx)**2+(yy-cy)**2);region=dist<.22
    factor=1+.7*np.clip((.22-dist)/.10,0,1)
    sx=np.clip(((cx+(xx-cx)*factor)*ew).astype(int),0,ew-1)
    sy=np.clip(((cy+(yy-cy)*factor)*eh).astype(int),0,eh-1)
    ep[region]=original_eye[sy[region],sx[region]]
iris=np.minimum(((xx-.293)**2+(yy-.293)**2),((xx-.707)**2+(yy-.707)**2))<.119**2
ep[iris,:3]*=np.array([.55,.52,.50]);eyeimage.pixels[:]=ep.ravel()
eyeimage.filepath_raw=str(OUT/'john-brown-eyes.png');eyeimage.file_format='PNG';eyeimage.save();eyeimage.pack()
for node in eyemat.node_tree.nodes:
    if node.type=='TEX_IMAGE':node.image=eyeimage
for name, kind in [('eyelashes/eyelashes01/eyelashes01.mhclo','Eyelashes')]:
    asset(name,kind)

# Bake MPFB shape controls and visibility masks; no helper/joint polygons in export.
TargetService.bake_targets(human)
# The black crew-neck layer uses the anatomical torso surface and its skin
# weights. It closes the jacket opening without the old shirt's buttons/collar.
tee=human.copy();tee.data=human.data.copy();tee.name='Black-crew-neck-Tshirt';bpy.context.collection.objects.link(tee)
for mod in list(tee.modifiers):
    if mod.type=='MASK':tee.modifiers.remove(mod)
tee.data.materials.clear();tee.data.materials.append(cloth)
bm=bmesh.new();bm.from_mesh(tee.data);deform=bm.verts.layers.deform.active;body_group=tee.vertex_groups['body'].index
remove=[]
for face in bm.faces:
    co=face.calc_center_median()
    body=all(v[deform].get(body_group,0)>.5 for v in face.verts)
    neckline=1.18-.024*max(0,1-(co.x/.075)**2) if co.y<-.025 else 1.18
    if not body or not (.76<co.z<neckline and abs(co.x)<.17 and co.y<.025):remove.append(face)
bmesh.ops.delete(bm,geom=remove,context='FACES')
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
for v in bm.verts:v.co+=v.normal*.003
bm.to_mesh(tee.data);bm.free()
soft=tee.modifiers.new('Soft-crew-neck-boundary','SUBSURF');soft.levels=soft.render_levels=1
ExportService.bake_modifiers_remove_helpers(human, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
sys.path.insert(0,str(Path(__file__).parent))
import importlib
if '--calibrate' in sys.argv:
    importlib.import_module('face-calibration').render_calibration(OUT)
    raise SystemExit(0)
fitting=importlib.import_module('face-fitting')
face_data=fitting.fit_and_texture(human,list(rig.children),bodymat,REPO/'docs/assets/digital-hq/john-face-landmarks-v2.json',REPO/'docs/assets/digital-hq/john-face-reference-v2.png',OUT)
# Ivory sclera and a separate shallow iris/cornea surface avoid painted flat eyes.
eye_white=material('Warm-ivory-sclera',(.69,.66,.61),.25)
eye_white.node_tree.nodes.get('Principled BSDF').inputs['Coat Weight'].default_value=.25
eyes.data.materials.clear();eyes.data.materials.append(eye_white)
for obj in list(rig.children):
    if obj.type != 'MESH': continue
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        if mod.type == 'SUBSURF':
            if obj in [suit,shoes]:obj.modifiers.remove(mod)
            else:
                mod.levels = mod.render_levels = 1
                bpy.ops.object.modifier_apply(modifier=mod.name)
    if obj==hood:
        dec=obj.modifiers.new('Browser-topology-budget','DECIMATE');dec.ratio=.60
        bpy.ops.object.modifier_apply(modifier=dec.name)
    if obj.data.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for p in obj.data.polygons: p.use_smooth = True

# A fitted 1K cloth normal atlas preserves seams after reducing jacket topology.
hoodmat=cloth.copy();hoodmat.name='Black-hoodie-fabric';hood.data.materials[0]=hoodmat
hn=hoodmat.node_tree.nodes.new('ShaderNodeTexImage')
hn.image=bpy.data.images.load(str(ASSETS/'clothes/elvs_hooded_sweat_jacket1/normalshoodie.png'))
hn.image.colorspace_settings.name='Non-Color'
normal=hoodmat.node_tree.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.15
hoodmat.node_tree.links.new(hn.outputs['Color'],normal.inputs['Color'])
hoodmat.node_tree.links.new(normal.outputs['Normal'],hoodmat.node_tree.nodes.get('Principled BSDF').inputs['Normal'])

# The source suit has separate connected shirt/trouser components. Remove the
# entire shirt, including its lower hem, rather than leaving a flap at the lap.
bm = bmesh.new(); bm.from_mesh(suit.data)
pending=set(bm.verts);remove=[]
while pending:
    component=[];stack=[pending.pop()]
    while stack:
        v=stack.pop();component.append(v)
        for edge in v.link_edges:
            other=edge.other_vert(v)
            if other in pending:pending.remove(other);stack.append(other)
    if min(v.co.z for v in component)>.35:remove.extend(component)
bmesh.ops.delete(bm, geom=remove, context='VERTS')
bm.to_mesh(suit.data); bm.free()

# A real open front over the undershirt, preserving the joined lower hem.
bm=bmesh.new();bm.from_mesh(hood.data)
remove=[]
for face in bm.faces:
    co=face.calc_center_median()
    if .805<co.z<1.16 and co.y<-.06:
        gap=.012+.045*max(0,min(1,(co.z-.82)/.32))
        if abs(co.x)<gap:remove.append(face)
bmesh.ops.delete(bm,geom=remove,context='FACES');bm.to_mesh(hood.data);bm.free()

def bind(obj, bone):
    obj.parent = rig
    group = obj.vertex_groups.new(name=bone)
    group.add(list(range(len(obj.data.vertices))), 1., 'REPLACE')
    arm = obj.modifiers.new('Follow-'+bone, 'ARMATURE'); arm.object = rig
    for p in obj.data.polygons: p.use_smooth = True
    return obj

def sphere(name, at, scale, mat, bone, segments=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=12, location=at)
    obj=bpy.context.object; obj.name=name; obj.scale=scale
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.data.materials.append(mat); return bind(obj,bone)

def box(name, at, size, mat, bone, bevel=.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    obj=bpy.context.object; obj.name=name; obj.dimensions=size
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    mod=obj.modifiers.new('Machined-edge-radius','BEVEL');mod.width=bevel;mod.segments=3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(mat); return bind(obj,bone)

def curves(name, paths, radius, mat, bone, resolution=2):
    vertices=[];faces=[];sides=3 if resolution<=1 else 8
    for points in paths:
        start=len(vertices)
        for i,p in enumerate(points):
            p=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
            u=t.cross(Vector((0,0,1)))
            if u.length<.01:u=t.cross(Vector((1,0,0)))
            u.normalize();v=t.cross(u).normalized()
            for k in range(sides):vertices.append(p+(u*math.cos(k*math.tau/sides)+v*math.sin(k*math.tau/sides))*radius)
            if i:
                for k in range(sides):
                    a=start+(i-1)*sides+k;b=start+(i-1)*sides+(k+1)%sides;c=start+i*sides+(k+1)%sides;d=start+i*sides+k
                    faces.append((a,b,c,d))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat);return bind(obj,bone)

finish=importlib.import_module('character-finish')
finish.photo_eyes(eyes,face_data,OUT)
# Scalp conforms to the actual head surface using ray intersections, then each
# irregular curl follows its tangent. Thin strands replace the former ball curls.
deps=bpy.context.evaluated_depsgraph_get()
bvh=BVHTree.FromObject(human,deps)
headverts=[v.co for v in human.data.vertices if v.co.z>1.30]
top=max(v.z for v in headverts)
print('HEAD_TOP',top)
center=Vector((0,.015,top-.085))
capverts=[];capfaces=[]
coverage=importlib.import_module('hair-coverage')
front_phi,front_metrics=coverage.reference_hairline(face_data,bvh,center)
def hairline(theta):
    front=max(0,-math.sin(theta));side=abs(math.cos(theta))
    base=2.20-(2.20-front_phi)*front**2+.10*side**6+.021*math.sin(theta*13)+.013*math.sin(theta*23)
    # Ear directions are forward of the lateral scalp axis. Keep the nape
    # covered while opening a soft contour above each anatomical pinna.
    distance=min(abs(math.atan2(math.sin(theta-a),math.cos(theta-a))) for a in [-.50,-math.pi+.50])
    opening=math.exp(-(distance/.45)**6)
    return base*(1-opening)+min(base,1.91)*opening
def scalp(theta,phi):
    normal=Vector((math.sin(phi)*math.cos(theta),math.sin(phi)*math.sin(theta),math.cos(phi)))
    hit,_,_,_=bvh.ray_cast(center,normal,.3)
    taper=max(0.,min(1.,(hairline(theta)-phi)/.15))
    # Reduce crown lift from 44 mm to 28 mm while retaining temple coverage.
    lift=(.004+.021*max(0,normal.z)**1.7+.0038*math.sin(theta*13+phi*7)*math.sin(phi*9))*taper
    return (hit+normal*lift,normal) if hit is not None else (center+normal*.11,normal)
for ring in range(25):
    for k in range(96):
        theta=k*math.tau/96;phi=.003+hairline(theta)*ring/24
        capverts.append(scalp(theta,phi)[0])
        if ring:
            a=(ring-1)*96+k;b=(ring-1)*96+(k+1)%96;c=ring*96+(k+1)%96;d=ring*96+k
            capfaces.append((a,b,c,d))
capmesh=bpy.data.meshes.new('Conforming-hair-roots');capmesh.from_pydata(capverts,[],capfaces);capmesh.update()
cap=bpy.data.objects.new('Conforming-hair-roots',capmesh);bpy.context.collection.objects.link(cap);cap.data.materials.append(hairmat);bind(cap,'head')
side_metrics=coverage.sideburns(bvh,face_data,bind)
(OUT/'hairline-match-v5.json').write_text(json.dumps(front_metrics,indent=2))
(OUT/'temple-coverage-v5.json').write_text(json.dumps(side_metrics,indent=2))
print('HAIR_COVERAGE',json.dumps({'front':front_metrics,'temples':side_metrics}))
# Preserve the established beard sequence: V4 consumed five draws for each
# of 210 guide strands. The new groom uses its own local generator.
for _ in range(210*5):random.random()
groom=importlib.import_module('hair-groom')
groom.build(cap,face_data,center,scalp,hairline,bind,OUT)
# Dense fine chin tuft; no moustache, matching the supplied identity reference.
paths=[]
for i in range(260):
    x=random.uniform(-.026,.026);z=face_data['chin'][1]+.012+random.uniform(-.008,.008)
    hit,_,_,_=bvh.ray_cast(Vector((x,-.32,z)),Vector((0,1,0)),.5)
    if hit is None:continue
    pts=[]
    phase=random.uniform(0,6.28)
    for j in range(9):
        t=j/8;a=phase+t*8
        pts.append(hit+Vector((math.cos(a)*.0010,-.0015-t*.004+math.sin(a)*.0010,-t*.014)))
    paths.append(pts)
curves('Curly-chin-beard',paths,.00013,hairmat,'head',resolution=0)

if '--review-proportions' in sys.argv:
    importlib.import_module('face-calibration').render_calibration(OUT,'head-proportions')
    raise SystemExit(0)

# Garment details and the close-fitting headset are fitted after posing.

def aim(name,direction):
    bpy.context.view_layer.update()
    b=rig.pose.bones[name];q=b.vector.rotation_difference(Vector(direction))
    b.matrix=Matrix.Translation(b.head)@q.to_matrix().to_4x4()@Matrix.Translation(-b.head)@b.matrix
    bpy.context.view_layer.update()

for b in rig.pose.bones:b.rotation_mode='QUATERNION'
rig.pose.bones['pelvis'].location=rig.data.bones['pelvis'].matrix_local.to_3x3().inverted()@Vector((0,0,-.23))
for side in ['l','r']:
    s=1 if side=='l' else -1
    aim('thigh_'+side,(s*.02,-.31,-.14))
    aim('calf_'+side,(s*.012,.035,-.35))
    aim('foot_'+side,(s*.01,-.10,-.035))
aim('upperarm_l',(-.03,-.14,-.16))
aim('lowerarm_l',(-.075,.02,.18))
aim('hand_l',(-.015,-.004,.027))
aim('upperarm_r',(.025,-.025,-.20))
aim('lowerarm_r',(.04,-.16,-.07))
aim('hand_r',(.006,-.035,-.01))
body_finish=importlib.import_module('body-finish')
body_finish.pose_fingers(rig)

# Use the authored seated pose as the bind pose. This keeps the idle economical
# and lets us relax cloth folds at the bent elbow without runtime modifiers.
for obj in list(rig.children):
    if obj.type!='MESH':continue
    bpy.context.view_layer.objects.active=obj
    for mod in list(obj.modifiers):
        if mod.type=='ARMATURE':bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='POSE');bpy.ops.pose.armature_apply(selected=False);bpy.ops.object.mode_set(mode='OBJECT')
for obj in list(rig.children):
    if obj.type!='MESH':continue
    if obj==hood:
        bpy.context.view_layer.objects.active=obj
        smooth=obj.modifiers.new('Relax-seated-cloth-folds','SMOOTH');smooth.factor=.55;smooth.iterations=7
        bpy.ops.object.modifier_apply(modifier=smooth.name)
    arm=obj.modifiers.new('Seated-idle-skinning','ARMATURE');arm.object=rig

# Fit cloth, refine only the hands and place the resting headset in seated space.
body_finish.refine(rig,human,hood,tee,hoodmat,cloth,trim,black,pad,metal,bind,curves,box,OUT)

# Fit the watch to the actual seated wrist, with its glass facing outward.
wrist=rig.data.bones['hand_l'].head_local.copy()
axis=rig.data.bones['lowerarm_l'].vector.normalized()
front=Vector((0,-1,0));front=(front-axis*front.dot(axis)).normalized();right=axis.cross(front).normalized()
vertices=[];faces=[];segments=48
for i in range(segments):
    a=i*math.tau/segments;radial=right*math.cos(a)+front*math.sin(a)
    for r,along in [(.020,-.009),(.023,-.009),(.023,.009),(.020,.009)]:vertices.append(wrist+radial*r+axis*along)
for i in range(segments):
    for k in range(4):faces.append((i*4+k,((i+1)%segments)*4+k,((i+1)%segments)*4+(k+1)%4,i*4+(k+1)%4))
mesh=bpy.data.meshes.new('Fitted-watch-band');mesh.from_pydata(vertices,[],faces);mesh.update()
watch=bpy.data.objects.new('Fitted-watch-band',mesh);bpy.context.collection.objects.link(watch);mesh.materials.append(black);bind(watch,'hand_l')
watch_rotation=Vector((0,0,1)).rotation_difference(front)
for name,at,size,mat,bevel in [('Watch-rounded-case',wrist+front*.024,(.034,.039,.007),metal,.005),('Watch-glass',wrist+front*.029,(.029,.034,.002),black,.004)]:
    obj=box(name,at,size,mat,'hand_l',bevel)
    for v in obj.data.vertices:v.co=at+watch_rotation@(v.co-at)

# One real loop, with all pose channels present at the first frame. Unsupported
# UI actions safely use this idle instead of invented wave/typing animation.
scene=bpy.context.scene;scene.render.fps=30;scene.frame_start=1;scene.frame_end=121
for frame,breath,yaw in [(1,0.,-.01),(31,.005,0),(61,0.,.01),(91,-.004,0),(121,0.,-.01)]:
    scene.frame_set(frame)
    for bone in rig.pose.bones:
        if bone.name=='spine_03':
            bone.rotation_quaternion=(math.cos(breath/2),math.sin(breath/2),0,0)
        if bone.name=='head':bone.rotation_quaternion=(math.cos(yaw/2),0,math.sin(yaw/2),0)
        bone.keyframe_insert('rotation_quaternion',frame=frame,group=bone.name)
        bone.keyframe_insert('location',frame=frame,group=bone.name)
rig.animation_data.action.name='SeatedIdle'
scene.frame_set(1)

for image in bpy.data.images:
    if image.source=='FILE':
        # Photographic skin stays 2K, small eye/brow atlases stay compact.
        limit=2048 if 'head-portrait' in image.name.lower() else 1024
        if max(image.size)>limit:
            ratio=limit/max(image.size);image.scale(round(image.size[0]*ratio),round(image.size[1]*ratio))
        image.pack()

# Save an editable .blend without cameras/lights in the exported hierarchy.
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'john-seated.blend'),compress=True)
# Batch runtime parts by shared finish while preserving all vertex weights.
# The editable source above retains individually named accessories.
batches={}
for obj in list(rig.children):
    if obj.type=='MESH':batches.setdefault(obj.data.materials[0].name,[]).append(obj)
for name,objects in batches.items():
    if len(objects)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join();bpy.context.object.name='Runtime-'+name
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
for obj in rig.children:obj.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(OUT/'john-seated.glb'),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='ACTIONS',export_frame_range=True,export_force_sampling=True,export_def_bones=True,export_morph=False,export_image_format='AUTO',export_materials='EXPORT')

if '--skip-studio' in sys.argv:
    print('CHARACTER_OUTPUT',str(OUT));sys.exit(0)
# Neutral 1080p authoring review, exported separately from the runtime model.
world=scene.world or bpy.data.worlds.new('Studio-world');scene.world=world
world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.17,.17,.18,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.5
def area(name,at,power,size):
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size
    o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=at
    o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
area('Large-soft-key',(-2,-3,3),180,3)
area('Soft-fill',(2,-1,1.8),90,2)
area('Hair-rim',(.2,2,2.6),200,2)
camdata=bpy.data.cameras.new('Review-camera');camera=bpy.data.objects.new('Review-camera',camdata);scene.collection.objects.link(camera);scene.camera=camera
camera.location=(.15,-2.7,1.05);target=Vector((0,-.08,.65))
camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camdata.type='ORTHO';camdata.ortho_scale=1.4
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
scene.render.resolution_x=1200;scene.render.resolution_y=1500;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
scene.render.filepath=str(OUT/'character-front.png');bpy.ops.render.render(write_still=True)
camera.location=(.025,-1.5,1.15);target=Vector((0,-.08,1.105))
camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camdata.ortho_scale=.46
scene.render.filepath=str(OUT/'character-face-v2.png');bpy.ops.render.render(write_still=True)
print('CHARACTER_OUTPUT',str(OUT))

import bpy,json
from mathutils import Vector

def render_calibration(out,prefix='head-calibration'):
    scene=bpy.context.scene
    world=scene.world or bpy.data.worlds.new('Calibration-world');scene.world=world
    world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.30,.30,.30,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.5
    for at,power in [((-1,-2,2),85),((1,-2,2),85)]:
        data=bpy.data.lights.new('Calibration-softbox','AREA');data.energy=power;data.shape='DISK';data.size=2
        obj=bpy.data.objects.new('Calibration-softbox',data);scene.collection.objects.link(obj);obj.location=at
        obj.rotation_euler=(Vector((0,-.10,1.33))-obj.location).to_track_quat('-Z','Y').to_euler()
    data=bpy.data.cameras.new('Calibration-camera');cam=bpy.data.objects.new('Calibration-camera',data);scene.collection.objects.link(cam);scene.camera=cam
    cam.location=(0,-1,1.335);cam.rotation_euler=(Vector((0,0,1.335))-cam.location).to_track_quat('-Z','Y').to_euler()
    data.type='ORTHO';data.ortho_scale=.30
    scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True
    scene.render.resolution_x=800;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
    scene.render.filepath=str(out/(prefix+'.png'));bpy.ops.render.render(write_still=True)
    (out/(prefix+'-meta.json')).write_text(json.dumps({'width':800,'height':1000,'verticalScale':.30,'horizontalScale':.24,'centerX':0,'centerZ':1.335}))

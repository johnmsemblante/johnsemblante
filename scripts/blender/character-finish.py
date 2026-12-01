"""Small anatomical eye surfaces and photo-textured geometric hair for authoring."""
import bpy,math
import numpy as np

def photo_eyes(eyes,face_data,out):
    """Project the reference's real eye appearance onto anatomical eye surfaces."""
    source=face_data['photo'];w,h=source.size
    pixels=np.array(source.pixels[:],dtype=np.float32).reshape(h,w,4)
    coords=np.array([v.co[:] for v in eyes.data.vertices]);st=face_data['projection'](coords[:,[0,2]])
    low=np.clip(st.min(axis=0)-.006,0,1);high=np.clip(st.max(axis=0)+.006,0,1)
    left=max(0,int(low[0]*w));right=min(w,int(math.ceil(high[0]*w)))
    bottom=max(0,int((1-high[1])*h));top=min(h,int(math.ceil((1-low[1])*h)))
    crop=pixels[bottom:top,left:right].copy()
    image=bpy.data.images.new('John-photographic-eyes-v2',width=crop.shape[1],height=crop.shape[0],alpha=False)
    image.pixels[:]=crop.ravel();image.filepath_raw=str(out/'john-photo-eyes-v2.png');image.file_format='PNG';image.save();image.pack()
    mat=bpy.data.materials.new('John-photo-eyes-v2.body');mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.27
    bs.inputs['Coat Weight'].default_value=.40;bs.inputs['Coat Roughness'].default_value=.12
    tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image;mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    eyes.data.materials.clear();eyes.data.materials.append(mat)
    uv=eyes.data.uv_layers.active
    for loop in eyes.data.loops:
        px,py=st[loop.vertex_index]
        uv.data[loop.index].uv=((px*w-left)/(right-left),((1-py)*h-bottom)/(top-bottom))


"""Conforming frontal coverage and short temple hair, measured from the reference."""
import math
import numpy as np
import bpy
from mathutils import Vector

def reference_hairline(face_data,bvh,center):
    image=face_data['photo'];w,h=image.size
    pixels=np.array(image.pixels[:],dtype=np.float32).reshape(h,w,4)[::-1]
    columns=pixels[:,int(w*.493):int(w*.507),:3]
    dark=((columns[:,:,0]<.36)&(columns[:,:,1]<.33)&(columns[:,:,2]<.31)).mean(axis=1)
    rows=np.where((np.arange(h)>h*.17)&(np.arange(h)<h*.35)&(dark>.55))[0]
    target=float(rows.max()/h) if len(rows) else .265
    def point(phi):
        direction=Vector((0,-math.sin(phi),math.cos(phi)))
        hit,_,_,_=bvh.ray_cast(center,direction,.3)
        if hit is None:raise RuntimeError('Frontal scalp ray missed the head')
        return hit
    lo,hi=.85,1.55
    for _ in range(20):
        phi=(lo+hi)/2;p=point(phi)
        projected=float(face_data['projection'](np.array([[p.x,p.z]]))[0,1])
        if projected<target:lo=phi
        else:hi=phi
    phi=(lo+hi)/2;p=point(phi)
    return phi,{'referenceY':target,'projectedY':float(face_data['projection'](np.array([[p.x,p.z]]))[0,1]),'frontPhi':phi,'frontRoot':list(p)}

def sideburns(bvh,face_data,bind):
    # Shared photographic color with a feathered strand-density mask. This
    # softens the edge without protruding individual tubes or alpha blending.
    photo=face_data['photo'];pw,ph=photo.size
    pixels=np.array(photo.pixels[:],dtype=np.float32).reshape(ph,pw,4)
    width,height=256,512
    u,v=np.meshgrid(np.linspace(0,1,width),np.linspace(0,1,height))
    t=1-v
    x=((.35+.14*u)*(pw-1)).astype(int);y=((.80+.07*v)*(ph-1)).astype(int)
    rgba=pixels[y,x].copy();rgba[:,:,:3]*=.75
    edge=np.clip(np.minimum(u,1-u)/.22,0,1)
    end=np.clip((1-t)/.24,0,1)
    strands=.52+.48*np.sin(u*math.tau*39+np.sin(t*12)*.65)**2
    rgba[:,:,3]=edge*end*strands
    image=bpy.data.images.new('Soft-temple-density-v4',width=width,height=height,alpha=True)
    image.pixels[:]=rgba.ravel();image.pack()
    material=bpy.data.materials.new('Soft-temple-hair-v4');material.use_nodes=True
    bs=material.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.80;bs.inputs['Specular IOR Level'].default_value=.18
    tex=material.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image
    material.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    material.node_tree.links.new(tex.outputs['Alpha'],bs.inputs['Alpha'])
    top=float(face_data['pupils'][:,1].mean())+.018
    bottom=top-.050
    metrics={}
    for side in [-1,1]:
        vertices=[];faces=[];uvs=[];rows=26;columns=12
        def surface(t,u):
            # Stay in front of the pinna: a lateral ray at -.040 hits the
            # ear itself rather than the temple on this anatomical head.
            z=top-(top-bottom)*t;width=.008*(1-t)**.55+.0004
            y=-.075+u*width+math.sin(t*43+side)*.0006
            hit,_,_,_=bvh.ray_cast(Vector((side*.25,y,z)),Vector((-side,0,0)),.4)
            if hit is None:raise RuntimeError('Temple scalp ray missed the head')
            return hit+Vector((side*.0009,0,0))
        for row in range(rows+1):
            t=row/rows
            for col in range(columns+1):
                u=col/columns*2-1;vertices.append(surface(t,u));uvs.append((col/columns,1-t))
                if row and col:
                    a=(row-1)*(columns+1)+col-1;b=a+1;c=row*(columns+1)+col;d=c-1
                    faces.append((a,b,c,d))
        mesh=bpy.data.meshes.new('Temple-sideburn');mesh.from_pydata(vertices,[],faces);mesh.update()
        uv=mesh.uv_layers.new(name='UVMap')
        for polygon in mesh.polygons:
            for loop in polygon.loop_indices:uv.data[loop].uv=uvs[mesh.loops[loop].vertex_index]
        obj=bpy.data.objects.new('Temple-sideburn-'+('left' if side<0 else 'right'),mesh)
        bpy.context.collection.objects.link(obj);mesh.materials.append(material);bind(obj,'head')
        metrics[str(side)]={'topZ':max(v.z for v in vertices),'bottomZ':min(v.z for v in vertices),'vertices':len(vertices)}
    return metrics

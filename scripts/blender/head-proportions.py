"""Conservative whole-head proportion refinement after landmark fitting."""
import json
import numpy as np

class HeadProportions:
    def __init__(self,enabled=True):
        # Neutral frontal outline/IPD measurement: V5 cheek/height .9072,
        # real portrait .8876. Keep the correction small and coherent across
        # the head and features rather than selectively hollowing the cheeks.
        self.width_scale=.978 if enabled else 1.

    def scale(self,z):
        t=np.clip((np.asarray(z)-1.19)/.035,0,1)
        return 1-(1-self.width_scale)*t*t*(3-2*t)

    def forward(self,points):
        result=np.asarray(points,dtype=np.float64).copy()
        result[:,0]*=self.scale(result[:,1])
        return result

    def inverse(self,points):
        result=np.asarray(points,dtype=np.float64).copy()
        result[:,0]/=self.scale(result[:,1])
        return result

    def apply(self,human,objects,out):
        affected=[];max_change=0.
        for obj in objects:
            if obj.type!='MESH' or not (obj==human or obj.name.startswith((human.name+'.low-poly',human.name+'.eyelashes'))):continue
            coords=np.array([v.co[:] for v in obj.data.vertices])
            revised=self.forward(coords[:,[0,2]])
            max_change=max(max_change,float(np.max(np.abs(revised[:,0]-coords[:,0]))))
            for vertex,x in zip(obj.data.vertices,revised[:,0]):vertex.co.x=x
            obj.data.update();affected.append(obj.name)
        report={'widthScale':self.width_scale,'heightScale':1.,'depthScale':1.,'maxLateralVertexDisplacement':max_change,'affected':affected,'neckBlend':[1.19,1.225],'reference':'real portrait and neutral orthographic V5 comparison','referenceCheekHeightRatio':.8875719235,'baselineCheekHeightRatio':.9072243045}
        (out/'head-proportions-v6.json').write_text(json.dumps(report,indent=2))
        print('HEAD_PROPORTIONS',json.dumps(report))

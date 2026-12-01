// Optimize the local Blender export. No paid service and no runtime dependency.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const source='tmp/blender-character/output/john-seated.glb';
const target='public/models/digital-hq/john-seated-preview-v7.glb';
async function main(){
 const input=fs.readFileSync(source),j=JSON.parse(input.subarray(20,20+input.readUInt32LE(12)));
 const binaryOffset=20+input.readUInt32LE(12)+8,binary=input.subarray(binaryOffset);
 const views=j.bufferViews.map(v=>binary.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
 for(const m of j.materials){
   if(m.name.endsWith('.body')){delete m.alphaMode;delete m.alphaCutoff;}
   if(m.name.includes('eyelashes')){m.alphaMode='MASK';m.alphaCutoff=.5;}
   if(m.name.includes('photo-curly-hair')){m.alphaMode='MASK';m.alphaCutoff=.35;}
   if(m.name==='Soft-temple-hair-v4'){m.alphaMode='MASK';m.alphaCutoff=.38;}
 }
 function values(a){const x=j.accessors[a],v=j.bufferViews[x.bufferView];if(x.componentType!==5126||v.byteStride)throw Error('Expected packed floating point animation');return new Float32Array(Uint8Array.from(views[x.bufferView].subarray(x.byteOffset||0,(x.byteOffset||0)+x.count*({SCALAR:1,VEC3:3,VEC4:4}[x.type])*4)).buffer);}
 // Preserve constant pose transforms on nodes and retain only actual motion.
 for(const anim of j.animations||[]){anim.channels=anim.channels.filter(c=>{const s=anim.samplers[c.sampler],v=values(s.output),width={translation:3,rotation:4,scale:3}[c.target.path];if(!width||s.interpolation==='CUBICSPLINE')return true;let constant=true;for(let i=width;i<v.length;i++)if(Math.abs(v[i]-v[i%width])>1e-6){constant=false;break;}if(constant)j.nodes[c.target.node][c.target.path]=Array.from(v.subarray(0,width));return !constant;});const used=new Set(anim.channels.map(c=>c.sampler)),map=new Map([...used].sort((a,b)=>a-b).map((old,i)=>[old,i]));anim.samplers=anim.samplers.filter((_,i)=>used.has(i));anim.channels.forEach(c=>c.sampler=map.get(c.sampler));}
 for(const texture of j.textures||[]){const id=texture.source;if(id===undefined)continue;texture.extensions={...texture.extensions,EXT_texture_webp:{source:id}};delete texture.source;}
 j.extensionsUsed=[...new Set([...(j.extensionsUsed||[]),'EXT_texture_webp'])];j.extensionsRequired=[...new Set([...(j.extensionsRequired||[]),'EXT_texture_webp'])];
 for(const img of j.images||[]){views[img.bufferView]=await sharp(views[img.bufferView]).webp({quality:88,alphaQuality:95,effort:5}).toBuffer();img.mimeType='image/webp';}
 // Core glTF supports normalized 16-bit UVs and 8-bit skin weights. This
 // reduces transfer/GPU attributes without adding a compression decoder.
 const uvAccessors=new Set(),weightAccessors=new Set();
 for(const mesh of j.meshes)for(const p of mesh.primitives){if(p.attributes.TEXCOORD_0!==undefined)uvAccessors.add(p.attributes.TEXCOORD_0);if(p.attributes.WEIGHTS_0!==undefined)weightAccessors.add(p.attributes.WEIGHTS_0);}
 const references=new Map();for(const a of j.accessors)references.set(a.bufferView,(references.get(a.bufferView)||0)+1);
 for(const id of new Set([...uvAccessors,...weightAccessors])){
  const a=j.accessors[id],v=j.bufferViews[a.bufferView];if(a.componentType!==5126||v.byteStride||references.get(a.bufferView)!==1)continue;
  const width=a.type==='VEC2'?2:a.type==='VEC4'?4:0;if(!width)continue;
  const raw=Float32Array.from(new Float32Array(Uint8Array.from(views[a.bufferView].subarray(a.byteOffset||0,(a.byteOffset||0)+a.count*width*4)).buffer));
  if(raw.some(x=>x<0||x>1))continue;
  let packed;
  if(weightAccessors.has(id)){
   packed=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i+=4){let sum=0,best=0;for(let k=0;k<4;k++){packed[i+k]=Math.round(raw[i+k]*255);sum+=packed[i+k];if(raw[i+k]>raw[i+best])best=k;}packed[i+best]+=255-sum;}
   a.componentType=5121;
  }else{packed=Uint16Array.from(raw,x=>Math.round(x*65535));a.componentType=5123;}
  views[a.bufferView]=Buffer.from(packed.buffer);a.byteOffset=0;a.normalized=true;delete a.min;delete a.max;
 }
 const usedAccessors=new Set();
 function visitAccessors(fn){for(const m of j.meshes)for(const p of m.primitives){if(p.indices!==undefined)p.indices=fn(p.indices);for(const key of Object.keys(p.attributes))p.attributes[key]=fn(p.attributes[key]);for(const t of p.targets||[])for(const key of Object.keys(t))t[key]=fn(t[key]);}for(const s of j.skins||[])if(s.inverseBindMatrices!==undefined)s.inverseBindMatrices=fn(s.inverseBindMatrices);for(const a of j.animations||[])for(const s of a.samplers){s.input=fn(s.input);s.output=fn(s.output);}}
 visitAccessors(id=>{usedAccessors.add(id);return id;});
 const accessors=new Map([...usedAccessors].sort((a,b)=>a-b).map((old,i)=>[old,i]));visitAccessors(id=>accessors.get(id));j.accessors=j.accessors.filter((_,i)=>usedAccessors.has(i));
 const usedViews=new Set(j.images.map(i=>i.bufferView));for(const a of j.accessors){if(a.sparse)throw Error('Sparse accessor requires explicit handling');if(a.bufferView!==undefined)usedViews.add(a.bufferView);}
 const viewMap=new Map([...usedViews].sort((a,b)=>a-b).map((old,i)=>[old,i]));
 const chunks=[];let offset=0;
 j.bufferViews=j.bufferViews.flatMap((v,i)=>{if(!usedViews.has(i))return [];const b=views[i],pad=Buffer.alloc((4-offset%4)%4);chunks.push(pad,b);offset+=pad.length;const result={...v,byteOffset:offset,byteLength:b.length};offset+=b.length;return [result];});
 for(const a of j.accessors)if(a.bufferView!==undefined)a.bufferView=viewMap.get(a.bufferView);for(const i of j.images)i.bufferView=viewMap.get(i.bufferView);
 j.buffers=[{byteLength:offset}];const data=Buffer.concat([...chunks,Buffer.alloc((4-offset%4)%4)]);let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
 const result=Buffer.alloc(28+json.length+data.length);result.writeUInt32LE(0x46546c67,0);result.writeUInt32LE(2,4);result.writeUInt32LE(result.length,8);result.writeUInt32LE(json.length,12);result.writeUInt32LE(0x4e4f534a,16);json.copy(result,20);const b=20+json.length;result.writeUInt32LE(data.length,b);result.writeUInt32LE(0x004e4942,b+4);data.copy(result,b+8);
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,result);
 const stats={sourceBytes:input.length,bytes:result.length,meshes:j.meshes.length,materials:j.materials.length,joints:j.skins[0].joints.length,triangles:j.meshes.reduce((n,m)=>n+m.primitives.reduce((n,p)=>n+j.accessors[p.indices].count/3,0),0),clips:j.animations.map(a=>({name:a.name,channels:a.channels.length})),images:await Promise.all(j.images.map(i=>sharp(views[[...viewMap.entries()].find(([,value])=>value===i.bufferView)[0]]).metadata().then(m=>({name:i.name,width:m.width,height:m.height}))))};
 fs.writeFileSync('tmp/blender-character/output/optimized-metadata.json',JSON.stringify(stats,null,2));console.log(JSON.stringify(stats,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});

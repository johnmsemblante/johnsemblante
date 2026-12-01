// Repackage the verified CC BY Poly astronaut with embedded device-sized WebP.
const fs=require('node:fs'),sharp=require('sharp'),crypto=require('node:crypto');
const input=fs.readFileSync('docs/assets/digital-hq/v3/astronaut-original.glb');
async function variant(size,suffix){
 const jsonLength=input.readUInt32LE(12),j=JSON.parse(input.subarray(20,20+jsonLength)),binary=input.subarray(28+jsonLength);
 const views=j.bufferViews.map(v=>binary.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
 for(const image of j.images){views[image.bufferView]=await sharp(views[image.bufferView]).resize(size,size,{fit:'inside',withoutEnlargement:true}).webp({quality:88,effort:5}).toBuffer();image.mimeType='image/webp';}
 for(const texture of j.textures){texture.extensions={EXT_texture_webp:{source:texture.source}};delete texture.source;}
 j.extensionsUsed=[...(j.extensionsUsed||[]),'EXT_texture_webp'];j.extensionsRequired=[...(j.extensionsRequired||[]),'EXT_texture_webp'];
 j.asset.copyright='Astronaut by Poly, CC BY 2.0. Adapted: resized textures and embedded WebP. See asset-credits.txt.';
 const chunks=[];let offset=0;
 j.bufferViews=j.bufferViews.map((v,i)=>{const padding=Buffer.alloc((4-offset%4)%4);chunks.push(padding,views[i]);offset+=padding.length;const next={...v,byteOffset:offset,byteLength:views[i].length};offset+=views[i].length;return next;});
 j.buffers=[{byteLength:offset}];const data=Buffer.concat([...chunks,Buffer.alloc((4-offset%4)%4)]);
 let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
 const out=Buffer.alloc(28+json.length+data.length);out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);out.writeUInt32LE(json.length,12);out.writeUInt32LE(0x4e4f534a,16);json.copy(out,20);out.writeUInt32LE(data.length,20+json.length);out.writeUInt32LE(0x004e4942,24+json.length);data.copy(out,28+json.length);
 const file='public/models/digital-hq/astronaut'+suffix+'.glb';fs.writeFileSync(file,out);return {file,bytes:out.length,textureSize:size,triangles:j.accessors[j.meshes[0].primitives[0].indices].count/3};
}
(async()=>{const result={sourceBytes:input.length,sourceSha256:crypto.createHash('sha256').update(input).digest('hex'),variants:[await variant(1024,''),await variant(512,'-low')]};fs.writeFileSync('docs/assets/digital-hq/v3/astronaut-optimization.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));})().catch(e=>{console.error(e);process.exitCode=1});

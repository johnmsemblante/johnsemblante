// Optional offline authoring tools, kept out of the application and global installs.
// node scripts/setup-digital-hq-character.cjs [--check]
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {spawnSync}=require('node:child_process');
const root=path.resolve('tmp/blender-character');fs.mkdirSync(root,{recursive:true});
const revision='d9648f3257a0b9712281d466245f30d656250154';
const blenderHash='41da973b9bf95bb312cbeff4d1982feb13259b43c821686b9bafea4dfe5477cf';
const exe=path.join(root,'blender/blender-4.5.9-windows-x64/blender.exe');
async function download(url,file,validate){
 if(fs.existsSync(file)){validate(fs.readFileSync(file));return;}
 const r=await fetch(url,{signal:AbortSignal.timeout(900000)});if(!r.ok)throw Error('Download HTTP '+r.status);
 const partial=file+'.part',out=fs.createWriteStream(partial);
 await require('node:stream/promises').pipeline(require('node:stream').Readable.fromWeb(r.body),out);
 validate(fs.readFileSync(partial));fs.renameSync(partial,file);console.log('Downloaded',path.basename(file));
}
function expand(zip,to){fs.mkdirSync(to,{recursive:true});const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`Expand-Archive -LiteralPath '${zip.replaceAll("'","''")}' -DestinationPath '${to.replaceAll("'","''")}' -Force`],{stdio:'inherit',windowsHide:true});if(result.status!==0)throw Error('Archive extraction failed');}
async function pack(url,predicate){
 async function range(start,end){for(let attempt=0;attempt<3;attempt++){try{const r=await fetch(url,{headers:{Range:`bytes=${start}${end===undefined?'':'-'+end}`},signal:AbortSignal.timeout(45000)});if(r.status!==206)throw Error('Byte range HTTP '+r.status);return Buffer.from(await r.arrayBuffer());}catch(e){if(attempt===2)throw e;}}}
 const tail=await range('-65557'),end=tail.lastIndexOf(Buffer.from('504b0506','hex'));if(end<0)throw Error('ZIP directory missing');
 const offset=tail.readUInt32LE(end+16),size=tail.readUInt32LE(end+12),cd=await range(offset,offset+size-1),entries=[];
 for(let p=0;p<cd.length;){if(cd.readUInt32LE(p)!==0x02014b50)throw Error('Invalid ZIP directory');const n=cd.readUInt16LE(p+28),x=cd.readUInt16LE(p+30),c=cd.readUInt16LE(p+32);entries.push({name:cd.subarray(p+46,p+46+n).toString(),method:cd.readUInt16LE(p+10),crc:cd.readUInt32LE(p+16),compressed:cd.readUInt32LE(p+20),size:cd.readUInt32LE(p+24),offset:cd.readUInt32LE(p+42)});p+=46+n+x+c;}
 for(const e of entries.filter(e=>e.size>0&&predicate(e.name))){
  const base=path.join(root,'assets'),file=path.resolve(base,e.name);if(!file.startsWith(base+path.sep)||e.size>20*1024*1024)throw Error('Unexpected asset entry');
  if(fs.existsSync(file)&&fs.statSync(file).size===e.size)continue;
  const h=await range(e.offset,e.offset+29),start=e.offset+30+h.readUInt16LE(26)+h.readUInt16LE(28),parts=[];
  for(let p=0;p<e.compressed;p+=262144)parts.push([start+p,start+Math.min(p+262144,e.compressed)-1]);
  const buffers=[];for(let p=0;p<parts.length;p+=4)buffers.push(...await Promise.all(parts.slice(p,p+4).map(p=>range(...p))));
  const raw=e.method===8?zlib.inflateRawSync(Buffer.concat(buffers)):Buffer.concat(buffers);
  if(raw.length!==e.size||(zlib.crc32&&zlib.crc32(raw)!==e.crc))throw Error('Asset integrity failure: '+e.name);
  fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,raw);console.log('Saved',e.name);
 }
}
async function main(){
 if(process.argv.includes('--face-tools')&&!process.argv.includes('--check')){
  await download('https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',path.join(root,'face_landmarker.task'),b=>{if(crypto.createHash('sha256').update(b).digest('hex')!=='64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff')throw Error('Face model SHA256 mismatch');});
 }
 if(process.argv.includes('--check')){
  if(process.argv.includes('--face-tools')){
   const model=fs.readFileSync(path.join(root,'face_landmarker.task'));
   if(crypto.createHash('sha256').update(model).digest('hex')!=='64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff')throw Error('Face model SHA256 mismatch');
   const pkg=JSON.parse(fs.readFileSync(path.resolve('tmp/character-tools/node_modules/@mediapipe/tasks-vision/package.json'),'utf8'));
   if(pkg.version!=='1.2.3')throw Error('Expected MediaPipe authoring SDK 1.2.3');
  }
  const required=[exe,path.join(root,'assets/skins/young_asian_male/young_lightskinned_male_diffuse3.png'),path.join(root,'assets/clothes/elvs_hooded_sweat_jacket1/ladieshoodiedown1.obj')];
  for(const file of required)if(!fs.existsSync(file))throw Error('Missing '+file);
  if(process.argv.includes('--face-tools')){
   const sdk=path.resolve('tmp/character-tools/node_modules/@mediapipe/tasks-vision/package.json');
   if(!fs.existsSync(sdk)||JSON.parse(fs.readFileSync(sdk,'utf8')).version!=='1.2.3')throw Error('Install the optional authoring SDK: npm install --prefix tmp/character-tools --ignore-scripts @mediapipe/tasks-vision@1.2.3');
   const model=fs.readFileSync(path.join(root,'face_landmarker.task'));
   if(crypto.createHash('sha256').update(model).digest('hex')!=='64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff')throw Error('Face model SHA256 mismatch');
  }
  const zip=fs.readFileSync(path.join(root,'mpfb-source.zip'));if(!zip.subarray(-40).toString().includes(revision))throw Error('MPFB revision mismatch');
  console.log('Local Blender 4.5.9 / MPFB source '+revision+' / authoring assets available.');return;
 }
 if(process.platform!=='win32')throw Error('Portable setup currently targets Windows x64; use Blender 4.5+ manually elsewhere.');
 await download('https://download.blender.org/release/Blender4.5/blender-4.5.9-windows-x64.zip',path.join(root,'blender.zip'),b=>{if(crypto.createHash('sha256').update(b).digest('hex')!==blenderHash)throw Error('Blender SHA256 mismatch');});
 await download('https://github.com/makehumancommunity/mpfb2/archive/'+revision+'.zip',path.join(root,'mpfb-source.zip'),b=>{if(b.subarray(-40).toString()!==revision)throw Error('MPFB source revision mismatch');});
 if(!fs.existsSync(exe))expand(path.join(root,'blender.zip'),path.join(root,'blender'));
 if(!fs.existsSync(path.join(root,'mpfb-source')))expand(path.join(root,'mpfb-source.zip'),path.join(root,'mpfb-source'));
 await pack('https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip',n=>!/\.thumb$/.test(n)&&/young_asian_male\/|eyes\/low-poly\/|eyes\/materials\/(brown.mhmat|brown_eye.png)|eyelashes01\/|clothes\/male_casualsuit03\/|clothes\/shoes01\//.test(n));
 await pack('https://files.makehumancommunity.org/asset_packs/shirts02/shirts02_ccby.zip',n=>n.includes('elvs_hooded_sweat_jacket1/'));
 console.log('Authoring tools ready in '+root+'. No application dependency or global install was added.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

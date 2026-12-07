import * as T from "three";
import { coastline, groundHeight, shoreDistance, terrainHeights, terrainRings, terrainSectors, waterfallBed, waterfallChannels, waterLevel } from "./ground";
import { mesh, randomSequence } from "./geometry";

function surfaceGrain() {
  const size = 256;
  const random = randomSequence(3331);
  const data = new Uint8Array(size*size*4);
  for (let i=0;i<data.length;i+=4) {
    const seed=random();
    data[i]=Math.round(seed*255);
    data[i+1]=Math.round(random()*255);
    data[i+2]=Math.round(random()*255);
    data[i+3]=255;
  }
  const texture=new T.DataTexture(data,size,size);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

function surfaceMaterial(grain: T.Texture, level: T.IUniform<number>, cliff: boolean) {
  const material = new T.MeshStandardMaterial({
    color: "#ffffff", roughness: .91, vertexColors: true, flatShading: cliff,
    side: cliff ? T.DoubleSide : T.FrontSide,
    map: grain,
  });
  const photograph = { value: grain as T.Texture };
  const photographReady = { value: 0 };
  let image: T.Texture | undefined;
  let disposed = false;
  material.addEventListener("dispose", () => {
    disposed = true;
    image?.dispose();
  });
  const load = (onLoad: () => void) => {
    const name = cliff ? "cliff-surface" : "grass-surface";
    image = new T.TextureLoader().load("/images/interactive-world/" + name + ".webp", texture => {
      if (disposed) return;
      photograph.value = texture;
      photographReady.value = 1;
      onLoad();
    });
    image.colorSpace = T.SRGBColorSpace;
    image.wrapS = image.wrapT = T.RepeatWrapping;
    image.anisotropy = 4;
  };
  material.customProgramCacheKey = () => cliff ? "island-geology" : "island-grass";
  const wetRock = waterfallChannels.map(({x,z,acrossX,acrossZ,outwardX,outwardZ,width},i) => `
    vec2 channel${i} = p.xz - vec2(${x.toFixed(4)}, ${z.toFixed(4)});
    float bank${i} = abs(dot(channel${i}, vec2(${acrossX.toFixed(4)}, ${acrossZ.toFixed(4)})));
    float lip${i} = abs(dot(channel${i}, vec2(${outwardX.toFixed(4)}, ${outwardZ.toFixed(4)})));
    runoff = max(runoff, (1.-smoothstep(${(width*.40).toFixed(3)}, ${(width*.95).toFixed(3)}, bank${i})) * (1.-smoothstep(.65, 2.25, lip${i})));
  `).join("");
  material.onBeforeCompile = shader => {
    shader.uniforms.terrainDetail=level;
    shader.uniforms.terrainGrain={value:grain};
    shader.uniforms.photograph=photograph;
    shader.uniforms.photographReady=photographReady;
    shader.vertexShader=shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 landPosition;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 localLandPosition=vec4(position,1.);
        #ifdef USE_INSTANCING
          localLandPosition=instanceMatrix*localLandPosition;
        #endif
        landPosition=(modelMatrix*localLandPosition).xyz;
      `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>", `#include <common>
      uniform float terrainDetail, photographReady;
      uniform sampler2D terrainGrain, photograph;
      varying vec3 landPosition;
      float coarseNoise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 texel=vec2(1./256.);
        vec2 uv=(i+.5)*texel;
        return mix(mix(texture2D(terrainGrain,uv).r,texture2D(terrainGrain,uv+vec2(texel.x,0.)).r,f.x),
          mix(texture2D(terrainGrain,uv+vec2(0.,texel.y)).r,texture2D(terrainGrain,uv+texel).r,f.x),f.y);
      }`)
      .replace("#include <map_fragment>", cliff ? `
        vec3 p=landPosition;
        vec3 face=normalize(cross(dFdx(p),dFdy(p)));
        vec3 weights=pow(abs(face),vec3(3.));
        weights/=max(.001,weights.x+weights.y+weights.z);
        vec3 projected=vec3(texture2D(terrainGrain,p.yz*.092).r,texture2D(terrainGrain,p.xz*.092).r,texture2D(terrainGrain,p.xy*.092).r);
        float fine=dot(weights,projected);
        float stoneCloud=coarseNoise(p.xz*1.6+p.y*vec2(.7,-.36));
        float strata = p.y*.68 + p.x*.13-p.z*.15 + stoneCloud*.14;
        float seam=1.-smoothstep(.023,.083,abs(fract(strata)-.48));
        float bedding = smoothstep(.43,.64,fract(strata*.76+.23));
        vec3 tiles=p*.37+vec3(stoneCloud*.036,0.,-stoneCloud*.03);
        vec4 photo=texture2D(photograph,tiles.yz)*weights.x
          +texture2D(photograph,tiles.xz)*weights.y
          +texture2D(photograph,tiles.xy)*weights.z;
        float surfaceHeight=mix(stoneCloud,dot(photo.rgb,vec3(.50,.36,.14)),photographReady);
        float surfaceRoughness=mix(.91,photo.a,photographReady);
        float relief=(fine-.5)*.28;
        if (terrainDetail>1.5) relief+=(texture2D(terrainGrain,p.xz*.28+p.y*.13).g-.5)*.12;
        diffuseColor.rgb*= .74 + stoneCloud*.31 + relief - seam*.20 + bedding*.072;
        diffuseColor.rgb*=mix(vec3(1.),clamp(.43+photo.rgb*1.55,.44,1.34),photographReady*.94);
        const float below=${waterLevel.toFixed(2)};
        float tide=1.-smoothstep(below-.13,below+.57 + (stoneCloud-.5)*.44,p.y);
        float runoff=0.;
        ${wetRock}
        float damp=max(tide*.69,runoff*(.53+.24*stoneCloud));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.59,.63),damp*.79);
        surfaceRoughness=mix(surfaceRoughness,.39,damp*.66);
        ` : `
        vec2 p=landPosition.xz;
        float mottling=coarseNoise(p*.38)*.69+coarseNoise(p*.95)*.31;
        vec3 grass=diffuseColor.rgb;
        grass=mix(grass,grass*vec3(.68,.76,.61),smoothstep(.51,.8,mottling)*.66);
        float grade=clamp(length(vec2(dFdx(landPosition.y),dFdy(landPosition.y)))/
          max(.0001,length(dFdx(p))+length(dFdy(p))),0.,.7);
        grass=mix(grass,vec3(.34,.239,.093),smoothstep(.38,.67,mottling+grade*.55)*.43);
        float grain=texture2D(terrainGrain,p*.081).r;
        if(terrainDetail>.5) grain=mix(grain,texture2D(terrainGrain,mat2(.82,-.57,.57,.82)*p*.194).g,.47);
        vec2 tile=mat2(.88,-.47,.47,.88)*p*.27+(mottling-.5)*.083;
        vec4 photo=texture2D(photograph,tile);
        if(terrainDetail>.5) photo=mix(photo,texture2D(photograph,p*.43+vec2(.18,.49)),.32);
        float surfaceHeight=mix(grain,dot(photo.rgb,vec3(.35,.52,.13)),photographReady);
        float surfaceRoughness=mix(.93,photo.a,photographReady);
        diffuseColor.rgb=grass*(.85+grain*.28)*mix(vec3(1.),clamp(.58+photo.rgb*1.98,.56,1.38),photographReady*.86);
        `)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,surfaceRoughness,.55);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        if(terrainDetail>.5 && photographReady>.5) {
          vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
          vec3 tangentX=cross(dy,normal),tangentY=cross(normal,dx);
          float det=dot(dx,tangentX);
          const float strength=${cliff?".13":".057"};
          vec3 gradient=dFdx(surfaceHeight)*tangentX+dFdy(surfaceHeight)*tangentY;
          normal=normalize(normal*max(abs(det),.0000001)-sign(det)*gradient*strength);
        }
      `);
  };
  return {material,load};
}

function capGeometry() {
  const positions:number[]=[], colors:number[]=[], indices:number[]=[], uv:number[]=[];
  const base = new T.Color("#829d47"), warm=new T.Color("#a6ab53"), shade=new T.Color("#637337"), soil=new T.Color("#a28a55");
  const channelStone = new T.Color("#786b54");
  const c=new T.Color();
  for(let ring=0;ring<=terrainRings;ring++) for(let i=0;i<=terrainSectors;i++){
    const angle=i/terrainSectors*Math.PI*2, radius=ring/terrainRings;
    const [x,z]=coastline(angle,radius);
    const k=ring*(terrainSectors+1)+i;
    const y=terrainHeights[k];
    positions.push(x,y,z); uv.push(x*.09,z*.09);
    c.copy(base).lerp(warm,.24+.24*Math.sin(x*.27+z*.11)).lerp(shade,.23+.22*Math.cos(z*.29-x*.2));
    const brokenLip = .956 + .012 * Math.sin(angle * 21) + .008 * Math.cos(angle * 43);
    c.lerp(soil,T.MathUtils.smoothstep(radius,brokenLip,1)*.78);
    c.lerp(channelStone,waterfallBed(x,z)*.88);
    colors.push(c.r,c.g,c.b);
    if(ring && i) {
      const a=k-terrainSectors-2, b=k-1;
      if(ring>1) indices.push(a,a+1,b);
      indices.push(ring===1?a:a+1,k,b);
    }
  }
  return geometry(positions,colors,uv,indices);
}

function geometry(positions:number[],colors:number[],uv:number[],indices:number[]) {
  const mesh=new T.BufferGeometry()
    .setAttribute("position",new T.Float32BufferAttribute(positions,3))
    .setAttribute("color",new T.Float32BufferAttribute(colors,3))
    .setAttribute("uv",new T.Float32BufferAttribute(uv,2)).setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

export function cliffGeometry() {
  const positions:number[]=[], colors:number[]=[], indices:number[]=[], uv:number[]=[];
  const depth=[1,.88,.76,.62,.48,.34,.23,.125,.047,0];
  const radii=[.899,.967,1.014,1.008,.985,1.021,1.004,.986,1.004,1];
  const palette=["#56616a","#657078","#847c75","#93847c","#8b7a70","#ad9b88","#a49688","#afa188","#888059","#8b9456"].map(c=>new T.Color(c));
  const c=new T.Color();
  for(const [row,fraction] of depth.entries()) for(let i=0;i<=terrainSectors;i++){
    const angle=i/terrainSectors*Math.PI*2;
    const [rimX,rimZ]=coastline(angle);
    const top=terrainHeights[terrainRings*(terrainSectors+1)+i];
    // Aligned shelves and diagonally drifting fractures share a watertight edge.
    const drift=(fraction-.51)*.07;
    const block = Math.tanh(Math.sin(angle*17+fraction*1.65)*3.4)*.026;
    const wide=Math.sin(angle*9+drift*13)*.040+Math.cos(angle*23-fraction*2.2)*.023 + block;
    const crease=Math.pow(Math.abs(Math.sin(angle*29-fraction*3.2)),8)*.051;
    const cut=waterfallChannels.reduce((gain,site)=>gain+Math.exp(-880*Math.sin((angle-site.angle)/2)**2),0);
    const isTop=row===depth.length-1;
    const channelBlend = cut * Math.min(1,fraction*11) * (1-.46*fraction);
    const displacement=isTop?1:radii[row]+(wide-crease)*(1-fraction*.42)*Math.min(1,fraction*11)*(1-.84*channelBlend)-channelBlend*.074;
    const [x,z]=isTop?[rimX,rimZ]:coastline(angle+drift*fraction,displacement);
    const base=-4.77-.41*Math.sin(angle+.15)-.25*Math.sin(3*angle);
    const jiggle=Math.sin(angle*17+fraction*6.4)*.23+Math.cos(angle*39-fraction*9.1)*.13;
    const y=isTop?top:T.MathUtils.lerp(top,base,fraction)+jiggle*Math.sin(fraction*Math.PI);
    positions.push(x,y,z);uv.push(x*.1,z*.1);
    c.copy(palette[row]).multiplyScalar(.92+.17*Math.sin(angle*11+row*.47)+.07*Math.sin(angle*36));
    colors.push(c.r,c.g,c.b);
    if(row&&i) {
      const a=(row-1)*(terrainSectors+1)+i-1,b=a+terrainSectors+1;
      if((Math.floor(i/2)+row)%2===0) indices.push(a,b,a+1,a+1,b,b+1);
      else indices.push(a,b,b+1,a,b+1,a+1);
    }
  }
  return geometry(positions,colors,uv,indices);
}

export function createLandform(root:T.Group) {
  const detail={value:1};
  const grain=surfaceGrain();
  const grass=surfaceMaterial(grain,detail,false);
  const stone=surfaceMaterial(grain,detail,true);
  const cliff=cliffGeometry();
  mesh(root,capGeometry(),grass.material).receiveShadow=true;
  const rock=mesh(root,cliff,stone.material);
  rock.receiveShadow=true;
  // Cliff faces ground existing props and water contacts without another pass.
  return {cliff,detail,stone:stone.material,loadSurfaceMaps:(onLoad:()=>void)=>{grass.load(onLoad);stone.load(onLoad);}};
}

export function createIslets(root:T.Group, stone:T.MeshStandardMaterial){
  const offshore:T.Mesh[]=[];
  const cap=new T.MeshStandardMaterial({color:"#829453",roughness:1,flatShading:true});
  const sites=[
    [-25,-17.8,1.31,1.1,.54],[-28,-22.5,2.35,1.85,.89],[26,-19.5,2.57,2.1,1.04],
    [28.4,-15,1.14,1.01,.66],[24,18,.84,.62,.71],[22.2,16.6,.42,.36,.32],[-20.8,13.1,.53,.48,.43],
  ];
  const form=new T.IcosahedronGeometry(1,1);
  const position=form.getAttribute("position");
  const colors:number[]=[];
  const color=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const split= .86+.2*Math.sin(x*8+y*5-z*6)+.11*Math.cos(z*11+x*3);
    position.setXYZ(i,x*split+.19*y,y*split,z*split-.13*y);
    color.set(y>.46?"#aaa483":"#a59d99").multiplyScalar(.82+.16*Math.cos(x*7+y*8+z*6));
    colors.push(color.r,color.g,color.b);
  }
  form.setAttribute("color",new T.Float32BufferAttribute(colors,3));form.computeVertexNormals();
  // The rock shader uses local positions so it can be shared by all islets.
  for(const [x,z,sx,sz,h] of sites){
    const rock=mesh(root,form,stone,x,waterLevel-.25,z);
    rock.scale.set(sx,h+.42,sz);rock.rotation.y=x*.62;
    offshore.push(rock);
    if(h>.82){
      const patch=mesh(root,new T.IcosahedronGeometry(1,1),cap,x+.10,waterLevel+h*.53,z+.04);
      patch.scale.set(sx*.66,h*.24,sz*.63);
      patch.rotation.y=rock.rotation.y;
    }
  }
  return offshore;
}

export function addGroundCover(root:T.Group, sites:T.Vector3[]) {
  const candidates=sites.filter(({x,z})=>shoreDistance(x,z)<-.042 && waterfallBed(x,z)<.2);
  const blade=new T.BufferGeometry();
  const stalks:number[]=[];
  for(let i=0;i<6;i++){
    const angle=i*2.399, x=Math.cos(angle)*.15,z=Math.sin(angle)*.15;
    const h=.12+i*.016;
    stalks.push(x-.021,0,z,x+.021,0,z,x*1.52,h,z*1.52);
  }
  blade.setAttribute("position",new T.Float32BufferAttribute(stalks,3));blade.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({color:"#fff",roughness:1,side:T.DoubleSide});
  const clumps=new T.InstancedMesh(blade,finish,candidates.length*3);
  const random=randomSequence(17079), transform=new T.Object3D();
  for(const [i,site] of candidates.entries()) for(let j=0;j<3;j++){
    const x=site.x+(random()-.5)*.62,z=site.z+(random()-.5)*.62;
    transform.position.set(x,groundHeight(x,z)-.017,z);
    transform.rotation.y=random()*Math.PI*2;
    transform.scale.setScalar(.7+random()*.66);
    transform.updateMatrix();
    clumps.setMatrixAt(i*3+j,transform.matrix);
    clumps.setColorAt(i*3+j,new T.Color(["#6b8437","#829743","#a29a48"][Math.floor(random()*3)]));
  }
  root.add(clumps);
  return clumps;
}

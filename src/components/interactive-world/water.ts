import * as T from "three";
import { coastline, groundHeight, waterfallSites, waterLevel } from "./ground";
import { mesh, randomSequence } from "./geometry";
import { coastFieldExtent, coastFieldRange, createCoastField } from "./water-coast";

const palette = {
  shallows: "#42cad2", lagoon: "#1dabc1", openSea: "#117eaf", deep: "#0d5892",
  horizon: "#72a5c7", zenith: "#5497d4", cloud: "#eddbdf", foam: "#edfaff", trough: "#217ca3",
};

const waves = /* glsl */ `
  // x is height, yz is the analytical gradient of that same surface.
  vec3 swell(vec2 p, float t, vec2 k, float amplitude, float speed) {
    float phase = dot(p, k) - speed*t;
    float h = sin(phase);
    return amplitude * vec3(h, k*cos(phase));
  }
  vec3 swellField(vec2 p, float t) {
    return swell(p,t,vec2(.97,.57),.048,.82)
      + swell(p,t,vec2(-.41,1.42),.023,.94)
      + swell(p,t,vec2(1.68,-.43),.013,1.26);
  }
`;

function rippleTexture() {
  const size = 128, random = randomSequence(1724);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = random() * 255;
    data[i + 1] = random() * 255;
    data[i + 2] = random() * 255;
    data[i + 3] = 255;
  }
  const texture = new T.DataTexture(data,size,size,T.RGBAFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const worldVertex = /* glsl */ `
  varying vec2 uvSurface;
  varying vec3 world;
  void main() {
    uvSurface = uv;
    world = (modelMatrix * vec4(position,1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
  }
`;

export function createWater(root: T.Group, cliff: T.BufferGeometry, rocks: T.Mesh[], sun: T.DirectionalLight) {
  const coast = createCoastField(cliff);
  coast.setRocks(rocks);
  const time = { value: 0 }, tier = { value: 1 };
  const ripples = { value: rippleTexture() };
  const boat = { value: new T.Vector4(0, 0, 0, 0) };
  const colorUniforms = Object.fromEntries(Object.entries(palette).map(([key,color]) => [key,{ value: new T.Color(color) }]));
  const ocean = new T.ShaderMaterial({
    uniforms: { ...colorUniforms, time, tier, ripples, boat, coast: { value: coast.texture },
      sunDirection: { value: sun.position.clone().sub(sun.target.position).normalize() }, sunTint: { value: sun.color } },
    vertexShader: `
      uniform float time;
      varying vec3 world;
      ${waves}
      void main(){
        world = (modelMatrix*vec4(position,1.)).xyz;
        world.y += swellField(world.xz,time).x;
        gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader: `
      uniform float time, tier;
      uniform vec3 shallows, lagoon, openSea, deep, horizon, zenith, cloud, foam, trough, sunDirection, sunTint;
      uniform sampler2D ripples, coast;
      uniform vec4 boat;
      varying vec3 world;
      ${waves}

      void main() {
        vec2 p = world.xz;
        vec2 u = p / ${(2*coastFieldExtent).toFixed(1)} + .5;
        vec2 distanceField = texture2D(coast,u).rg * ${coastFieldRange.toFixed(1)};
        float edgeFade = smoothstep(.44,.499,max(abs(u.x-.5),abs(u.y-.5)));
        float shore = mix(distanceField.x,7.,edgeFade);
        float rock = mix(distanceField.y,7.,edgeFade);
        float depth = min(shore, rock*2.35+.73);
        float mist = smoothstep(13.,35.,-p.y);
        float detail = 1.-mist*.82;

        vec2 drift = vec2(.021,-.013)*time;
        vec3 coarse = texture2D(ripples,p*.021 + drift*.4).rgb;
        vec3 fine = texture2D(ripples, mat2(.66,-.75,.75,.66)*p*.072 - drift*.37).rgb;
        vec2 slope = swellField(p,time).yz;
        slope += (coarse.rg-.5)*.117;
        if (tier > .5) slope += (fine.rg-.5)*.14*detail;
        if (tier > 1.5) slope += (texture2D(ripples,p*.167+vec2(-.02,.024)*time).rg-.5)*.062*detail;
        vec3 n = normalize(vec3(-slope.x,1.,-slope.y));
        // isOrthographic makes the view ray independent of world position.
        vec3 view = isOrthographic ? normalize(vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z)) : normalize(cameraPosition-world);
        vec3 reflection = reflect(-view,n);
        float fresnel = .0204 + .9796*pow(1.-clamp(dot(view,n),0.,1.),5.);
        float cloudPatch = smoothstep(.63,.91,coarse.b*.67+fine.b*.33)*.26;
        vec3 sky = mix(horizon,zenith,smoothstep(0.,.78,max(0.,reflection.y)));
        sky = mix(sky,cloud,cloudPatch);
        vec3 base = mix(shallows,lagoon,smoothstep(.15,1.9, depth));
        base = mix(base,openSea,smoothstep(1.2,4.2,depth));
        base = mix(base,deep,smoothstep(4.0,7.,shore)*.82);
        base *= .93 + .14*coarse.r + slope.y*.20;
        // Dark mottling near the shelf gives the impression of submerged rock.
        float shelf = (1.-smoothstep(.15,2.1,depth))*smoothstep(.29,.83,fine.r)*.26;
        base = mix(base,trough,shelf);
        if (tier > 1.5) {
          float caustic = 1.-smoothstep(.013,.072,abs(fine.r-fine.g));
          base += caustic*.031*(1.-smoothstep(.45,2.4,depth))*vec3(.39,.89,.83);
        }
        vec3 color = mix(base,sky,clamp(fresnel*.87+.065,0.,.61));
        vec3 halfVector = normalize(sunDirection+view);
        // High roughness lobe for the sun and a narrow, broken highlight on crests.
        float align = max(0.,dot(n,halfVector));
        float gleam = pow(align,42.)*.08;
        if (tier > .5) gleam += pow(align,128.)*smoothstep(.48,.86,fine.b)*.26;
        float skyGlint = smoothstep(.60,.88,fine.r*.61+coarse.g*.39) * smoothstep(.025,.107,slope.y);
        color += (sunTint*gleam + sky*skyGlint*.13)*detail;

        float motion = time*.42 + coarse.g*1.6;
        float contact = 1.-smoothstep(.09,.40,shore + fine.r*.16);
        float breaker = 1.-smoothstep(.06,.27,abs(shore-.52-sin(motion)*.17-coarse.r*.32));
        float broken = smoothstep(.39,.72,coarse.b*.61 + fine.g*.39);
        float lace = smoothstep(.58,.8,fine.r*.61+coarse.g*.39)*(1.-smoothstep(.46,1.65,shore));
        float rockFoam = (1.-smoothstep(.08,.47,rock)) * smoothstep(.33,.67,coarse.r*.55+fine.b*.45);
        float surf = max(rockFoam*.72,contact*.8+breaker*broken*.57+lace*.25);
        vec2 fromBoat = p-boat.xy;
        vec2 forward = vec2(sin(boat.z),cos(boat.z));
        float aft = -dot(fromBoat,forward);
        float side = abs(dot(fromBoat,vec2(forward.y,-forward.x)));
        float wake = (1.-smoothstep(.04,.19,abs(side-.18-aft*.15)))
          * smoothstep(.25,.68,aft) * (1.-smoothstep(1.1,2.7,aft));
        float hull = (1.-smoothstep(.40,.9,length(vec2(side*2.7,aft))))*.35;
        surf = max(surf,(wake*.42+hull)*boat.w*smoothstep(.24,.73,fine.g));
        color = mix(color, foam, clamp(surf,0.,.91));
        color = mix(color,horizon,mist*.40);
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const surface = new T.PlaneGeometry(260,260,74,74).rotateX(-Math.PI/2);
  const vertices = surface.getAttribute("position");
  const spread = (value: number) => value * (.34 + .66 * (value / 130) ** 2);
  for (let i=0;i<vertices.count;i++) vertices.setXYZ(i,spread(vertices.getX(i)),0,spread(vertices.getZ(i)));
  mesh(root,surface,ocean,0,waterLevel,0);
  const spray = addFalls(root,time,tier,ripples,colorUniforms.foam);

  return {
    time, setRocks: coast.setRocks,
    setQuality(level: number) { tier.value=level; spray.visible=level>0; },
    updateBoat(model: T.Group, seconds: number) {
      const x = 18.9 + Math.sin(seconds*.12)*1.25, z = 15.8 + Math.sin(seconds*.084)*.32;
      const height = Math.sin(.97*x+.57*z-.82*seconds)*.048
        + Math.sin(-.41*x+1.42*z-.94*seconds)*.023
        + Math.sin(1.68*x-.43*z-1.26*seconds)*.013;
      model.position.set(x,waterLevel+.055+height,z);
      model.rotation.x = Math.cos(.97*x+.57*z-.82*seconds)*.026;
      model.rotation.z = Math.sin(seconds*.94)*.034;
      boat.value.set(x,z,model.rotation.y, .55+.45*Math.abs(Math.cos(seconds*.12)));
    },
  };
}

function addFalls(root: T.Group, time: T.IUniform<number>, tier: T.IUniform<number>, ripples: T.IUniform<T.DataTexture>, foam: T.IUniform<T.Color>) {
  const fall = new T.ShaderMaterial({
    uniforms: { time, ripples, tier, foam, pool: {value:new T.Color("#269dc7")} },
    side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: worldVertex,
    fragmentShader: `
      uniform float time, tier;
      uniform sampler2D ripples;
      uniform vec3 foam,pool;
      varying vec2 uvSurface;
      varying vec3 world;
      void main(){
        vec2 uv = uvSurface;
        float fallProgress = 1.-uv.y;
        float travel = sqrt(max(.01,fallProgress));
        float flow = travel*.19-time*.15;
        vec2 flowUv = vec2(uv.x*.117+world.x*.031,flow);
        vec3 noise = texture2D(ripples, flowUv).rgb;
        float secondary = texture2D(ripples,vec2(uv.x*.151+world.z*.02,flow*.64+time*.041)).g;
        float filaments = texture2D(ripples,vec2(uv.x*.224+world.x*.016,.26+flow*.13)).b;
        float ribbons = smoothstep(.22,.79,noise.r*.42+secondary*.25+filaments*.33);
        float edge = min(uv.x,1.-uv.x);
        float feather = smoothstep(.015,.16,edge+(noise.b-.52)*.095);
        float impact = smoothstep(.68,.995,fallProgress);
        float crest = smoothstep(.72,1.,uv.y);
        vec3 color = mix(pool,foam,.19+ribbons*.59+impact*.17);
        float alpha = feather * (.63+ribbons*.27+impact*.07)*mix(1.,.75,crest);
        gl_FragColor = vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const splash = new T.ShaderMaterial({
    uniforms: { time, tier, ripples, foam },
    transparent: true, depthWrite: false,
    vertexShader: worldVertex,
    fragmentShader: `
      uniform float time,tier;
      uniform sampler2D ripples;
      uniform vec3 foam;
      varying vec2 uvSurface;
      varying vec3 world;
      void main(){
        vec2 p = (uvSurface-.5)*2.;
        float radius = length(p);
        vec2 n = texture2D(ripples,world.xz*.052 + time*vec2(.014,.019)).rg;
        float r = radius + (n.x-.5)*.24;
        float plume = (1.-smoothstep(.15,.43,r))*smoothstep(.22,.74,n.y);
        float rings = 1.-smoothstep(.033,.115,abs(fract(r*1.9-time*.47+world.x*.031)-.45));
        float spread = (1.-smoothstep(.43,1.,radius))*smoothstep(.20,.64,n.x);
        float alpha = plume*.90 + rings*spread*.53;
        if(tier > .5) alpha += spread*smoothstep(.69,.85,n.y)*.27;
        gl_FragColor = vec4(foam,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const spraySites: number[] = [], random = randomSequence(215);
  for (const {angle,width} of waterfallSites) {
    const [rimX,rimZ] = coastline(angle);
    const outward = new T.Vector2(Math.cos(angle),Math.sin(angle));
    const across = new T.Vector2(-outward.y,outward.x);
    const top = groundHeight(rimX-outward.x*.11,rimZ-outward.y*.11) + .056;
    const floor = waterLevel - .025;
    const sheet = new T.PlaneGeometry(1,1,16,24);
    const attributes = sheet.getAttribute("uv");
    const positions = sheet.getAttribute("position");
    let impactX = 0, impactZ = 0;
    for(let i=0;i<positions.count;i++){
      const u=attributes.getX(i)-.5, v=1-attributes.getY(i);
      // A horizontal entry crosses the lip and rolls into a widening curtain.
      const curved = v < .17 ? -.48+v*5.7 : .489 + (v-.17)*.72;
      const descend = Math.max(0,(v-.12)/.88);
      const y = v < .12 ? groundHeight(rimX+outward.x*curved,rimZ+outward.y*curved)+.065 : T.MathUtils.lerp(top,floor,descend**1.29);
      const cross = (u*width*(.79+.29*descend) + .046*Math.sin(v*5.6));
      const bulge = .21*(1-4*u*u)*Math.sin(Math.PI*descend) + .05*Math.sin(u*19);
      positions.setXYZ(i,rimX+outward.x*(curved+bulge)+across.x*cross,y,rimZ+outward.y*(curved+bulge)+across.y*cross);
      if(v === 1 && Math.abs(u)<.01) { impactX = rimX+outward.x*curved; impactZ = rimZ+outward.y*curved; }
    }
    const curtain = mesh(root,sheet,fall);
    curtain.renderOrder=3;
    const foamPlane = mesh(root,new T.PlaneGeometry(4.0,3.55).rotateX(-Math.PI/2),splash,
      impactX+outward.x*.2,waterLevel+.091,impactZ+outward.y*.2);
    foamPlane.rotation.y = Math.atan2(outward.x,outward.y);
    foamPlane.renderOrder=4;
    for(let i=0;i<37;i++) {
      const along=(random()-.5)*width;
      spraySites.push(impactX+along*across.x,random(),impactZ+along*across.y);
    }
  }

  const sprayGeometry = new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(spraySites,3));
  const droplets = new T.Points(sprayGeometry,new T.ShaderMaterial({
    uniforms:{ time,tier, foam, level:{value:waterLevel} },
    transparent: true, depthWrite: false,
    vertexShader: `
      uniform float time,tier,level;
      varying float strength;
      void main(){
        float seed=position.y;
        float cycle=fract(seed+time*(.79+seed*.5));
        vec3 p=vec3(position.x,level+.12+cycle*(1.-cycle)*(.9+seed*3.1),position.z);
        p.xz+=cycle*vec2(sin(seed*127.),cos(seed*172.))*.83;
        strength=(1.-cycle)*smoothstep(0.,.20,cycle)*(tier>.5 ? .68 : 0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=(1.5+seed*3.5)*(tier>1.5 ? 1.24 : 1.);
      }
    `,
    fragmentShader: `
      uniform vec3 foam;
      varying float strength;
      void main(){
        float profile=1.-smoothstep(.08,.51,length(gl_PointCoord-.5));
        gl_FragColor=vec4(foam,profile*strength);
        #include <colorspace_fragment>
      }
    `,
  }));
  droplets.frustumCulled=false;
  droplets.renderOrder=5;
  root.add(droplets);
  return droplets;
}

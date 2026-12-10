import * as T from "three";
import { waterfallChannels, waterLevel } from "./ground";
import { mesh, randomSequence } from "./geometry";
import { coastFieldExtent, coastFieldRange, createCoastField } from "./water-coast";
import { waterfallLip, waterfallPoint } from "./waterfall-geometry";
import { daylightShader, daylightUniforms } from "./daylight";

const palette = {
  shallows: "#39c7c3", lagoon: "#148fa6", openSea: "#126e9b", deep: "#0a4a79",
  sand: "#b1bc99", foam: "#edfaff", trough: "#206f90",
};
const farWater = -36.5;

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

export function createWater(root: T.Group, cliff: T.BufferGeometry, rocks: T.Mesh[], islets: T.Mesh[], sun: T.DirectionalLight) {
  const coast = createCoastField(cliff, islets);
  coast.setRocks(rocks);
  const time = { value: 0 }, tier = { value: 1 };
  const ripples = { value: rippleTexture() };
  const boat = { value: new T.Vector4(0, 0, 0, 0) };
  const falls = waterfallChannels.map(channel => {
    const {x,z} = waterfallPoint(channel,0,1);
    return new T.Vector4(x,z,channel.outwardX,channel.outwardZ);
  });
  const colorUniforms = Object.fromEntries(Object.entries(palette).map(([key,color]) => [key,{ value: new T.Color(color) }]));
  const ocean = new T.ShaderMaterial({
    uniforms: { ...colorUniforms, ...daylightUniforms, time, tier, ripples, boat, falls: { value: falls }, coast: { value: coast.texture },
      sunTint: { value: sun.color } },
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
      uniform vec3 shallows, lagoon, openSea, deep, sand, foam, trough, sunTint;
      uniform sampler2D ripples, coast;
      uniform vec4 boat;
      uniform vec4 falls[${waterfallChannels.length}];
      varying vec3 world;
      ${waves}
      ${daylightShader}

      float plungeFoam(vec2 p, vec4 impact, float width, vec2 noise) {
        vec2 offset = p - impact.xy;
        if(dot(offset,offset)>15.0) return 0.;
        vec2 direction = impact.zw;
        vec2 uv = vec2(dot(offset,vec2(-direction.y,direction.x)) / width, dot(offset,direction) * .76);
        float radius = length(uv * vec2(.94,1.03));
        float ragged = radius + (noise.r-.5)*.32;
        float aerated = (1.-smoothstep(.10,.68,ragged))*smoothstep(.13,.60,noise.g);
        float waves = 1.-smoothstep(.032,.133,abs(fract(ragged*1.85-time*.60)-.50));
        float forward = smoothstep(-.49,.08,uv.y);
        float spread = (1.-smoothstep(.45,1.94,radius)) * forward;
        return aerated*.97 + waves*spread*smoothstep(.18,.70,noise.g)*.64;
      }

      void main() {
        vec2 p = world.xz;
        if (p.y < ${farWater.toFixed(1)}) discard;
        vec2 u = p / ${(2*coastFieldExtent).toFixed(1)} + .5;
        vec3 distanceField = texture2D(coast,u).rgb * ${coastFieldRange.toFixed(1)};
        float edgeFade = smoothstep(.44,.499,max(abs(u.x-.5),abs(u.y-.5)));
        float shore = mix(distanceField.x,7.,edgeFade);
        float rock = mix(distanceField.y,7.,edgeFade);
        float islet = mix(distanceField.z,7.,edgeFade);
        float depth = min(min(shore, islet*1.13+.16), rock*2.35+.73);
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
        vec3 sky = atmosphericColor(reflection);
        sky = mix(sky,daylightWarm,cloudPatch*.60);
        vec3 base = mix(shallows,lagoon,smoothstep(.18,2.1,depth));
        base = mix(base,openSea,smoothstep(1.2,4.2,depth));
        base = mix(base,deep,smoothstep(3.9,7.,depth)*.82);
        base *= .93 + .14*coarse.r + slope.y*.20;
        // Dark mottling near the shelf gives the impression of submerged rock.
        float shelf = (1.-smoothstep(.15,2.1,depth))*smoothstep(.29,.83,fine.r)*.26;
        base = mix(base,trough,shelf);
        float shoal = 1.-smoothstep(.15,1.9,islet+(fine.r-.5)*.32);
        base = mix(base,sand,shoal*(.14+.26*coarse.b));
        if (tier > 1.5) {
          float caustic = 1.-smoothstep(.013,.072,abs(fine.r-fine.g));
          base += caustic*.031*(1.-smoothstep(.45,2.4,depth))*vec3(.39,.89,.83);
        }
        vec3 color = mix(base,sky,clamp(fresnel*.87+.065,0.,.61));
        vec3 halfVector = normalize(daylightSun+view);
        // High roughness lobe for the sun and a narrow, broken highlight on crests.
        float align = max(0.,dot(n,halfVector));
        float gleam = pow(align,40.)*.10;
        if (tier > .5) gleam += pow(align,112.)*smoothstep(.48,.86,fine.b)*.30;
        float skyGlint = smoothstep(.60,.88,fine.r*.61+coarse.g*.39) * smoothstep(.025,.107,slope.y);
        color += (sunTint*gleam + sky*skyGlint*.13)*detail;

        float motion = time*.42 + coarse.g*1.6;
        float contact = 1.-smoothstep(.09,.40,shore + fine.r*.16);
        float breaker = 1.-smoothstep(.06,.27,abs(shore-.52-sin(motion)*.17-coarse.r*.32));
        float broken = smoothstep(.39,.72,coarse.b*.61 + fine.g*.39);
        float lace = smoothstep(.58,.8,fine.r*.61+coarse.g*.39)*(1.-smoothstep(.46,1.65,shore));
        float rockFoam = (1.-smoothstep(.08,.47,rock)) * smoothstep(.33,.67,coarse.r*.55+fine.b*.45);
        float isletLap = 1.-smoothstep(.07,.24,abs(islet-.28-.11*sin(motion)-.16*coarse.r));
        float isletFoam = isletLap*broken*.58;
        float surf = max(max(rockFoam*.72,isletFoam),contact*.8+breaker*broken*.57+lace*.25);
        vec2 churn = mix(coarse.rg, fine.gr, .76);
        ${waterfallChannels.map(({width},i) => `surf = max(surf, plungeFoam(p, falls[${i}], ${(width*1.10).toFixed(3)}, churn));`).join("\n")}
        vec2 fromBoat = p-boat.xy;
        vec2 forward = vec2(sin(boat.z),cos(boat.z));
        float aft = -dot(fromBoat,forward);
        float side = abs(dot(fromBoat,vec2(forward.y,-forward.x)));
        float wake = (1.-smoothstep(.04,.19,abs(side-.18-aft*.15)))
          * smoothstep(.25,.68,aft) * (1.-smoothstep(1.1,2.7,aft));
        float hull = (1.-smoothstep(.40,.9,length(vec2(side*2.7,aft))))*.35;
        surf = max(surf,(wake*.42+hull)*boat.w*smoothstep(.24,.73,fine.g));
        color = mix(color, foam, clamp(surf,0.,.91));
        vec3 horizon = atmosphericColor(normalize(vec3(p.x,-.4,p.y)));
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb,horizon,mist*.15+smoothstep(31.,36.5,-p.y)*.85);
        #include <colorspace_fragment>
      }
    `,
  });
  const segments = 74;
  const surface = new T.PlaneGeometry(260,260,segments,segments).rotateX(-Math.PI/2);
  const vertices = surface.getAttribute("position");
  const spread = (value: number) => value * (.34 + .66 * (value / 130) ** 2);
  for (let i=0;i<vertices.count;i++) vertices.setXYZ(i,spread(vertices.getX(i)),0,spread(vertices.getZ(i)));
  // Keep the crossing row for the exact shader cutoff and skip the hidden sea beyond it.
  let firstRow = 0;
  while (vertices.getZ((firstRow+1)*(segments+1)) < farWater) firstRow++;
  surface.setDrawRange(firstRow*segments*6,(segments-firstRow)*segments*6);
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
    side: T.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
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
        float drop = clamp((fallProgress - ${waterfallLip.toFixed(2)}) / ${(1-waterfallLip).toFixed(2)},0.,1.);
        float travel = mix(fallProgress*.85, .17 + sqrt(max(.001,drop))*.76, step(${waterfallLip.toFixed(2)}, fallProgress));
        float flow = travel*.235-time*.149;
        vec2 flowUv = vec2(uv.x*.117+world.x*.031,flow);
        vec3 noise = texture2D(ripples, flowUv).rgb;
        float secondary = texture2D(ripples,vec2(uv.x*.151+world.z*.02,flow*.64+time*.041)).g;
        float filaments = tier > .5 ? texture2D(ripples,vec2(uv.x*.224+world.x*.016,.26+flow*.13)).b : noise.g;
        float ribbons = smoothstep(.22,.79,noise.r*.42+secondary*.25+filaments*.33);
        float edge = min(uv.x,1.-uv.x);
        float feather = smoothstep(.015,.16,edge+(noise.b-.52)*.095);
        float impact = smoothstep(.65,1.,drop);
        float crest = 1.-smoothstep(.08,.31,fallProgress);
        float feed = smoothstep(.0,.115,fallProgress);
        float strands = smoothstep(.32,.73,noise.g*.54+filaments*.46);
        vec3 color = mix(pool,foam,.22+ribbons*.48+impact*.19+crest*.08);
        float alpha = feather * (.43+ribbons*.33+strands*.17+impact*.06)*mix(1.,.72,crest)*feed;
        gl_FragColor = vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const spraySites: number[] = [], random = randomSequence(215);
  for (const channel of waterfallChannels) {
    const sheet = new T.PlaneGeometry(1,1,16,28);
    const uv = sheet.getAttribute("uv");
    const positions = sheet.getAttribute("position");
    for (let i=0;i<positions.count;i++) {
      const { x,y,z } = waterfallPoint(channel,uv.getX(i)-.5,1-uv.getY(i));
      positions.setXYZ(i,x,y,z);
    }
    mesh(root,sheet,fall).renderOrder = 3;
    const impact = waterfallPoint(channel,0,1);
    for (let i=0;i<37;i++) {
      const along = (random()-.5)*channel.width;
      spraySites.push(impact.x+along*channel.acrossX,random(),impact.z+along*channel.acrossZ);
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

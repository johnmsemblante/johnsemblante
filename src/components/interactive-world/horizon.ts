import * as T from "three";
import { daylightShader, daylightUniforms } from "./daylight";
import { mesh, randomSequence } from "./geometry";
import { waterLevel } from "./ground";

const ridges = [
  // Center X, width, distance, height, haze, foothills, crest.
  [-25,34,-36,3.8,.73,"#5a7188","#797e9c"],
  [24,36,-36.7,4.4,.74,"#637c95","#8589a5"],
  [-24,31,-30.7,5.25,.48,"#496779","#687b98"],
  [27,33,-31.6,5.8,.49,"#4c687f","#7283a5"],
  [-26,30,-25.1,4.6,.24,"#466c68","#79889b"],
  [28,33,-25.6,5.3,.28,"#4c7874","#7b8fa6"],
] as const;

export function createHorizon(root: T.Group) {
  const sky = new T.ShaderMaterial({
    uniforms: daylightUniforms,
    toneMapped: false,
    vertexShader: `
      varying vec2 skyPoint;
      void main() {
        skyPoint = (modelMatrix * vec4(position,1.)).xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 skyPoint;
      ${daylightShader}
      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx)*.1031);
        q += dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float bank(vec2 point,vec2 center,vec2 span) {
        vec2 local=(point-center)/span;
        return 1.-smoothstep(.17,1.14,dot(local,local));
      }
      void main() {
        vec3 direction = normalize(vec3(skyPoint.x+1., (skyPoint.y+8.8)*2.1,-33.));
        vec3 color = atmosphericColor(direction);
        vec2 p = skyPoint + vec2(0.,15.2);
        float envelope = max(
          max(bank(p,vec2(-20.,11.),vec2(20.,4.3)),bank(p,vec2(20.,9.2),vec2(16.,4.1))),
          max(bank(p,vec2(-11.,22.),vec2(25.,5.9)),bank(p,vec2(27.,35.),vec2(27.,6.0))));
        if(envelope>.025) {
          vec2 uv = p*vec2(.195,.31);
          float coarse=noise(uv);
          float forms=coarse*.58+noise(uv*2.08+5.)*.26+noise(uv*4.27-3.)*.115+noise(uv*8.31+8.)*.045;
          float thickness=smoothstep(.41,.70,forms+.25*envelope)*smoothstep(.025,.52,envelope);
          float relief = clamp(.51 + (forms-noise(uv+normalize(daylightSun.xy)*.31))*.91, .16, .9);
          vec3 cloud = mix(vec3(.47,.56,.67), vec3(.96,.91,.85), relief);
          cloud = mix(cloud,vec3(.99,.75,.56),horizonWarmth(direction)*(.42+.37*relief));
          color = mix(color,cloud,thickness*.90);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
  mesh(root,new T.PlaneGeometry(240,110),sky,0,45,-47);

  const random = randomSequence(35);
  const positions: number[] = [], colors: number[] = [], haze: number[] = [], faces: number[] = [];
  const color = new T.Color();
  for (const [center,width,depth,height,fade,base,peak] of ridges) {
    const start = positions.length / 3;
    const foothill = new T.Color(base), crest = new T.Color(peak);
    const segments = 72, rows = 5;
    const phase = random()*6.28;
    for (let i=0;i<=segments;i++) {
      const t=i/segments, x=center+(t-.5)*width;
      const profile = Math.sin(Math.PI*t) ** 1.28 *
        (.61+.19*Math.sin(t*21.+phase)+.12*Math.sin(t*49.-phase)+.07*Math.sin(t*87.+phase)+.035*random());
      for (let row=0;row<rows;row++) {
        const slope = row/(rows-1), isPeak = row===rows-1;
        const variation = .24*Math.sin(t*51+slope*3.1+phase)+.20*Math.sin(t*29-slope*4);
        const y=waterLevel-.28+profile*height*slope+(isPeak ? 0 : variation*Math.sin(Math.PI*slope));
        const z=depth+(1-slope)*2.1+Math.sin(t*18+phase+slope)*.63;
        positions.push(x,y,z);
        color.copy(foothill).lerp(crest,slope*.81).multiplyScalar(.88+.19*random());
        colors.push(color.r,color.g,color.b);
        haze.push(fade+.15*(1-slope));
        const vertex=start+i*rows+row;
        if(i && row) faces.push(vertex-rows-1,vertex-1,vertex-rows,vertex-rows,vertex-1,vertex);
      }
    }
  }
  const geometry=new T.BufferGeometry()
    .setAttribute("position",new T.Float32BufferAttribute(positions,3))
    .setAttribute("color",new T.Float32BufferAttribute(colors,3))
    .setAttribute("haze",new T.Float32BufferAttribute(haze,1)).setIndex(faces);
  geometry.computeVertexNormals();
  mesh(root,geometry,new T.ShaderMaterial({
    uniforms: daylightUniforms,
    vertexColors: true, side: T.DoubleSide,
    vertexShader: `
      attribute float haze;
      varying vec3 ridgePosition, ridgeNormal, ridgeColor;
      varying float mist;
      void main() {
        ridgePosition=position;
        ridgeNormal=normal;
        ridgeColor=color;
        mist=haze;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      ${daylightShader}
      varying vec3 ridgePosition,ridgeNormal,ridgeColor;
      varying float mist;
      void main() {
        vec3 facing=normalize(ridgeNormal)*(gl_FrontFacing?1.:-1.);
        float direct=max(0.,dot(facing,daylightSun));
        vec3 terrain=ridgeColor*(.78+.38*direct)*mix(vec3(.81,.91,1.),vec3(1.,.94,.83),direct);
        vec3 horizon=atmosphericColor(normalize(vec3(ridgePosition.x,-.4,ridgePosition.z)));
        gl_FragColor=vec4(mix(terrain,horizon,mist*.73),1.);
        #include <colorspace_fragment>
      }`,
  }));
}

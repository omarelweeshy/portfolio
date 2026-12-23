import { Vector2 } from "three";

/** Shared by everything in the scene: noise, and the colour of the air in a given direction. */
export const common = /* glsl */ `
uniform vec3 uSun;uniform float uTime;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
vec3 haze(vec3 d){
  float s=max(dot(d,uSun),0.),h=d.y;
  vec3 c=mix(vec3(.0085,.0135,.021),vec3(.0022,.0034,.0062),smoothstep(0.,.45,h));
  c+=vec3(.018,.027,.042)*exp(-abs(h)*8.);
  c+=vec3(.62,.13,.035)*pow(s,14.)*.085*exp(-max(h-uSun.y,0.)*1.6);
  c+=vec3(1.,.30,.08)*pow(s,70.)*.15;
  c+=vec3(1.,.47,.18)*pow(s,520.)*.26;
  return c;
}`;

const worldVertex = /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;
void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

export const skyShader = {
  vertexShader: worldVertex,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;${common}
  void main(){
    vec3 d=normalize(vWorld-cameraPosition);
    vec3 c=haze(d);
    float s=max(dot(d,uSun),0.);
    // Long thin clouds that catch the light near the horizon.
    vec2 q=vec2(atan(d.x,-d.z)*3.2+uTime*.004,d.y*16.);
    float cl=smoothstep(.46,.8,fbm(q+fbm(q*1.7)*1.1))*smoothstep(.0,.05,d.y)*(1.-smoothstep(.2,.55,d.y));
    c=mix(c,c*.38+vec3(1.,.3,.1)*pow(s,16.)*.16,cl*.8);
    c+=vec3(1.,.52,.22)*pow(s,3600.)*.7;
    float bar=smoothstep(.35,.75,noise(vec2(d.x*7.+uTime*.01,d.y*95.)))*smoothstep(uSun.y+.03,uSun.y-.03,d.y);
    c+=mix(vec3(1.,.34,.10),vec3(1.,.70,.40),smoothstep(-.028,.028,d.y-uSun.y))*smoothstep(.99945,.99962,s)*(1.-cl*.55)*(1.-bar*.8)*2.3;
    vec2 g=d.xy/max(.12,abs(d.z))*150.;vec2 id=floor(g);
    float st=step(.9955,hash(id))*smoothstep(.42,.0,length(fract(g)-.5));
    c+=st*vec3(.5,.58,.7)*smoothstep(.12,.4,d.y)*(.6+.4*sin(uTime*1.6+hash(id+3.)*40.))*(1.-pow(s,4.));
    gl_FragColor=vec4(c,1.);
  }`,
};

export const hillShader = {
  vertexShader: worldVertex,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;${common}
  uniform vec3 uAccent;uniform float uPulse;
  void main(){
    vec3 v=vWorld-cameraPosition;float dist=length(v);v/=dist;
    vec3 n=normalize(vN+vec3(fbm(vWorld.xz*.4)-.5,0.,fbm(vWorld.xz*.4+9.)-.5)*.5);
    float rim=pow(1.-max(dot(-v,n),0.),3.);
    vec3 c=vec3(.004,.0045,.0055)+vec3(.011,.015,.021)*max(n.y,0.)*.6+vec3(1.,.36,.12)*max(dot(n,uSun),0.)*.05+vec3(1.,.4,.15)*rim*pow(max(dot(v,uSun),0.),5.)*.3;
    float f=vWorld.y/3.1,w=max(fwidth(f),1e-4);
    float line=(1.-smoothstep(0.,1.5,abs(fract(f-.5)-.5)/w))*(1.-smoothstep(.22,.6,w));
    float r=length(vWorld.xz-vec2(0.,-10.));
    float ring=exp(-pow((r-uPulse)/34.,2.))*1.5;
    c+=uAccent*line*(.075+ring)*step(.2,vWorld.y);
    c=mix(c,haze(v),1.-exp(-dist*.0036));
    gl_FragColor=vec4(c,1.);
  }`,
};

export const mistShader = {
  vertexShader: worldVertex,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;${common}
  uniform float uSeed,uAlpha;
  void main(){
    vec3 v=vWorld-cameraPosition;float dist=length(v);v/=dist;
    vec2 p=vWorld.xy*vec2(.032,.085)+uSeed;
    float m=fbm(p+vec2(uTime*.018,0.)+fbm(p*1.6-vec2(uTime*.012,0.))*1.3);
    m=smoothstep(.34,.86,m);
    vec2 e=smoothstep(0.,.38,vUv)*smoothstep(0.,.38,1.-vUv);
    float a=m*e.x*e.y*uAlpha*smoothstep(5.,26.,dist)*smoothstep(0.,4.,vWorld.y);
    gl_FragColor=vec4((haze(v)*1.15+vec3(.012,.016,.022))*a,1.);
  }`,
};

export const screenShader = {
  vertexShader: worldVertex,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;${common}
  uniform sampler2D uMap;uniform float uOn;uniform vec3 uTone;
  void main(){
    vec3 v=vWorld-cameraPosition;float dist=length(v);v/=dist;
    // Lights up from a line in the middle, like an old picture tube.
    float open=smoothstep(0.,.9,uOn);
    float gate=smoothstep(open*.52+.004,open*.52-.004,abs(vUv.y-.5));
    vec3 t=pow(texture2D(uMap,vUv).rgb,vec3(2.2));
    // A little of the evening on every screen, so a white dashboard and a dark game belong to one place.
    t=mix(vec3(dot(t,vec3(.2126,.7152,.0722))),t,.86)*vec3(1.04,.955,.87);
    vec3 c=t*mix(.035,.5,gate*uOn)+uTone*exp(-abs(abs(vUv.y-.5)-open*.52)*90.)*(1.-uOn)*step(.02,uOn)*1.6;
    c+=(uTone*.004+haze(reflect(v,vN))*.12)*(1.-uOn);
    c=mix(c,haze(v),(1.-exp(-dist*.0032))*(1.-uOn*.8));
    gl_FragColor=vec4(c,1.);
  }`,
};

export const barsShader = {
  vertexShader: /* glsl */ `varying vec3 vWorld;varying float vH;uniform float uTime,uOn;
  void main(){
    vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);float x=o.x;
    float talk=.5+.5*sin(uTime*.9+floor(uTime*.35)*1.7);
    float h=abs(sin(x*1.15+uTime*2.1)*cos(x*.43-uTime*1.3))*.72+abs(sin(x*3.1-uTime*3.4))*.28;
    h*=exp(-pow(x/7.2,4.))*(.45+.55*talk);
    float tall=mix(.4,.6+h*10.6,uOn);
    vec3 p=position;p.y*=tall;vH=position.y;
    vec4 w=modelMatrix*(instanceMatrix*vec4(p,1.));vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying float vH;${common}
  uniform float uOn;uniform vec3 uTone;
  void main(){vec3 v=vWorld-cameraPosition;float dist=length(v);
    vec3 c=mix(uTone*uTone,vec3(1.),pow(vH,3.)*.35)*mix(.06,1.25,uOn)*(.35+.65*vH);
    gl_FragColor=vec4(mix(c,haze(v/dist),(1.-exp(-dist*.0058))*(1.-uOn*.7)),1.);}`,
};

/** The forecast as a wall of light: what came in on the left, the range of what may come on the right. */
export const ridgeShader = {
  vertexShader: worldVertex,
  fragmentShader: /* glsl */ `varying vec3 vWorld;varying vec2 vUv;varying vec3 vN;${common}
  uniform float uOn,uFill;uniform vec3 uTone;
  void main(){
    float shown=1.-smoothstep(uOn*1.12-.1,uOn*1.12,vUv.x);
    // uFill 0 is a line, 1 the curtain under the past, 2 the open range of the future.
    float a=1.,up=clamp(vUv.y,0.,1.);
    if(uFill>.5)a=uFill<1.5?.17*pow(up,2.):.09+.16*pow(abs(up-.5)*2.,9.);
    if(uFill>.5)a*=.85+.3*noise(vec2(vUv.x*30.-uTime*.2,uTime*.3));
    vec3 c=uTone*(uFill<.5?.8:.75)*a*shown;
    gl_FragColor=vec4(c,1.);
  }`,
};

export const waterShader = {
  vertexShader: /* glsl */ `uniform mat4 textureMatrix;varying vec4 vP;varying vec3 vWorld;
  void main(){vP=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: /* glsl */ `varying vec4 vP;varying vec3 vWorld;${common}
  uniform sampler2D tDiffuse;uniform vec4 uRings[10];
  vec2 slope(vec2 p,float e){float h=noise(p);return vec2(noise(p+vec2(e,0.))-h,noise(p+vec2(0.,e))-h)/e;}
  void main(){
    vec3 v=vWorld-cameraPosition;float dist=length(v);v/=dist;
    vec2 p=vWorld.xz;float t=uTime;
    float fine=exp(-dist*.035);
    vec2 n=slope(p*vec2(.16,.3)+vec2(t*.07,t*.11),.08)*.034;
    n+=slope(p*vec2(.55,.9)-vec2(t*.16,-t*.1),.08)*.03*exp(-dist*.012);
    n+=slope(p*vec2(1.9,2.7)+vec2(-t*.3,t*.35),.08)*.016*fine;
    for(int i=0;i<10;i++){
      vec4 r=uRings[i];float age=t-r.z;if(age>4.5)continue;
      vec2 q=p-r.xy;float d=length(q)+1e-3,g=d-age*3.4;
      n+=q/d*cos(g*4.6)*exp(-g*g*.9)*exp(-age*1.05)*r.w*.11;
    }
    vec2 uv=vP.xy/vP.w;
    vec2 off=n*vec2(.6,2.3)*mix(1.,.35,smoothstep(20.,140.,dist));
    // Only ever look further up the reflected thing, never past the line where it meets the water.
    uv+=vec2(off.x,abs(off.y));
    float smear=.004+.010*smoothstep(4.,90.,dist);
    vec3 c=vec3(0.);
    for(int i=0;i<7;i++){
      vec2 q=uv+vec2(0.,float(i)*smear*.6+(hash(gl_FragCoord.xy+t)-.5)*smear*.5);
      c+=min(texture2D(tDiffuse,vec2(clamp(q.x,.001,.999),.998-abs(.998-q.y))).rgb,vec3(6.));
    }
    c/=7.;
    float f=.03+.97*pow(1.-clamp(-v.y+n.y*.6,0.,1.),4.2);
    c=c*f*vec3(.86,.93,1.)+vec3(.0016,.0028,.0042);
    c=mix(c,haze(normalize(vec3(v.x,.004,v.z))),(1.-exp(-pow(dist*.0034,1.7))));
    gl_FragColor=vec4(c,1.);
  }`,
};

const flat2d = /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

/** Light that streams past the letters: the bright parts, smeared away from the sun. */
export const raysShader = {
  uniforms: { tDiffuse: { value: null as unknown }, uSun: { value: new Vector2(0.5, 0.5) }, uAmount: { value: 0 }, uTime: { value: 0 }, uTaps: { value: 52 } },
  vertexShader: flat2d,
  fragmentShader: /* glsl */ `varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uAmount,uTime,uTaps;
  void main(){
    vec4 base=min(texture2D(tDiffuse,vUv),vec4(24.));
    vec3 sum=vec3(0.);
    if(uAmount>.01){
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uTime*24.)*5.588238,vec2(.06711056,.00583715))));
      float few=52./uTaps;vec2 d=(uSun-vUv)*.7/uTaps;vec2 p=vUv+d*j;float w=1.;
      for(int i=0;i<52;i++){
        if(float(i)>=uTaps)break;
        vec2 q=clamp(p,.002,.998);
        vec3 s=min(texture2D(tDiffuse,q).rgb,vec3(1.1));
        sum+=max(s-.12,0.)*w*few;w*=pow(.957,few);p+=d;
      }
      sum*=.026*uAmount;
    }
    gl_FragColor=vec4(base.rgb+sum*vec3(1.,.82,.66),1.);
  }`,
};

/** Film look: tone curve, cold shadows, a little grain and lens. */
export const finalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uDip: { value: 0 }, uRes: { value: new Vector2(1, 1) } },
  vertexShader: flat2d,
  fragmentShader: /* glsl */ `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uTime,uDip;uniform vec2 uRes;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){
    vec2 c=vUv-.5;float r=dot(c,c);
    vec2 o=c*r*(.005+uDip*.008);
    vec3 col=vec3(texture2D(tDiffuse,vUv-o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+o).b);
    col=curve(col*1.35);
    col=pow(col,vec3(1./2.2));
    col=mix(col,col*vec3(.94,1.01,1.08)+vec3(.0,.004,.010),1.-smoothstep(.0,.4,dot(col,vec3(.33))));
    col*=1.-r*.62;
    col+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.032;
    gl_FragColor=vec4(col,1.);
  }`,
};

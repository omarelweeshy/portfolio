"use client";
import { useEffect, useRef } from "react";
import { motionStore, prefersReducedMotion, worldOk } from "@/lib/motion";

// The sea from the home page's 3D scene as one flat picture: sky, hills with contour lines, water that mirrors them.
// It stands behind the first screen of every project, the list of all work, the night on the home page and the last screen.
const vertex = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const fragment = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes,uMouse,uSunAt;uniform vec3 uTone;uniform float uTime,uIntro,uHorizon,uStars;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
vec3 sun,wide,middle,core;
// The colour of the air. Low sun lights the sky, a sun under the water leaves an afterglow.
vec3 air(vec3 d){
  float s=max(dot(d,sun),0.),h=abs(d.y);
  vec3 c=mix(vec3(.0125,.0105,.0195),vec3(.0034,.0031,.0062),smoothstep(0.,.42,h));
  c+=vec3(.024,.021,.036)*exp(-h*8.);
  float up=smoothstep(-.34,.02,sun.y);
  c+=wide*(pow(s,7.)*.085*exp(-h*2.2)+.05*exp(-h*7.)*pow(s,2.))*up;
  c+=middle*pow(s,46.)*.17*up*up;
  c+=core*pow(s,420.)*.3*up*up;
  return c;
}
float ridge(float x,float k){return (fbm(vec2(x*k+k*3.1,k))-.2)*.36+(fbm(vec2(x*k*5.,k+4.))-.5)*.035;}
// Land on both sides, open water in the middle, the site's contour lines on the slopes.
vec3 land(vec3 d,vec3 back,float lamp){
  float x=d.x/-d.z,y=d.y/-d.z;
  float far=ridge(x,1.9)*smoothstep(.02,.7,abs(x-.12))*.82;
  float near=ridge(x,2.7)*smoothstep(.4,1.1,abs(x+.08))*1.3;
  vec3 c=back;
  for(int i=0;i<2;i++){
    float h=i==0?far:near;
    float edge=fwidth(y)*1.2+.0004;
    float in_=1.-smoothstep(h-edge,h+edge,y);
    if(in_<=0.)continue;
    float slope=fbm(vec2(x*9.+float(i)*7.,y*30.));
    vec3 body=vec3(.0055,.005,.0075)+air(d)*(i==0?.42:.16)+wide*.012*slope*pow(max(dot(d,sun),0.),3.);
    float f=(y+slope*.055)*(i==0?95.:62.);
    float w=max(fwidth(f),1e-3);
    float line=(1.-smoothstep(.0,1.5,abs(fract(f)-.5)/w))*(1.-smoothstep(.3,.8,w));
    body+=uTone*line*(i==0?.07:.1)*(1.+lamp*7.)*uIntro;
    c=mix(c,body,in_);
  }
  return c;
}
void main(){
  vec2 q=(gl_FragCoord.xy-vec2(.5,0.)*uRes)/uRes.y;
  float wideness=uRes.x/uRes.y;
  vec3 d=normalize(vec3(q.x,q.y-uHorizon,-1.35));
  sun=normalize(vec3((uSunAt.x-.5)*wideness,uSunAt.y,-1.35));
  core=mix(uTone,vec3(1.,.86,.72),.25);middle=pow(uTone,vec3(1.35));vec3 deep=pow(uTone,vec3(1.75));wide=mix(deep,vec3(dot(deep,vec3(.4,.4,.2))),.16)*.62+vec3(.05,.03,.07);
  vec2 m=vec2((uMouse.x-.5)*wideness,uMouse.y);
  float lamp=exp(-length(q-m)*4.2);
  vec3 c;
  if(d.y>0.){
    c=air(d);
    float s=max(dot(d,sun),0.);
    vec2 u=vec2(d.x/-d.z*2.6+uTime*.004,d.y*13.);
    float cl=smoothstep(.46,.82,fbm(u+fbm(u*1.7)*1.1))*smoothstep(.02,.09,d.y)*(1.-smoothstep(.3,.62,d.y));
    c=mix(c,c*.45+middle*pow(s,10.)*.13+vec3(.004,.0035,.006),cl*.8);
    c+=mix(middle,core,smoothstep(-.03,.03,d.y-sun.y))*smoothstep(.99935,.99955,s)*(1.-cl*.6)*2.1;
    vec2 g=d.xy/max(.12,-d.z)*170.;vec2 id=floor(g);
    c+=step(.9945,hash(id))*(1.-smoothstep(.0,.42,length(fract(g)-.5)))*vec3(.55,.52,.66)*smoothstep(.06,.34,d.y)*(.55+.45*sin(uTime*1.4+hash(id+3.)*40.))*uStars*(1.-cl)*(1.-min(1.,pow(s,3.)*1.5));
    c=land(d,c,lamp);
  }else{
    float t=min(1./max(-d.y,1e-4),420.);
    vec2 w=d.xz*t*2.6;
    float fine=exp(-t*.03);
    vec2 n=vec2(noise(w*vec2(.5,1.)+uTime*vec2(.05,.22))-.5,noise(w*vec2(.7,1.3)+9.-uTime*vec2(.09,-.16))-.5)*.075;
    n+=vec2(noise(w*vec2(1.7,3.1)+uTime*.42)-.5,noise(w*vec2(2.1,3.7)-uTime*.36)-.5)*.06*fine;
    // Rings run out from the pointer.
    vec3 md=normalize(vec3(m.x,min(m.y-uHorizon,-.02),-1.35));vec2 at=md.xz/-md.y*2.6-w;
    float r=length(at);n+=at/(r+.01)*sin(r*3.2-uTime*3.4)*exp(-r*.42)*.02;
    vec3 k=reflect(d,normalize(vec3(n.x*.5,1.,n.y*1.6)));k.y=abs(k.y)+.004;
    float f=.03+.97*pow(1.-clamp(-d.y+n.y*.5,0.,1.),4.);
    c=land(normalize(k),air(normalize(k)),lamp*.4)*f*vec3(.92,.94,1.)+vec3(.0022,.0019,.0032);
    // The path of light the sun lays on the water.
    float sx=(d.x/-d.z-sun.x/-sun.z)+n.x*2.4;
    c+=middle*exp(-sx*sx*(90.-60.*fine))*pow(noise(w*vec2(1.1,4.2)+uTime*.5),3.)*.55*smoothstep(-.12,.08,sun.y)*f;
    c=mix(c,air(vec3(d.x,.004,d.z)),1.-exp(-pow(t*.012,1.6)));
  }
  // The same film look as the 3D scene.
  c*=1.35*mix(.35,1.,uIntro);c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));
  vec2 v=gl_FragCoord.xy/uRes-.5;c*=1.-dot(v,v)*.5;
  c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.028;
  o=vec4(c,1.);
}`;

const linear = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
type Spot = readonly [x: number, height: number];
type Look = { tone: string; path: number[]; tall: number[]; horizon: number; stars: number };

/** The contact picture is fixed behind the page, so only its section can say when it is really in view. */
const place = (canvas: HTMLCanvasElement) => canvas.closest("[data-sea]") ?? canvas;

function run(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, prog: WebGLProgram, look: Look) {
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(prog, name);
  const [uRes, uTime, uMouse, uIntro, uSunAt] = ["uRes", "uTime", "uMouse", "uIntro", "uSunAt"].map(at);
  gl.uniform3fv(at("uTone"), linear(look.tone));
  gl.uniform1f(at("uHorizon"), look.horizon);
  gl.uniform1f(at("uStars"), look.stars);

  // The sun moves with the scroll. Measured on resize and read from the scroll event: asking the window on
  // every frame would make the browser redo its layout.
  const host = canvas.closest<HTMLElement>("[data-sea]") ?? canvas.parentElement!;
  let top = 0;
  let span = 1;
  let done = 0;
  const reduced = prefersReducedMotion();
  const onScroll = () => (done = Math.min(1, Math.max(0, (window.scrollY + window.innerHeight - top) / span)));

  let scale = Math.min(window.devicePixelRatio, 1.25) * (window.innerWidth < 768 ? 0.6 : 0.75);
  const resize = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    const box = host.getBoundingClientRect();
    top = box.top + window.scrollY;
    span = box.height + window.innerHeight;
    onScroll();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  ro.observe(host);
  // Anything above that grows moves this section down the page.
  ro.observe(document.body);

  const mouse = { x: 0.7, y: 0.4, tx: 0.7, ty: 0.4 };
  let lastMove = -1e9;
  const onMove = (e: PointerEvent) => {
    lastMove = performance.now();
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = 1 - (e.clientY - r.top) / r.height;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  let playing = motionStore.get() && !reduced;
  let visible = true;
  let slow = 0;
  let last = 0;
  let raf = 0;
  let intro = reduced ? 1 : 0;
  let smooth = -1;
  const start = performance.now();
  const draw = (now: number) => {
    const t = (now - start) / 1000;
    if (now - lastMove > 4000) {
      // No pointer (touch, idle): let the light wander on its own.
      mouse.tx = 0.6 + Math.sin(t * 0.21) * 0.25;
      mouse.ty = 0.5 + Math.cos(t * 0.17) * 0.22;
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    intro = playing ? Math.min(1, intro + 0.014) : 1;
    smooth = smooth < 0 || !playing ? done : smooth + (done - smooth) * 0.12;
    // Weak graphics chip: give up sharpness first, then stand still.
    if (last) slow = Math.max(0, slow + (now - last > 36 ? 1 : -1));
    last = now;
    if (slow > 10) {
      slow = 0;
      if (scale > 0.35) {
        scale *= 0.65;
        resize();
      } else {
        playing = false;
        intro = 1;
      }
    }
    // From where to where, on a wide picture and on a tall one.
    const [x0, y0, x1, y1] = canvas.height > canvas.width ? look.tall : look.path;
    gl.uniform1f(uTime, reduced ? 12 : t + 12);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uIntro, 1 - (1 - intro) ** 3);
    gl.uniform2f(uSunAt, x0 + (x1 - x0) * smooth, y0 + (y1 - y0) * smooth);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (playing && visible) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);

  const io = new IntersectionObserver(([entry]) => {
    const next = entry.isIntersecting;
    if (next && !visible) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    }
    visible = next;
    last = 0;
  });
  io.observe(place(canvas));
  const offMotion = motionStore.subscribe(() => {
    cancelAnimationFrame(raf);
    playing = motionStore.get();
    last = 0;
    raf = requestAnimationFrame(draw);
  });

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    offMotion();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", onScroll);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

type Props = {
  className?: string;
  /** Colour of the light. */
  tone?: string;
  /** Where the sun is when the section comes into view and when it has gone: across (0 to 1) and above the water. */
  from?: Spot;
  to?: Spot;
  /** The same two places on a phone, where the words leave room higher up. */
  tall?: readonly [Spot, Spot];
  /** How far up the picture the water ends. */
  horizon?: number;
  stars?: number;
};

export default function Sea({ className = "", tone = "#ffa05c", from = [0.76, 0.2], to = [0.76, 0.02], tall = [from, to], horizon = 0.3, stars = 0.7 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  // As text, so the drawing only starts again when a number really changes.
  const path = [...from, ...to].join();
  const high = tall.flat().join();

  useEffect(() => {
    const canvas = ref.current!;
    let stop = () => {};
    let timer = 0;
    let gone = false;

    const boot = () => {
      if (gone) return;
      const gl = worldOk() && canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertex));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragment));
      gl.bindAttribLocation(prog, 0, "p");
      gl.linkProgram(prog);
      const wait = () => {
        if (gone) return;
        if (parallel && !gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) {
          timer = window.setTimeout(wait, 40);
          return;
        }
        // If it fails, the still sky in the style sheet stays.
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          if (process.env.NODE_ENV !== "production") console.error(gl.getProgramInfoLog(prog));
          return;
        }
        stop = run(canvas, gl, prog, { tone, path: path.split(",").map(Number), tall: high.split(",").map(Number), horizon, stars });
        canvas.classList.add("is-on");
      };
      wait();
    };
    // Compiling the shader can hold a phone for half a second, so it waits until the section is close and the
    // page has settled and, where the browser can, happens off the main thread.
    const idle = "requestIdleCallback" in window;
    let id = 0;
    let moved = 0;
    const onScroll = () => {
      moved = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Starting takes about a tenth of a second, so it happens in a pause between scrolls, not during one.
    const settle = (tries: number) => {
      if (tries && performance.now() - moved < 140) timer = window.setTimeout(settle, 120, tries - 1);
      else id = idle ? window.requestIdleCallback(boot, { timeout: 900 }) : window.setTimeout(boot, 250);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        settle(20);
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(place(canvas));

    return () => {
      gone = true;
      io.disconnect();
      if (idle) window.cancelIdleCallback(id);
      else clearTimeout(id);
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      stop();
    };
  }, [tone, path, high, horizon, stars]);

  return (
    <span className={`sea ${className}`} style={{ "--glow": tone, "--water": `${horizon * 100}%`, "--sun": `${to[0] * 100}%` } as React.CSSProperties} aria-hidden="true">
      <canvas ref={ref} />
    </span>
  );
}

import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import glyphs from "./letters.json";
import forecast from "@/lib/forecast.json";
import { barsShader, common, finalShader, hillShader, mistShader, raysShader, ridgeShader, screenShader, skyShader, waterShader } from "./shaders";

export type Screen = { slug: string; tone: string; image?: string; video?: string; skip?: [number, number]; kind?: "bars" | "ridge" };
export type World = {
  /** Where the camera is on its way: 0 at the name, 1 inside the O, 3 on open water, then 4, 6, 8... in front of each screen. */
  travel: (k: number) => void;
  point: (x: number, y: number) => void;
  /** Time stands still, for people who paused motion. The camera still follows the scroll. */
  calm: (on: boolean) => void;
  /** Where each screen sits in the picture once the camera has stopped, as fractions of it. */
  boxes: () => { left: number; top: number; width: number; height: number; side: number }[];
  /** Letters rise out of the water. */
  rise: () => void;
  play: (on: boolean) => void;
  stop: () => void;
};

const EM = 9;
const TRACK = -0.05;
const DEPTH = 2.4;
const SUN = new THREE.Vector3(0.285, 0.165, -1).normalize();
/** Where it hangs in a tall picture. The phone clip in public/hero was filmed from this scene. */
const SUN_TALL = new THREE.Vector3(0.062, 0.152, -1).normalize();
const SCREEN = { w: 17, h: 10.625 };
export const FIRST_STOP = 4;

type Cmd = (string | number)[];
const font = glyphs as unknown as Record<string, { w: number; c: Cmd[][] }>;

function draw(path: THREE.Path, cmds: Cmd[]) {
  for (const c of cmds) {
    const n = c.slice(1) as number[];
    if (c[0] === "M") path.moveTo(n[0] * EM, n[1] * EM);
    else if (c[0] === "L") path.lineTo(n[0] * EM, n[1] * EM);
    else if (c[0] === "Q") path.quadraticCurveTo(n[0] * EM, n[1] * EM, n[2] * EM, n[3] * EM);
  }
  return path;
}

function letter(ch: string) {
  const parts = font[ch].c.map((c) => ({ c, box: new THREE.Box2().setFromPoints(draw(new THREE.Path(), c).getPoints(8)) }));
  // The biggest outline is the letter, anything inside it is a hole.
  parts.sort((a, b) => b.box.getSize(new THREE.Vector2()).length() - a.box.getSize(new THREE.Vector2()).length());
  const shape = draw(new THREE.Shape(), parts[0].c) as THREE.Shape;
  parts.slice(1).forEach((p) => shape.holes.push(draw(new THREE.Path(), p.c)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.07, bevelSegments: 3, curveSegments: 26 });
  geo.translate(0, 0, -DEPTH / 2);
  return toCreasedNormals(geo, 0.55);
}

// Small value noise for the land, computed once.
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = x - i;
  const g = y - j;
  const u = f * f * (3 - 2 * f);
  const v = g * g * (3 - 2 * g);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(i, j), hash(i + 1, j), u), THREE.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const fbm = (x: number, y: number) => {
  let v = 0;
  let a = 0.5;
  for (let o = 0; o < 5; o++) {
    v += a * noise(x, y);
    [x, y] = [1.6 * x + 1.2 * y, -1.2 * x + 1.6 * y];
    a *= 0.5;
  }
  return v;
};

/** Sixty days of donations and the forecast for the next thirty, as thin walls standing in the water. */
function ridge(material: (fill: number, tone: string) => THREE.Material) {
  const { past, next } = forecast;
  const last = past.length + next.length - 1;
  const at = (i: number, v: number) => [(i / last - 0.5) * SCREEN.w, -SCREEN.h / 2 + 0.12 + (v / 1080) * SCREEN.h * 0.97, i / last] as const;
  const wall = (low: (readonly [number, number, number])[], high: (readonly [number, number, number])[]) => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    low.forEach((b, i) => {
      const t = high[i];
      p.push(b[0], b[1], 0, t[0], t[1], 0);
      uv.push(b[2], 0, t[2], 1);
      if (i) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
    g.setIndex(index);
    return g;
  };
  // The same days as a thread of light along the top.
  const thread = (points: (readonly [number, number, number])[]) => {
    const curve = new THREE.CurvePath<THREE.Vector3>();
    points.slice(1).forEach((b, i) => curve.add(new THREE.LineCurve3(new THREE.Vector3(points[i][0], points[i][1], 0), new THREE.Vector3(b[0], b[1], 0))));
    const g = new THREE.TubeGeometry(curve, points.length * 5, 0.04, 6);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) g.attributes.uv.setXY(i, pos.getX(i) / SCREEN.w + 0.5, 0);
    return g;
  };
  const now = past.length - 1;
  const real = past.map((v, i) => at(i, v));
  const future = (k: number) => [at(now, past[now]), ...next.map((n, i) => at(now + 1 + i, n[k]))];
  const blue = "#6f93f0";
  const amber = "#f79a55";
  return [
    new THREE.Mesh(wall(past.map((_, i) => at(i, 0)), real), material(1, blue)),
    new THREE.Mesh(thread(real), material(0, blue)),
    new THREE.Mesh(wall(future(1), future(2)), material(2, amber)),
    new THREE.Mesh(thread(future(0)), material(0, amber)),
  ];
}

/** Lets the page draw and answer clicks between two pieces of work. */
const breathe = () => new Promise<void>((r) => setTimeout(r));

export async function createWorld(canvas: HTMLCanvasElement, screens: Screen[], onReady: () => void, onResize: () => void, onTooSlow: () => void): Promise<World> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  // Asking the driver for its error log makes the page wait for every shader.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1600);
  const time = { value: 0 };
  const sun = { value: canvas.clientWidth < canvas.clientHeight ? SUN_TALL : SUN };
  const pulse = { value: 0 };
  /** Tall pictures stand further back. This keeps the mist in front of the name as thin as it is up close. */
  const clear = { value: 1 };
  const accent = { value: new THREE.Color("#f6804a") };
  const shared = { uTime: time, uSun: sun };

  // ── Sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1200, 48, 24),
    new THREE.ShaderMaterial({ ...skyShader, uniforms: { ...shared }, side: THREE.BackSide, depthWrite: false }),
  );
  sky.frustumCulled = false;
  scene.add(sky);

  // The metal of the letters mirrors this same sky.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky.clone());
  await renderer.compileAsync(envScene, camera);
  const env = pmrem.fromScene(envScene, 0.02, 1, 2000);
  pmrem.dispose();
  await breathe();

  // ── Letters
  const steel = new THREE.MeshStandardMaterial({ color: "#3a332d", roughness: 0.34, metalness: 0.92, envMap: env.texture, envMapIntensity: 0.9 });
  steel.onBeforeCompile = (s) => {
    s.uniforms.uSun = sun;
    s.uniforms.uTime = time;
    s.uniforms.uClear = clear;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorld;").replace("#include <project_vertex>", "#include <project_vertex>\nvWorld=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;uniform float uClear;\n${common}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(fbm(vWorld.xy*.55+vWorld.z*.4)-.5)*.42,.12,1.);")
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
        vec3 toV=vWorld-cameraPosition;float dist=length(toV);
        gl_FragColor.rgb*=mix(.32,1.,smoothstep(-.4,3.2,vWorld.y));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,haze(toV/dist),1.-exp(-dist*.0052*uClear));`,
      );
  };
  const cut = new Map<string, THREE.BufferGeometry>();
  for (const ch of new Set("OMARASHRAF")) {
    cut.set(ch, letter(ch));
    await breathe();
  }
  const letters: THREE.Mesh[] = [];
  const cap = 0.7275 * EM;
  const row = (word: string, x: number, y: number) => {
    for (const ch of word) {
      const m = new THREE.Mesh(cut.get(ch), steel);
      m.position.set(x, y, 0);
      m.userData.y = y;
      letters.push(m);
      scene.add(m);
      x += (font[ch].w + TRACK) * EM;
    }
    return x;
  };
  const wide = [..."ASHRAF"].reduce((n, ch) => n + (font[ch].w + TRACK) * EM, 0);
  row("OMAR", -wide / 2, cap - 0.1);
  row("ASHRAF", -wide / 2, -0.35);
  const hole = new THREE.Vector3(-wide / 2 + (font.O.w * EM) / 2, cap - 0.1 + cap / 2, 0);

  const back = new THREE.DirectionalLight("#ff9a55", 1.7);
  back.position.copy(sun.value).multiplyScalar(60);
  const fill = new THREE.HemisphereLight("#54708f", "#0a0c10", 0.55);
  const lamp = new THREE.PointLight("#ffd9b8", 0, 46, 1.4);
  lamp.position.set(8, 6, 12);
  scene.add(back, fill, lamp);

  // ── Land: the site's contour lines, now on real hills
  const land = new THREE.PlaneGeometry(1000, 1300, 180, 234);
  land.rotateX(-Math.PI / 2);
  land.translate(0, 0, -480);
  const pos = land.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    if (i % 4000 === 3999) await breathe();
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const bank = Math.abs(x + (fbm(z * 0.012, 3) - 0.5) * 60);
    const rise = THREE.MathUtils.smoothstep(bank, 34, 190);
    const h = Math.pow(fbm(x * 0.016 + 4, z * 0.016), 1.6) * 92 * rise + rise * 6 - 5 + fbm(x * 0.09, z * 0.09) * 3 * rise;
    pos.setY(i, h);
  }
  land.computeVertexNormals();
  await breathe();
  const hills = new THREE.Mesh(land, new THREE.ShaderMaterial({ ...hillShader, uniforms: { ...shared, uAccent: accent, uPulse: pulse } }));
  scene.add(hills);

  // ── Mist
  const mistGeo = new THREE.PlaneGeometry(1, 1);
  const mists: THREE.Mesh[] = [];
  const puff = (x: number, y: number, z: number, w: number, h: number, a: number) => {
    const m = new THREE.Mesh(
      mistGeo,
      new THREE.ShaderMaterial({ ...mistShader, uniforms: { ...shared, uSeed: { value: mists.length * 7.3 }, uAlpha: { value: a } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    mists.push(m);
    scene.add(m);
  };
  puff(10, 6, -14, 110, 26, 0.6);
  puff(-14, 5, -34, 150, 26, 0.7);
  puff(0, 2.4, 9, 90, 8, 0.32);
  puff(20, 8, -80, 220, 36, 0.8);
  for (let i = 0; i < screens.length; i += 2) puff(i % 4 ? 30 : -30, 6, -130 - i * 44, 180, 26, 0.55);

  // ── Dust in the light
  const dustGeo = new THREE.BufferGeometry();
  const DUST = 700;
  const dp = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) dp.set([(Math.random() - 0.5) * 70, Math.random() * 20, 30 - Math.random() * 90], i * 3);
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uSize: { value: 1 } },
      vertexShader: `uniform float uTime,uSize;varying float vA;void main(){vec3 p=position;p.x+=sin(uTime*.12+position.z)*2.;p.y+=sin(uTime*.2+position.x*2.)*.8;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uSize*clamp(34./-m.z,1.,7.);vA=(.35+.65*sin(uTime*.7+position.x*9.))*smoothstep(1.,6.,-m.z);}`,
      fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.55,.28)*max(vA,0.)*smoothstep(.5,.05,d)*.55,1.);}`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  // ── Projects, standing in the water
  const loader = new THREE.TextureLoader();
  const frameGeo = new THREE.BoxGeometry(SCREEN.w + 0.34, SCREEN.h + 0.34, 0.5);
  const dark = new THREE.MeshStandardMaterial({ color: "#0b0b0b", roughness: 0.5, metalness: 0.6, envMap: env.texture, envMapIntensity: 0.5 });
  const spill = new THREE.PointLight("#ffffff", 0, 60, 1.6);
  scene.add(spill);
  const stops = screens.map((s, i) => {
    const side = i % 2 ? -1 : 1;
    const group = new THREE.Group();
    group.position.set(side * 8, SCREEN.h / 2 - 0.12, -112 - i * 46);
    group.rotation.y = -side * 0.24;
    const on = { value: 0 };
    const map = { value: null as THREE.Texture | null };
    const tone = new THREE.Color(s.tone);
    let bars: THREE.InstancedMesh | undefined;
    if (s.kind === "ridge") {
      group.add(
        ...ridge(
          (fill, c) =>
            new THREE.ShaderMaterial({
              ...ridgeShader,
              uniforms: { ...shared, uOn: on, uFill: { value: fill }, uTone: { value: new THREE.Color(c) } },
              transparent: true,
              depthWrite: false,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
            }),
        ),
      );
    } else if (s.kind === "bars") {
      const n = 52;
      const g = new THREE.BoxGeometry(0.19, 1, 0.19);
      g.translate(0, 0.5, 0);
      bars = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ ...barsShader, uniforms: { ...shared, uOn: on, uTone: { value: tone } } }), n);
      const m = new THREE.Matrix4();
      for (let b = 0; b < n; b++) bars.setMatrixAt(b, m.makeTranslation((b / (n - 1) - 0.5) * SCREEN.w, -SCREEN.h / 2 + 0.1, Math.sin(b * 0.35) * 0.5));
      bars.frustumCulled = false;
      group.add(bars);
    } else {
      group.add(new THREE.Mesh(frameGeo, dark));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.ShaderMaterial({ ...screenShader, uniforms: { ...shared, uMap: map, uOn: on, uTone: { value: tone } } }));
      face.position.z = 0.27;
      group.add(face);
    }
    scene.add(group);
    const right = new THREE.Vector3(Math.cos(group.rotation.y), 0, -Math.sin(group.rotation.y));
    const normal = new THREE.Vector3(Math.sin(group.rotation.y), 0, Math.cos(group.rotation.y));
    return { s, group, side, on, map, tone, right, normal, video: undefined as HTMLVideoElement | undefined, asked: false, y: group.position.y, wave: 0 };
  });
  const prepare = (i: number) => {
    const stop = stops[i];
    if (!stop || stop.asked) return;
    stop.asked = true;
    if (stop.s.image) {
      loader.load(stop.s.image, (t) => {
        t.colorSpace = THREE.NoColorSpace;
        t.anisotropy = 8;
        if (!stop.video || stop.video.readyState < 3) stop.map.value = t;
      });
    }
    if (stop.s.video) {
      const v = document.createElement("video");
      v.src = stop.s.video;
      v.muted = v.loop = v.playsInline = true;
      v.preload = "auto";
      v.addEventListener("playing", () => {
        const t = new THREE.VideoTexture(v);
        t.colorSpace = THREE.NoColorSpace;
        stop.map.value = t;
      }, { once: true });
      stop.video = v;
    }
  };

  await breathe();

  // ── Water
  const rings = Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -99, 0)); // where, when, how strong
  let ring = 0;
  const drop = (x: number, z: number, force: number) => {
    rings[ring].set(x, z, time.value, force);
    ring = (ring + 1) % rings.length;
  };
  const water = new Reflector(new THREE.PlaneGeometry(2400, 2400), {
    textureWidth: 1024,
    textureHeight: 576,
    clipBias: 0.02,
    multisample: 0,
    shader: { name: "Water", ...waterShader, uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } } },
  });
  const wm = water.material as THREE.ShaderMaterial;
  Object.assign(wm.uniforms, { ...shared, uRings: { value: rings } });
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  // ── The way through
  const eye: THREE.Vector3[] = [];
  const look: THREE.Vector3[] = [];
  const key = (e: [number, number, number], l: [number, number, number]) => {
    eye.push(new THREE.Vector3(...e));
    look.push(new THREE.Vector3(...l));
  };
  const route = (aspect: number) => {
    eye.length = look.length = 0;
    const far = Math.max(1, 1.62 / aspect);
    clear.value = Math.pow(far, -1.3);
    key([1.5, 2.6, 36.5 * far], [1.1, 6.6 + (far - 1) * 1.5, 0]);
    key([hole.x, hole.y, 2.2], [hole.x + 1.2, hole.y - 0.6, -20]);
    key([hole.x + 8, 7.2, -24], [6, 5.4, -70]);
    key([0, 3.6, -58], [6, 5.6, -130]);
    stops.forEach((s, i) => {
      const c = s.group.position;
      const back = 25 * Math.max(1, 1.5 / aspect);
      const off = aspect > 1.1 ? 4.7 * s.side : 0;
      const e = c.clone().addScaledVector(s.normal, back).addScaledVector(s.right, -off);
      const l = c.clone().addScaledVector(s.right, -off);
      key([e.x, 4.3, e.z], [l.x, 5.5, l.z]);
      if (i < stops.length - 1) key([c.x - s.side * 14, 4.9, c.z + 3], [stops[i + 1].group.position.x * 0.6, 5, stops[i + 1].group.position.z]);
      else key([c.x - s.side * 15, 6.5, c.z - 6], [c.x - s.side * 6, 7, c.z - 90]);
    });
  };

  // ── Picture
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const rays = new ShaderPass(raysShader);
  composer.addPass(rays);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.7, 0.9);
  composer.addPass(bloom);
  const final = new ShaderPass(finalShader);
  composer.addPass(final);

  let ratio = Math.min(window.devicePixelRatio, 1.5);
  let lean = false;
  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const rw = Math.min(1024, Math.round(w * ratio * (lean ? 0.4 : 0.6)));
    water.getRenderTarget().setSize(rw, Math.round((rw * h) / w));
    final.uniforms.uRes.value.set(w * ratio, h * ratio);
    (dust.material as THREE.ShaderMaterial).uniforms.uSize.value = (h * ratio) / 700;
    route(camera.aspect);
    onResize();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ── Moving
  let want = 0;
  let at = 0;
  const mouse = new THREE.Vector2(0.3, 0.1);
  const soft = new THREE.Vector2(0.3, 0.1);
  const e = new THREE.Vector3();
  const l = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const lastDrop = new THREE.Vector3(1e4, 0, 0);
  const along = (pts: THREE.Vector3[], k: number, out: THREE.Vector3) => {
    const i = Math.min(pts.length - 2, Math.max(0, Math.floor(k)));
    const f = k - i;
    const p = (n: number) => pts[Math.min(pts.length - 1, Math.max(0, n))];
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    for (const ax of ["x", "y", "z"] as const) {
      const m1 = (c[ax] - a[ax]) * 0.36;
      const m2 = (d[ax] - b[ax]) * 0.36;
      const f2 = f * f;
      const f3 = f2 * f;
      out[ax] = (2 * f3 - 3 * f2 + 1) * b[ax] + (f3 - 2 * f2 + f) * m1 + (-2 * f3 + 3 * f2) * c[ax] + (f3 - f2) * m2;
    }
    return out;
  };

  let risen = -1;
  letters.forEach((m) => (m.position.y = m.userData.y - 16));
  const settle = (dt: number) => {
    if (risen < 0) return;
    risen += dt;
    letters.forEach((m, i) => {
      const f = THREE.MathUtils.clamp((risen - i * 0.075) / 2.1, 0, 1);
      const was = m.position.y;
      m.position.y = m.userData.y - 16 * Math.pow(1 - f, 4);
      if (i > 3 && was < m.userData.y - 9 && m.position.y >= m.userData.y - 9) drop(m.position.x + 2.4, 1, 1.1);
    });
    pulse.value = risen * 62;
    lamp.intensity = THREE.MathUtils.smoothstep(risen, 0.6, 2.4) * 150;
  };

  let raf = 0;
  let playing = false;
  let last = 0;
  let slow = 0;
  let crawl = 0;
  let first = true;
  let calm = false;
  let shown = 0;
  const p3 = new THREE.Vector3();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const raw = last ? now - last : 16;
    last = now;
    const dt = Math.min(raw / 1000, 0.05);
    if (!calm) time.value += dt;
    settle(dt);

    // A jump across the page (a menu link, Back) lands there instead of racing past everything.
    at = Math.abs(want - at) > 4 ? want : at + (want - at) * (1 - Math.exp(-dt * 5.5));
    soft.lerp(mouse, 1 - Math.exp(-dt * 4));
    along(eye, at, e);
    along(look, at, l);
    const near = THREE.MathUtils.clamp(1 - Math.abs(at - 1) * 1.6, 0, 1);
    const sway = calm ? 0 : (1 - near) * (1 - 0.72 * shown);
    camera.position.set(e.x + soft.x * 1.5 * sway + Math.sin(time.value * 0.23) * 0.22 * sway, e.y + soft.y * 0.6 * sway + Math.sin(time.value * 0.31) * 0.1, e.z);
    camera.lookAt(l.x + soft.x * 0.5, l.y + soft.y * 0.3, l.z);
    camera.rotation.z += -soft.x * 0.006;
    sky.position.copy(camera.position);
    water.position.set(camera.position.x, 0, camera.position.z);
    mists.forEach((m) => m.quaternion.copy(camera.quaternion));

    // The pointer carries a lamp in front of the letters and leaves rings on the water.
    ray.setFromCamera(soft, camera);
    if (at < 1.4) {
      const f = (9 - ray.ray.origin.z) / ray.ray.direction.z;
      p3.copy(ray.ray.origin).addScaledVector(ray.ray.direction, f);
      lamp.position.set(p3.x, Math.max(1.6, p3.y), 9);
    }
    if (ray.ray.intersectPlane(ground, hit) && hit.distanceTo(camera.position) < 90 && hit.distanceTo(lastDrop) > 2.4) {
      if (lastDrop.x < 1e3) drop(hit.x, hit.z, 0.5);
      lastDrop.copy(hit);
    }

    const stage = (at - FIRST_STOP) / 2;
    let best = -1;
    let bestOn = 0;
    stops.forEach((s, i) => {
      const d = Math.abs(stage - i);
      if (d < 2.6) prepare(i);
      // Waits under the water and comes up as you get close.
      const lift = THREE.MathUtils.smoothstep(stage - i, -0.8, -0.3);
      const y = s.y - (1 - lift) * (SCREEN.h + 1.5);
      if (y > s.group.position.y + 0.02 && lift < 0.98 && !calm && now - s.wave > 420) {
        s.wave = now;
        drop(s.group.position.x + (Math.random() - 0.5) * SCREEN.w * 0.8, s.group.position.z + 1.4, 1.3);
      }
      s.group.position.y = y;
      const target = THREE.MathUtils.smoothstep(1 - d, 0.42, 0.8);
      s.on.value += (target - s.on.value) * (1 - Math.exp(-dt * 4));
      s.group.visible = lift > 0.001 && stage < i + 1.2;
      if (s.video) {
        if (d < 0.75 && !calm) {
          if (s.video.paused) s.video.play().catch(() => {});
          const [from, to] = s.s.skip ?? [1e9, 0];
          if (s.video.currentTime > from && s.video.currentTime < to - 0.1) s.video.currentTime = to;
        } else if (!s.video.paused) s.video.pause();
      }
      if (s.on.value > bestOn) {
        bestOn = s.on.value;
        best = i;
      }
    });
    if (best >= 0) {
      const s = stops[best];
      spill.color.copy(s.tone);
      spill.position.copy(s.group.position).addScaledVector(s.normal, 5);
    }
    shown = bestOn;
    spill.intensity = bestOn * 60;
    letters.forEach((m) => (m.visible = at < 3.2));

    p3.copy(sun.value).multiplyScalar(500).add(camera.position).project(camera);
    rays.uniforms.uSun.value.set(p3.x * 0.5 + 0.5, p3.y * 0.5 + 0.5);
    const facing = camera.getWorldDirection(e).dot(sun.value);
    rays.uniforms.uAmount.value = THREE.MathUtils.smoothstep(facing, 0.72, 0.95) * (1 - 0.96 * bestOn);
    rays.uniforms.uTime.value = final.uniforms.uTime.value = time.value;
    final.uniforms.uDip.value = Math.pow(near, 3);
    composer.render(dt);

    // Weak graphics chip: first cheaper light and reflections, then sharpness, a step at a time.
    if (time.value > 1.2) slow = Math.max(0, slow + (raw > 21 ? 1 : -0.7));
    crawl = raw > 90 ? crawl + 1 : 0;
    if (crawl > 20 && lean) {
      onTooSlow();
      return;
    }
    if (slow > 16 && ratio > 0.62) {
      slow = 0;
      if (lean) ratio *= 0.85;
      else {
        lean = true;
        ratio = Math.min(ratio, 1);
        rays.uniforms.uTaps.value = 18;
        for (const t of [composer.renderTarget1, composer.renderTarget2]) {
          t.dispose();
          t.samples = 0;
        }
      }
      resize();
    }
    if (first) {
      first = false;
      onReady();
    }
  };

  // Compile everything before the first frame, so the page never stutters into view.
  let ready = false;
  let dead = false;
  const effects = new THREE.Scene();
  for (const m of [rays.material, final.material, bloom.materialHighPassFilter, bloom.compositeMaterial, bloom.blendMaterial, ...bloom.separableBlurMaterials])
    effects.add(new THREE.Mesh(mistGeo, m));
  Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(effects, camera)]).then(() => {
    if (dead) return;
    ready = true;
    if (playing) raf = requestAnimationFrame(frame);
  });

  return {
    travel: (k) => (want = k),
    point: (x, y) => mouse.set(x, y),
    calm: (on) => (calm = on),
    boxes: () => {
      const cam = camera.clone();
      return stops.map((s, i) => {
        cam.position.copy(eye[FIRST_STOP + i * 2]);
        cam.lookAt(look[FIRST_STOP + i * 2]);
        cam.updateMatrixWorld();
        const xs: number[] = [];
        const ys: number[] = [];
        for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const v = new THREE.Vector3((x * SCREEN.w) / 2, (y * SCREEN.h) / 2, 0.27);
          v.applyEuler(s.group.rotation).add(p3.copy(s.group.position).setY(s.y)).project(cam);
          xs.push(v.x / 2 + 0.5);
          ys.push(0.5 - v.y / 2);
        }
        const left = Math.min(...xs);
        const top = Math.min(...ys);
        return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top, side: s.side };
      });
    },
    rise: () => {
      if (risen < 0) risen = 0;
    },
    play: (on) => {
      if (on === playing) return;
      playing = on;
      cancelAnimationFrame(raf);
      last = 0;
      if (on && ready) raf = requestAnimationFrame(frame);
      if (!on) stops.forEach((s) => s.video?.pause());
    },
    stop: () => {
      dead = true;
      playing = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stops.forEach((s) => {
        s.video?.pause();
        s.video?.removeAttribute("src");
        s.map.value?.dispose();
      });
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) [m.material].flat().forEach((x) => x.dispose());
      });
      env.dispose();
      water.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

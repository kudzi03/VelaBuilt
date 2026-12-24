/**
 * THE LIGHT
 *
 * A name is stored as a height map: how tall the ground is at every point.
 * One set of passes works out how high shade reaches above every point; the
 * last one looks down at the result from a real camera position. That gives
 * true shadows, true sides and true overlap for any name anyone types, with
 * no 3D library, no model files and no textures to download.
 *
 * Nothing runs when nothing moves. A stage draws when its name, its light or
 * its camera changes, and is otherwise a still picture.
 *
 * One WebGL context is shared by every stage on the page.
 */

import { contours, hasGlyph, seeded, trace, typeset, type Layout } from "./alphabet";

export type RGB = readonly [number, number, number];

export interface Palette {
  ground: RGB;
  shade: RGB;
  top: RGB;
  topShade: RGB;
  wall: RGB;
}

export interface Light {
  /** Compass direction the light comes FROM, radians, 0 = right, clockwise. */
  from: number;
  /** Height of the sun above the ground, radians. */
  up: number;
}

const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;

/** Pass one: the name as it stands right now, part built or fully built. */
const BUILD = `#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform float uRise;
uniform vec4 uNew;
uniform float uNewRise;
in vec2 v;out vec4 o;
void main(){
  float k=clamp(uRise*1.7-.7*(v.x*.8+v.y*.2),0.,1.);
  k=1.-(1.-k)*(1.-k)*(1.-k);
  if(v.x>uNew.x&&v.y>uNew.y&&v.x<uNew.z&&v.y<uNew.w)k*=uNewRise;
  vec4 m=texture(uMap,v);
  o=vec4(m.r*k,0.,0.,1.);
}`;

/**
 * Pass two, repeated: how high does shade reach above each point?
 * Each pass looks twice as far toward the sun as the last, so eight passes
 * see 256 pixels away with two reads each.
 */
const SHADE = `#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uStep;
uniform float uDrop,uFar;
in vec2 v;out vec4 o;
void main(){
  vec4 a=texture(uPrev,v);
  vec2 q=v+uStep;
  if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){
    vec2 b=texture(uPrev,q).rg;
    b.r-=uDrop;
    if(b.r>a.r)a.rg=vec2(b.r,b.g+uFar);
  }
  o=a;
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uMap,uNow,uShade,uPaint;
uniform vec2 uRes;      // stage size, css px
uniform float uScale;   // device px per css px
uniform float uTex;     // map texels per css px
uniform float uH;       // tallest block, css px
uniform vec3 uSun;      // direction toward the sun, and its slope
uniform float uSoft;
uniform vec3 uCam;
uniform float uRise;
uniform float uFine;
uniform vec2 uFade;     // how far in from each edge the ground fades to flat
uniform float uPainted;
uniform vec3 cGround,cShade,cTop,cTopShade,cWall,cPaint,cGlow;
uniform float uGlow;    // lamplight around the blocks after dark
out vec4 o;

float hAt(vec2 p){return textureLod(uNow,p/uRes,0.).r*uH;}
float blur(vec2 p,float lod){return textureLod(uMap,p/uRes,lod).r*uH*uRise;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

// 1 in full sun, 0 in full shade, for a point at height z.
float lit(vec2 p,float z){
  vec2 s=textureLod(uShade,p/uRes,0.).rg;
  float r=1.1+s.g*uSoft;
  float e=1.1+s.g*uSoft*uSun.z;
  float d=1.-smoothstep(e*.35,e*1.7,s.r*uH-z);
  if(uFine<.5)return d;
  float sum=d;
  for(int i=0;i<12;i++){
    float a=float(i)*2.39996,k=sqrt((float(i)+.5)/12.)*r;
    s=textureLod(uShade,(p+vec2(cos(a),sin(a))*k)/uRes,0.).rg;
    sum+=1.-smoothstep(e*.35,e*1.7,s.r*uH-z);
  }
  return sum/13.;
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale;
  vec2 e=(uCam.xy-p)/uCam.z;
  float len=length(e)*uH;
  float z=0.;
  bool hit=false;
  vec2 q=p;

  // Is there anything between the camera and this patch of ground at all?
  float lod=max(0.,log2(max(1.,len*uTex)))+1.;
  if(textureLod(uMap,(p+e*uH*.5)/uRes,lod).r>.001){
    float n=clamp(ceil(len*(uFine>.5?1.2:.55)),3.,uFine>.5?80.:26.);
    float free=uH*1.02;
    for(float i=0.;i<=n;i++){
      float zi=max(uH*(1.-i/n),1.2);
      if(hAt(p+e*zi)>zi){z=zi;hit=true;break;}
      free=zi;
    }
    if(hit){
      for(int i=0;i<5;i++){
        float m=.5*(z+free);
        if(hAt(p+e*m)>m)z=m;else free=m;
      }
      q=p+e*z;
    }
  }
  bool side=hit&&hAt(q-normalize(e+1e-5)*1.1)-z>2.2;

  vec4 map=textureLod(uMap,q/uRes,0.);
  vec2 nrm=vec2(0.);
  if(side){
    float r=1.6;
    vec2 g=vec2(hAt(q+vec2(r,0.))-hAt(q-vec2(r,0.)),hAt(q+vec2(0.,r))-hAt(q-vec2(0.,r)));
    nrm=-normalize(g+1e-5);
  }
  float vis=lit(q+nrm*1.8,z+.4);

  // Light that has bounced around: less of it reaches corners.
  float open=1.-clamp((blur(q,3.5+log2(uTex))*.45+blur(q,5.5+log2(uTex))*.75-z)/uH,0.,1.)*.62;

  vec3 col;
  if(side){
    float face=max(0.,dot(nrm,uSun.xy));
    vec3 dark=mix(cTopShade,cGround,.26*(1.-z/uH));
    col=mix(dark*mix(.82,1.,z/uH),cWall,face*vis);
    // The small steps on a roof get painted with it.
    if(uPainted>.5&&hAt(q+nrm*3.)>uH*.3)col=mix(col,cPaint*mix(.7,.94,face*vis),textureLod(uPaint,q/uRes,0.).a);
  }else{
    vec3 lt=cTop*mix(.55,1.,map.b),dm=cTopShade*mix(.6,1.,map.b);
    if(uPainted>.5){
      vec4 pt=textureLod(uPaint,q/uRes,0.);
      lt=mix(lt,cPaint,pt.a);
      dm=mix(dm,cPaint*.62,pt.a);
    }
    vec3 roof=mix(dm,lt,vis);
    if(hit)col=roof*mix(.93,1.,open);
    else{
      vec3 g=mix(cShade,cGround,vis)*mix(.80,1.,open);
      col=mix(g,roof,smoothstep(.35,.65,map.g)*step(hAt(p),1.5));
    }
  }
  if(uGlow>0.){
    float w=blur(q,4.5+log2(uTex))/uH*.8+blur(q,6.5+log2(uTex))/uH*1.5;
    if(!hit)col+=cGlow*uGlow*w;
    else if(side)col=mix(col,cGlow,uGlow*.75*(1.-z/uH*.5));
  }
  if(!hit){
    vec2 b=smoothstep(vec2(0.),uFade+1e-3,min(p,uRes-p));
    col=mix(cGround,col,b.x*b.y);
  }
  // The faintest tooth, so large flat areas do not band.
  col+=(hash(gl_FragCoord.xy+7.)-.5)*.012;
  o=vec4(col,1.);
}`;

interface Program {
  prog: WebGLProgram;
  u: (name: string) => WebGLUniformLocation | null;
}

interface Shared {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  build: Program;
  shade: Program;
  view: Program;
  /** Half floats where the GPU can draw to them, bytes where it cannot. */
  format: [internal: number, layout: number, type: number];
}

let shared: Shared | null | undefined;

function program(gl: WebGL2RenderingContext, frag: string): Program {
  const prog = gl.createProgram()!;
  const add = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
    return s;
  };
  add(gl.VERTEX_SHADER, VERT);
  const drawn = add(gl.FRAGMENT_SHADER, frag);
  gl.bindAttribLocation(prog, 0, "a");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getShaderInfoLog(drawn) || gl.getProgramInfoLog(prog) || "link failed");
  }
  const at: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(prog, i)!;
    at[name] = gl.getUniformLocation(prog, name);
  }
  return { prog, u: (name) => at[name] ?? null };
}

/** The one context. Null where WebGL2 is missing, so callers can fall back. */
function acquire(): Shared | null {
  if (shared === null) return null;
  if (shared && !shared.gl.isContextLost()) return shared;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: true,
      // No graphics chip means seconds per picture. The painted name is better.
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return (shared = null);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const half = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    return (shared = {
      canvas,
      gl,
      build: program(gl, BUILD),
      shade: program(gl, SHADE),
      view: program(gl, FRAG),
      format: half ? [gl.RG16F, gl.RG, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
    });
  } catch (err) {
    console.warn("blocks:", err);
    return (shared = null);
  }
}

/**
 * Moving pictures shrink or grow to suit the machine. The still that follows
 * every movement is drawn at full quality, or at twice the moving size on a
 * machine that has already struggled.
 */
const START = 620_000;
const quality = { pixels: START, map: 760, slow: 0, quick: 0, stalls: 0 };

/** Tell the renderer how long the last moving frame took. */
export function pace(ms: number) {
  // One long gap is a stall. Several in a row is a machine that can’t keep up.
  quality.stalls = ms > 250 ? quality.stalls + 1 : 0;
  if (ms > 250 && quality.stalls < 3) return;
  if (ms > 30) quality.slow++;
  else if (ms < 18) quality.quick++;
  if (quality.slow > 5) {
    quality.pixels = Math.max(300_000, quality.pixels * 0.8);
    quality.map = Math.max(560, quality.map * 0.9);
    quality.slow = quality.quick = 0;
  } else if (quality.quick > 40) {
    quality.pixels = Math.min(2_000_000, quality.pixels * 1.3);
    quality.map = Math.min(1600, quality.map * 1.15);
    quality.slow = quality.quick = 0;
  }
}
export const paceInfo = () => ({ ...quality });

export const canRender = () => acquire() !== null;

/** A plain building with no name on it, in stage pixels. */
export interface Plain {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Height, 0–1, on the same scale as the letters. */
  z: number;
}

/** Paint a name into a height map: red = height, green = painted, blue = tone. */
function rasterise(ctx: CanvasRenderingContext2D, name: Layout, ox: number, oy: number, k: number, font: string, plain: readonly Plain[]) {
  const { canvas } = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const rand = seeded(name.lines.join("/") + "roof");

  for (const b of plain) {
    const roof = Math.round(b.z * 236);
    const lip = Math.max(1.2, Math.min(b.w, b.h) * 0.05);
    ctx.fillStyle = `rgb(${roof + 12},255,70)`;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = `rgb(${roof},255,96)`;
    ctx.fillRect(b.x + lip, b.y + lip, b.w - lip * 2, b.h - lip * 2);
  }

  for (const l of name.letters) {
    const roof = Math.round(l.z * 236);
    const lip = Math.min(255, roof + 15);
    const x = ox + l.x;
    const y = oy + l.y;

    if (!hasGlyph(l.ch)) {
      // A letter outside the alphabet is set in type, at the same height.
      ctx.save();
      ctx.fillStyle = `rgb(${roof},255,255)`;
      const set = typeset(l);
      ctx.font = `900 ${set.size}px ${font}`;
      ctx.textBaseline = "alphabetic";
      const m = ctx.measureText(l.ch);
      ctx.translate(x, y + set.base);
      ctx.scale(l.w / Math.max(1, m.width), 1);
      ctx.fillText(l.ch, 0, 0);
      ctx.restore();
      continue;
    }

    const path = new Path2D();
    for (const c of contours(l.ch, l.w, l.h)) trace(path, c, x, y);

    ctx.fillStyle = `rgb(${roof},255,255)`;
    ctx.fill(path, "evenodd");

    // A raised lip around the roof, the way real flat roofs have.
    if (l.h > 46) {
      ctx.save();
      ctx.clip(path, "evenodd");
      ctx.strokeStyle = `rgb(${lip},255,255)`;
      ctx.lineWidth = Math.max(2.4, l.h * 0.034);
      ctx.stroke(path);
      ctx.restore();
    }

    // Hatches, vents and tanks. Few, small, and always inside the stroke.
    if (l.h > 96) {
      const tries = 26;
      let left = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < tries && left > 0; i++) {
        const size = l.h * (0.034 + rand() * 0.04);
        const bw = size * (0.8 + rand() * 1.1);
        const px = x + rand() * (l.w - bw);
        const py = y + rand() * (l.h - size);
        const pad = l.h * 0.045;
        const inside = [
          [px - pad, py - pad],
          [px + bw + pad, py - pad],
          [px + bw + pad, py + size + pad],
          [px - pad, py + size + pad],
          [px + bw / 2, py + size / 2],
        ].every(([a = 0, b = 0]) => ctx.isPointInPath(path, a * k, b * k, "evenodd"));
        if (!inside) continue;
        left--;
        const kind = rand();
        if (kind < 0.3) {
          ctx.fillStyle = `rgb(${roof + 3},255,96)`;
          ctx.fillRect(px, py, bw, size);
        } else if (kind < 0.78) {
          ctx.fillStyle = `rgb(${Math.min(255, roof + 22)},255,236)`;
          ctx.fillRect(px, py, bw, size);
        } else {
          ctx.fillStyle = `rgb(${Math.min(255, roof + 26)},255,226)`;
          ctx.beginPath();
          ctx.arc(px + bw / 2, py + size / 2, size * 0.5, 0, 7);
          ctx.fill();
        }
      }
    }
  }
}

export interface StageState {
  light: Light;
  palette: Palette;
  /** Block height as a fraction of letter height. */
  height: number;
  /** 0 = painted flat on the ground, 1 = fully built. */
  rise: number;
  /** Camera, as fractions of the stage, and its distance in stage widths. */
  cam: [number, number, number];
  glow: number;
  glowColour: RGB;
  paint: RGB;
  soft: number;
  fresh: [number, number, number, number] | null;
  freshRise: number;
}

const DEFAULTS: StageState = {
  light: { from: 0.6, up: 0.5 },
  palette: {
    ground: [0.96, 0.72, 0.2],
    shade: [0.72, 0.4, 0.12],
    top: [1, 0.97, 0.9],
    topShade: [0.8, 0.6, 0.42],
    wall: [1, 0.93, 0.8],
  },
  height: 0.42,
  rise: 1,
  cam: [0.5, 0.5, 1.5],
  glow: 0,
  glowColour: [1, 0.72, 0.32],
  paint: [0.85, 0.2, 0.12],
  soft: 0.012,
  fresh: null,
  freshRise: 1,
};

export class BlockStage {
  readonly state: StageState = { ...DEFAULTS };
  name: Layout | null = null;
  ox = 0;
  oy = 0;
  w = 0;
  h = 0;
  /** Whether page shows either side of the stage. */
  inset = false;
  /** Set false while things move, true to draw one careful still. */
  fine = true;
  ok = true;

  private readonly out: CanvasRenderingContext2D | null;
  private map: HTMLCanvasElement | null = null;
  private mapCtx: CanvasRenderingContext2D | null = null;
  private tex: WebGLTexture | null = null;
  private paintTex: WebGLTexture | null = null;
  private paintSrc: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private targets: { tex: WebGLTexture; fbo: WebGLFramebuffer }[] = [];
  private tw = 0;
  private th = 0;
  /** What the stored shade was worked out for. */
  private shadeKey = "";
  private shadeAt = 0;
  private k = 1;
  private grid: Uint8ClampedArray | null = null;
  private gw = 0;
  private gh = 0;
  private plain: readonly Plain[] = [];
  private dirtyMap = true;
  private dirtyPaint = false;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly font = "sans-serif",
  ) {
    this.out = canvas.getContext("2d", { alpha: false });
    this.ok = !!this.out && canRender();
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, Math.round(w));
    this.h = Math.max(1, Math.round(h));
    this.k = Math.min(2, 2048 / Math.max(this.w, this.h), Math.max(1, Math.min(2, devicePixelRatio || 1)));
    this.dirtyMap = true;
  }

  setName(name: Layout, ox: number, oy: number, plain: readonly Plain[] = []) {
    this.name = name;
    this.plain = plain;
    this.ox = ox;
    this.oy = oy;
    this.dirtyMap = true;
  }

  /** Share a canvas the visitor paints on. Call again after each change. */
  setPaint(src: HTMLCanvasElement | null) {
    this.paintSrc = src;
    this.dirtyPaint = true;
  }

  private upload(gl: WebGL2RenderingContext) {
    if (this.gl !== gl) {
      this.gl = gl;
      this.tex = null;
      this.paintTex = null;
      this.targets = [];
      this.tw = this.th = 0;
      this.shadeKey = "";
      this.dirtyMap = true;
      this.dirtyPaint = !!this.paintSrc;
    }
    const make = () => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    gl.activeTexture(gl.TEXTURE0);
    if (this.dirtyMap && this.name) {
      if (!this.map) {
        this.map = document.createElement("canvas");
        this.mapCtx = this.map.getContext("2d", { alpha: false, willReadFrequently: true });
      }
      const mw = Math.max(1, Math.round(this.w * this.k));
      const mh = Math.max(1, Math.round(this.h * this.k));
      if (this.map.width !== mw || this.map.height !== mh) {
        this.map.width = mw;
        this.map.height = mh;
      }
      rasterise(this.mapCtx!, this.name, this.ox, this.oy, this.k, this.font, this.plain);
      this.survey();
      this.tex ??= make();
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.map);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.dirtyMap = false;
      this.shadeKey = "";
    }
    if (this.dirtyPaint) {
      gl.activeTexture(gl.TEXTURE1);
      if (this.paintSrc) {
        this.paintTex ??= make();
        gl.bindTexture(gl.TEXTURE_2D, this.paintTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.paintSrc);
      }
      this.dirtyPaint = false;
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  /** Is this point on the ground in the shade of a block? */
  shaded(x: number, y: number): boolean {
    const { grid, gw, gh } = this;
    if (!grid) return false;
    const { light, rise } = this.state;
    const H = this.blockHeight * rise;
    const slope = Math.tan(light.up);
    const dx = Math.cos(light.from);
    const dy = Math.sin(light.from);
    const cell = this.w / gw;
    for (let t = 0; t < H / slope; t += cell * 0.8) {
      const cx = Math.floor((x + dx * t) / cell);
      const cy = Math.floor((y + dy * t) / cell);
      if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) return false;
      if (((grid[(cy * gw + cx) * 4] ?? 0) / 255) * H > t * slope + 1) return true;
    }
    return false;
  }

  /** A small copy of the height map that scripts can read cheaply. */
  private survey() {
    if (!this.map) return;
    const gw = (this.gw = Math.max(8, Math.round(this.w / 7)));
    const gh = (this.gh = Math.max(8, Math.round((this.h * gw) / this.w)));
    const c = document.createElement("canvas");
    c.width = gw;
    c.height = gh;
    const x = c.getContext("2d", { alpha: false, willReadFrequently: true });
    if (!x) return;
    x.drawImage(this.map, 0, 0, gw, gh);
    this.grid = x.getImageData(0, 0, gw, gh).data;
  }

  get blockHeight() {
    return (this.name?.cap ?? 0) * this.state.height;
  }

  /** Work out where shade falls. Skipped when neither sun nor blocks moved. */
  private castShade(s: Shared, H: number) {
    const { gl, build, shade } = s;
    const into = (i: number) => this.targets[i]!;
    const st = this.state;
    // Moving pictures use a coarser map; the still that follows uses all of it.
    const k = this.fine ? this.k : Math.min(1, this.k, quality.map / Math.max(this.w, this.h));
    const tw = Math.max(1, Math.round(this.w * k));
    const th = Math.max(1, Math.round(this.h * k));
    const slope = Math.tan(Math.max(0.05, st.light.up));
    const fresh = st.fresh ?? ([0, 0, 0, 0] as const);
    const key = [tw, th, H, st.light.from, slope, st.rise, st.freshRise, ...fresh].join();
    if (key === this.shadeKey) return;
    this.shadeKey = key;

    if (this.tw !== tw || this.th !== th || this.targets.length < 3) {
      while (this.targets.length < 3) {
        const tex = gl.createTexture()!;
        const fbo = gl.createFramebuffer()!;
        this.targets.push({ tex, fbo });
      }
      for (const t of this.targets) {
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, s.format[0], tw, th, 0, s.format[1], s.format[2], null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      }
      this.tw = tw;
      this.th = th;
    }

    gl.viewport(0, 0, tw, th);
    gl.useProgram(build.prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into(0).fbo);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(build.u("uMap"), 0);
    gl.uniform1f(build.u("uRise"), st.rise);
    gl.uniform4f(build.u("uNew"), fresh[0], fresh[1], fresh[2], fresh[3]);
    gl.uniform1f(build.u("uNewRise"), st.freshRise);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(shade.prog);
    gl.uniform1i(shade.u("uPrev"), 0);
    const dx = Math.cos(st.light.from) / this.w;
    const dy = Math.sin(st.light.from) / this.h;
    const reach = Math.min(H / slope, Math.hypot(this.w, this.h));
    let src = 0;
    let dst = 1;
    for (let far = 1; far < reach; far *= 2) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, into(dst).fbo);
      gl.bindTexture(gl.TEXTURE_2D, into(src).tex);
      gl.uniform2f(shade.u("uStep"), dx * far, dy * far);
      gl.uniform1f(shade.u("uDrop"), (far * slope) / H);
      // Distance is stored in stage widths when only bytes are available.
      gl.uniform1f(shade.u("uFar"), s.format[2] === gl.HALF_FLOAT ? far : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = dst;
      dst = src === 1 ? 2 : 1;
    }
    this.shadeAt = src;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  draw() {
    const s = acquire();
    if (!s || !this.out || !this.name || !this.w) return false;
    const { gl, canvas } = s;
    const dpr = Math.min(2, devicePixelRatio || 1);
    // Moving pictures are drawn a little smaller than still ones.
    const budget = !this.fine ? quality.pixels : quality.pixels < START ? quality.pixels * 2 : 3_600_000;
    const scale = Math.min(this.fine ? Math.max(dpr, 1.5) : dpr, Math.sqrt(budget / (this.w * this.h)));
    const vw = Math.max(1, Math.round(this.w * scale));
    const vh = Math.max(1, Math.round(this.h * scale));
    if (canvas.width < vw) canvas.width = vw;
    if (canvas.height < vh) canvas.height = vh;
    // Copy one to one and let the page do any scaling: much cheaper.
    if (this.canvas.width !== vw || this.canvas.height !== vh) {
      this.canvas.width = vw;
      this.canvas.height = vh;
    }
    const H = Math.max(1, this.blockHeight);
    this.upload(gl);
    gl.activeTexture(gl.TEXTURE0);
    this.castShade(s, H);

    const { prog, u } = s.view;
    gl.useProgram(prog);
    gl.viewport(0, 0, vw, vh);
    const bind = (unit: number, tex: WebGLTexture | null, at: WebGLUniformLocation | null) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(at, unit);
    };
    bind(3, this.paintTex ?? this.tex, u("uPaint"));
    bind(2, this.targets[this.shadeAt]!.tex, u("uShade"));
    bind(1, this.targets[0]!.tex, u("uNow"));
    bind(0, this.tex, u("uMap"));

    const st = this.state;
    const f1 = (n: string, v: number) => gl.uniform1f(u(n), v);
    const f3 = (n: string, v: RGB) => gl.uniform3f(u(n), v[0], v[1], v[2]);
    gl.uniform2f(u("uRes"), this.w, this.h);
    f1("uScale", vh / this.h);
    f1("uTex", this.k);
    f1("uH", H);
    gl.uniform3f(u("uSun"), Math.cos(st.light.from), Math.sin(st.light.from), Math.tan(Math.max(0.05, st.light.up)));
    f1("uSoft", st.soft);
    gl.uniform3f(u("uCam"), st.cam[0] * this.w, st.cam[1] * this.h, st.cam[2] * Math.max(this.w, this.h));
    f1("uRise", st.rise);
    f1("uFine", this.fine ? 1 : 0);
    const fade = this.plain.length ? 0 : Math.min(90, this.h * 0.22);
    gl.uniform2f(u("uFade"), this.inset ? fade : 0, fade);
    f1("uPainted", this.paintTex ? 1 : 0);
    f3("cGround", st.palette.ground);
    f3("cShade", st.palette.shade);
    f3("cTop", st.palette.top);
    f3("cTopShade", st.palette.topShade);
    f3("cWall", st.palette.wall);
    f3("cPaint", st.paint);
    f1("uGlow", st.glow);
    f3("cGlow", st.glowColour);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.out.drawImage(canvas, 0, canvas.height - vh, vw, vh, 0, 0, vw, vh);
    return true;
  }

  dispose() {
    if (this.gl && !this.gl.isContextLost()) {
      this.gl.deleteTexture(this.tex);
      this.gl.deleteTexture(this.paintTex);
      for (const t of this.targets) {
        this.gl.deleteTexture(t.tex);
        this.gl.deleteFramebuffer(t.fbo);
      }
    }
    this.targets = [];
    this.tex = this.paintTex = null;
    this.map = this.mapCtx = null;
  }
}

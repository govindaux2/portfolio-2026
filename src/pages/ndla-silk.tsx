import { useEffect, useRef } from 'react';
import { useLiveGl } from '../components/gl/useLiveGl';

type SilkState = {
  mode: 0 | 1;
  speed: number;
  angle: number;
  scale: number;
  warp: number;
  iridescence: number;
  contrast: number;
  grain: number;
  quality: number;
  colorDeep: string;
  colorMid: string;
  colorHighlight: string;
};

const LOCKED: SilkState = {
  mode: 0,
  speed: 0.14,
  angle: 109,
  scale: 1.5,
  warp: 1.4,
  iridescence: 0.58,
  contrast: 1.1,
  grain: 0,
  quality: 1.25,
  colorDeep: '#24094e',
  colorMid: '#b8000c',
  colorHighlight: '#ffcf6b',
};

const FRAG = `
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_mode;
uniform float u_angle;
uniform float u_scale;
uniform float u_warp;
uniform float u_iridescence;
uniform float u_contrast;
uniform float u_grain;
uniform vec3 u_colorDeep;
uniform vec3 u_colorMid;
uniform vec3 u_colorHighlight;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    value += amp * noise(p);
    p = m * p;
    amp *= 0.5;
  }
  return value;
}
vec3 thinFilmIridescence(float phase) {
  vec3 a = vec3(0.55, 0.52, 0.58);
  vec3 b = vec3(0.45, 0.42, 0.42);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.02, 0.16, 0.34);
  return a + b * cos(6.28318 * (c * phase + d));
}
vec3 renderWFNDLASmoke(vec2 uv, float t) {
  vec2 p = uv * u_scale;
  vec2 flowDir = vec2(cos(u_angle), sin(u_angle));
  vec2 q = vec2(
    fbm(p + flowDir * t * 0.35 + vec2(0.0, 1.7)),
    fbm(p + flowDir * t * 0.28 + vec2(5.2, 1.3))
  );
  vec2 r = vec2(
    fbm(p + u_warp * 1.45 * q + vec2(1.7, 9.2) + flowDir * t * 0.22),
    fbm(p + u_warp * 1.45 * q + vec2(8.3, 2.8) - flowDir * t * 0.18)
  );
  float density = fbm(p + u_warp * 1.6 * r + flowDir * t * 0.15);
  density = clamp(pow(density, 1.15 / max(u_contrast, 0.2)), 0.0, 1.0);
  float ribbon = smoothstep(0.32, 0.88, length(r) * 0.72 + density * 0.55);
  float crest = smoothstep(0.62, 0.98, density * 0.7 + q.x * 0.45);
  vec3 col = mix(u_colorDeep, u_colorMid, smoothstep(0.12, 0.75, density));
  col = mix(col, u_colorHighlight, crest * 0.65);
  float ridge = 0.0;
  #ifdef GL_OES_standard_derivatives
    ridge = abs(dFdx(density)) + abs(dFdy(density));
  #endif
  vec3 irid = thinFilmIridescence(density * 1.4 + r.x * 0.6 + t * 0.05);
  col += irid * u_iridescence * (crest * 0.42 + ribbon * 0.18 + ridge * 6.0);
  float vig = 1.0 - smoothstep(0.45, 1.45, length(uv * vec2(0.85, 1.0)));
  col *= mix(0.76, 1.06, vig);
  return col;
}
vec3 renderIridescenceSilk(vec2 uv, float t) {
  vec2 p = rot(u_angle) * (uv * u_scale * 1.35);
  float n1 = fbm(p * 1.1 + vec2(t * 0.22, -t * 0.16));
  float n2 = fbm(p * 1.8 - vec2(t * 0.14, t * 0.24) + n1 * u_warp);
  float waveCoord = p.x * 3.2 + sin(p.y * 2.4 + n1 * 4.5 * u_warp + t * 0.7) * 1.35 + n2 * 2.2;
  float fold = 0.5 + 0.5 * sin(waveCoord);
  float microFold = 0.5 + 0.5 * sin(waveCoord * 2.5 + n2 * 3.0);
  float sheen = pow(fold, 1.6 / max(u_contrast, 0.25));
  float specular = pow(fold * microFold, 3.2);
  vec3 baseSilk = mix(u_colorDeep, u_colorMid, smoothstep(0.15, 0.85, sheen));
  baseSilk = mix(baseSilk, u_colorHighlight, specular * 0.75);
  float filmPhase = fold * 0.85 + n2 * 0.65 + (uv.x - uv.y) * 0.22 + t * 0.04;
  vec3 irid = thinFilmIridescence(filmPhase);
  vec3 col = mix(baseSilk, baseSilk * 0.55 + irid * 0.85, clamp(u_iridescence * (0.35 + 0.65 * sheen), 0.0, 1.0));
  col += u_colorHighlight * specular * 0.32;
  float vig = 1.0 - smoothstep(0.5, 1.5, length(uv * vec2(0.85, 1.0)));
  col *= mix(0.8, 1.05, vig);
  return col;
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
  vec3 color = u_mode < 0.5 ? renderWFNDLASmoke(uv, u_time) : renderIridescenceSilk(uv, u_time);
  float g = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * u_grain;
  color += g;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

const VERT = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

function hexToRgb(hex: string) {
  const num = parseInt(hex.replace('#', ''), 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255] as const;
}

export function NdlaSilk() {
  const { ref, live } = useLiveGl<HTMLDivElement>('0px', true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef(live);
  liveRef.current = live;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = ref.current;
    if (!canvas || !host) return;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    gl.getExtension('OES_standard_derivatives');

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      mode: gl.getUniformLocation(program, 'u_mode'),
      angle: gl.getUniformLocation(program, 'u_angle'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      warp: gl.getUniformLocation(program, 'u_warp'),
      iridescence: gl.getUniformLocation(program, 'u_iridescence'),
      contrast: gl.getUniformLocation(program, 'u_contrast'),
      grain: gl.getUniformLocation(program, 'u_grain'),
      colorDeep: gl.getUniformLocation(program, 'u_colorDeep'),
      colorMid: gl.getUniformLocation(program, 'u_colorMid'),
      colorHighlight: gl.getUniformLocation(program, 'u_colorHighlight'),
    };

    const fit = () => {
      const quality = Math.min(LOCKED.quality, 1.5);
      const dpr = Math.min(window.devicePixelRatio || 1, quality);
      const w = Math.max(1, Math.floor(host.clientWidth * dpr));
      const h = Math.max(1, Math.floor(host.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const watcher = new ResizeObserver(fit);
    watcher.observe(host);
    fit();

    let frame = 0;
    let sim = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!liveRef.current) {
        last = now;
        return;
      }
      const current = LOCKED;
      const dt = Math.min((now - last) * 0.001, 0.1);
      last = now;
      sim += dt * current.speed;
      fit();
      gl.useProgram(program);
      gl.uniform2f(loc.resolution, canvas.width, canvas.height);
      gl.uniform1f(loc.time, sim);
      gl.uniform1f(loc.mode, current.mode);
      gl.uniform1f(loc.angle, (current.angle * Math.PI) / 180);
      gl.uniform1f(loc.scale, current.scale);
      gl.uniform1f(loc.warp, current.warp);
      gl.uniform1f(loc.iridescence, current.iridescence);
      gl.uniform1f(loc.contrast, current.contrast);
      gl.uniform1f(loc.grain, current.grain);
      const deep = hexToRgb(current.colorDeep);
      const mid = hexToRgb(current.colorMid);
      const high = hexToRgb(current.colorHighlight);
      gl.uniform3f(loc.colorDeep, deep[0], deep[1], deep[2]);
      gl.uniform3f(loc.colorMid, mid[0], mid[1], mid[2]);
      gl.uniform3f(loc.colorHighlight, high[0], high[1], high[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
    };
  }, [ref]);

  return (
    <div className="ndla-cover-wash" ref={ref}>
      <canvas ref={canvasRef} />
    </div>
  );
}

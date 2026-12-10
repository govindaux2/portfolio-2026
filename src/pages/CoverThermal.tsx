import { useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useLiveGl } from '../components/gl/useLiveGl';
import { baseVert } from '../components/gl/shaders';

export const COLORS = ['#931558', '#ac0643', '#570026'] as const;

const thermalFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uSpeed;
uniform float uAspect;
uniform float uRibbon;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;

void main() {
  vec2 p = vUv;
  float t = uTime * uSpeed;
  float slide = p.x * uAspect * 0.85 + p.y * 0.55;
  float a = 0.5 + 0.5 * sin(slide * 2.4 - t);
  float b = 0.5 + 0.5 * sin(slide * 1.7 + t * 0.72 + 2.1);
  if (uRibbon > 0.5) {
    vec2 q = vec2(p.x * uAspect, p.y);
    float x0 = 0.5;
    float x1 = max(uAspect - 0.5, x0 + 0.001);
    float spine = clamp(q.x, x0, x1);
    float sd = length(q - vec2(spine, 0.5)) - 0.5;
    float rim = smoothstep(-0.032, -0.014, sd) * smoothstep(-0.004, -0.012, sd);
    float straight = x1 - x0;
    float peri = 2.0 * straight + 3.14159265;
    float s;
    if (q.x > x1) {
      vec2 d = q - vec2(x1, 0.5);
      s = straight + atan(d.x, d.y) * 0.5;
    } else if (q.x < x0) {
      vec2 d = q - vec2(x0, 0.5);
      s = 2.0 * straight + 1.5707963 + atan(-d.x, -d.y) * 0.5;
    } else if (q.y < 0.5) {
      s = straight + 1.5707963 + (x1 - q.x);
    } else {
      s = q.x - x0;
    }
    float phase = fract(s / peri - uTime * 0.18);
    float graze = exp(-pow((phase - 0.5) * 5.5, 2.0));
    vec3 lightB = mix(uB, vec3(1.0), 0.7);
    vec3 ribbon = mix(uC, uA, 0.28);
    ribbon = mix(ribbon, lightB, rim * graze);
    gl_FragColor = vec4(ribbon, 1.0);
    return;
  }

  vec3 col = mix(uA, uB, smoothstep(0.08, 0.92, a));
  col = mix(col, uC, smoothstep(0.18, 0.88, b));
  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToVec(hex: string, out: THREE.Vector3) {
  const n = hex.replace('#', '');
  const v = n.length === 3 ? n.split('').map((c) => c + c).join('') : n;
  out.set(
    parseInt(v.slice(0, 2), 16) / 255,
    parseInt(v.slice(2, 4), 16) / 255,
    parseInt(v.slice(4, 6), 16) / 255,
  );
}

function Wash({
  colors,
  speed,
  ribbon,
}: {
  colors: RefObject<readonly [string, string, string]>;
  speed: RefObject<number>;
  ribbon: RefObject<boolean>;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);
  const c = useMemo(() => new THREE.Vector3(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 0.55 },
      uRibbon: { value: 0 },
      uAspect: { value: 1 },
      uA: { value: new THREE.Vector3(0.576, 0.082, 0.345) },
      uB: { value: new THREE.Vector3(0.675, 0.024, 0.263) },
      uC: { value: new THREE.Vector3(0.341, 0, 0.149) },
    }),
    [],
  );

  useFrame((state) => {
    const m = mat.current;
    const palette = colors.current;
    if (!m || !palette) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uSpeed.value = speed.current ?? 0.55;
    m.uniforms.uRibbon.value = ribbon.current ? 1 : 0;
    m.uniforms.uAspect.value = state.size.width / Math.max(state.size.height, 1);
    hexToVec(palette[0], a);
    hexToVec(palette[1], b);
    hexToVec(palette[2], c);
    (m.uniforms.uA.value as THREE.Vector3).copy(a);
    (m.uniforms.uB.value as THREE.Vector3).copy(b);
    (m.uniforms.uC.value as THREE.Vector3).copy(c);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={baseVert} fragmentShader={thermalFrag} uniforms={uniforms} />
    </mesh>
  );
}

export function ThermalWash({
  colors,
  speed = 0.55,
  ribbon = false,
  className = 'kc-wash',
}: {
  colors: readonly [string, string, string];
  speed?: number;
  ribbon?: boolean;
  className?: string;
}) {
  const { ref, live } = useLiveGl<HTMLDivElement>('0px', true);
  const colorsRef = useRef(colors);
  const speedRef = useRef(speed);
  const ribbonRef = useRef(ribbon);
  colorsRef.current = colors;
  speedRef.current = speed;
  ribbonRef.current = ribbon;

  return (
    <div className={className} ref={ref}>
      <Canvas
        dpr={[1, 1.1]}
        frameloop={live ? 'always' : 'never'}
        gl={{ antialias: false, powerPreference: 'low-power' }}
        orthographic
        camera={{ position: [0, 0, 1] }}
      >
        <Wash colors={colorsRef} speed={speedRef} ribbon={ribbonRef} />
      </Canvas>
    </div>
  );
}

/** Thermal wash for the cover. Palette is the locked selection. */
export function CoverThermal() {
  return <ThermalWash colors={COLORS} />;
}

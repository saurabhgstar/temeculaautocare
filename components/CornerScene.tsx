'use client';
// One corner of a car (wheel, brake, hub, strut, axle), built entirely in code: no model files to download.
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer } from '@react-three/drei';

const V2 = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

function useParts() {
  return useMemo(() => {
    // Tire: cross-section spun around the axle.
    const half = [[1.02, -0.4], [1.08, -0.46], [1.22, -0.5], [1.36, -0.48], [1.46, -0.42], [1.5, -0.33], [1.5, -0.2], [1.455, -0.19], [1.455, -0.14], [1.5, -0.13], [1.5, -0.03], [1.455, -0.025]];
    const tire = new THREE.LatheGeometry(V2([...half, ...half.map(([r, y]) => [r, -y]).reverse()]), 128);

    const barrel = new THREE.LatheGeometry(
      V2([[0.98, -0.42], [1.05, -0.41], [1.04, -0.37], [0.98, -0.33], [0.93, -0.2], [0.93, 0.1], [0.97, 0.3], [1.04, 0.37], [1.055, 0.42], [1.0, 0.43], [0.95, 0.33], [0.9, 0.1], [0.9, -0.2], [0.95, -0.34], [0.98, -0.42]]), 128);

    // Five split spokes.
    const s = new THREE.Shape();
    s.moveTo(-0.115, 0.16); s.bezierCurveTo(-0.1, 0.42, -0.17, 0.62, -0.262, 0.93); s.lineTo(-0.15, 0.965); s.bezierCurveTo(-0.1, 0.74, -0.03, 0.62, 0, 0.5);
    s.bezierCurveTo(0.03, 0.62, 0.1, 0.74, 0.15, 0.965); s.lineTo(0.262, 0.93); s.bezierCurveTo(0.17, 0.62, 0.1, 0.42, 0.115, 0.16); s.closePath();
    const spoke = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.035, bevelSegments: 5, curveSegments: 20 });

    const ring = new THREE.Shape().absarc(0, 0, 0.8, 0, Math.PI * 2, false);
    ring.holes.push(new THREE.Path().absarc(0, 0, 0.4, 0, Math.PI * 2, true));
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 3; j++) {
        const a = (i / 14) * Math.PI * 2 + j * 0.13;
        const r = 0.5 + j * 0.105;
        ring.holes.push(new THREE.Path().absarc(Math.cos(a) * r, Math.sin(a) * r, 0.021, 0, Math.PI * 2, true));
      }
    const plate = new THREE.ExtrudeGeometry(ring, { depth: 0.03, bevelEnabled: false, curveSegments: 72 });

    const cal = new THREE.Shape();
    cal.absarc(0, 0, 0.93, -0.58, 0.58, false);
    cal.absarc(0, 0, 0.52, 0.5, -0.5, true);
    cal.closePath();
    const caliper = new THREE.ExtrudeGeometry(cal, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 32 });

    class Helix extends THREE.Curve<THREE.Vector3> {
      getPoint(t: number, o = new THREE.Vector3()) {
        const a = t * Math.PI * 2 * 6;
        return o.set(Math.cos(a) * 0.25, t * 0.98, Math.sin(a) * 0.25);
      }
    }
    const spring = new THREE.TubeGeometry(new Helix(), 260, 0.042, 12);

    const arm = new THREE.Shape();
    arm.moveTo(-0.1, 0); arm.lineTo(-0.52, -1.15); arm.lineTo(-0.36, -1.22); arm.lineTo(0, -0.42);
    arm.lineTo(0.36, -1.22); arm.lineTo(0.52, -1.15); arm.lineTo(0.1, 0); arm.closePath();
    const controlArm = new THREE.ExtrudeGeometry(arm, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });

    const boot = new THREE.LatheGeometry(
      V2(Array.from({ length: 15 }, (_, i) => [(i % 2 ? 0.15 : 0.2) - i * 0.005, i * 0.032])), 40);
    return { tire, barrel, spoke, plate, caliper, spring, controlArm, boot };
  }, []);
}

const at = (keys: number[], p: number) => {
  const i = Math.min(keys.length - 2, Math.max(0, Math.floor(p)));
  const t = THREE.MathUtils.clamp(p - i, 0, 1);
  return THREE.MathUtils.lerp(keys[i], keys[i + 1], t * t * (3 - 2 * t));
};

// One value per scroll step: hero, diagnostics, quote, repair, back on the road.
const EXPLODE = [0, 1, 0.8, 0.16, 0];
const YAW = [0.62, 1.02, 0.78, 0.66, 0.42];
const SPIN = [0.35, 0, 0, 0.1, 2.6];

function Label({ at: pos, show, children }: { at: [number, number, number]; show: boolean; children: string }) {
  // Mounting one frame late: the first label is lost if it mounts together with the canvas.
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 60); return () => clearTimeout(t); }, []);
  if (!ready) return null;
  return (
    <Html position={pos} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <span className="part-label" data-show={show || undefined}>{children}</span>
    </Html>
  );
}

type SceneProps = { progress: RefObject<number>; labels: boolean; still: boolean; layout: 'side' | 'center' | 'panel' };

function Corner({ progress, labels, still, layout }: SceneProps) {
  const g = useParts();
  const root = useRef<THREE.Group>(null!);
  const wheel = useRef<THREE.Group>(null!);
  const disc = useRef<THREE.Group>(null!);
  const wheelSpin = useRef<THREE.Group>(null!);
  const discSpin = useRef<THREE.Group>(null!);
  const caliper = useRef<THREE.Group>(null!);
  const strut = useRef<THREE.Group>(null!);
  const shaft = useRef<THREE.Group>(null!);
  const p = useRef(progress.current ?? 0);
  const drag = useRef({ yaw: 0, active: false, x: 0 });
  const { gl } = useThree();

  const m = useMemo(() => {
    const std = (color: string, metalness: number, roughness: number) => new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });
    const gloss = (color: string) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.1, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    return {
      rubber: std('#161616', 0, 0.68), alloy: std('#e6e6e6', 0.95, 0.24), steel: std('#b4b4b4', 1, 0.34),
      cast: std('#6a6a6a', 0.7, 0.55), caliper: gloss('#e11e0e'), coil: gloss('#e11e0e'), dark: std('#262626', 0.35, 0.6),
    };
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { drag.current.active = true; drag.current.x = e.clientX; };
    const move = (e: PointerEvent) => {
      if (!drag.current.active) return;
      drag.current.yaw = THREE.MathUtils.clamp(drag.current.yaw + (e.clientX - drag.current.x) * 0.007, -1.1, 0.9);
      drag.current.x = e.clientX;
    };
    const up = () => { drag.current.active = false; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [gl]);

  useFrame(({ viewport }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    p.current = still ? (progress.current ?? 0) : THREE.MathUtils.damp(p.current, progress.current ?? 0, 5, dt);
    if (!drag.current.active) drag.current.yaw = THREE.MathUtils.damp(drag.current.yaw, 0, 1.6, dt);
    const e = at(EXPLODE, p.current);
    wheel.current.position.z = e * 1.75;
    disc.current.position.z = e * 0.55;
    caliper.current.position.set(-e * 0.5, e * 0.12, e * 0.75);
    strut.current.position.set(0, e * 0.35, -e * 0.5);
    shaft.current.position.z = -e * 0.55;
    if (!still) {
      // The wheel and rotor turn together; the caliper stays put, as on a real car.
      const spin = at(SPIN, p.current) * dt;
      wheelSpin.current.rotation.z -= spin;
      discSpin.current.rotation.z -= spin;
    }
    const w = viewport.width;
    const h = viewport.height;
    const beside = layout === 'side';
    root.current.rotation.set(0.1, at(YAW, p.current) + drag.current.yaw, 0);
    // The model always scales to its own box, whatever the screen size.
    const fit = beside ? Math.min(w * 0.5, h * 0.84) : Math.min(w * (layout === 'panel' ? 0.92 : 0.98), h * (layout === 'panel' ? 0.9 : 0.94));
    root.current.scale.setScalar((fit / 4.15) * (1 - e * (beside ? 0.2 : 0.16)));
    root.current.position.set(beside ? w * (0.225 - e * 0.01) : 0, -h * (0.085 + e * 0.01), 0);
  });

  return (
    <group ref={root}>
      <group ref={wheel}><group ref={wheelSpin}>
        <mesh geometry={g.tire} material={m.rubber} rotation-x={Math.PI / 2} />
        <mesh geometry={g.barrel} material={m.alloy} rotation-x={Math.PI / 2} />
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} geometry={g.spoke} material={m.alloy} rotation-z={(i / 5) * Math.PI * 2} position-z={0.24} />
        ))}
        <mesh material={m.alloy} rotation-x={Math.PI / 2} position-z={0.27}><cylinderGeometry args={[0.25, 0.29, 0.17, 48]} /></mesh>
        <mesh material={m.coil} rotation-x={Math.PI / 2} position-z={0.365}><cylinderGeometry args={[0.085, 0.085, 0.03, 32]} /></mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const a = ((i + 0.5) / 5) * Math.PI * 2 + Math.PI / 2;
          return (
            <mesh key={i} material={m.dark} rotation-x={Math.PI / 2} position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.365]}>
              <cylinderGeometry args={[0.032, 0.032, 0.06, 6]} />
            </mesh>
          );
        })}
        {/* Tread blocks */}
        <Tread material={m.rubber} />
        </group>
        <Label at={[0, 1.78, 0]} show={labels}>Tire and wheel</Label>
      </group>

      <group ref={disc}><group ref={discSpin}>
        <mesh geometry={g.plate} material={m.steel} position-z={-0.11} />
        <mesh geometry={g.plate} material={m.steel} position-z={-0.02} />
        <mesh material={m.cast} rotation-x={Math.PI / 2} position-z={0.01}><cylinderGeometry args={[0.36, 0.42, 0.2, 48]} /></mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const a = ((i + 0.5) / 5) * Math.PI * 2 + Math.PI / 2;
          return (
            <mesh key={i} material={m.steel} rotation-x={Math.PI / 2} position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.18]}>
              <cylinderGeometry args={[0.024, 0.024, 0.2, 12]} />
            </mesh>
          );
        })}
        </group>
        <Label at={[0, -1.02, 0]} show={labels}>Brake rotor</Label>
      </group>

      <group ref={caliper}>
        <group rotation-z={Math.PI - 0.35}>
          <mesh geometry={g.caliper} material={m.caliper} position-z={-0.18} />
          {[-0.24, 0.24].map((a) => (
            <mesh key={a} material={m.caliper} rotation-x={Math.PI / 2} position={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.13]}>
              <cylinderGeometry args={[0.115, 0.13, 0.08, 32]} />
            </mesh>
          ))}
        </group>
        <Label at={[-0.3, 1.12, 0]} show={labels}>Brake caliper</Label>
      </group>

      <group ref={strut} position-z={0}>
        <group position={[0, 0.2, -0.62]} rotation-x={-0.07}>
          <mesh material={m.dark} position-y={0.42}><cylinderGeometry args={[0.13, 0.13, 1.0, 32]} /></mesh>
          <mesh material={m.steel} position-y={1.35}><cylinderGeometry args={[0.045, 0.045, 1.0, 20]} /></mesh>
          <mesh material={m.dark} position-y={0.86}><cylinderGeometry args={[0.33, 0.27, 0.05, 40]} /></mesh>
          <mesh geometry={g.spring} material={m.coil} position-y={0.9} />
          <mesh material={m.dark} position-y={1.94}><cylinderGeometry args={[0.25, 0.33, 0.1, 40]} /></mesh>
          <mesh material={m.steel} position-y={2.04}><cylinderGeometry args={[0.12, 0.12, 0.09, 32]} /></mesh>
          <mesh material={m.cast} position={[0, -0.2, 0.12]}><boxGeometry args={[0.26, 0.62, 0.26]} /></mesh>
        </group>
        <Label at={[0, 2.52, -0.6]} show={labels}>Strut and spring</Label>
      </group>

      <group ref={shaft}>
        <mesh material={m.cast} rotation-x={Math.PI / 2} position-z={-0.28}><cylinderGeometry args={[0.25, 0.3, 0.3, 40]} /></mesh>
        <mesh geometry={g.boot} material={m.dark} rotation-x={-Math.PI / 2} position-z={-0.45} />
        <mesh material={m.steel} rotation-x={Math.PI / 2} position-z={-1.35}><cylinderGeometry args={[0.07, 0.07, 1.2, 24]} /></mesh>
        <mesh geometry={g.controlArm} material={m.cast} rotation-x={Math.PI / 2} position={[0, -0.55, -0.4]} />
        <Label at={[0, -0.42, -1.75]} show={labels}>CV axle</Label>
      </group>
    </group>
  );
}

function Tread({ material }: { material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const n = 72;
  useEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < n * 2; i++) {
      const side = i < n ? -1 : 1;
      const a = ((i % n) / n) * Math.PI * 2 + (side > 0 ? Math.PI / n : 0);
      o.position.set(Math.cos(a) * 1.49, Math.sin(a) * 1.49, side * 0.29);
      o.rotation.set(0, 0, a);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, n * 2]} material={material} frustumCulled={false}><boxGeometry args={[0.06, 0.085, 0.2]} /></instancedMesh>;
}

export default function CornerScene({ progress, labels = false, layout = 'side' }: { progress: RefObject<number>; labels?: boolean; layout?: 'side' | 'center' | 'panel' }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={!visible ? 'never' : still ? 'demand' : 'always'}
        camera={{ position: [0, 0.25, 9], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 6]} intensity={2.2} />
        <directionalLight position={[-6, 3, -4]} intensity={4.5} color="#ffffff" />
        <directionalLight position={[6, 1, -5]} intensity={3} />
        <Corner progress={progress} labels={labels} still={still} layout={layout} />
        <Environment resolution={128} frames={1}>
          <color attach="background" args={['#4a4a4a']} />
          <Lightformer form="rect" intensity={5} position={[0, 5, 2]} scale={[8, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={3} position={[-5, 1, 3]} scale={[1.2, 6, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={3} position={[5, 1, 3]} scale={[1.2, 6, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="rect" intensity={1.6} position={[0, 0, 7]} scale={[7, 0.8, 1]} rotation-y={Math.PI} />
        </Environment>
      </Canvas>
    </div>
  );
}

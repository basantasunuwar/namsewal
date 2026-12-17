"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Showpiece Black Forest for the home hero: porcelain stand, chocolate-shaving
 * coat, star-tip cream rosettes with glossy cherries, crumb-textured sponge and
 * a slice pulled out to show the layers. Lit with studio softboxes (built
 * in-scene, no HDR download).
 */

const R = 1.0; // cake radius
const COAT = 0.035; // cream coat thickness
const LAYERS: { h: number; cream: boolean }[] = [
  { h: 0.23, cream: false },
  { h: 0.075, cream: true },
  { h: 0.23, cream: false },
  { h: 0.075, cream: true },
  { h: 0.23, cream: false },
];
const BODY_H = LAYERS.reduce((a, l) => a + l.h, 0);
const TOP_H = 0.05;
const H = BODY_H + TOP_H;
const ROSETTES = 14;
const CUT = ((Math.PI * 2) / ROSETTES) * 1.1;
const SLICE = CUT * 0.96;
const PULL = 0.5;

// ------------------------------------------------------------------ helpers

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutBack = (x: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/** Is angle a (radians) inside the arc [start, start+len], with margin? */
function inArc(a: number, start: number, len: number, margin = 0) {
  const t = (((a - start) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return t >= margin && t <= len - margin;
}

// ----------------------------------------------------------------- textures

function canvasTex(
  draw: (g: CanvasRenderingContext2D, S: number) => void,
  srgb = false,
) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  draw(c.getContext("2d")!, S);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function useMaterials() {
  const mats = useMemo(() => {
    const dots = (
      g: CanvasRenderingContext2D,
      S: number,
      base: string,
      light: string,
      dark: string,
    ) => {
      const r = rng(11);
      g.fillStyle = base;
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 3200; i++) {
        const x = r() * S;
        const y = r() * S;
        const rad = 0.6 + r() * 2.6;
        g.fillStyle = r() > 0.5 ? light : dark;
        g.globalAlpha = 0.35 + r() * 0.6;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    };
    const crumbColor = canvasTex(
      (g, S) => dots(g, S, "#3B1D11", "#6A3C24", "#1B0B05"),
      true,
    );
    const crumbBump = canvasTex((g, S) =>
      dots(g, S, "#808080", "#FFFFFF", "#000000"),
    );
    const creamBump = canvasTex((g, S) => {
      const r = rng(5);
      g.fillStyle = "#808080";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 260; i++) {
        const x = r() * S;
        const y = r() * S;
        const rad = 6 + r() * 26;
        const grad = g.createRadialGradient(x, y, 0, x, y, rad);
        const v = r() > 0.5 ? 255 : 0;
        grad.addColorStop(0, `rgba(${v},${v},${v},0.18)`);
        grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
        g.fillStyle = grad;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    });
    creamBump.repeat.set(3, 3);

    return {
      sponge: new THREE.MeshStandardMaterial({
        map: crumbColor,
        bumpMap: crumbBump,
        bumpScale: 2.5,
        roughness: 0.95,
        side: THREE.DoubleSide,
      }),
      cream: new THREE.MeshPhysicalMaterial({
        color: "#FBF4EA",
        roughness: 0.62,
        sheen: 0.6,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#FFF6EA"),
        bumpMap: creamBump,
        bumpScale: 1.2,
        side: THREE.DoubleSide,
      }),
      shaving: new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        roughness: 0.38,
        clearcoat: 0.35,
        clearcoatRoughness: 0.4,
        side: THREE.DoubleSide,
      }),
      curl: new THREE.MeshPhysicalMaterial({
        color: "#2E170C",
        roughness: 0.3,
        clearcoat: 0.5,
        clearcoatRoughness: 0.3,
        side: THREE.DoubleSide,
      }),
      cherry: new THREE.MeshPhysicalMaterial({
        color: "#6A0710",
        roughness: 0.07,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        specularIntensity: 1,
      }),
      cherryBit: new THREE.MeshPhysicalMaterial({
        color: "#5A0410",
        roughness: 0.15,
        clearcoat: 1,
      }),
      stem: new THREE.MeshStandardMaterial({
        color: "#5E6B2C",
        roughness: 0.6,
      }),
      porcelain: new THREE.MeshPhysicalMaterial({
        color: "#F3EEE7",
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: "#C9A26B",
        metalness: 1,
        roughness: 0.28,
      }),
    };
  }, []);
  return mats;
}
type Mats = ReturnType<typeof useMaterials>;

// ----------------------------------------------------------------- geometry

/** Star-tip piped cream: a lathe "kiss" with twisted ridges. */
function rosetteGeometry() {
  const H0 = 0.17;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const r =
      0.095 * (1 - Math.pow(t, 1.5)) * (1 + 0.22 * Math.sin(t * Math.PI));
    pts.push(new THREE.Vector2(Math.max(r, 0.001), t * H0));
  }
  const g = new THREE.LatheGeometry(pts, 96);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(x, z);
    const h = y / H0;
    const k = 1 + 0.17 * Math.cos(8 * (a + h * 4.2)) * (1 - h * 0.6);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** A small curved chocolate flake. */
function flakeGeometry() {
  const g = new THREE.PlaneGeometry(0.052, 0.026, 6, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, 0.009 * Math.cos((x / 0.052) * Math.PI));
  }
  g.computeVertexNormals();
  return g;
}

/** Plane whose UVs are in world units, so the crumb texture keeps its scale. */
function faceGeometry(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * w * 1.4, uv.getY(i) * h * 1.4);
  return g;
}

const STEM = new THREE.TubeGeometry(
  new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.06, 0),
    new THREE.Vector3(0.01, 0.17, 0),
    new THREE.Vector3(0.07, 0.23, 0.02),
  ),
  12,
  0.0065,
  6,
);
const CHERRY = new THREE.SphereGeometry(0.075, 32, 24);

// --------------------------------------------------------------- animation

function Pop({
  at,
  children,
  ...props
}: { at: number; children: React.ReactNode } & JSX.IntrinsicElements["group"]) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const p = clamp01((clock.elapsedTime - at) / 0.55);
    ref.current.scale.setScalar(p <= 0 ? 0.0001 : easeOutBack(p));
  });
  return (
    <group ref={ref} scale={0.0001} {...props}>
      {children}
    </group>
  );
}

function Drop({ at, children }: { at: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const st = useRef({ y: 1.6, v: 0, done: false });
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    if (clock.elapsedTime < at) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const s = st.current;
    if (s.done) return;
    const d = Math.min(dt, 0.05);
    s.v -= 13 * d;
    s.y += s.v * d;
    if (s.y <= 0) {
      s.y = 0;
      s.v = -s.v * 0.35;
      if (Math.abs(s.v) < 0.35) s.done = true;
    }
    g.position.y = s.y;
  });
  return (
    <group ref={ref} visible={false} position={[0, 1.6, 0]}>
      {children}
    </group>
  );
}

// ------------------------------------------------------------------ pieces

function Cherry({ mats, spin = 0 }: { mats: Mats; spin?: number }) {
  return (
    <group rotation={[0, spin, 0]}>
      <mesh
        geometry={CHERRY}
        material={mats.cherry}
        position={[0, 0.068, 0]}
        scale={[1, 0.92, 1]}
        castShadow
      />
      <mesh geometry={STEM} material={mats.stem} castShadow />
    </group>
  );
}

function Shavings({
  start,
  len,
  mats,
  seed,
}: {
  start: number;
  len: number;
  mats: Mats;
  seed: number;
}) {
  const geo = useMemo(flakeGeometry, []);
  const count = Math.round((len / (Math.PI * 2)) * 6500);
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const r = rng(seed);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const palette = ["#2A140B", "#3A1E10", "#4D2B18", "#1A0B05", "#5E3720"];
    for (let i = 0; i < count; i++) {
      const a = start + 0.015 + r() * (len - 0.03);
      const y = BODY_H * 0.97 * Math.pow(r(), 1.15) + 0.01;
      const rad = R + COAT + 0.006 + r() * 0.012;
      o.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad);
      o.rotation.set(0, 0, 0);
      o.lookAt(Math.sin(a) * 9, y, Math.cos(a) * 9);
      o.rotateZ(r() * Math.PI * 2);
      o.rotateX((r() - 0.5) * 0.9);
      o.scale.set(0.6 + r() * 0.9, 0.5 + r() * 0.7, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(palette[Math.floor(r() * palette.length)]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, start, len, seed]);

  return (
    <instancedMesh
      ref={ref}
      args={[geo, mats.shaving, count]}
      castShadow
      receiveShadow
    />
  );
}

/** Curls and flakes piled in the centre of the top. */
function TopPile({
  start,
  len,
  mats,
  seed,
  maxR,
}: {
  start: number;
  len: number;
  mats: Mats;
  seed: number;
  maxR: number;
}) {
  const flake = useMemo(flakeGeometry, []);
  const curl = useMemo(
    () => new THREE.CylinderGeometry(0.026, 0.026, 0.16, 14, 1, true),
    [],
  );
  const items = useMemo(() => {
    const r = rng(seed);
    const out: {
      p: [number, number, number];
      rot: [number, number, number];
      curl: boolean;
      s: number;
    }[] = [];
    const n = Math.round((len / (Math.PI * 2)) * 150);
    for (let i = 0; i < n; i++) {
      const a = start + 0.05 + r() * (len - 0.1);
      const d = maxR * Math.sqrt(r());
      const isCurl = r() < 0.16 && d < maxR * 0.7;
      out.push({
        p: [
          Math.sin(a) * d,
          (isCurl ? 0.03 : 0.012) + r() * 0.03,
          Math.cos(a) * d,
        ],
        rot: [
          isCurl ? Math.PI / 2 : r() * 0.6,
          r() * Math.PI * 2,
          (r() - 0.5) * 0.5,
        ],
        curl: isCurl,
        s: 0.7 + r() * 0.6,
      });
    }
    return out;
  }, [start, len, seed, maxR]);
  return (
    <group>
      {items.map((it, i) => (
        <mesh
          key={i}
          geometry={it.curl ? curl : flake}
          material={it.curl ? mats.curl : mats.curl}
          position={it.p}
          rotation={it.rot}
          scale={it.s}
          castShadow
        />
      ))}
    </group>
  );
}

/** A wedge of cake between angles [start, start+len], with both cut faces. */
function Section({
  start,
  len,
  mats,
  rosette,
  seed,
  introAt,
}: {
  start: number;
  len: number;
  mats: Mats;
  rosette: THREE.BufferGeometry;
  seed: number;
  introAt: number;
}) {
  const layers = useMemo(() => {
    let y = 0;
    return LAYERS.map((l) => {
      const mid = y + l.h / 2;
      y += l.h;
      return {
        ...l,
        mid,
        geo: new THREE.CylinderGeometry(R, R, l.h, 120, 1, false, start, len),
        face: faceGeometry(R + COAT, l.h),
      };
    });
  }, [start, len]);

  const coat = useMemo(
    () => ({
      side: new THREE.CylinderGeometry(
        R + COAT,
        R + COAT,
        H,
        120,
        1,
        true,
        start,
        len,
      ),
      top: new THREE.CylinderGeometry(
        R + COAT,
        R + COAT,
        TOP_H,
        120,
        1,
        false,
        start,
        len,
      ),
      face: faceGeometry(R + COAT, TOP_H),
    }),
    [start, len],
  );

  // Cherry pieces embedded in the cream layers of each cut face.
  const bits = useMemo(() => {
    const r = rng(seed + 3);
    const out: { face: number; x: number; y: number; s: number }[] = [];
    [0, 1].forEach((face) =>
      layers.forEach((l) => {
        if (!l.cream) return;
        for (let i = 0; i < 5; i++)
          out.push({
            face,
            x: 0.1 + r() * (R - 0.2),
            y: l.mid + (r() - 0.5) * 0.02,
            s: 0.022 + r() * 0.014,
          });
      }),
    );
    return out;
  }, [layers, seed]);

  const rosettes = useMemo(
    () =>
      Array.from({ length: ROSETTES }, (_, k) => (k / ROSETTES) * Math.PI * 2)
        .map((a, k) => ({ a, k }))
        .filter(({ a }) => inArc(a, start, len, 0.1)),
    [start, len],
  );

  const faces = [start, start + len];

  return (
    <group>
      {layers.map((l, i) => (
        <mesh
          key={i}
          geometry={l.geo}
          material={l.cream ? mats.cream : mats.sponge}
          position={[0, l.mid, 0]}
          receiveShadow
        />
      ))}
      <mesh
        geometry={coat.side}
        material={mats.cream}
        position={[0, H / 2, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={coat.top}
        material={mats.cream}
        position={[0, BODY_H + TOP_H / 2, 0]}
        castShadow
        receiveShadow
      />

      {faces.map((theta, fi) => (
        <group key={fi} rotation={[0, theta - Math.PI / 2, 0]}>
          {layers.map((l, i) => (
            <mesh
              key={i}
              geometry={l.face}
              material={l.cream ? mats.cream : mats.sponge}
              position={[(R + COAT) / 2, l.mid, 0]}
              receiveShadow
            />
          ))}
          <mesh
            geometry={coat.face}
            material={mats.cream}
            position={[(R + COAT) / 2, BODY_H + TOP_H / 2, 0]}
          />
          {bits
            .filter((b) => b.face === fi)
            .map((b, i) => (
              <mesh
                key={i}
                material={mats.cherryBit}
                position={[b.x, b.y, 0]}
                scale={[1.3, 0.8, 0.5]}
              >
                <sphereGeometry args={[b.s, 14, 10]} />
              </mesh>
            ))}
        </group>
      ))}

      <Shavings start={start} len={len} mats={mats} seed={seed} />

      <group position={[0, H, 0]}>
        <TopPile
          start={start}
          len={len}
          mats={mats}
          seed={seed + 9}
          maxR={R * 0.55}
        />
        {rosettes.map(({ a, k }, i) => {
          const rr = R * 0.8;
          return (
            <group key={k} position={[Math.sin(a) * rr, 0, Math.cos(a) * rr]}>
              <Pop at={introAt + i * 0.06}>
                <mesh
                  geometry={rosette}
                  material={mats.cream}
                  rotation={[0, a, 0]}
                  castShadow
                  receiveShadow
                />
              </Pop>
              <group position={[0, 0.095, 0]}>
                <Drop at={introAt + 0.7 + i * 0.07}>
                  <Cherry mats={mats} spin={a * 3} />
                </Drop>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function Stand({ mats }: { mats: Mats }) {
  const geo = useMemo(() => {
    const P = R + COAT + 0.52;
    const pts: [number, number][] = [
      [0, -0.92],
      [0.62, -0.92],
      [0.66, -0.9],
      [0.64, -0.86],
      [0.34, -0.8],
      [0.16, -0.66],
      [0.11, -0.42],
      [0.12, -0.26],
      [0.2, -0.16],
      [0.5, -0.1],
      [P - 0.08, -0.07],
      [P, -0.045],
      [P + 0.02, 0.0],
      [P - 0.02, 0.025],
      [P - 0.1, 0.0],
      [0, 0],
    ];
    return new THREE.LatheGeometry(
      pts.map(([x, y]) => new THREE.Vector2(x, y)),
      128,
    );
  }, []);
  const ring = useMemo(
    () => new THREE.TorusGeometry(R + COAT + 0.52, 0.008, 8, 160),
    [],
  );
  return (
    <group>
      <mesh geometry={geo} material={mats.porcelain} castShadow receiveShadow />
      <mesh
        geometry={ring}
        material={mats.gold}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
      />
    </group>
  );
}

/** Slow showcase sway plus a gentle tilt toward the pointer. */
function Showcase({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }, dt) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const goalY = -0.55 + Math.sin(t * 0.22) * 0.5 + pointer.x * 0.25;
    const goalX = -pointer.y * 0.06;
    const k = Math.min(1, dt * 2.5);
    g.rotation.y += (goalY - g.rotation.y) * k;
    g.rotation.x += (goalX - g.rotation.x) * k;
    g.position.y = Math.sin(t * 0.8) * 0.02;
  });
  return (
    <group ref={ref} rotation={[0, -0.55, 0]}>
      {children}
    </group>
  );
}

function Slice({
  mats,
  rosette,
}: {
  mats: Mats;
  rosette: THREE.BufferGeometry;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const p = easeInOut(clamp01((clock.elapsedTime - 2.2) / 1.2));
    ref.current.position.z = p * PULL;
    ref.current.position.y = Math.sin(p * Math.PI) * 0.12;
  });
  return (
    <group ref={ref}>
      <Section
        start={-SLICE / 2}
        len={SLICE}
        mats={mats}
        rosette={rosette}
        seed={41}
        introAt={0.4}
      />
    </group>
  );
}

function FallingBits({ mats }: { mats: Mats }) {
  const items = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: 18 }, (_, i) => ({
      x: r() * 10 - 5,
      y: r() * 8 - 4,
      z: -2.2 - r() * 2.5,
      v: 0.18 + r() * 0.3,
      s: 0.7 + r() * 0.8,
      cherry: i % 3 === 0,
    }));
  }, []);
  const flake = useMemo(flakeGeometry, []);
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  useFrame((_, dt) => {
    items.forEach((it, i) => {
      const o = refs.current[i];
      if (!o) return;
      o.position.y -= it.v * dt;
      o.rotation.x += dt * it.v * 1.4;
      o.rotation.y += dt * it.v;
      if (o.position.y < -4) o.position.y = 4;
    });
  });
  return (
    <group>
      {items.map((it, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[it.x, it.y, it.z]}
          scale={it.s * (it.cherry ? 1 : 2.2)}
        >
          {it.cherry ? (
            <Cherry mats={mats} />
          ) : (
            <mesh geometry={flake} material={mats.curl} />
          )}
        </group>
      ))}
    </group>
  );
}

function Scene() {
  const mats = useMaterials();
  const rosette = useMemo(rosetteGeometry, []);
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#FFE9D2"
          position={[0, 5, 1]}
          scale={[8, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF4E6"
          position={[-5, 1.5, 3]}
          scale={[2.5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#F3B27A"
          position={[5, 1, -2]}
          scale={[2, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#FFFFFF"
          position={[2, 3, 5]}
          scale={1.5}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.15} />
      <directionalLight
        position={[-2.5, 6, 3.5]}
        intensity={1.6}
        color="#FFF1DE"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <spotLight
        position={[4, 3, -3]}
        angle={0.5}
        penumbra={1}
        intensity={25}
        color="#FFB070"
      />

      <FallingBits mats={mats} />

      <group position={[0, -0.12, 0]}>
        <Showcase>
          <Stand mats={mats} />
          <Section
            start={CUT / 2}
            len={Math.PI * 2 - CUT}
            mats={mats}
            rosette={rosette}
            seed={7}
            introAt={0.35}
          />
          <Slice mats={mats} rosette={rosette} />
        </Showcase>
        <ContactShadows
          position={[0, -0.93, 0]}
          opacity={0.6}
          blur={2.4}
          far={2}
          scale={5}
          resolution={512}
          color="#000000"
        />
      </group>
    </>
  );
}

export default function HeroCake3D({
  active = true,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <Canvas
      className={className}
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows
      camera={{ position: [0, 2.05, 6.5], fov: 33 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl, camera }) => {
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, -0.12, 0);
      }}
    >
      <Scene />
    </Canvas>
  );
}

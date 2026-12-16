"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  FILLINGS,
  SPONGES,
  type CakeConfig,
  type Shape,
  type Topping,
  type Weight,
} from "@/data/builder";

const TIER_H = 0.9;
const LAYERS = [0.26, 0.06, 0.26, 0.06, 0.26]; // sponge / filling alternating
const RADIUS: Record<Weight, number> = { 1: 1, 2: 1.12, 3: 1.25, 5: 1.42 };
const CUT = Math.PI / 3; // wedge removed from round cakes to show the inside

type Pt = [number, number];

// ---------------------------------------------------------------- geometry

function heartPoints(r: number, n = 96): Pt[] {
  const raw: Pt[] = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    return [x, y];
  });
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const s = (r * 1.15) / 16;
  return raw.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
}

function layerGeometry(shape: Shape, r: number, h: number, cut: boolean) {
  if (shape === "square") return new THREE.BoxGeometry(r * 1.8, h, r * 1.8);
  if (shape === "heart") {
    const s = new THREE.Shape(
      heartPoints(r).map(([x, y]) => new THREE.Vector2(x, y)),
    );
    const g = new THREE.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 4,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -h / 2, 0);
    return g;
  }
  return new THREE.CylinderGeometry(
    r,
    r,
    h,
    72,
    1,
    false,
    cut ? CUT / 2 : 0,
    cut ? Math.PI * 2 - CUT : Math.PI * 2,
  );
}

/** Points around the top edge, as [x, z], for piping and collars. */
function perimeter(shape: Shape, r: number, n: number, cut: boolean): Pt[] {
  if (shape === "square") {
    const s = r * 0.9;
    return Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 4;
      const side = Math.floor(t);
      const f = (t - side) * 2 - 1;
      return (
        [
          [f * s, s],
          [s, -f * s],
          [-f * s, -s],
          [-s, f * s],
        ] as Pt[]
      )[side];
    });
  }
  if (shape === "heart") {
    const pts = heartPoints(r, n);
    return pts.map(([x, y]) => [x, -y]);
  }
  return Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2)
    .filter(
      (a) => !cut || (a > CUT / 2 + 0.08 && a < Math.PI * 2 - CUT / 2 - 0.08),
    )
    .map((a) => [Math.sin(a) * r, Math.cos(a) * r] as Pt);
}

// ---------------------------------------------------------------- materials

function useLerpedColor(target: string) {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: target, roughness: 0.55 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const goal = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    goal.set(target);
  }, [target, goal]);
  useFrame((_, dt) => {
    mat.color.lerp(goal, Math.min(1, dt * 6));
  });
  return mat;
}

// ---------------------------------------------------------------- tier

function Tier({
  shape,
  r,
  y,
  sponge,
  filling,
  frosting,
  cut,
  piping,
}: {
  shape: Shape;
  r: number;
  y: number;
  sponge: string;
  filling: string;
  frosting: string;
  cut: boolean;
  piping: boolean;
}) {
  const naked = frosting === "naked";
  const showCut = cut && shape === "round";
  const spongeMat = useLerpedColor(sponge);
  const fillMat = useLerpedColor(filling);
  const frostMat = useLerpedColor(naked ? "#FBF3E6" : frosting);

  const layers = useMemo(() => {
    let acc = 0;
    return LAYERS.map((h, i) => {
      const isFill = i % 2 === 1;
      const lr = isFill && naked ? r + 0.025 : r;
      const geo = layerGeometry(shape, lr, h, showCut);
      const mid = acc + h / 2;
      acc += h;
      return { geo, h, mid, isFill, lr };
    });
  }, [shape, r, naked, showCut]);

  const shell = useMemo(() => {
    if (naked) return null;
    if (shape === "round") {
      const start = showCut ? CUT / 2 : 0;
      const len = showCut ? Math.PI * 2 - CUT : Math.PI * 2;
      return {
        side: new THREE.CylinderGeometry(
          r + 0.04,
          r + 0.04,
          TIER_H + 0.02,
          72,
          1,
          true,
          start,
          len,
        ),
        top: new THREE.CylinderGeometry(
          r + 0.04,
          r + 0.04,
          0.05,
          72,
          1,
          false,
          start,
          len,
        ),
      };
    }
    return {
      side: layerGeometry(shape, r + 0.04, TIER_H + 0.06, false),
      top: null,
    };
  }, [naked, shape, r, showCut]);

  const dollops = useMemo(
    () =>
      piping && !naked
        ? perimeter(
            shape,
            r * (shape === "square" ? 1 : 0.94),
            shape === "heart" ? 40 : 34,
            showCut,
          )
        : [],
    [piping, naked, shape, r, showCut],
  );
  const border = useMemo(
    () =>
      !naked
        ? perimeter(shape, r + 0.05, shape === "heart" ? 44 : 40, showCut)
        : [],
    [naked, shape, r, showCut],
  );

  const faces = showCut ? [CUT / 2, Math.PI * 2 - CUT / 2] : [];

  return (
    <group position={[0, y, 0]}>
      {layers.map((l, i) => (
        <group key={i} position={[0, l.mid, 0]}>
          <mesh
            geometry={l.geo}
            material={l.isFill ? fillMat : spongeMat}
            castShadow
            receiveShadow
          />
          {faces.map((theta) => (
            <mesh
              key={theta}
              position={[
                (Math.sin(theta) * l.lr) / 2,
                0,
                (Math.cos(theta) * l.lr) / 2,
              ]}
              rotation={[0, theta - Math.PI / 2, 0]}
              material={l.isFill ? fillMat : spongeMat}
            >
              <planeGeometry args={[l.lr, l.h]} />
            </mesh>
          ))}
        </group>
      ))}

      {shell && (
        <>
          <mesh
            geometry={shell.side}
            material={frostMat}
            position={[0, TIER_H / 2, 0]}
            castShadow
          />
          {shell.top && (
            <mesh
              geometry={shell.top}
              material={frostMat}
              position={[0, TIER_H + 0.02, 0]}
            />
          )}
        </>
      )}

      {dollops.map(([x, z], i) => (
        <mesh
          key={`d${i}`}
          position={[x, TIER_H + 0.06, z]}
          scale={[1, 0.85, 1]}
          material={frostMat}
        >
          <sphereGeometry args={[0.075, 12, 10]} />
        </mesh>
      ))}
      {border.map(([x, z], i) => (
        <mesh
          key={`b${i}`}
          position={[x, 0.04, z]}
          scale={[1, 0.7, 1]}
          material={frostMat}
        >
          <sphereGeometry args={[0.06, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- toppings

const SPRINKLE = [
  "#F2C4D0",
  "#BFD8F0",
  "#F5D76E",
  "#B5C99A",
  "#FFF8F0",
  "#C8B6E2",
  "#B3261E",
];
const hash = (s: string) => {
  let a = 7;
  for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) >>> 0;
  return a;
};

function Dropper({
  children,
  drop,
  x,
  z,
}: {
  children: React.ReactNode;
  drop: boolean;
  x: number;
  z: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const s = useRef({
    y: drop ? 1.6 + Math.random() * 0.8 : 0,
    v: 0,
    done: !drop,
  });
  useFrame((_, dt) => {
    const st = s.current;
    if (st.done || !ref.current) return;
    st.v -= 14 * Math.min(dt, 0.05);
    st.y += st.v * Math.min(dt, 0.05);
    if (st.y <= 0) {
      st.y = 0;
      st.v = -st.v * 0.32;
      if (Math.abs(st.v) < 0.4) st.done = true;
    }
    ref.current.position.y = st.y;
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={ref} position={[0, s.current.y, 0]}>
        {children}
      </group>
    </group>
  );
}

function ToppingMesh({ t }: { t: Topping }) {
  const h = hash(t.id);
  const flame = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!flame.current) return;
    const k = 1 + Math.sin(clock.elapsedTime * 18 + h) * 0.12;
    flame.current.scale.set(k, 1.7 * k, k);
  });

  switch (t.kind) {
    case "cherries":
      return (
        <group rotation={[0, t.rot, 0]}>
          <mesh position={[0, 0.07, 0]} castShadow>
            <sphereGeometry args={[0.08, 24, 20]} />
            <meshPhysicalMaterial
              color="#7A0F0B"
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
          <mesh position={[0.03, 0.2, 0]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.006, 0.008, 0.18, 6]} />
            <meshStandardMaterial color="#4B5A2A" />
          </mesh>
        </group>
      );
    case "shavings":
      return (
        <mesh
          position={[0, 0.02, 0]}
          rotation={[0.3 * (h % 3), t.rot, 0.2]}
          castShadow
        >
          <boxGeometry args={[0.11, 0.018, 0.04]} />
          <meshStandardMaterial
            color={h % 3 === 0 ? "#4A2C1C" : "#24150E"}
            roughness={0.4}
          />
        </mesh>
      );
    case "sprinkles":
      return (
        <mesh position={[0, 0.015, 0]} rotation={[0, t.rot, Math.PI / 2]}>
          <capsuleGeometry args={[0.012, 0.045, 2, 6]} />
          <meshStandardMaterial
            color={SPRINKLE[h % SPRINKLE.length]}
            roughness={0.35}
          />
        </mesh>
      );
    case "fruits":
      return h % 3 === 0 ? (
        <group rotation={[0, t.rot, 0]}>
          <mesh position={[0, 0.07, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.07, 0.14, 16]} />
            <meshPhysicalMaterial
              color="#C8102E"
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <coneGeometry args={[0.06, 0.03, 6]} />
            <meshStandardMaterial color="#3E7B27" />
          </mesh>
        </group>
      ) : h % 3 === 1 ? (
        <mesh position={[0, 0.03, 0]} rotation={[1.2, t.rot, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.025, 20]} />
          <meshStandardMaterial color="#7CB342" roughness={0.5} />
        </mesh>
      ) : (
        <mesh position={[0, 0.045, 0]} castShadow>
          <sphereGeometry args={[0.045, 16, 12]} />
          <meshPhysicalMaterial
            color="#283593"
            roughness={0.25}
            clearcoat={0.5}
          />
        </mesh>
      );
    case "macarons": {
      const c = ["#F2C4D0", "#B5C99A", "#C8B6E2", "#F5D76E"][h % 4];
      return (
        <group position={[0, 0.06, 0]} rotation={[0.9, t.rot, 0]}>
          <mesh position={[0, 0.03, 0]} scale={[1, 0.45, 1]} castShadow>
            <sphereGeometry args={[0.1, 20, 14]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.085, 0.085, 0.03, 20]} />
            <meshStandardMaterial color="#FFF8F0" />
          </mesh>
          <mesh position={[0, -0.03, 0]} scale={[1, 0.45, 1]}>
            <sphereGeometry args={[0.1, 20, 14]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
        </group>
      );
    }
    case "candles": {
      const c = ["#F2C4D0", "#BFD8F0", "#F5D76E", "#FFF8F0"][h % 4];
      return (
        <group>
          <mesh position={[0, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.34, 10]} />
            <meshStandardMaterial color={c} roughness={0.4} />
          </mesh>
          <mesh ref={flame} position={[0, 0.39, 0]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshBasicMaterial color="#FFB347" toneMapped={false} />
          </mesh>
        </group>
      );
    }
    default:
      return null;
  }
}

function Collar({
  shape,
  r,
  height,
  cut,
}: {
  shape: Shape;
  r: number;
  height: number;
  cut: boolean;
}) {
  const pts = useMemo(
    () =>
      perimeter(
        shape,
        r + 0.07,
        shape === "heart" ? 46 : 38,
        cut && shape === "round",
      ),
    [shape, r, cut],
  );
  return (
    <group>
      {pts.map(([x, z], i) => {
        const tilt = ((i * 53) % 10) / 60 - 0.08;
        const hgt = height + (((i * 37) % 10) / 10) * 0.22;
        return (
          <mesh
            key={i}
            position={[x, hgt / 2 - 0.02, z]}
            rotation={[tilt, Math.atan2(x, z), 0]}
            castShadow
          >
            <boxGeometry args={[0.17, hgt, 0.018]} />
            <meshStandardMaterial
              color={i % 4 === 0 ? "#3A2418" : "#1F120B"}
              roughness={0.35}
              metalness={0.05}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------------- cake

type View = Pick<
  CakeConfig,
  "shape" | "tiers" | "weight" | "sponge" | "filling" | "frosting" | "toppings"
>;

function Cake({
  config,
  cut,
  dropAll,
}: {
  config: View;
  cut: boolean;
  dropAll: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const pulse = useRef(1);
  const baseR = RADIUS[config.weight] ?? 1;
  const sponge =
    SPONGES.find((s) => s.id === config.sponge)?.color ?? "#EED7BC";
  const filling =
    FILLINGS.find((f) => f.id === config.filling)?.color ?? "#FFF8F0";
  const tiers = Array.from({ length: config.tiers }, (_, i) => ({
    r: baseR * (1 - i * 0.27),
    y: i * TIER_H,
  }));
  const top = tiers[tiers.length - 1];
  const topY = top.y + TIER_H + 0.04;
  const spread =
    config.shape === "heart" ? 0.55 : config.shape === "square" ? 0.8 : 0.78;

  // Toppings present at mount sit still (unless dropAll); later ones drop in.
  const seen = useRef<Set<string> | null>(null);
  if (seen.current === null)
    seen.current = new Set(dropAll ? [] : config.toppings.map((t) => t.id));
  const known = seen.current;
  useEffect(() => {
    config.toppings.forEach((t) => known.add(t.id));
  }, [config.toppings, known]);

  useEffect(() => {
    pulse.current = 0.86;
  }, [config.shape, config.tiers, config.weight]);

  useFrame((_, dt) => {
    if (!group.current) return;
    pulse.current += (1 - pulse.current) * Math.min(1, dt * 7);
    const wobble = 1 + (1 - pulse.current) * 0.4;
    group.current.scale.set(
      pulse.current * wobble,
      pulse.current,
      pulse.current * wobble,
    );
  });

  const cutShown = cut && config.tiers === 1;

  return (
    <group ref={group} position={[0, -(config.tiers * TIER_H) / 2 + 0.05, 0]}>
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <cylinderGeometry args={[baseR + 0.35, baseR + 0.38, 0.06, 64]} />
        <meshStandardMaterial
          color="#E9DCC6"
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>
      {tiers.map((t, i) => (
        <Tier
          key={i}
          shape={config.shape}
          r={t.r}
          y={t.y}
          sponge={sponge}
          filling={filling}
          frosting={config.frosting}
          cut={cutShown}
          piping={i === tiers.length - 1}
        />
      ))}
      {config.toppings.some((t) => t.kind === "collar") && (
        <group position={[0, top.y, 0]}>
          <Collar
            shape={config.shape}
            r={top.r}
            height={TIER_H}
            cut={cutShown}
          />
        </group>
      )}
      <group position={[0, topY, 0]}>
        {config.toppings
          .filter((t) => t.kind !== "collar")
          .map((t) => {
            const isNew = !known.has(t.id);
            let x = t.x * top.r * spread;
            let z = t.z * top.r * spread;
            if (
              cutShown &&
              z > 0 &&
              Math.abs(Math.atan2(x, z)) < CUT / 2 + 0.1
            ) {
              z = -z; // keep toppings off the missing slice
              x = -x;
            }
            return (
              <Dropper
                key={t.id}
                drop={isNew}
                x={x}
                z={config.shape === "heart" ? z - top.r * 0.1 : z}
              >
                <ToppingMesh t={t} />
              </Dropper>
            );
          })}
      </group>
    </group>
  );
}

/** Eases the camera in/out so bigger cakes always fit the frame. */
function Rig({
  controlled,
  tiers,
  weight,
}: {
  controlled: boolean;
  tiers: number;
  weight: number;
}) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    const dist = 5 + (tiers - 1) * 1.1 + (weight - 1) * 0.25;
    const len = camera.position.length();
    camera.position.setLength(len + (dist - len) * Math.min(1, dt * 3));
    if (!controlled) camera.lookAt(0, 0.1, 0);
  });
  return null;
}

function Spinner({
  children,
  speed,
}: {
  children: React.ReactNode;
  speed: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });
  return <group ref={ref}>{children}</group>;
}

/** Cherries and chocolate curls drifting down behind the hero cake. */
function FallingBits({ count = 26 }: { count?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.sin(i * 12.9898) * 0.5 + 0.5) * 9 - 4.5,
        z: -1.5 - ((i * 7) % 5) * 0.6,
        y: (((i * 31) % 100) / 100) * 8 - 4,
        s: 0.4 + ((i * 17) % 10) / 15,
        v: 0.25 + ((i * 13) % 10) / 25,
        cherry: i % 3 === 0,
      })),
    [count],
  );
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  useFrame((_, dt) => {
    items.forEach((it, i) => {
      const o = refs.current[i];
      if (!o) return;
      o.position.y -= it.v * dt;
      o.rotation.x += dt * it.v;
      o.rotation.z += dt * it.v * 0.6;
      if (o.position.y < -4) o.position.y = 4;
    });
  });
  return (
    <group>
      {items.map((it, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[it.x, it.y, it.z]}
          scale={it.s}
        >
          {it.cherry ? (
            <sphereGeometry args={[0.09, 16, 12]} />
          ) : (
            <boxGeometry args={[0.16, 0.02, 0.06]} />
          )}
          {it.cherry ? (
            <meshPhysicalMaterial
              color="#8E1B15"
              roughness={0.15}
              clearcoat={1}
            />
          ) : (
            <meshStandardMaterial color="#3A2418" roughness={0.4} />
          )}
        </mesh>
      ))}
    </group>
  );
}

export type Cake3DProps = {
  config: View;
  autoRotate?: boolean;
  interactive?: boolean;
  cut?: boolean;
  hero?: boolean;
  dropAll?: boolean;
  active?: boolean;
  preserve?: boolean;
  onCanvas?: (canvas: HTMLCanvasElement) => void;
  className?: string;
};

export default function Cake3D({
  config,
  autoRotate = true,
  interactive = false,
  cut = false,
  hero = false,
  dropAll = false,
  active = true,
  preserve = false,
  onCanvas,
  className,
}: Cake3DProps) {
  return (
    <Canvas
      className={className}
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows
      camera={{ position: [0, 1.8, 4.8], fov: 36 }}
      gl={{ antialias: true, preserveDrawingBuffer: preserve, alpha: true }}
      onCreated={({ gl }) => onCanvas?.(gl.domElement)}
    >
      <hemisphereLight args={["#FFE9D2", "#3A2418", 0.9]} />
      <directionalLight
        position={[3, 6, 4]}
        intensity={2.6}
        color="#FFF1DC"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[-4, 2.5, -3]}
        intensity={1.4}
        color="#D4A373"
      />
      <pointLight
        position={[0, 1.2, 2.6]}
        intensity={4}
        color="#FFB070"
        distance={8}
      />

      {hero && <FallingBits />}

      {interactive ? (
        <>
          <Cake config={config} cut={cut} dropAll={dropAll} />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            autoRotate={autoRotate}
            autoRotateSpeed={1.2}
            minPolarAngle={0.5}
            maxPolarAngle={1.45}
            target={[0, 0.1, 0]}
          />
        </>
      ) : (
        <Spinner speed={autoRotate ? 0.35 : 0}>
          <Cake config={config} cut={cut} dropAll={dropAll} />
        </Spinner>
      )}
      <Rig
        controlled={interactive}
        tiers={config.tiers}
        weight={config.weight}
      />
      <ContactShadows
        position={[0, -(config.tiers * TIER_H) / 2 - 0.02, 0]}
        opacity={0.55}
        blur={2.6}
        far={4}
        scale={8}
        resolution={512}
        color="#000000"
      />
    </Canvas>
  );
}

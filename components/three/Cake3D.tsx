"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
  Text,
} from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  FILLINGS,
  SPONGES,
  pipeable,
  type CakeConfig,
  type Shape,
  type Topping,
  type Weight,
} from "@/data/builder";

const TIER_H = 0.9;
const LAYERS = [0.26, 0.06, 0.26, 0.06, 0.26]; // sponge / filling alternating
const RADIUS: Record<Weight, number> = {
  0.5: 0.78,
  1: 1,
  2: 1.12,
  3: 1.25,
  4: 1.34,
  5: 1.42,
};
const CUT = Math.PI / 3; // wedge removed from round cakes to show the inside
const COAT = 0.04; // frosting thickness
const EDGE = 0.06; // rounded top edge of the frosting
const STAND_Y = 0.62; // the cake stand lifts the cake off the table

type Pt = [number, number];

// ------------------------------------------------------------------ helpers

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const hash = (s: string) => {
  let a = 7;
  for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) >>> 0;
  return a;
};

function luminance(hex: string) {
  const c = new THREE.Color(hex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

// ----------------------------------------------------------------- textures

function canvasTex(
  draw: (g: CanvasRenderingContext2D, S: number) => void,
  srgb = false,
  S = 256,
) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  draw(c.getContext("2d")!, S);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function dots(
  g: CanvasRenderingContext2D,
  S: number,
  base: string,
  light: string,
  dark: string,
  n = 3400,
) {
  const r = rng(11);
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) {
    const rad = 0.5 + r() * 2.4;
    g.fillStyle = r() > 0.45 ? light : dark;
    g.globalAlpha = 0.25 + r() * 0.6;
    g.beginPath();
    g.arc(r() * S, r() * S, rad, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Shared textures, made once on first use (needs `document`). */
let TEX: ReturnType<typeof makeTextures> | null = null;
function makeTextures() {
  // Light crumb, multiplied by the sponge colour, so one texture tints all.
  const crumb = canvasTex(
    (g, S) => dots(g, S, "#EDEDED", "#FFFFFF", "#A8A8A8", 5200),
    true,
  );
  const crumbBump = canvasTex((g, S) =>
    dots(g, S, "#808080", "#FFFFFF", "#000000", 5200),
  );
  // Soft palette-knife strokes for the frosting.
  const cream = canvasTex((g, S) => {
    const r = rng(5);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 240; i++) {
      const x = r() * S;
      const y = r() * S;
      const rad = 8 + r() * 30;
      const grad = g.createRadialGradient(x, y, 0, x, y, rad);
      const v = r() > 0.5 ? 255 : 0;
      grad.addColorStop(0, `rgba(${v},${v},${v},0.16)`);
      grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = grad;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.globalAlpha = 0.07;
    for (let i = 0; i < 40; i++) {
      g.fillStyle = r() > 0.5 ? "#fff" : "#000";
      g.fillRect(0, r() * S, S, 1 + r() * 3);
    }
    g.globalAlpha = 1;
  });
  cream.repeat.set(3, 2);
  const kiwi = canvasTex(
    (g, S) => {
      const c = S / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c);
      grad.addColorStop(0, "#F4F1C8");
      grad.addColorStop(0.22, "#E3E79A");
      grad.addColorStop(0.3, "#8DBB3A");
      grad.addColorStop(0.9, "#6FA52A");
      grad.addColorStop(0.96, "#8A6A2E");
      grad.addColorStop(1, "#5A4020");
      g.fillStyle = grad;
      g.fillRect(0, 0, S, S);
      g.strokeStyle = "rgba(255,255,240,0.25)";
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        g.beginPath();
        g.moveTo(c + Math.cos(a) * S * 0.12, c + Math.sin(a) * S * 0.12);
        g.lineTo(c + Math.cos(a) * S * 0.44, c + Math.sin(a) * S * 0.44);
        g.stroke();
      }
      const r = rng(3);
      g.fillStyle = "#1A1208";
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 + r() * 0.05;
        const d = S * (0.17 + r() * 0.06);
        g.beginPath();
        g.ellipse(
          c + Math.cos(a) * d,
          c + Math.sin(a) * d,
          2.4,
          1.2,
          a,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    },
    true,
    128,
  );
  const stripes = canvasTex(
    (g, S) => {
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, S, S);
      g.fillStyle = "#BDBDBD";
      for (let i = -S; i < S * 2; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 14, 0);
        g.lineTo(i + 14 + S * 0.6, S);
        g.lineTo(i + S * 0.6, S);
        g.fill();
      }
    },
    true,
    128,
  );
  const glow = canvasTex(
    (g, S) => {
      const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      grad.addColorStop(0, "rgba(255,210,140,0.9)");
      grad.addColorStop(0.35, "rgba(255,150,60,0.3)");
      grad.addColorStop(1, "rgba(255,120,40,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, S, S);
    },
    true,
    128,
  );
  return { crumb, crumbBump, cream, kiwi, stripes, glow };
}
const textures = () => (TEX ??= makeTextures());

// ----------------------------------------------------------------- geometry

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

/**
 * Texture coordinates in real units (one tile per `T`), so the crumb keeps
 * its size on tall sides, thin layers and caps alike instead of stretching.
 */
function worldUV<G extends THREE.BufferGeometry>(g: G, T = 0.5): G {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    if (Math.abs(n.getY(i)) > 0.7) {
      uv[i * 2] = x / T;
      uv[i * 2 + 1] = z / T;
    } else {
      uv[i * 2] = (Math.atan2(x, z) * Math.hypot(x, z)) / T;
      uv[i * 2 + 1] = y / T;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Flat cut face: UVs straight from its local x/y. */
function facePlane(w: number, h: number, T = 0.5) {
  const g = new THREE.PlaneGeometry(w, h);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / T, p.getY(i) / T);
  return g;
}

const heartShape = (r: number) =>
  new THREE.Shape(heartPoints(r).map(([x, y]) => new THREE.Vector2(x, y)));

function layerGeometry(shape: Shape, r: number, h: number, cut: boolean) {
  if (shape === "square") return new THREE.BoxGeometry(r * 1.8, h, r * 1.8);
  if (shape === "heart") {
    const g = new THREE.ExtrudeGeometry(heartShape(r), {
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
    96,
    1,
    false,
    cut ? CUT / 2 : 0,
    cut ? Math.PI * 2 - CUT : Math.PI * 2,
  );
}

/** Radial profile of the round frosting: side, soft rounded edge, top. */
function shellProfile(r: number) {
  const R = r + COAT;
  const top = TIER_H + COAT;
  const pts: THREE.Vector2[] = [new THREE.Vector2(R, 0)];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        R - EDGE + Math.cos(a) * EDGE,
        top - EDGE + Math.sin(a) * EDGE,
      ),
    );
  }
  pts.push(new THREE.Vector2(0.001, top));
  return pts;
}

/** Frosting seen edge-on at the cut: the region between sponge and shell. */
function cutFace(r: number) {
  const prof = shellProfile(r);
  const s = new THREE.Shape();
  s.moveTo(r, 0);
  prof.forEach((p) => s.lineTo(p.x, p.y));
  s.lineTo(0, TIER_H + COAT);
  s.lineTo(0, TIER_H);
  s.lineTo(r, TIER_H);
  s.closePath();
  return new THREE.ShapeGeometry(s, 4);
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

/** Star-tip piped cream: a lathe "kiss" with twisted ridges. */
let ROSETTE: THREE.LatheGeometry | null = null;
function rosette() {
  if (ROSETTE) return ROSETTE;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const r = 0.08 * Math.pow(Math.sin(((1 - t) * Math.PI) / 2), 0.7);
    pts.push(new THREE.Vector2(Math.max(r, 0.0005), t * 0.12));
  }
  const g = new THREE.LatheGeometry(pts, 48);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 1 + 0.14 * Math.cos(8 * (Math.atan2(x, z) + y * 22));
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return (ROSETTE = g);
}

/** A ring of piped rosettes, instanced (one draw call). */
function Piping({
  pts,
  y,
  scale,
  material,
}: {
  pts: Pt[];
  y: number;
  scale: [number, number, number];
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const [sx, sy, sz] = scale;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    pts.forEach(([x, z], i) => {
      o.position.set(x, y, z);
      o.rotation.set(0, Math.atan2(x, z) + i * 0.7, 0);
      o.scale.set(sx, sy, sz);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [pts, y, sx, sy, sz]);
  return (
    <instancedMesh
      key={pts.length}
      ref={ref}
      args={[rosette(), material, pts.length]}
      receiveShadow
    />
  );
}

// ---------------------------------------------------------------- materials

function useLerped<M extends THREE.MeshStandardMaterial>(
  make: () => M,
  target: string,
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mat = useMemo(make, []);
  const goal = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    goal.set(target);
  }, [target, goal]);
  useFrame((_, dt) => {
    mat.color.lerp(goal, Math.min(1, dt * 6));
  });
  return mat;
}

function useTierMaterials(sponge: string, filling: string, frosting: string) {
  const t = textures();
  const spongeMat = useLerped(
    () =>
      new THREE.MeshStandardMaterial({
        color: sponge,
        map: t.crumb,
        bumpMap: t.crumbBump,
        bumpScale: 1.3,
        roughness: 0.95,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      }),
    sponge,
  );
  const fillMat = useLerped(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: filling,
        roughness: 0.42,
        sheen: 0.5,
        sheenColor: new THREE.Color("#FFF6EA"),
        bumpMap: t.cream,
        bumpScale: 0.6,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      }),
    filling,
  );
  const frostMat = useLerped(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: frosting,
        roughness: 0.5,
        sheen: 0.55,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#FFF8EE"),
        clearcoat: 0.12,
        clearcoatRoughness: 0.6,
        bumpMap: t.cream,
        bumpScale: 0.9,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      }),
    frosting,
  );
  return { spongeMat, fillMat, frostMat };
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
  const { spongeMat, fillMat, frostMat } = useTierMaterials(
    sponge,
    filling,
    naked ? "#FBF3E6" : frosting,
  );

  const layers = useMemo(() => {
    let acc = 0;
    return LAYERS.map((h, i) => {
      const isFill = i % 2 === 1;
      const lr = isFill && naked ? r + 0.02 : r;
      const geo = worldUV(layerGeometry(shape, lr, h, showCut));
      const face = facePlane(lr, h);
      const mid = acc + h / 2;
      acc += h;
      return { geo, face, h, mid, isFill, lr };
    });
  }, [shape, r, naked, showCut]);

  const shell = useMemo(() => {
    if (naked || shape === "square") return null; // square: RoundedBox
    if (shape === "round") {
      const start = showCut ? CUT / 2 : 0;
      const len = showCut ? Math.PI * 2 - CUT : Math.PI * 2;
      return new THREE.LatheGeometry(shellProfile(r), 128, start, len);
    }
    const b = EDGE;
    const g = new THREE.ExtrudeGeometry(heartShape(r + COAT - b), {
      depth: TIER_H + COAT - b * 2,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 5,
      curveSegments: 10,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, b, 0);
    return worldUV(g, 0.9);
  }, [naked, shape, r, showCut]);

  const face = useMemo(
    () => (showCut && !naked ? cutFace(r) : null),
    [showCut, naked, r],
  );

  const top = useMemo(
    () =>
      piping && !naked
        ? perimeter(
            shape,
            r * (shape === "square" ? 0.98 : 0.88),
            shape === "heart" ? 34 : 30,
            showCut,
          )
        : [],
    [piping, naked, shape, r, showCut],
  );
  const border = useMemo(
    () =>
      !naked
        ? perimeter(
            shape,
            r + COAT + 0.015,
            shape === "heart" ? 46 : 44,
            showCut,
          )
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
              geometry={l.face}
              material={l.isFill ? fillMat : spongeMat}
              receiveShadow
            />
          ))}
        </group>
      ))}

      {face &&
        faces.map((theta) => (
          <mesh
            key={`f${theta}`}
            geometry={face}
            material={frostMat}
            rotation={[0, theta - Math.PI / 2, 0]}
          />
        ))}

      {shell && (
        <mesh geometry={shell} material={frostMat} castShadow receiveShadow />
      )}
      {!naked && shape === "square" && (
        <RoundedBox
          args={[r * 1.8 + COAT * 2, TIER_H + COAT, r * 1.8 + COAT * 2]}
          radius={EDGE}
          smoothness={4}
          position={[0, (TIER_H + COAT) / 2, 0]}
          material={frostMat}
          castShadow
          receiveShadow
        />
      )}

      {top.length > 0 && (
        <Piping
          pts={top}
          y={TIER_H + COAT - 0.01}
          scale={[0.95, 0.9, 0.95]}
          material={frostMat}
        />
      )}
      {border.length > 0 && (
        <Piping
          pts={border}
          y={-0.01}
          scale={[0.7, 0.5, 0.7]}
          material={frostMat}
        />
      )}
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

/** Shared topping geometry and materials (built once). */
let TOP: ReturnType<typeof makeToppings> | null = null;
function makeToppings() {
  const t = textures();
  const lathe = (n: number, f: (v: number) => number, h: number, seg = 24) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= n; i++) {
      const v = i / n;
      pts.push(new THREE.Vector2(Math.max(f(v), 0.0005), v * h));
    }
    return new THREE.LatheGeometry(pts, seg);
  };
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0.015, 0.19, 0),
    new THREE.Vector3(0.05, 0.26, 0.01),
  ]);
  return {
    cherry: new THREE.SphereGeometry(0.08, 32, 24),
    stem: new THREE.TubeGeometry(stemCurve, 12, 0.006, 6),
    curl: new THREE.CylinderGeometry(
      0.03,
      0.03,
      0.16,
      18,
      1,
      true,
      0,
      Math.PI * 1.6,
    ),
    sprinkle: new THREE.CapsuleGeometry(0.011, 0.045, 2, 6),
    strawberry: lathe(
      16,
      (v) => 0.07 * Math.sin(v * Math.PI) ** 0.75 * (0.55 + 0.45 * v),
      0.15,
      28,
    ),
    calyx: new THREE.ConeGeometry(0.06, 0.025, 7),
    kiwi: new THREE.CylinderGeometry(0.1, 0.1, 0.022, 32),
    blueberry: new THREE.SphereGeometry(0.045, 20, 16),
    crown: new THREE.TorusGeometry(0.012, 0.005, 6, 10),
    shell: new THREE.SphereGeometry(0.1, 28, 16),
    foot: new THREE.TorusGeometry(0.088, 0.016, 8, 32),
    filling: new THREE.CylinderGeometry(0.084, 0.084, 0.038, 28),
    candle: new THREE.CylinderGeometry(0.022, 0.022, 0.34, 16),
    wick: new THREE.CylinderGeometry(0.003, 0.003, 0.04, 5),
    flame: lathe(
      12,
      (v) => 0.026 * Math.sin(v * Math.PI) ** 0.9 * (1 - v * 0.55),
      0.12,
      16,
    ),
    mats: {
      cherry: new THREE.MeshPhysicalMaterial({
        color: "#6A0710",
        roughness: 0.07,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
      }),
      stem: new THREE.MeshStandardMaterial({
        color: "#5E6B2C",
        roughness: 0.6,
      }),
      curlDark: new THREE.MeshPhysicalMaterial({
        color: "#2E170C",
        roughness: 0.32,
        clearcoat: 0.5,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      }),
      curlMilk: new THREE.MeshPhysicalMaterial({
        color: "#5A3420",
        roughness: 0.35,
        clearcoat: 0.4,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      }),
      strawberry: new THREE.MeshPhysicalMaterial({
        color: "#C3122A",
        roughness: 0.18,
        clearcoat: 0.8,
        bumpMap: t.crumbBump,
        bumpScale: 0.8,
      }),
      leaf: new THREE.MeshStandardMaterial({
        color: "#3E7B27",
        roughness: 0.55,
      }),
      kiwiSide: new THREE.MeshStandardMaterial({
        color: "#6B4C24",
        roughness: 0.9,
      }),
      kiwiTop: new THREE.MeshPhysicalMaterial({
        map: t.kiwi,
        roughness: 0.2,
        clearcoat: 0.8,
      }),
      blueberry: new THREE.MeshPhysicalMaterial({
        color: "#2A2F5E",
        roughness: 0.5,
        sheen: 1,
        sheenColor: new THREE.Color("#8A93C8"),
        sheenRoughness: 0.4,
      }),
      macFilling: new THREE.MeshPhysicalMaterial({
        color: "#FFF4E2",
        roughness: 0.5,
      }),
      wick: new THREE.MeshStandardMaterial({ color: "#1A1A1A" }),
      flame: new THREE.MeshBasicMaterial({
        color: "#FFC36B",
        toneMapped: false,
      }),
      glow: new THREE.SpriteMaterial({
        map: t.glow,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    },
  };
}
const toppings = () => (TOP ??= makeToppings());

/** Per-colour materials, cached so each colour compiles once. */
const matCache = new Map<string, THREE.Material>();
function cached(key: string, make: () => THREE.Material) {
  let m = matCache.get(key);
  if (!m) matCache.set(key, (m = make()));
  return m;
}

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

function Candle({ h }: { h: number }) {
  const T = toppings();
  const flame = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Sprite>(null);
  const colour = ["#F2C4D0", "#BFD8F0", "#F5D76E", "#FFF8F0"][h % 4];
  const mat = cached(
    `candle${colour}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color: colour,
        map: textures().stripes,
        roughness: 0.35,
        clearcoat: 0.4,
      }),
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 14 + h;
    const k = 1 + Math.sin(t) * 0.08 + Math.sin(t * 2.3) * 0.05;
    if (flame.current) {
      flame.current.scale.set(k, 1 + (k - 1) * 2, k);
      flame.current.rotation.z = Math.sin(t * 0.7) * 0.08;
    }
    glow.current?.scale.setScalar(0.32 * k);
  });
  return (
    <group>
      <mesh
        geometry={T.candle}
        material={mat}
        position={[0, 0.17, 0]}
        castShadow
      />
      <mesh geometry={T.wick} material={T.mats.wick} position={[0, 0.355, 0]} />
      <mesh
        ref={flame}
        geometry={T.flame}
        material={T.mats.flame}
        position={[0, 0.365, 0]}
      />
      <sprite ref={glow} material={T.mats.glow} position={[0, 0.41, 0]} />
    </group>
  );
}

function Macaron({ h, rot }: { h: number; rot: number }) {
  const T = toppings();
  const c = ["#F2C4D0", "#B5C99A", "#C8B6E2", "#F5D76E"][h % 4];
  const shell = cached(
    `mac${c}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color: c,
        roughness: 0.55,
        sheen: 0.4,
        sheenColor: new THREE.Color("#FFFFFF"),
      }),
  );
  const foot = cached(
    `macf${c}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.95,
        map: textures().crumb,
        bumpMap: textures().crumbBump,
        bumpScale: 3,
      }),
  );
  return (
    <group position={[0, 0.1, 0]} rotation={[1.05, rot, 0]}>
      {[1, -1].map((s) => (
        <group key={s} position={[0, s * 0.02, 0]} scale={[1, s, 1]}>
          <mesh
            geometry={T.shell}
            material={shell}
            position={[0, 0.012, 0]}
            scale={[1, 0.38, 1]}
            castShadow
          />
          <mesh
            geometry={T.foot}
            material={foot}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0.006, 0]}
          />
        </group>
      ))}
      <mesh geometry={T.filling} material={T.mats.macFilling} />
    </group>
  );
}

function ToppingMesh({ t }: { t: Topping }) {
  const T = toppings();
  const h = hash(t.id);

  switch (t.kind) {
    case "cherries":
      return (
        <group rotation={[0, t.rot, 0]}>
          {/* each cherry sits on a little swirl of cream, Black Forest style */}
          <mesh
            geometry={rosette()}
            material={cached(
              "cherryCream",
              () =>
                new THREE.MeshPhysicalMaterial({
                  color: "#FBF4EA",
                  roughness: 0.55,
                  sheen: 0.5,
                  sheenColor: new THREE.Color("#FFFFFF"),
                }),
            )}
            scale={[0.85, 0.6, 0.85]}
          />
          <mesh
            geometry={T.cherry}
            material={T.mats.cherry}
            position={[0, 0.115, 0]}
            scale={[1, 0.92, 1]}
            castShadow
          />
          <mesh
            geometry={T.stem}
            material={T.mats.stem}
            position={[0, 0.04, 0]}
          />
        </group>
      );
    case "shavings":
      return (
        <mesh
          geometry={T.curl}
          material={h % 3 === 0 ? T.mats.curlMilk : T.mats.curlDark}
          position={[0, 0.03, 0]}
          rotation={[0, t.rot, Math.PI / 2 + ((h % 5) - 2) * 0.08]}
        />
      );
    case "sprinkles": {
      const colour = SPRINKLE[h % SPRINKLE.length];
      return (
        <mesh
          geometry={T.sprinkle}
          material={cached(
            `spr${colour}`,
            () =>
              new THREE.MeshPhysicalMaterial({
                color: colour,
                roughness: 0.3,
                clearcoat: 0.6,
              }),
          )}
          position={[0, 0.012, 0]}
          rotation={[0, t.rot, Math.PI / 2]}
        />
      );
    }
    case "fruits":
      return h % 3 === 0 ? (
        <group rotation={[0.25, t.rot, 0]}>
          <mesh
            geometry={T.strawberry}
            material={T.mats.strawberry}
            rotation={[Math.PI, 0, 0]}
            position={[0, 0.16, 0]}
            castShadow
          />
          <mesh
            geometry={T.calyx}
            material={T.mats.leaf}
            position={[0, 0.165, 0]}
            rotation={[Math.PI, 0, 0]}
          />
        </group>
      ) : h % 3 === 1 ? (
        <mesh
          geometry={T.kiwi}
          material={[T.mats.kiwiSide, T.mats.kiwiTop, T.mats.kiwiTop]}
          position={[0, 0.06, 0]}
          rotation={[1.15, t.rot, 0]}
          castShadow
        />
      ) : (
        <group position={[0, 0.042, 0]}>
          <mesh geometry={T.blueberry} material={T.mats.blueberry} castShadow />
          <mesh
            geometry={T.crown}
            material={T.mats.stem}
            position={[0, 0.043, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      );
    case "macarons":
      return <Macaron h={h} rot={t.rot} />;
    case "candles":
      return <Candle h={h} />;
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
        r + COAT + 0.03,
        shape === "heart" ? 46 : 38,
        cut && shape === "round",
      ),
    [shape, r, cut],
  );
  const mats = useMemo(
    () =>
      ["#1F120B", "#3A2418"].map(
        (color) =>
          new THREE.MeshPhysicalMaterial({
            color,
            roughness: 0.22,
            clearcoat: 0.8,
            clearcoatRoughness: 0.2,
          }),
      ),
    [],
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
            material={mats[i % 4 === 0 ? 1 : 0]}
            castShadow
          >
            <boxGeometry args={[0.17, hgt, 0.018]} />
          </mesh>
        );
      })}
    </group>
  );
}

const LIFT = 0.34; // the topper stands clear of candles and cherries

/** A chocolate plaque with the message piped on, standing on the top tier. */
function Plaque({
  text,
  r,
  frosting,
}: {
  text: string;
  r: number;
  frosting: string;
}) {
  // Dark plaque with white-chocolate writing, unless the cake itself is dark.
  const dark = frosting === "naked" || luminance(frosting) > 0.25;
  const w = Math.min(r * 1.3, 1.2);
  const long = text.length > 14;
  const hgt = long ? 0.42 : 0.32;
  const size = long ? 0.11 : text.length > 8 ? 0.13 : 0.15;
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: dark ? "#2A140B" : "#F4E6D0",
        roughness: 0.25,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15,
      }),
    [dark],
  );
  return (
    <group position={[0, hgt / 2 + LIFT, -r * 0.42]} rotation={[-0.12, 0, 0]}>
      <RoundedBox
        args={[w, hgt, 0.035]}
        radius={0.015}
        smoothness={3}
        material={mat}
        castShadow
      />
      {/* topper sticks pushed into the cake */}
      {[-w * 0.3, w * 0.3].map((x) => (
        <mesh
          key={x}
          position={[x, -hgt / 2 - (LIFT + 0.08) / 2, 0]}
          material={mat}
        >
          <cylinderGeometry args={[0.008, 0.008, LIFT + 0.08, 8]} />
        </mesh>
      ))}
      <Suspense fallback={null}>
        <Text
          font="/fonts/font.ttf"
          fontSize={size}
          maxWidth={w - 0.1}
          lineHeight={1.05}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          position={[0, 0, 0.019]}
          color={dark ? "#F6E7CF" : "#3A1D10"}
        >
          {text}
        </Text>
      </Suspense>
    </group>
  );
}

/** Porcelain cake stand with a gold cake board. */
function Stand({ r }: { r: number }) {
  const mats = useMemo(
    () => ({
      porcelain: new THREE.MeshPhysicalMaterial({
        color: "#F3EEE7",
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      board: new THREE.MeshStandardMaterial({
        color: "#E2C08A",
        metalness: 0.75,
        roughness: 0.32,
      }),
    }),
    [],
  );
  const foot = useMemo(() => {
    const p = [
      [0.55, -STAND_Y],
      [0.53, -STAND_Y + 0.04],
      [0.24, -STAND_Y + 0.12],
      [0.12, -0.32],
      [0.12, -0.14],
      [0.24, -0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(p, 64);
  }, []);
  const R = r + 0.42;
  return (
    <group>
      <mesh
        geometry={foot}
        material={mats.porcelain}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, -0.075, 0]}
        material={mats.porcelain}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[R, R - 0.03, 0.05, 96]} />
      </mesh>
      <mesh position={[0, -0.03, 0]} material={mats.board} receiveShadow>
        <cylinderGeometry args={[r + 0.2, r + 0.2, 0.04, 96]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- cake

type View = Pick<
  CakeConfig,
  "shape" | "tiers" | "weight" | "sponge" | "filling" | "frosting" | "toppings"
> &
  Partial<Pick<CakeConfig, "message">>;

/** Vertical offset that centres cake + stand in the frame. */
const lift = (tiers: number) => -(tiers * (TIER_H + COAT) - STAND_Y) / 2;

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
    y: i * (TIER_H + COAT),
  }));
  const top = tiers[tiers.length - 1];
  const topY = top.y + TIER_H + COAT;
  const spread =
    config.shape === "heart" ? 0.55 : config.shape === "square" ? 0.8 : 0.72;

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
  const message = config.message?.trim() ?? "";

  return (
    <group position={[0, lift(config.tiers), 0]}>
      <Stand r={baseR} />
      <group ref={group}>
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
          {message && pipeable(message) && (
            <Plaque text={message} r={top.r} frosting={config.frosting} />
          )}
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
    </group>
  );
}

export type CameraView = "front" | "top" | "side";
/** [polar angle from straight above, azimuth] per preset. */
const VIEWS: Record<CameraView, [number, number]> = {
  front: [1.22, 0],
  side: [1.3, Math.PI / 2.3],
  top: [0.4, 0],
};

/** Eases the camera so bigger cakes fit, and glides between preset views. */
/**
 * OrbitControls sets touch-action: none, so a swipe that starts on the cake
 * could never scroll the page on phones. pan-y hands vertical swipes back
 * to the browser; sideways drags still turn the cake.
 */
function TouchScroll() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    if (!matchMedia("(pointer: coarse)").matches) return;
    const el = gl.domElement;
    const set = () => (el.style.touchAction = "pan-y");
    set();
    const t = window.setTimeout(set, 0);
    return () => window.clearTimeout(t);
  }, [gl]);
  return null;
}

function Rig({
  tiers,
  weight,
  shape,
  view,
  viewKey,
}: {
  tiers: number;
  weight: number;
  shape: Shape;
  view?: CameraView;
  viewKey?: number;
}) {
  const camera = useThree((s) => s.camera);
  const goal = useRef<[number, number] | null>(null);
  const sph = useMemo(() => new THREE.Spherical(), []);
  useEffect(() => {
    if (!view) return;
    const [polar, az] = VIEWS[view];
    // A heart seen too low just looks like a wedge: look down on it more.
    goal.current = [
      shape === "heart" && view !== "top" ? polar - 0.25 : polar,
      az,
    ];
  }, [view, viewKey, shape]);

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 4);
    const dist = 7 + (tiers - 1) * 1.4 + (weight - 1) * 0.3;
    sph.setFromVector3(camera.position);
    sph.radius += (dist - sph.radius) * k;
    if (goal.current) {
      const [polar, az] = goal.current;
      const dAz = Math.atan2(
        Math.sin(az - sph.theta),
        Math.cos(az - sph.theta),
      );
      sph.theta += dAz * k;
      sph.phi += (polar - sph.phi) * k;
      if (Math.abs(dAz) < 0.003 && Math.abs(polar - sph.phi) < 0.003)
        goal.current = null;
    }
    camera.position.setFromSpherical(sph);
    camera.lookAt(0, 0.1, 0);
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

/** Soft studio lighting from Lightformers (no external HDR files). */
function Lights() {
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
          intensity={1.5}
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
      <ambientLight intensity={0.12} />
      <directionalLight
        position={[-2.5, 6, 3.5]}
        intensity={1.5}
        color="#FFF1DE"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.035}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
      />
      <spotLight
        position={[4, 3, -3]}
        angle={0.5}
        penumbra={1}
        intensity={22}
        color="#FFB070"
      />
    </>
  );
}

/** Cherries and chocolate curls drifting down behind the cake. */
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
  const T = toppings();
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
          geometry={it.cherry ? T.cherry : T.curl}
          material={it.cherry ? T.mats.cherry : T.mats.curlDark}
        />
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
  /** Glide the camera to a preset view (bump viewKey to repeat one). */
  view?: CameraView;
  viewKey?: number;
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
  view,
  viewKey,
  onCanvas,
  className,
}: Cake3DProps) {
  const floor = lift(config.tiers) - STAND_Y - 0.005;
  return (
    <Canvas
      className={className}
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      shadows
      camera={{ position: [0, 2.3, 5.4], fov: 34 }}
      gl={{ antialias: true, preserveDrawingBuffer: preserve, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05;
        onCanvas?.(gl.domElement);
      }}
    >
      <Lights />
      {hero && <FallingBits />}

      {interactive ? (
        <>
          <Cake config={config} cut={cut} dropAll={dropAll} />
          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={false}
            enableDamping
            dampingFactor={0.08}
            rotateSpeed={0.7}
            autoRotate={autoRotate}
            autoRotateSpeed={1}
            minPolarAngle={0.35}
            maxPolarAngle={1.42}
            target={[0, 0.1, 0]}
          />
          <TouchScroll />
        </>
      ) : (
        <Spinner speed={autoRotate ? 0.35 : 0}>
          <Cake config={config} cut={cut} dropAll={dropAll} />
        </Spinner>
      )}
      <Rig
        tiers={config.tiers}
        weight={config.weight}
        shape={config.shape}
        view={view}
        viewKey={viewKey}
      />
      <ContactShadows
        position={[0, floor, 0]}
        opacity={0.6}
        blur={2.4}
        far={2}
        scale={8}
        resolution={512}
        color="#000000"
      />
    </Canvas>
  );
}

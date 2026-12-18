"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Showpiece Black Forest for the home hero: porcelain stand, chocolate-shaving
 * coat, star-tip cream rosettes with glossy cherries, crumb-textured sponge and
 * a slice pulled out to show the layers. Warm, glossy chocolate ganache is
 * poured over the top on load and drips down the sides, oozing slowly, with
 * soft steam rising off it. Lit with studio softboxes (built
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
const GAN = 0.025; // ganache pour thickness above the cream top
const GAN_R = R + COAT + 0.02; // ganache overhangs the coat a touch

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

    const ganache = new THREE.MeshPhysicalMaterial({
      color: "#2A1108",
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      specularIntensity: 1,
      sheen: 0.35,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color("#8A4520"),
      bumpMap: creamBump,
      bumpScale: 0.35,
      side: THREE.DoubleSide,
    });
    const ganacheFace = ganache.clone();
    ganacheFace.polygonOffset = true;
    ganacheFace.polygonOffsetFactor = -2;
    ganacheFace.polygonOffsetUnits = -2;

    const all = {
      ganache,
      ganacheFace,
      // Under the shavings: chocolate-dusted, so no bright cream peeks
      // between flakes (that high-contrast speckle shimmered as it swayed).
      coatSide: new THREE.MeshStandardMaterial({
        color: "#3A1D10",
        roughness: 0.85,
        bumpMap: crumbBump,
        bumpScale: 1.5,
        side: THREE.DoubleSide,
      }),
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
    // Double-sided surfaces only cast shadows from their front, otherwise
    // the back faces self-shadow and crawl ("shadow acne") as the cake sways.
    Object.values(all).forEach((m) => {
      if (m.side === THREE.DoubleSide) m.shadowSide = THREE.FrontSide;
    });
    return all;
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
    <instancedMesh ref={ref} args={[geo, mats.shaving, count]} receiveShadow />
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

const DRIP_NECK = (() => {
  const g = new THREE.CylinderGeometry(1, 0.78, 1, 16, 1, true);
  g.translate(0, -0.5, 0);
  return g;
})();
const DRIP_BULB = new THREE.SphereGeometry(1, 18, 14);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** Ganache running down the side: each drip grows, then keeps oozing. */
function Drips({
  start,
  len,
  mats,
  seed,
  at,
}: {
  start: number;
  len: number;
  mats: Mats;
  seed: number;
  at: number;
}) {
  const drips = useMemo(() => {
    const r = rng(seed + 21);
    const out: {
      a: number;
      w: number;
      L: number;
      at: number;
      dur: number;
      ph: number;
    }[] = [];
    let a = start + 0.06 + r() * 0.08;
    while (a < start + len - 0.06) {
      out.push({
        a,
        w: 0.022 + r() * 0.032,
        L: 0.04 + Math.pow(r(), 2.2) * 0.62,
        at: at + r() * 0.9,
        dur: 1.6 + r() * 1.4,
        ph: r() * Math.PI * 2,
      });
      a += 0.09 + r() * 0.2;
    }
    return out;
  }, [start, len, seed, at]);
  const necks = useRef<(THREE.Mesh | null)[]>([]);
  const bulbs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    drips.forEach((d, i) => {
      const n = necks.current[i];
      const b = bulbs.current[i];
      if (!n || !b) return;
      const p = easeOut(clamp01((t - d.at) / d.dur));
      const l = Math.max(
        0.0001,
        d.L * p * (1 + 0.07 * Math.sin(t * 0.55 + d.ph)),
      );
      n.visible = b.visible = p > 0;
      n.scale.y = l;
      b.position.y = -l;
    });
  });

  const rad = R + COAT + 0.018;
  return (
    <group>
      {drips.map((d, i) => (
        <group
          key={i}
          position={[Math.sin(d.a) * rad, H + 0.004, Math.cos(d.a) * rad]}
          rotation={[0, d.a, 0]}
        >
          <mesh
            ref={(el) => {
              necks.current[i] = el;
            }}
            geometry={DRIP_NECK}
            material={mats.ganache}
            scale={[d.w, 0.0001, d.w * 0.55]}
            visible={false}
            castShadow
          />
          <mesh
            ref={(el) => {
              bulbs.current[i] = el;
            }}
            geometry={DRIP_BULB}
            material={mats.ganache}
            scale={[d.w * 1.08, d.w * 1.35, d.w * 0.62]}
            visible={false}
            castShadow
          />
        </group>
      ))}
    </group>
  );
}

/** The ganache cap: spreads from the centre out to the edge on load. */
function Pour({
  start,
  len,
  mats,
  at,
}: {
  start: number;
  len: number;
  mats: Mats;
  at: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(
    () => ({
      cap: new THREE.CylinderGeometry(
        GAN_R,
        GAN_R,
        GAN + 0.006,
        120,
        1,
        false,
        start,
        len,
      ),
      face: new THREE.PlaneGeometry(GAN_R, GAN + 0.006),
    }),
    [start, len],
  );
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const p = easeOut(clamp01((clock.elapsedTime - at) / 0.8));
    const s = Math.max(0.0001, p);
    g.scale.set(s, 1, s);
  });
  const y = H + (GAN - 0.006) / 2;
  return (
    <group ref={ref} scale={[0.0001, 1, 0.0001]}>
      <mesh
        geometry={geo.cap}
        material={mats.ganache}
        position={[0, y, 0]}
        castShadow
        receiveShadow
      />
      {[start, start + len].map((theta, i) => (
        <group key={i} rotation={[0, theta - Math.PI / 2, 0]}>
          <mesh
            geometry={geo.face}
            material={mats.ganacheFace}
            position={[GAN_R / 2, y, 0]}
          />
        </group>
      ))}
    </group>
  );
}

/** Soft warm steam rising off the fresh ganache. */
function Steam() {
  const tex = useMemo(
    () =>
      canvasTex((g, S) => {
        const grad = g.createRadialGradient(
          S / 2,
          S / 2,
          0,
          S / 2,
          S / 2,
          S / 2,
        );
        grad.addColorStop(0, "rgba(255,255,255,0.6)");
        grad.addColorStop(0.45, "rgba(255,255,255,0.18)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, S, S);
      }, true),
    [],
  );
  const puffs = useMemo(() => {
    const r = rng(99);
    return Array.from({ length: 14 }, () => ({
      x: (r() - 0.5) * 1.5,
      z: (r() - 0.5) * 0.8,
      off: r(),
      speed: 0.08 + r() * 0.05,
      s: 0.28 + r() * 0.32,
      sway: r() * Math.PI * 2,
      mat: new THREE.MeshBasicMaterial({
        map: tex,
        color: "#FFE9D6",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    }));
  }, [tex]);
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const fade = clamp01((t - 2) / 2);
    puffs.forEach((p, i) => {
      const m = refs.current[i];
      if (!m) return;
      const life = (t * p.speed + p.off) % 1;
      m.position.set(
        p.x * (1 - life * 0.4) + Math.sin(t * 0.6 + p.sway) * 0.15 * life,
        H + 0.6 + life * 1.2,
        p.z,
      );
      m.quaternion.copy(camera.quaternion);
      m.scale.setScalar(p.s * (0.5 + life * 1.3));
      p.mat.opacity = Math.sin(life * Math.PI) * 0.1 * fade;
    });
  });
  return (
    <group>
      {puffs.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          geometry={plane}
          material={p.mat}
          renderOrder={2}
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
        R + COAT - 0.002,
        R + COAT - 0.002,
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
        material={mats.coatSide}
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

      <Pour start={start} len={len} mats={mats} at={0.1} />
      <Drips start={start} len={len} mats={mats} seed={seed} at={0.7} />

      <group position={[0, H + GAN, 0]}>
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

/**
 * 360° turntable: drag (mouse or finger) to spin the cake all the way round,
 * with momentum when you let go; mouse drags also tilt it a little. After a
 * moment without input it eases into a slow, continuous showcase turn.
 * Everything is damped, so the motion never jumps.
 */
function Showcase({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const st = useRef({
    yaw: -0.55,
    vel: 0,
    tilt: 0,
    drag: false,
    x: 0,
    y: 0,
    last: 0,
    idleAt: -1e9,
  });

  useEffect(() => {
    const el = gl.domElement;
    const s = st.current;
    el.style.cursor = "grab";
    // Vertical swipes keep scrolling the page on touch screens.
    el.style.touchAction = "pan-y";
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      s.drag = true;
      s.x = e.clientX;
      s.y = e.clientY;
      s.last = performance.now();
      s.vel = 0;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const now = performance.now();
      const dt = Math.max(8, now - s.last) / 1000;
      const d = (e.clientX - s.x) * 0.0105;
      s.yaw += d;
      s.vel = s.vel * 0.4 + (d / dt) * 0.6;
      if (e.pointerType === "mouse")
        s.tilt = Math.min(
          0.32,
          Math.max(-0.22, s.tilt + (e.clientY - s.y) * 0.003),
        );
      s.x = e.clientX;
      s.y = e.clientY;
      s.last = now;
    };
    const up = (e: PointerEvent) => {
      if (!s.drag) return;
      s.drag = false;
      s.idleAt = performance.now();
      // A drag that stopped before release should not fling.
      if (s.idleAt - s.last > 90) s.vel = 0;
      s.vel = Math.max(-9, Math.min(9, s.vel));
      el.style.cursor = "grab";
      if (el.hasPointerCapture(e.pointerId))
        el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame(({ clock, pointer }, dt) => {
    const g = ref.current;
    if (!g) return;
    const s = st.current;
    const d = Math.min(dt, 0.05);
    if (!s.drag) {
      // Momentum fades out; after 2.5 s idle, ease into a slow auto-turn.
      const idle = performance.now() - s.idleAt > 2500;
      const goal = idle ? 0.22 : 0;
      const rate = Math.abs(s.vel) > Math.abs(goal) ? 2.2 : 0.7;
      s.vel += (goal - s.vel) * (1 - Math.exp(-d * rate));
      s.yaw += s.vel * d;
      s.tilt *= Math.exp(-d * 0.8);
    }
    const follow = 1 - Math.exp(-d * 12);
    g.rotation.y += (s.yaw - g.rotation.y) * follow;
    const goalX = s.tilt + (s.drag ? 0 : -pointer.y * 0.05);
    g.rotation.x += (goalX - g.rotation.x) * (1 - Math.exp(-d * 5));
    g.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.02;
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
        shadow-bias={-0.0006}
        shadow-normalBias={0.035}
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
        <Steam />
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
      dpr={[1, 1.5]}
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

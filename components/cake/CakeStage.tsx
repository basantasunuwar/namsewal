"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useCan3D, useInView, useReducedMotion } from "@/lib/hooks";
import type { Cake3DProps } from "../three/Cake3D";
import Cake2D from "./Cake2D";

const Cake3D = dynamic(() => import("../three/Cake3D"), {
  ssr: false,
  loading: () => <Loader />,
});

const HeroCake3D = dynamic(() => import("../three/HeroCake3D"), {
  ssr: false,
  loading: () => <Loader />,
});

function Loader() {
  return (
    <div className="flex size-full items-center justify-center" role="status">
      <span className="size-10 animate-spin rounded-full border-2 border-caramel-400/30 border-t-caramel-400" />
      <span className="sr-only">Loading 3D cake</span>
    </div>
  );
}

/**
 * Renders the 3D cake when the device can handle it, otherwise the SVG cake.
 * Pauses rendering while off-screen.
 */
export default function CakeStage({
  className,
  force2D = false,
  showpiece = false,
  overlay,
  ...props
}: Cake3DProps & {
  force2D?: boolean;
  showpiece?: boolean;
  /** Extra layer drawn over the cake; told whether the 3D cake is showing. */
  overlay?: (is3D: boolean) => React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const can3D = useCan3D();
  const reduce = useReducedMotion();
  const visible = useInView(ref);
  const use3D = can3D && !force2D && !reduce;

  return (
    <div ref={ref} className={className}>
      {can3D === null ? (
        <Loader />
      ) : use3D && showpiece ? (
        <HeroCake3D active={visible} className="!size-full" />
      ) : use3D ? (
        <Cake3D {...props} active={visible} className="!size-full" />
      ) : (
        <Cake2D config={props.config} className="size-full" />
      )}
      {can3D !== null && overlay?.(!!use3D)}
    </div>
  );
}

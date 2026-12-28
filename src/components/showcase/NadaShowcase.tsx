"use client";

import { useEffect, useRef, useState } from "react";
import type { Showcase } from "./scene";

/** Mounts the real-time product scene over the hero photo, which stays as the fallback. */
export default function NadaShowcase() {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let showcase: Showcase | undefined;
    let cancelled = false;
    import("./scene")
      .then(({ createShowcase }) => {
        if (cancelled || !host.current) return;
        showcase = createShowcase(host.current, () => setReady(true), () => setReady(false));
      })
      .catch((error) => console.warn("Nada 3D showcase unavailable; keeping the campaign photo.", error));
    return () => {
      cancelled = true;
      showcase?.dispose();
    };
  }, []);

  return <div
    ref={host}
    className={ready ? "nada-3d is-ready" : "nada-3d"}
    role="img"
    aria-label="3D model of the Nada 400g multipurpose cleaning soap tub with bubbles and flowing water. Drag to turn it."
  />;
}

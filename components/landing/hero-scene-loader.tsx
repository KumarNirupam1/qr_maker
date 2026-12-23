"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

import { LazyQrPreview } from "@/components/landing/lazy-qr-preview";

let cachedWebglSupport: boolean | null = null;

function detectWebglSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return Boolean(context);
  } catch {
    return false;
  }
}

function subscribeWebglSupport() {
  return () => {};
}

function getWebglSnapshot(): boolean {
  if (cachedWebglSupport === null) {
    cachedWebglSupport = detectWebglSupport();
  }
  return cachedWebglSupport;
}

function getServerWebglSnapshot(): boolean {
  return false;
}

const HeroScene = dynamic(
  () =>
    import("@/components/landing/hero-scene").then(
      (module) => module.HeroScene,
    ),
  {
    ssr: false,
    loading: () => <HeroSceneFallback />,
  },
);

export function HeroSceneLoader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [inView, setInView] = useState(true);
  const webglSupported = useSyncExternalStore(
    subscribeWebglSupport,
    getWebglSnapshot,
    getServerWebglSnapshot,
  );

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {webglSupported ? (
        <HeroScene motionEnabled={inView && !reduceMotion} />
      ) : (
        <HeroSceneFallback />
      )}
    </div>
  );
}

export function HeroSceneFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-[58%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(109,74,255,0.24),transparent_68%)] blur-2xl"
      />
      <div className="relative aspect-square h-[82%] max-h-[450px] w-auto">
        <div className="absolute inset-[11%] rotate-[11deg] rounded-[2rem] border border-white/60 bg-gradient-to-br from-pink-300 via-fuchsia-300 to-pink-200 shadow-[0_30px_60px_-32px_rgba(109,40,150,0.5)]" />
        <div className="absolute inset-[5%] -rotate-[10deg] rounded-[2rem] border border-white/60 bg-gradient-to-br from-sky-200 via-blue-400 to-indigo-400 shadow-[0_30px_60px_-32px_rgba(30,80,170,0.45)]" />
        <div className="absolute inset-0 flex -rotate-[3deg] items-center justify-center rounded-[2.2rem] border border-white/90 bg-white p-[10%] shadow-[0_38px_90px_-36px_rgba(54,34,143,0.55)]">
          <LazyQrPreview
            presetId="violet-bloom"
            text="https://qora.studio"
            size={512}
            ariaLabel="Violet Bloom QR code preview"
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}

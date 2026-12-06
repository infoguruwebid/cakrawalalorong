"use client";

import { useEffect, useState } from "react";
import { RajahSigilIcon } from "./NusantaraIcons";

interface Props {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(onComplete, 0);
      return () => clearTimeout(id);
    }
    const start = performance.now();
    const duration = 1200;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, ((now - start) / duration) * 100);
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <div
      id="loader"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060807] px-6 text-center cursor-pointer select-none"
      onClick={onComplete}
      role="status"
      aria-label="Memuat Cakrawala: Pawang Lorong"
    >
      <div className="max-w-xl w-full space-y-8">
        <div className="mx-auto w-20 h-20 flex items-center justify-center border border-[#38E5D4]/45 bg-[#131816] animate-rajah">
          <RajahSigilIcon className="w-11 h-11 text-[#38E5D4]" />
        </div>

        <div className="space-y-3">
          <p className="font-mono-tab text-xs uppercase tracking-[0.28em] text-[#9CA397]">
            Chapter 1: Ambang Candi Karangasem
          </p>
          <p className="font-display text-4xl sm:text-6xl tracking-tight text-[#EAE6DC] leading-[0.95]">
            CAKRAWALA
            <span className="block text-xl sm:text-2xl text-[#38E5D4] tracking-[0.14em] mt-2">
              PAWANG LORONG
            </span>
          </p>
          <p className="text-sm text-[#9CA397] max-w-md mx-auto">
            Fenomena Geger Pratala telah membuka retakan rawa. Jaga kejernihan Waskita Anda.
          </p>
        </div>

        <div className="max-w-xs mx-auto space-y-3">
          <div className="h-[2px] w-full bg-[#EAE6DC]/15 overflow-hidden">
            <div
              className="h-full bg-[#38E5D4] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono-tab text-[#9CA397]">
            <span>MENYELARASKAN RAJAH</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="btn-stone text-xs uppercase tracking-widest text-[#EAE6DC]"
        >
          Lewati Pembuka
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface Props {
  waskitaRatio: number; // 0..1
  stance: "casual" | "combat";
  enabled: boolean;
  quality: "high" | "balanced" | "minimal";
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isCyan: boolean;
}

export function LorongAtmosphere({ waskitaRatio, stance, enabled, quality }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !enabled || quality === "minimal") {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = quality === "high" ? (stance === "combat" ? 42 : 26) : 16;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const motes: Mote[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.18 - Math.random() * 0.4,
      size: 1.2 + Math.random() * 2.6,
      alpha: 0.16 + Math.random() * 0.45,
      isCyan: i % 3 === 0 || stance === "combat",
    }));

    let pointerX = 0;
    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / w - 0.5) * 0.45;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // Single clock driven by GSAP ticker
    const renderTick = () => {
      if (document.hidden) return;
      ctx.clearRect(0, 0, w, h);

      const corrosionBoost = 1 + (1 - waskitaRatio) * 0.85;
      for (const m of motes) {
        m.x += (m.vx + pointerX * 0.35) * corrosionBoost;
        m.y += m.vy * corrosionBoost;

        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        if (m.isCyan) {
          ctx.fillStyle = `rgba(56, 229, 212, ${m.alpha * (stance === "combat" ? 0.65 : 0.38)})`;
        } else {
          ctx.fillStyle = `rgba(156, 163, 151, ${m.alpha * 0.32})`;
        }
        ctx.fill();
      }
    };

    gsap.ticker.add(renderTick);
    return () => {
      gsap.ticker.remove(renderTick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, [waskitaRatio, stance, enabled, quality]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Atmospheric Radial Ground */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            stance === "combat"
              ? "radial-gradient(ellipse 85% 60% at 50% 35%, rgba(28, 72, 66, 0.28) 0%, rgba(10, 13, 12, 0.96) 72%)"
              : "radial-gradient(ellipse 80% 55% at 50% 22%, rgba(216, 155, 72, 0.08) 0%, rgba(16, 28, 25, 0.65) 48%, #0A0D0C 100%)",
        }}
      />
      {/* Critical Waskita Vignette */}
      {waskitaRatio < 0.35 && (
        <div
          className="absolute inset-0"
          style={{
            boxShadow: "inset 0 0 110px rgba(224, 90, 82, 0.32)",
          }}
        />
      )}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

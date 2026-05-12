import { useEffect, useRef } from "react";

interface Props {
  onClose: () => void;
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  shape: "rect" | "circle" | "star" | "emoji";
  emoji?: string;
  opacity: number;
  life: number;
  maxLife: number;
}

const COLORS = [
  "#FFD700","#FFC200","#FF9500","#FF6B35",
  "#AEFF00","#00C853","#00A550",
  "#DA291C","#C8102E",
  "#7ECEF4","#FFFFFF","#E040FB",
];
const EMOJIS = ["⚽","🏆","⭐","🌟","🎊","🎉","🥇","🌍"];

function makeParticles(canvas: HTMLCanvasElement, n: number, burst: boolean): Particle[] {
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.55;
  return Array.from({ length: n }, () => {
    const shapeRoll = Math.random();
    const shape: Particle["shape"] =
      shapeRoll < 0.09 ? "emoji" :
      shapeRoll < 0.40 ? "circle" :
      shapeRoll < 0.72 ? "rect" : "star";
    const angle = burst
      ? Math.random() * Math.PI * 2
      : -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = burst ? 10 + Math.random() * 22 : 14 + Math.random() * 22;
    return {
      x: burst ? cx + (Math.random() - 0.5) * 80 : canvas.width * Math.random(),
      y: burst ? cy : canvas.height + 10,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 5,
      vy: Math.sin(angle) * speed - (burst ? 4 : 0),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: shape === "emoji" ? 16 + Math.random() * 16 : 5 + Math.random() * 9,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.28,
      shape,
      emoji: shape === "emoji" ? EMOJIS[Math.floor(Math.random() * EMOJIS.length)] : undefined,
      opacity: 1,
      life: 0,
      maxLife: 170 + Math.random() * 140,
    };
  });
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const ia = a + Math.PI / 5;
    if (i === 0) ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
    else ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    ctx.lineTo(r * 0.42 * Math.cos(ia), r * 0.42 * Math.sin(ia));
  }
  ctx.closePath();
  ctx.fill();
}

export function CelebrationOverlay({ onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    let particles: Particle[] = makeParticles(canvas, 300, true);
    let frame = 0;
    let id: number;

    const tick = () => {
      frame++;
      if (frame === 25) particles.push(...makeParticles(canvas, 150, false));
      if (frame === 55) particles.push(...makeParticles(canvas, 200, true));
      if (frame === 90) particles.push(...makeParticles(canvas, 120, false));

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.992;
        p.rotation += p.rotationSpeed;
        const ratio = p.life / p.maxLife;
        p.opacity = ratio < 0.65 ? 1 : Math.max(0, 1 - (ratio - 0.65) / 0.35);
        if (p.opacity <= 0 || p.y > canvas.height + 60) continue;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === "emoji") {
          ctx.font = `${p.size}px serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.emoji!, 0, 0);
        } else if (p.shape === "circle") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "star") {
          ctx.fillStyle = p.color;
          drawStar(ctx, p.size / 2);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size * 0.22, p.size, p.size * 0.44);
        }
        ctx.restore();
      }

      if (frame < 420) id = requestAnimationFrame(tick);
    };

    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, []);

  useEffect(() => {
    const t = setTimeout(onClose, 11000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-dark-950/88 backdrop-blur-sm"
        style={{ animation: "celebBackdrop 0.4s ease-out both" }}
      />

      {/* Confetti */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }} />

      {/* Radial gold glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "600px", height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,215,0,0.18) 0%, transparent 70%)",
          top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          zIndex: 2,
          animation: "glowPulse 2s ease-in-out 0.5s infinite",
        }}
      />

      {/* Panel */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-8 max-w-xs"
        style={{ animation: "celebEnter 0.65s cubic-bezier(0.34,1.56,0.64,1) 0.1s both" }}
      >
        {/* Trophy */}
        <div
          style={{
            fontSize: "6.5rem",
            lineHeight: 1,
            animation: "trophyIn 1s cubic-bezier(0.34,1.56,0.64,1) 0s both",
            filter: "drop-shadow(0 0 32px rgba(255,215,0,0.9)) drop-shadow(0 0 8px rgba(255,200,0,1))",
          }}
        >
          🏆
        </div>

        {/* Eyebrow */}
        <div
          className="mt-3 font-mono text-[9px] font-bold uppercase tracking-[0.38em] text-neon-400"
          style={{ animation: "fadeInUp 0.45s ease-out 1.05s both" }}
        >
          FIFA World Cup 2026
        </div>

        {/* Title */}
        <h1
          className="mt-1 font-display font-black uppercase leading-[0.95] text-[2.75rem]"
          style={{
            background: "linear-gradient(140deg,#FFE566 0%,#FFD700 28%,#FFA500 55%,#FFD700 78%,#FFE566 100%)",
            backgroundSize: "200% 200%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            animation: "textPop 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.5s both, shimmer 3s ease-in-out 1.8s infinite",
          }}
        >
          ¡Álbum<br />Completo!
        </h1>

        {/* Stars */}
        <div
          className="mt-3 text-xl tracking-[0.5em]"
          style={{ animation: "fadeInUp 0.45s ease-out 0.85s both" }}
        >
          ⭐⭐⭐⭐⭐
        </div>

        {/* Body */}
        <p
          className="mt-4 text-sm leading-relaxed text-white/70 max-w-[250px]"
          style={{ animation: "fadeInUp 0.45s ease-out 1.0s both" }}
        >
          Pegaste todas las figuritas del Mundial 2026.{" "}
          <span className="font-semibold text-neon-400">¡Sos el campeón del álbum!</span>
        </p>

        {/* CTA */}
        <button
          onClick={onClose}
          className="mt-7 px-8 py-3 font-display font-black text-sm uppercase tracking-widest text-dark-900 transition-transform hover:scale-105 active:scale-95"
          style={{
            borderRadius: "3px",
            background: "linear-gradient(135deg,#AEFF00,#CAFF33,#AEFF00)",
            backgroundSize: "200% 200%",
            animation: "fadeInUp 0.45s ease-out 1.25s both, neonPulse 2.2s ease-in-out 2s infinite, shimmer 4s ease-in-out 2s infinite",
            boxShadow: "0 0 28px rgba(174,255,0,0.55), 0 4px 18px rgba(0,0,0,0.45)",
          }}
        >
          ¡A celebrar! 🎉
        </button>

        <p
          className="mt-3 font-mono text-[9px] text-white/25"
          style={{ animation: "fadeInUp 0.45s ease-out 2.2s both" }}
        >
          Se cierra solo en unos segundos
        </p>
      </div>
    </div>
  );
}

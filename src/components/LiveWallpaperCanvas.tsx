import React, { useEffect, useRef } from 'react';
import { LiveCanvasPreset } from '../types/keyboard';

interface LiveWallpaperCanvasProps {
  preset: LiveCanvasPreset;
}

export const LiveWallpaperCanvas: React.FC<LiveWallpaperCanvasProps> = ({ preset }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = canvas.offsetHeight || 280);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 400;
      height = canvas.height = canvas.offsetHeight || 280;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.45,
      vy: preset === 'rain' ? 1.8 + Math.random() * 2.5 : preset === 'embers' ? -(0.4 + Math.random() * 1.1) : (Math.random() - 0.5) * 0.35,
      phase: idx * 0.4,
    }));

    let t = 0;
    const drawFrame = () => {
      t += prefersReduced ? 0 : 0.016;

      if (preset === 'aurora') {
        ctx.fillStyle = '#070b18';
        ctx.fillRect(0, 0, width, height);
        const grad1 = ctx.createRadialGradient(
          width * (0.3 + 0.18 * Math.sin(t * 0.8)),
          height * (0.35 + 0.15 * Math.cos(t * 0.7)),
          10,
          width * 0.4,
          height * 0.4,
          width * 0.7
        );
        grad1.addColorStop(0, 'rgba(16, 185, 129, 0.35)');
        grad1.addColorStop(0.5, 'rgba(14, 165, 233, 0.18)');
        grad1.addColorStop(1, 'rgba(7, 11, 24, 0)');
        ctx.fillStyle = grad1;
        ctx.fillRect(0, 0, width, height);

        const grad2 = ctx.createRadialGradient(
          width * (0.72 + 0.15 * Math.cos(t * 0.6)),
          height * (0.65 + 0.15 * Math.sin(t * 0.9)),
          10,
          width * 0.7,
          height * 0.6,
          width * 0.65
        );
        grad2.addColorStop(0, 'rgba(99, 102, 241, 0.32)');
        grad2.addColorStop(1, 'rgba(7, 11, 24, 0)');
        ctx.fillStyle = grad2;
        ctx.fillRect(0, 0, width, height);
      } else if (preset === 'stars') {
        ctx.fillStyle = '#050814';
        ctx.fillRect(0, 0, width, height);
        for (const p of particles) {
          p.x = (p.x + p.vx + width) % width;
          p.y = (p.y + p.vy + height) % height;
          const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + p.phase));
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (preset === 'waves') {
        ctx.fillStyle = '#0a1628';
        ctx.fillRect(0, 0, width, height);
        for (let layer = 0; layer < 4; layer++) {
          ctx.beginPath();
          const baseY = height * (0.28 + layer * 0.18);
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 12) {
            const y = baseY + Math.sin(x * 0.015 + t * (1 + layer * 0.25) + layer) * 16;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = `rgba(20, 184, 166, ${0.09 + layer * 0.04})`;
          ctx.fill();
        }
      } else if (preset === 'rain') {
        ctx.fillStyle = '#09111e';
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 1.2;
        for (const p of particles) {
          p.y += p.vy;
          p.x += 0.35;
          if (p.y > height) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x > width) p.x = 0;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 2, p.y + 11);
          ctx.stroke();
        }
      } else {
        // embers
        ctx.fillStyle = '#140c0a';
        ctx.fillRect(0, 0, width, height);
        for (const p of particles) {
          p.y += p.vy;
          p.x += Math.sin(t * 2 + p.phase) * 0.4;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = `rgba(249, 115, 22, ${(0.35 + (p.r / 3.5) * 0.5).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
};

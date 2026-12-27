import { useEffect, useRef } from "react";

// Drifting "care network": people as dots, hospitals as crosses, linked when near
export default function Network() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), dx: (Math.random() - 0.5) / 2500, dy: (Math.random() - 0.5) / 2500 }));
    let frame;
    const draw = (time) => {
      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);
      dots.forEach((a, i) => {
        a.x = (a.x + a.dx + 1) % 1;
        a.y = (a.y + a.dy + 1) % 1;
        dots.slice(i + 1).forEach((b) => {
          const gap = Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
          if (gap > 150) return;
          ctx.strokeStyle = `rgba(165,243,252,${0.45 * (1 - gap / 150)})`;
          ctx.beginPath();
          ctx.moveTo(a.x * w, a.y * h);
          ctx.lineTo(b.x * w, b.y * h);
          ctx.stroke();
        });
        const pulse = 1 + Math.sin(time / 600 + i) / 3;
        ctx.fillStyle = "#a5f3fc";
        if (i % 9) {
          ctx.beginPath();
          ctx.arc(a.x * w, a.y * h, 2.5 * pulse, 0, 7);
          ctx.fill();
        } else {
          const s = 5 * pulse;
          ctx.fillRect(a.x * w - s, a.y * h - s / 3, 2 * s, (2 * s) / 3);
          ctx.fillRect(a.x * w - s / 3, a.y * h - s, (2 * s) / 3, 2 * s);
        }
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full" />;
}

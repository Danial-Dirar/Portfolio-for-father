'use client';

import { useEffect, useRef } from 'react';

/**
 * Rain on the canal: a height-field ripple simulation drawn over a photo,
 * tinted to the page's navy and aqua. The cursor stirs the water; random drops
 * fall on their own. Pauses off-screen; a still frame for reduced motion.
 */
export function RippleWater({ src, alt }: { src: string; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let visible = true;
    let W = 0;
    let H = 0;
    let texture: Uint8ClampedArray;
    let out: ImageData;
    let a: Int16Array;
    let b: Int16Array;
    let lastDrop = 0;
    const img = new Image();
    img.src = src;

    const tint = (d: Uint8ClampedArray) => {
      // Duotone: deep navy shadows to pale aqua highlights
      const lo = [6, 26, 38];
      const hi = [178, 226, 238];
      for (let i = 0; i < d.length; i += 4) {
        const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
        const t = Math.pow(l, 1.15);
        d[i] = lo[0] + (hi[0] - lo[0]) * t;
        d[i + 1] = lo[1] + (hi[1] - lo[1]) * t;
        d[i + 2] = lo[2] + (hi[2] - lo[2]) * t;
      }
    };

    const setup = () => {
      const rect = cv.getBoundingClientRect();
      const scale = Math.min(1, 760 / rect.width);
      W = Math.max(2, Math.round(rect.width * scale));
      H = Math.max(2, Math.round(rect.height * scale));
      cv.width = W;
      cv.height = H;
      // cover-fit the photo
      const r = Math.max(W / img.width, H / img.height);
      const dw = img.width * r;
      const dh = img.height * r;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      const data = ctx.getImageData(0, 0, W, H);
      tint(data.data);
      texture = new Uint8ClampedArray(data.data);
      out = ctx.createImageData(W, H);
      a = new Int16Array(W * H);
      b = new Int16Array(W * H);
      ctx.putImageData(data, 0, 0);
    };

    const disturb = (x: number, y: number, radius: number, strength: number) => {
      for (let j = -radius; j <= radius; j++)
        for (let i = -radius; i <= radius; i++) {
          const px = x + i;
          const py = y + j;
          if (px > 1 && px < W - 1 && py > 1 && py < H - 1 && i * i + j * j <= radius * radius) a[py * W + px] += strength;
        }
    };

    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      if (!visible) return;
      if (t - lastDrop > 260) {
        lastDrop = t;
        disturb((Math.random() * (W - 4) + 2) | 0, (Math.random() * (H - 4) + 2) | 0, 2, 380);
      }
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          let v = ((a[i - 1] + a[i + 1] + a[i - W] + a[i + W]) >> 1) - b[i];
          v -= v >> 5;
          b[i] = v;
        }
      [a, b] = [b, a];
      const o = out.data;
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          const dx = (a[i - 1] - a[i + 1]) >> 3;
          const dy = (a[i - W] - a[i + W]) >> 3;
          const sx = Math.min(W - 1, Math.max(0, x + dx));
          const sy = Math.min(H - 1, Math.max(0, y + dy));
          const s = (sy * W + sx) * 4;
          const d = i * 4;
          const shade = dx * 2;
          o[d] = texture[s] + shade;
          o[d + 1] = texture[s + 1] + shade;
          o[d + 2] = texture[s + 2] + shade;
          o[d + 3] = 255;
        }
      ctx.putImageData(out, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = cv.getBoundingClientRect();
      disturb(((e.clientX - rect.left) / rect.width) * W | 0, ((e.clientY - rect.top) / rect.height) * H | 0, 3, 160);
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    const ro = new ResizeObserver(() => img.complete && setup());

    img.onload = () => {
      setup();
      if (reduce) return;
      io.observe(cv);
      ro.observe(cv);
      cv.addEventListener('pointermove', onMove);
      raf = requestAnimationFrame(step);
    };

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
    };
  }, [src]);

  return <canvas ref={canvas} role="img" aria-label={alt} className="absolute inset-0 h-full w-full bg-[#06202c]" />;
}

// Capa navideña: nieve y guirnalda de luces sobre todo el sitio.
// Se enciende y se apaga con NAVIDAD en main.jsx. Todo su CSS vive bajo
// [data-navidad="on"], así apagarlo deja el sitio exactamente como estaba.
// Con "reducir movimiento" no cae nieve y las luces no titilan.
import React, { useEffect, useRef, useState } from 'react';
import './christmas.css';

const BULBS = ['#22D3A0', '#F0B429', '#E0484A', '#4FAEB2'];

/* ---------- Nieve ---------- */
const Snow = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);

    const make = () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: rnd(0.8, 2.6),
      speed: rnd(12, 34),      // px por segundo
      sway: rnd(6, 20),        // cuánto se mece de lado
      phase: Math.random() * Math.PI * 2,
      alpha: rnd(0.35, 0.85),
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      // Pocos copos en pantallas chicas, más en las grandes
      // En pantallas angostas la nieve se pierde sobre el fondo claro: unos copos más
      const target = Math.round(Math.min(90, Math.max(w < 600 ? 40 : 24, (w * h) / 18000)));
      flakes = Array.from({ length: target }, (_, i) => flakes[i] || make());
      flakes.length = target;
    };

    const frame = (now) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#EFF7FF';
      ctx.shadowColor = 'rgba(7, 16, 31, 0.33)';
      ctx.shadowBlur = 2.5;
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt;
        if (f.y - f.r > h) { f.y = -f.r; f.x = Math.random() * w; }
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="xmas-snow" aria-hidden="true" />;
};

/* ---------- Guirnalda de luces ---------- */
// El cable se estira con preserveAspectRatio="none" (es una línea, no se nota);
// las bombitas son HTML, así quedan redondas.
const Garland = () => {
  const [{ top, count }, setFit] = useState({ top: 72, count: 8 });

  useEffect(() => {
    const measure = () => {
      const nav = document.querySelector('nav.nav') || document.querySelector('.m-nav');
      const w = window.innerWidth;
      setFit({
        top: nav ? nav.offsetHeight : 72,
        count: Math.min(16, Math.max(5, Math.round(w / (w < 600 ? 62 : 150)))),
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Festones: un arco por bombita, de 10 unidades de ancho y 16 de caída
  const span = 100 / count;
  const wire = Array.from({ length: count }, (_, i) =>
    `${i === 0 ? `M0 2 Q${span / 2} 18` : `Q${span * (i + 0.5)} 18`} ${span * (i + 1)} 2`
  ).join(' ');

  return (
    <div className="xmas-garland" style={{ top: `${top}px` }} aria-hidden="true">
      <svg className="xmas-wire" viewBox="0 0 100 20" preserveAspectRatio="none" focusable="false">
        <path d={wire} />
      </svg>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="xmas-bulb"
          style={{
            left: `${span * (i + 0.5)}%`,
            '--c': BULBS[i % BULBS.length],
            animationDelay: `${(i % 5) * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
};

const Christmas = () => (
  <>
    <Snow />
    <Garland />
  </>
);

export default Christmas;

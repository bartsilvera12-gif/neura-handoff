// Capa navideña: nieve y guirnalda de luces sobre todo el sitio.
// Se enciende y se apaga con NAVIDAD en main.jsx. Todo su CSS vive bajo
// [data-navidad="on"], así apagarlo deja el sitio exactamente como estaba.
// Con "reducir movimiento" no cae nieve y las luces no titilan.
import React, { useEffect, useRef, useState } from 'react';
import './christmas.css';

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
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
      // Contorno fino en vez de sombra difuminada: se ve igual sobre el fondo claro y
      // cuesta muchísimo menos por cuadro (la sombra se vuelve a difuminar en cada copo).
      ctx.fillStyle = '#F2F8FF';
      ctx.strokeStyle = 'rgba(7, 16, 31, 0.3)';
      ctx.lineWidth = 0.7;
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt;
        if (f.y - f.r > h) { f.y = -f.r; f.x = Math.random() * w; }
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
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

/* ---------- Adornos colgantes ---------- */
// El cable se estira con preserveAspectRatio="none" (es una línea, no se nota);
// Cada adorno cuelga de su hilo y se hamaca. En celular quedan los de hilo corto.
const ORNAMENTS = [
  // Los del centro cuelgan corto: ahí abajo va el texto chico del hero.
  // En celular quedan solo los de los extremos, lejos de la tarjeta del logo.
  { x: 4,  len: 88, size: 28, kind: "star",    color: "gold",  movil: true },
  { x: 11, len: 52, size: 30, kind: "stripes", color: "red",   movil: true },
  { x: 19, len: 96, size: 26, kind: "dots",    color: "green", movil: false },
  { x: 27, len: 38, size: 22, kind: "dots",    color: "teal",  movil: false }, // acá abajo está la estrella del arbolito
  { x: 35, len: 26, size: 26, kind: "plain",   color: "teal",  movil: false },
  { x: 43, len: 22, size: 24, kind: "stripes", color: "red",   movil: false },
  { x: 57, len: 28, size: 24, kind: "dots",    color: "gold",  movil: false },
  { x: 65, len: 24, size: 22, kind: "star",    color: "green", movil: false },
  { x: 73, len: 80, size: 30, kind: "stripes", color: "red",   movil: false },
  { x: 81, len: 46, size: 26, kind: "plain",   color: "gold",  movil: true },
  { x: 89, len: 92, size: 26, kind: "dots",    color: "green", movil: false },
  { x: 96, len: 56, size: 24, kind: "star",    color: "red",   movil: true },
];

// Estrella de 5 puntas centrada en (cx, cy)
const starPath = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => {
  const a = (-90 + i * 36) * Math.PI / 180;
  const d = i % 2 ? R * 0.45 : R;
  return `${i ? "L" : "M"}${(cx + Math.cos(a) * d).toFixed(2)} ${(cy + Math.sin(a) * d).toFixed(2)}`;
}).join("") + "Z";

// Bola o estrella, con su casquillo y su argolla. viewBox 40x50, el hilo llega a y=0.
const Shape = ({ kind, id }) => {
  const cap = (
    <>
      <path className="xmas-orn-ring" d="M20 2 a4.5 4.5 0 0 1 0 9 a4.5 4.5 0 0 1 0 -9" />
      <rect className="xmas-orn-cap" x="16" y="9" width="8" height="6" rx="1.6" />
    </>
  );
  if (kind === "star") {
    return <>{cap}<path className="xmas-orn-body" d={starPath(20, 33, 17)} /></>;
  }
  return (
    <>
      {cap}
      <defs><clipPath id={id}><circle cx="20" cy="33" r="16" /></clipPath></defs>
      <circle className="xmas-orn-body" cx="20" cy="33" r="16" />
      <g clipPath={`url(#${id})`}>
        {kind === "stripes" && (
          <>
            <rect className="xmas-orn-mark" x="2" y="24" width="36" height="5" rx="2.5" />
            <rect className="xmas-orn-mark" x="2" y="36" width="36" height="5" rx="2.5" />
          </>
        )}
        {kind === "dots" && (
          <>
            <rect className="xmas-orn-mark" x="2" y="29" width="36" height="9" rx="4.5" />
            <circle className="xmas-orn-body" cx="12" cy="33.5" r="2.1" />
            <circle className="xmas-orn-body" cx="20" cy="33.5" r="2.1" />
            <circle className="xmas-orn-body" cx="28" cy="33.5" r="2.1" />
          </>
        )}
      </g>
      <ellipse className="xmas-orn-shine" cx="14" cy="26" rx="4.5" ry="3" transform="rotate(-30 14 26)" />
    </>
  );
};

const Ornaments = () => {
  const [top, setTop] = useState(72);
  // Mientras caen no llevan sombra: recalcular 12 drop-shadow por cuadro traba la entrada.
  const [quieto, setQuieto] = useState(false);
  // Al bajar del inicio se van: cuelgan del header y abajo quedaban sobre las secciones,
  // además de doce capas hamacándose mientras se scrollea.
  const [fuera, setFuera] = useState(false);

  useEffect(() => {
    const measure = () => {
      const nav = document.querySelector("nav.nav") || document.querySelector(".m-nav");
      setTop(nav ? nav.offsetHeight : 72);
    };
    measure();
    window.addEventListener("resize", measure);

    let pedido = 0;
    const mirar = () => {
      pedido = 0;
      setFuera(window.scrollY > window.innerHeight * 0.35);
    };
    const onScroll = () => { if (!pedido) pedido = requestAnimationFrame(mirar); };
    mirar();
    window.addEventListener("scroll", onScroll, { passive: true });

    const t = setTimeout(() => setQuieto(true), 1900); // última caída: 0.77s de retraso + 0.9s
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(pedido);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className={`xmas-orns${quieto ? " xmas-orns--quieto" : ""}${fuera ? " xmas-orns--fuera" : ""}`}
      style={{ top: `${top}px` }}
      aria-hidden="true"
    >
      {ORNAMENTS.map((o, i) => (
        <div
          key={i}
          className={`xmas-orn xmas-orn--${o.color}${o.movil ? "" : " xmas-orn--solo-escritorio"}`}
          style={{
            left: `${o.x}%`,
            "--len": `${o.len}px`,
            "--size": `${o.size}px`,
            animationDelay: `${i * 0.07}s`,
          }}
        >
          <div className="xmas-orn-sway" style={{ animationDelay: `${1 + (i % 4) * 0.5}s`, animationDuration: `${3.4 + (i % 3) * 0.7}s` }}>
            <span className="xmas-orn-string" />
            <svg className="xmas-orn-shape" viewBox="0 0 40 50" focusable="false">
              <Shape kind={o.kind} id={`xo${i}`} />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
};

// La nieve y los adornos no arrancan junto con el resto: si no, la caída pelea con el
// armado del hero y se ve a tirones. Esperamos a que el navegador quede libre, pero sin
// pasar de 1,2 s: el evento `load` solo no sirve, porque depende de que terminen de
// bajar todas las fotos y videos de la página.
const useCuandoHayaLugar = () => {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    let hecho = false;
    const arrancar = () => { if (!hecho) { hecho = true; setListo(true); } };
    const tope = setTimeout(arrancar, 1200);
    const ocioso = window.requestIdleCallback
      ? window.requestIdleCallback(arrancar, { timeout: 1200 })
      : setTimeout(arrancar, 700);
    return () => {
      clearTimeout(tope);
      if (window.cancelIdleCallback) window.cancelIdleCallback(ocioso); else clearTimeout(ocioso);
    };
  }, []);
  return listo;
};

const Christmas = () => {
  if (!useCuandoHayaLugar()) return null;
  return (
    <>
      <Snow />
      <Ornaments />
    </>
  );
};

export default Christmas;

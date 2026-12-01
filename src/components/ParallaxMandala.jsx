import { useEffect, useRef } from 'react';

export default function ParallaxMandala({
  className = '',
  size = 520,
  speed = 0.12, // Gentle parallax ratio
  opacity = 0.045,
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = null;

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const rect = el.parentElement?.getBoundingClientRect();
        if (rect) {
          const offset = rect.top * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
        rafId = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [speed]);

  const petals12 = Array.from({ length: 12 }, (_, i) => i * 30);
  const petals24 = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ width: size, height: size, opacity }}
      className={`pointer-events-none select-none will-change-transform ${className}`}
    >
      <svg
        viewBox="0 0 400 400"
        fill="none"
        className="w-full h-full animate-mandala-spin text-[#B89352]"
      >
        {/* Concentric Structural Rings */}
        <circle cx="200" cy="200" r="188" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
        <circle cx="200" cy="200" r="172" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="128" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="200" r="76" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="28" stroke="currentColor" strokeWidth="1" />

        {/* Outer 24 Delicate Petals */}
        {petals24.map((deg) => (
          <path
            key={`outer-${deg}`}
            d="M 200 28 C 209 48, 209 62, 200 72 C 191 62, 191 48, 200 28 Z"
            stroke="currentColor"
            strokeWidth="1"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}

        {/* Inner 12 Lotus Arches */}
        {petals12.map((deg) => (
          <g key={`inner-${deg}`} transform={`rotate(${deg} 200 200)`}>
            <path
              d="M 200 72 C 218 96, 218 118, 200 134 C 182 118, 182 96, 200 72 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="200" cy="108" r="2.2" fill="currentColor" />
            <path
              d="M 200 136 L 207 166 L 200 172 L 193 166 Z"
              stroke="currentColor"
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
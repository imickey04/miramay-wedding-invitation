import { useRef, useState } from 'react';

export default function GoldTiltCard({
  children,
  className = '',
  maxTilt = 7, // Keep subtle (6–8 deg) for an editorial luxury feel
}) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({
    transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
  });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const updateTilt = (clientX, clientY) => {
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;  // 0 to 1
    const y = (clientY - rect.top) / rect.height;  // 0 to 1

    const rotateY = (x - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - y) * (maxTilt * 2);

    setStyle({
      transform: `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`,
      transition: 'transform 0.08s ease-out',
    });

    setGlare({
      x: Math.round(x * 100),
      y: Math.round(y * 100),
      opacity: 1,
    });
  };

  const handlePointerMove = (e) => {
    updateTilt(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
    });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      style={style}
      className={`relative will-change-transform rounded-2xl ${className}`}
    >
      {children}

      {/* Shifting Champagne Gold Foil Glare */}
      <div
        aria-hidden="true"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 246, 214, 0.34) 0%, rgba(212, 175, 55, 0.12) 32%, transparent 68%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
      />
    </div>
  );
}
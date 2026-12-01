const PETALS = [
  { type: 'rose',   left: '5%',  size: 16, duration: '21s', delay: '-2s',  sway: '45px',  opacity: 0.45, blur: 'blur-[0.5px]' },
  { type: 'normal', left: '14%', size: 8,  duration: '25s', delay: '-9s',  sway: '-30px', opacity: 0.30, blur: 'blur-[1px]',   color: 'bg-accentSecondary/50' },
  { type: 'rose',   left: '24%', size: 14, duration: '23s', delay: '-6s',  sway: '52px',  opacity: 0.38, blur: 'blur-[1px]' },
  { type: 'normal', left: '35%', size: 10, duration: '20s', delay: '-14s', sway: '-38px', opacity: 0.28, blur: 'blur-[1.5px]', color: 'bg-accentPrimary/35' },
  { type: 'rose',   left: '48%', size: 18, duration: '24s', delay: '-3s',  sway: '36px',  opacity: 0.42, blur: 'blur-[0.5px]' },
  { type: 'normal', left: '61%', size: 9,  duration: '22s', delay: '-11s', sway: '-44px', opacity: 0.32, blur: 'blur-[0.5px]', color: 'bg-accentSecondary/45' },
  { type: 'rose',   left: '74%', size: 15, duration: '26s', delay: '-7s',  sway: '40px',  opacity: 0.36, blur: 'blur-[1px]' },
  { type: 'normal', left: '84%', size: 7,  duration: '19s', delay: '-16s', sway: '-28px', opacity: 0.28, blur: 'blur-[1.5px]', color: 'bg-accentPrimary/30' },
  { type: 'rose',   left: '92%', size: 16, duration: '22s', delay: '-4s',  sway: '-34px', opacity: 0.44, blur: 'blur-[0.5px]' },
];

function RosePetalSvg({ id }) {
  const gradId = `rose-grad-${id}`;
  return (
    <svg viewBox="0 0 32 40" fill="none" className="w-full h-full drop-shadow-xs">
      <defs>
        <linearGradient id={gradId} x1="4" y1="2" x2="28" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="60%" stopColor="#B81D33" />
          <stop offset="100%" stopColor="#6B232B" />
        </linearGradient>
      </defs>
      {/* Organic cupped rose petal silhouette */}
      <path
        d="M16 38C16 38 3 30 3 16.5C3 7.5 9.5 2 15.5 5.5C16.2 5.9 17 5.8 17.6 5.2C22.5 1.5 29 7 29 16.5C29 30 16 38 16 38Z"
        fill={`url(#${gradId})`}
      />
      {/* Subtle petal crease highlight */}
      <path
        d="M16 34C13 26 11 17 14 9"
        stroke="#FFE4E6"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function FloatingPetals() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((p, idx) =>
        p.type === 'rose' ? (
          <span
            key={idx}
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size * 1.25}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
              '--sway-x': p.sway,
              '--petal-opacity': p.opacity,
            }}
            className={`absolute -top-8 animate-petal-fall ${p.blur}`}
          >
            <RosePetalSvg id={idx} />
          </span>
        ) : (
          <span
            key={idx}
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size * 1.45}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
              '--sway-x': p.sway,
              '--petal-opacity': p.opacity,
            }}
            className={`absolute -top-6 rounded-tl-[70%] rounded-br-[70%] rounded-tr-[15%] rounded-bl-[15%] animate-petal-fall ${p.blur} ${p.color}`}
          />
        )
      )}
    </div>
  );
}